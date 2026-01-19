import { chromium } from 'playwright';

(async () => {
  try {
    console.log('Launching browser');
    const browser = await chromium.launch();
    console.log('Launched');
    await browser.close();
    console.log('Closed');
  } catch (err) {
    console.error('Launch error:', err);
    process.exit(1);
  }
})();