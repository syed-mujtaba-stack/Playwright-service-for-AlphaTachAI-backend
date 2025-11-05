import { chromium, Browser, Page } from 'playwright-core';
import { ScraperOptions, TrademarkData } from './types';
import { parseTrademarkData, extractPaginationInfo } from './parser';
import { delay, exponentialBackoff, logWithTimestamp, isCaptchaDetected } from './utils';

const DEFAULT_OPTIONS: Required<ScraperOptions> = {
  maxResults: parseInt(process.env.MAX_RESULTS || '100'),
  timeout: parseInt(process.env.TIMEOUT_MS || '30000'),
  retryAttempts: 3,
  delayBetweenPages: 2000,
};

export class USPTOTrademarkScraper {
  private browser: Browser | null = null;
  private page: Page | null = null;

  async scrape(searchQuery: string, options: ScraperOptions = {}): Promise<TrademarkData[]> {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    let attempts = 0;
    let lastError: Error | null = null;

    while (attempts < opts.retryAttempts) {
      try {
        logWithTimestamp(`Starting USPTO scrape attempt ${attempts + 1}/${opts.retryAttempts}`);
        return await this.performScrape(searchQuery, opts);
      } catch (error) {
        lastError = error as Error;
        logWithTimestamp(`Scrape attempt ${attempts + 1} failed: ${lastError.message}`, 'error');
        attempts++;

        if (attempts < opts.retryAttempts) {
          const backoffDelay = exponentialBackoff(attempts);
          logWithTimestamp(`Retrying in ${backoffDelay}ms...`);
          await delay(backoffDelay);
        }
      }
    }

    throw new Error(`Failed to scrape after ${opts.retryAttempts} attempts. Last error: ${lastError?.message}`);
  }

  private async performScrape(searchQuery: string, options: Required<ScraperOptions>): Promise<TrademarkData[]> {
    await this.initializeBrowser();

    try {
      await this.page!.goto('https://tmsearch.uspto.gov/search/search-information', {
        waitUntil: 'networkidle',
        timeout: options.timeout,
      });

      // Wait for the search form to load
      await this.page!.waitForSelector('input[name="query"], #query, .search-input', { timeout: options.timeout });

      // Clear and input the search query
      const searchInput = await this.page!.locator('input[name="query"], #query, .search-input').first();
      await searchInput.clear();
      await searchInput.fill(searchQuery);

      // Submit the search
      await this.page!.locator('button[type="submit"], .search-button, input[type="submit"]').first().click();

      // Wait for results to load
      await this.page!.waitForLoadState('networkidle', { timeout: options.timeout });

      const allResults: TrademarkData[] = [];
      let currentPage = 1;

      while (allResults.length < options.maxResults) {
        // Check for CAPTCHA
        const pageContent = await this.page!.content();
        if (isCaptchaDetected(pageContent)) {
          throw new Error('CAPTCHA detected. Please try again later.');
        }

        // Extract data from current page
        const pageResults = parseTrademarkData(pageContent);
        allResults.push(...pageResults);

        logWithTimestamp(`Extracted ${pageResults.length} results from page ${currentPage}. Total: ${allResults.length}`);

        // Check if there are more pages
        const paginationInfo = extractPaginationInfo(pageContent);
        if (!paginationInfo.hasNextPage || allResults.length >= options.maxResults) {
          break;
        }

        // Navigate to next page
        try {
          await this.page!.locator('.next, .next-page, [data-page="next"]').first().click();
          await this.page!.waitForLoadState('networkidle', { timeout: options.timeout });
          await delay(options.delayBetweenPages);
          currentPage++;
        } catch (error) {
          logWithTimestamp('No more pages or pagination failed', 'warn');
          break;
        }
      }

      // Limit results to maxResults
      return allResults.slice(0, options.maxResults);

    } finally {
      await this.closeBrowser();
    }
  }

  private async initializeBrowser(): Promise<void> {
    // For Vercel/serverless deployment
    let executablePath: string | undefined;
    if (process.env.NODE_ENV === 'production') {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const chromium = require('@sparticuz/chromium');
        executablePath = chromium.executablePath();
      } catch (error) {
        // Fallback if import fails
        executablePath = undefined;
      }
    }

    this.browser = await chromium.launch({
      headless: true,
      executablePath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu',
      ],
    });

    // Create context with user agent
    const context = await this.browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      viewport: { width: 1280, height: 720 },
    });

    this.page = await context.newPage();

    // Block unnecessary resources
    await this.page.route('**/*', (route) => {
      const request = route.request();
      const resourceType = request.resourceType();
      if (['image', 'stylesheet', 'font'].includes(resourceType)) {
        route.abort();
      } else {
        route.continue();
      }
    });
  }

  private async closeBrowser(): Promise<void> {
    if (this.page) {
      await this.page.close();
      this.page = null;
    }
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

export const scrapeUSTPOTrademarks = async (searchQuery: string, options?: ScraperOptions): Promise<TrademarkData[]> => {
  const scraper = new USPTOTrademarkScraper();
  return scraper.scrape(searchQuery, options);
};
