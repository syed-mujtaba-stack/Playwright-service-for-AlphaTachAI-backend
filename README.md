# USPTO Trademark Scraper Service

A production-ready TypeScript Playwright service for scraping USPTO trademark data, optimized for Vercel deployment.

## Features

- **Production-Ready**: Comprehensive error handling, retries, and validation
- **TypeScript**: Full type safety with strict TypeScript configuration
- **Vercel Optimized**: Uses `@sparticuz/chromium` for serverless compatibility
- **Pagination Support**: Automatically handles multiple result pages
- **Rate Limiting**: Built-in delays and polite scraping practices
- **CAPTCHA Detection**: Detects and handles CAPTCHA challenges
- **API Authentication**: Optional API key authentication

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Vercel CLI (for deployment)

### Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```

4. Configure your environment variables (see Environment Variables section)

### Local Development

```bash
npm run dev
```

The API will be available at `http://localhost:3000/api/scrape`

### Testing the API

Use curl or any HTTP client:

```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"searchQuery": "CD:[2015-07-01 TO 2015-07-05] AND EN:INDIVIDUAL OW:USA"}'
```

Or with API key authentication:

```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -H "x-api-key: your_secret_key" \
  -d '{"searchQuery": "CD:[2015-07-01 TO 2015-07-05] AND EN:INDIVIDUAL OW:USA"}'
```

## API Documentation

### POST /api/scrape

Scrapes USPTO trademark data based on the provided search query.

#### Request

```json
{
  "searchQuery": "CD:[2015-07-01 TO 2015-07-05] AND EN:INDIVIDUAL OW:USA"
}
```

#### Response

**Success (200):**
```json
{
  "success": true,
  "data": [
    {
      "serialNumber": "86500001",
      "registrationNumber": "4700000",
      "markText": "EXAMPLE MARK",
      "ownerName": "John Doe",
      "ownerAddress": "123 Main St, Anytown USA",
      "filingDate": "2015-07-01",
      "registrationDate": "2016-01-15",
      "status": "Registered",
      "statusDate": "2016-01-15",
      "markType": "Standard Characters",
      "goodsServices": "Computer software",
      "internationalClass": "009",
      "firstUseDate": "2015-06-01"
    }
  ],
  "count": 1,
  "timestamp": "2023-11-05T13:40:00.000Z"
}
```

**Error (400/500):**
```json
{
  "success": false,
  "data": [],
  "count": 0,
  "timestamp": "2023-11-05T13:40:00.000Z",
  "error": "Error description"
}
```

### GET /api/health

Health check endpoint.

#### Response

```json
{
  "status": "healthy",
  "timestamp": "2023-11-05T13:40:00.000Z",
  "uptime": 3600.5,
  "version": "1.0.0"
}
```

## USPTO Search Query Syntax

The service accepts USPTO's native search syntax. Common examples:

- **Date Range**: `CD:[2015-07-01 TO 2015-07-05]`
- **Entity Type**: `EN:INDIVIDUAL` (Individual) or `EN:JURIDICAL` (Business)
- **Owner Country**: `OW:USA`
- **Mark Text**: `MN:"EXAMPLE"`
- **Status**: `LS:REGISTERED` or `LS:CANCELLED`

Combine with AND/OR operators: `CD:[2015-01-01 TO 2015-12-31] AND EN:INDIVIDUAL AND OW:USA`

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` | Yes | - | Must be set to `1` |
| `API_KEY` | No | - | Secret key for API authentication |
| `MAX_RESULTS` | No | `100` | Maximum results to return |
| `TIMEOUT_MS` | No | `30000` | Page operation timeout in ms |

## Deployment to Vercel

### Prerequisites

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

### Deploy

1. **First Deployment**:
   ```bash
   vercel
   ```
   Follow the prompts to configure your project.

2. **Production Deployment**:
   ```bash
   npm run deploy
   ```

3. **Set Environment Variables** in Vercel Dashboard:
   - Go to your project dashboard
   - Navigate to Settings > Environment Variables
   - Add all variables from `.env.example`

### Vercel Configuration

The `vercel.json` file is pre-configured with:
- Next.js build settings
- 60-second function timeout
- Required environment variables

## Project Structure

```
/
├── pages/
│   └── api/
│       ├── scrape.ts          # Main scraping endpoint
│       └── health.ts          # Health check endpoint
├── src/
│   ├── scraper.ts             # Playwright scraping logic
│   ├── parser.ts              # HTML parsing utilities
│   ├── types.ts               # TypeScript interfaces
│   └── utils.ts               # Helper functions
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
├── vercel.json                # Vercel deployment config
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Error Handling

The service implements comprehensive error handling:

- **Input Validation**: Zod schema validation for requests
- **Retry Logic**: Exponential backoff for failed requests
- **CAPTCHA Detection**: Automatic detection and error reporting
- **Timeout Handling**: Configurable timeouts for all operations
- **Rate Limiting**: Built-in delays between page requests

## Performance Optimization

- **Headless Browser**: Runs without UI for efficiency
- **Resource Blocking**: Disables images, fonts, and CSS
- **Connection Pooling**: Reuses browser instances when possible
- **Memory Management**: Proper cleanup of browser resources

## Security

- **Input Sanitization**: Removes potentially harmful characters
- **API Authentication**: Optional API key validation
- **CORS Configuration**: Proper cross-origin headers
- **Rate Limiting**: Prevents abuse through request throttling

## Troubleshooting

### Common Issues

1. **Browser Launch Failed**
   - Ensure `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` is set
   - Check that `@sparticuz/chromium` is installed

2. **Timeout Errors**
   - Increase `TIMEOUT_MS` environment variable
   - Check network connectivity to USPTO website

3. **CAPTCHA Detected**
   - USPTO may block automated requests
   - Reduce request frequency or implement proxy rotation

4. **No Results Found**
   - Verify search query syntax
   - Check USPTO website for current selectors
   - Results may be paginated

### Logs

All requests are logged with timestamps. Check Vercel function logs for debugging:

```bash
vercel logs
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Disclaimer

This service is for educational and research purposes. Respect USPTO's terms of service and robots.txt. Implement appropriate delays and avoid overloading their servers.
