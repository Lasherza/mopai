import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://127.0.0.1:5173/test-docx');

  // Wait for the app to hydrate and render results
  await page.waitForSelector('text=Export PDF', { timeout: 15000 });

  // Click the Export PDF button
  await page.click('text=Export PDF');

  // Wait to capture any errors or console messages / file save
  await page.waitForTimeout(3000);

  await browser.close();
})();