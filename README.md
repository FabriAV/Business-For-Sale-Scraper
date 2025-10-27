# 🏢 Business For Sale Scraper

Automated scraper that extracts data from business listings on BusinessesForSale.com using Playwright to obtain sorted data.

## 📋 Features

- **PlaywrightCrawler** for browser-based automation.
- **Automatic pagination**.
- **Parallel processing**: Extract 5 business pages simultaneously.
- **Resource blocking**: block CSS, images, and scripts for faster performance.
- **Error handling** with try-catch blocks.
- **Configurable item limits** via Apify input.
- **User agent randomization** to avoid detection.

## 🔍 Data extracted by business

- Listing URL.
- Title.
- Category/Industry.
- Selling Price and Currency (numeric + raw).
- Revenue and Cash Flow.
- Location (city, state, country, if available).
- Main Image URL.
- Short Description.
- Extracted Timestamp (ISO-8601).

## ⚙️ Input Parameters
```json
{
  "startUrls": ["https://www.businessesforsale.com/search/farms-for-sale"],
  "maxItems": 100
}
```

## 📤 Output
```json
{
	"url": "https://canada.businessesforsale.com/canadian/investment-opportunity-in-bahrain-tissue-factory-for-lease.aspx",
	"title": "Investment Opportunity In Bahrain Tissue Factory",
	"primaryImageUrl": "https://www.businessesforsale.com/uploadsstatic/a3869055mediumthumbnail.jpg?JozkT5dpghE4r2bOAF1g9A==",
	"location": "Manama, Canada",
	"description": "Description. FOR SALE – Tissue Paper Factory in Bahrain. Location: Bahrain. Area: 400 sqm. Licensed: Valid industrial & commercial registration. ️ Factory Details: Not operational for 1.5 years... More details »",
	"scrapedTimestamp": "2025-10-25T23:35:51.906Z",
	"category": "Farms for sale",
	"askingPriceRaw": "$127,000 (CAD)",
	"askingPriceNum": 127000,
	"askingPriceNum2": null,
	"currency": "CAD",
	"revenue": "$10,000",
	"cashFlow": "$12,000"
}
```

### Time Limitations

1. **Premium Business Not Captured**: Only collecting information from `.result-table`, ignoring other `.mv-result-table` businesses (these contain a different HTML structure).
2. **No Retry Logic**: Due to time constraints, I couldn't implement this, but I'd like to continue learning.
3. **No Deduplication**: I wasn't able to implement this feature, although I don't think it would be necessary on this page.
4. **Missing Broker Information**: The broker's name, email, and phone number are not extracted. I couldn't find them on the pages I reviewed.

## 🚀 Production Hardening Plan

With more time, I would primarily improve the scraping speed when there are many items, as it is currently quite slow. I would also like to implement premium business extraction (`.mv-result-table`) and learn new methods and techniques to make scrapers more efficient.

### Running Locally
```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Run the scraper
npm start

# Or with Apify CLI (simulates Apify environment)
apify run
```


## 🔧 Deployment to Apify
```bash

# Login to Apify
apify login

# Push Actor to Apify platform
apify push
```