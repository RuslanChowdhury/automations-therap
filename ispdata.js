const { chromium } = require('playwright');

// -----------------------------
// TIME FORMATTER
// -----------------------------
function formatTime(hours, minutes) {
  const ampm = hours >= 12 ? 'pm' : 'am';

  const h = ((hours + 11) % 12) + 1;

  const hourStr = String(h).padStart(2, '0');
  const minStr = String(minutes).padStart(2, '0');

  return `${hourStr}:${minStr} ${ampm}`;
}

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // -----------------------------
  // LOGIN
  // -----------------------------
  await page.goto('https://billing.therapdev.net/');

  await page.fill('#loginName', 'tanzina');
  await page.fill('#providerCode', 'PEOPLE-NY');

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')
  ]);

  await page.fill('#password', 'Therap321#');

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')
  ]);

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_agree"]')
  ]);
  //Write popup yes here



  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_cancel"]')
  ]);
  // -----------------------------
  // NAVIGATION (fixed path once)
  // -----------------------------
  await page.click('#tab_Individual');
  await page.click('a[aria-label="New for ISP Data"]');

  await page.getByRole('row', { name: /Program-130295/ }).click();
  await page.getByText('Dana').click();
  await page.getByText('Program Name-13675363', { exact: true }).click();

  // -----------------------------
  // LOOP SETTINGS
  // -----------------------------
  let hours = 0;
  let minutes = 0;

  const totalIterations = 5;

  for (let i = 1; i <= totalIterations; i++) {

    const beginTime = formatTime(hours, minutes);

    minutes += 20;
    if (minutes >= 60) {
      minutes -= 60;
      hours += 1;
    }

    const endTime = formatTime(hours, minutes);

    console.log(`Iteration ${i}: ${beginTime} → ${endTime}`);

    // -----------------------------
    // 🔥 IMPORTANT FIX: DATE INSIDE LOOP
    // -----------------------------
    await page.waitForSelector('#ispData\\.dataCollectionDate', {
      state: 'visible',
      timeout: 60000
    });

    await page.fill('#ispData\\.dataCollectionDate', '04/01/2026');

    // go next
    await Promise.all([
      page.waitForLoadState('networkidle'),
      page.click('input[name="_action_next"]')
    ]);

    // -----------------------------
    // FILL TIMES
    // -----------------------------
    await page.waitForSelector('#ispData\\.tmpBeginTimeStr', {
      state: 'visible',
      timeout: 60000
    });

    await page.fill('#ispData\\.tmpBeginTimeStr', beginTime);
    await page.fill('#ispData\\.tmpEndTimeStr', endTime);

    await page.check('#ispData\\.billable1');

    // -----------------------------
    // SUBMIT
    // -----------------------------
    await Promise.all([
      page.waitForLoadState('networkidle'),
      page.click('input[name="_action_save"]')
    ]);

    // -----------------------------
    // RESET FLOW FOR NEXT LOOP
    // -----------------------------
    await page.waitForSelector('a[href*="dateSelect"]', {
      timeout: 60000
    });

    await page.click('a[href*="dateSelect"]');
  }

  await page.screenshot({ path: 'isp_done.png' });

  await browser.close();
})();