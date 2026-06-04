const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // -----------------------------
  // LOGIN
  // -----------------------------
  await page.goto('https://qa04.therapbd.net/');

  await page.fill('#loginName', 'rus-adm');
  await page.fill('#providerCode', 'RUS-NY');

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')
  ]);

  await page.fill('#password', 'therap321#');

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')
  ]);

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_cancel"]')
  ]);

  // -----------------------------
  // NAVIGATION (fixed path once)
  // -----------------------------
  await page.click('#tab_Billing');
  await page.click('a[aria-label="Search for Service Authorization"]');
  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_search"]')
  ]);
  const totalIterations = 18;

  for (let i = 1; i <= totalIterations; i++) {
  await page.fill('#dt-search-0', 'SA-RUSNY-Q86292KGUSKE5');
  await page.getByRole('row', { name: /SA-RUSNY-Q86292KGUSKE5/ }).click();
  //await page.getByText('CN 103').click();
  //await page.getByText('CN 103 ISP 5', { exact: true }).click();

  // Click "This Individual" and wait for the new page to load
  await Promise.all([
    page.waitForNavigation(),
    page.getByRole('button', { name: 'This Individual' }).click()
  ]);
  await page.fill('#authorizationNumber', '1234567890123456789012345678901234567890123456789012345678901234');

  await page.fill('#beginDate', '01/01/2020');
  await page.fill('#endDate', '05/31/2026');


  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_approve"]')
  ]);

  // Click the link containing "lister" and wait for the new page to load
// Click the exact "List" link and wait for navigation
await Promise.all([
  page.waitForNavigation(),
  page.getByRole('link', { name: 'List', exact: true }).click()
]);
// Log success exactly as requested
   console.log(`iteration ${i} completed`);
}
await page.screenshot({ path: 'sa_done.png' });

  await browser.close();
})();