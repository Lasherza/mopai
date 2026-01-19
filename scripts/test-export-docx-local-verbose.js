import { chromium } from 'playwright';

(async () => {
  console.log('Launching browser');
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  try {
    console.log('Going to /test-docx');
    await page.goto('http://127.0.0.1:5173/test-docx', { waitUntil: 'load', timeout: 10000 });

    console.log('Waiting for Export PDF button');
    await page.waitForSelector('text=Export PDF', { timeout: 15000 });
    console.log('Found Export PDF button');

    console.log('Clicking Export PDF');
    await page.click('text=Export PDF');

    console.log('Waiting for any console/page errors (3s)');
    await page.waitForTimeout(3000);
  } catch (err) {
    console.error('Test error:', err);
  }

  console.log('Closing browser');
  await browser.close();
  console.log('Done');
})();