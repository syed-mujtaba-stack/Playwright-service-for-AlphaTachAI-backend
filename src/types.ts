export interface TrademarkData {
  serialNumber: string;
  registrationNumber: string;
  markText: string;
  ownerName: string;
  ownerAddress: string;
  filingDate: string;
  registrationDate: string;
  status: string;
  statusDate: string;
  markType: string;
  goodsServices: string;
  internationalClass: string;
  firstUseDate: string;
}

export interface ScrapeRequest {
  searchQuery: string;
}

export interface ScrapeResponse {
  success: boolean;
  data: TrademarkData[];
  count: number;
  timestamp: string;
  error?: string;
}

export interface ScraperOptions {
  maxResults?: number;
  timeout?: number;
  retryAttempts?: number;
  delayBetweenPages?: number;
}
