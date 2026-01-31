const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();

    console.log('Starting E2E Test: Shared Link Redirect');

    try {
        // 1. Visit a shared link WITHOUT logging in
        // A fake token is fine, we just want to see the redirect happen
        const sharedLink = 'http://localhost:5173/share/some-random-token';

        await page.goto(sharedLink);

        // Wait for potential redirect
        await page.waitForNavigation({ timeout: 5000 }).catch(() => { });

        const url = page.url();
        console.log('Current URL:', url);

        if (url.includes('/login')) {
            console.log('PASS: Redirected to login page');
        } else {
            console.error('FAIL: Did not redirect to login page. Current URL:', url);
            process.exit(1);
        }

    } catch (error) {
        console.error('Test Failed:', error);
        process.exit(1);
    } finally {
        await browser.close();
    }
})();
