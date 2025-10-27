import { Actor } from 'apify';
import { PlaywrightCrawler } from 'crawlee';

const userAgentList = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
];

await Actor.init();

const { startUrls = ['https://uae.businessesforsale.com/emirates/search/businesses-for-sale-in-dubai'], maxItems } = (await Actor.getInput()) ?? {};

let itemsProcessed = 0;

const crawler = new PlaywrightCrawler({
    preNavigationHooks: [async ({ page }) => {
        await page.route('**/*', (route) => {
            const request = route.request();

            if (request.resourceType() === 'stylesheet') {
                route.abort();
            } else if (request.resourceType() === 'image') {
                route.abort();
            } else if (request.resourceType() === 'script') {
                route.abort();
            } else {
                route.continue();
            }
        });

    }],
    launchContext: {
        launchOptions: {
            args: [
                '--disable-gpu',
                '--disable-blink-features=AutomationControlled', 

            ],
            headless: false,
        },
        userAgent: userAgentList[Math.floor(Math.random() * 3)
        ],
    },

    async requestHandler({ pushData, page, enqueueLinks, log }) {
        if (itemsProcessed >= maxItems) {
            return;
        }
        const category = await page.$eval('.num-of-results h1', c => c.innerText);

        await page.waitForSelector('.result-table');
        const data = await page.$$eval('.result-table', (s) => {
            return s.map(n => ({
                url: n.querySelector('a')?.getAttribute('href'),
                title: n.querySelector('a')?.innerText,
                primaryImageUrl: n.querySelector('img')?.getAttribute('src'),
                location: n.querySelector('.t-loc td')?.innerText,
                description: n.querySelector('.t-desc p')?.innerText,
                scrapedTimestamp: new Date().toISOString()
            }));
        });

        for (let item of data) {
            item.category = category;
        }

        const context = page.context();

        for (let i = 0; i < data.length; i += 5) {
            let smallList = data.slice(i, i + 5);
            if (itemsProcessed + smallList.length > maxItems) {
                smallList = smallList.slice(0, maxItems - itemsProcessed);
            }
            let lista = await Promise.all(smallList.map(async (business) => {
                const newPage = await context.newPage();
                await newPage.route('**/*', (route) => {
                    const request = route.request();

                    if (request.resourceType() === 'stylesheet') {
                        route.abort();
                    } else if (request.resourceType() === 'image') {
                        route.abort();
                    } else if (request.resourceType() === 'script') {
                        route.abort();
                    } else {
                        route.continue();
                    }
                });
                try {
                    await newPage.goto(business.url,{waitUntil:'domcontentloaded'});
                    const count = await newPage.locator('.overview-details').count();
                    if (count > 0){
                    await newPage.waitForSelector('.overview-details',{timeout: 30000} );
                    const data2 = await newPage.$eval(('.overview-details'), (table) => {
                        const askingPrice = table.querySelector('.price strong');
                        const askingPriceRaw = askingPrice?.innerText + (table.querySelector('.price .currency-code')?.innerText || '');
                        const askingPriceNum = parseFloat(askingPrice?.innerText.replace(/[€$,R]/g, '').replace('M', '000000').replace('K', '000'));
                        const askingPriceNum2 = parseFloat(askingPrice?.innerText.replaceAll(/[$R€]/g, '').replaceAll('M', '000000').replaceAll('K', '000').split('-')[1]);
                        let Currency = table.querySelector('.currency-code')?.innerText.replace(/[)(]/g, '');
                        if (!Currency) {
                            if (askingPriceRaw.includes('€'))
                                Currency = 'EUR';
                            else if (askingPriceRaw.includes('R'))
                                Currency = 'BRL';
                            else if (askingPriceRaw.includes('£'))
                                Currency = 'GBP';
                            else if (askingPriceRaw.includes('AED'))
                                Currency = 'AED';
                        }

                        const revenue = table.querySelector('#revenue strong')?.innerText;
                        const cashFlow = table.querySelector('#profit strong')?.innerText;

                        return [askingPriceRaw, askingPriceNum, askingPriceNum2, Currency, revenue, cashFlow];
                    });

                    business.askingPriceRaw = data2[0];
                    business.askingPriceNum = data2[1];
                    business.askingPriceNum2 = data2[2];
                    business.currency = data2[3];
                    business.revenue = data2[4];
                    business.cashFlow = data2[5];
}
                } catch (e) {
                    console.log('Error URL: ' + business.url + '\nName: ' + e.name + '\nMessage: ' + e.message);
                } finally {
                    await newPage.close();
                }
                return business
            }))


            itemsProcessed += lista.length;
            await pushData(lista)
            if (itemsProcessed >= maxItems) {
                return;
            }

        };

        if (itemsProcessed < maxItems) {
            await enqueueLinks({
                selector: '.next-link a',
            });
        }
    }
});

await crawler.run(startUrls);
const dataset = await Actor.openDataset();
await dataset.exportToJSON('OUTPUT.json');
await dataset.exportToCSV('OUTPUT.csv');

await Actor.exit();