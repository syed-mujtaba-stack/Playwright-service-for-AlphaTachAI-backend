import type { NextApiRequest, NextApiResponse } from 'next';
import { scrapeUSTPOTrademarks } from '../../src/scraper';
import { ScrapeRequest, ScrapeResponse } from '../../src/types';
import { scrapeRequestSchema, validateEnvironment, logWithTimestamp } from '../../src/utils';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ScrapeResponse>
) {
  const startTime = Date.now();

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      data: [],
      count: 0,
      timestamp: new Date().toISOString(),
      error: 'Method not allowed. Use POST.',
    });
  }

  try {
    // Validate environment variables
    validateEnvironment();

    // Validate request body
    const validationResult = scrapeRequestSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        data: [],
        count: 0,
        timestamp: new Date().toISOString(),
        error: `Invalid request: ${validationResult.error.errors.map(e => e.message).join(', ')}`,
      });
    }

    const { searchQuery }: ScrapeRequest = validationResult.data;

    // Optional API key validation
    const apiKey = process.env.API_KEY;
    if (apiKey) {
      const providedKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
      if (!providedKey || providedKey !== apiKey) {
        return res.status(401).json({
          success: false,
          data: [],
          count: 0,
          timestamp: new Date().toISOString(),
          error: 'Unauthorized. Invalid API key.',
        });
      }
    }

    logWithTimestamp(`Starting scrape for query: ${searchQuery}`);

    // Perform scraping
    const data = await scrapeUSTPOTrademarks(searchQuery);

    const duration = Date.now() - startTime;
    logWithTimestamp(`Scrape completed in ${duration}ms. Found ${data.length} results.`);

    return res.status(200).json({
      success: true,
      data,
      count: data.length,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

    logWithTimestamp(`Scrape failed after ${duration}ms: ${errorMessage}`, 'error');

    return res.status(500).json({
      success: false,
      data: [],
      count: 0,
      timestamp: new Date().toISOString(),
      error: errorMessage,
    });
  }
}

// Increase timeout for scraping operations
export const config = {
  api: {
    responseLimit: false,
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
};
