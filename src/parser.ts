import * as cheerio from 'cheerio';
import { TrademarkData } from './types';

export const parseTrademarkData = (html: string): TrademarkData[] => {
  const $ = cheerio.load(html);
  const trademarks: TrademarkData[] = [];

  // USPTO search results are typically in table rows or specific containers
  // This is a generic parser - selectors may need adjustment based on actual HTML structure

  $('.trademark-result, .result-row, tr[data-serial]').each((index, element) => {
    const $el = $(element);

    const trademark: TrademarkData = {
      serialNumber: extractText($el, '[data-field="serial"], .serial-number, .sn'),
      registrationNumber: extractText($el, '[data-field="registration"], .registration-number, .rn'),
      markText: extractText($el, '[data-field="mark"], .mark-text, .mark, .tm'),
      ownerName: extractText($el, '[data-field="owner"], .owner-name, .owner'),
      ownerAddress: extractText($el, '[data-field="address"], .owner-address, .address'),
      filingDate: extractText($el, '[data-field="filing"], .filing-date, .fd'),
      registrationDate: extractText($el, '[data-field="registration-date"], .registration-date, .rd'),
      status: extractText($el, '[data-field="status"], .status, .st'),
      statusDate: extractText($el, '[data-field="status-date"], .status-date, .sd'),
      markType: extractText($el, '[data-field="mark-type"], .mark-type, .mt'),
      goodsServices: extractText($el, '[data-field="goods"], .goods-services, .gs'),
      internationalClass: extractText($el, '[data-field="class"], .international-class, .ic'),
      firstUseDate: extractText($el, '[data-field="first-use"], .first-use-date, .fu'),
    };

    // Only add if we have at least a serial number
    if (trademark.serialNumber.trim()) {
      trademarks.push(trademark);
    }
  });

  return trademarks;
};

const extractText = ($el: cheerio.Cheerio<any>, selectors: string): string => {
  for (const selector of selectors.split(', ')) {
    const element = $el.find(selector.trim());
    if (element.length > 0) {
      return element.text().trim();
    }
  }
  return '';
};

export const extractPaginationInfo = (html: string): { hasNextPage: boolean; currentPage: number; totalPages: number } => {
  const $ = cheerio.load(html);

  // Look for pagination elements - adjust selectors based on actual structure
  const nextButton = $('.next, .next-page, [data-page="next"]').length > 0;
  const currentPageText = $('.current-page, .page-current').text().trim();
  const totalPagesText = $('.total-pages, .page-total').text().trim();

  const currentPage = parseInt(currentPageText) || 1;
  const totalPages = parseInt(totalPagesText) || 1;

  return {
    hasNextPage: nextButton && currentPage < totalPages,
    currentPage,
    totalPages,
  };
};
