import { z } from 'zod';

export const scrapeRequestSchema = z.object({
  searchQuery: z.string().min(1, 'Search query is required'),
});

export const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

export const exponentialBackoff = (attempt: number, baseDelay: number = 1000): number =>
  baseDelay * Math.pow(2, attempt);

export const validateEnvironment = (): void => {
  const requiredEnvVars = ['PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD'];
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
};

export const sanitizeInput = (input: string): string => {
  // Basic sanitization - remove potentially harmful characters
  return input.replace(/[<>]/g, '').trim();
};

export const logWithTimestamp = (message: string, level: 'info' | 'error' | 'warn' = 'info'): void => {
  const timestamp = new Date().toISOString();
  console[level](`[${timestamp}] ${message}`);
};

export const isCaptchaDetected = (pageContent: string): boolean => {
  // Check for common CAPTCHA indicators
  const captchaIndicators = ['captcha', 'recaptcha', 'verify you are human'];
  return captchaIndicators.some(indicator =>
    pageContent.toLowerCase().includes(indicator)
  );
};
