const { chromium } = require('playwright');

// -----------------------------
// TIME FORMATTER
// -----------------------------

function formatTime(hours, minutes) {
  const ampm = hours >= 12 ? 'pm' : 'am';

  const h = ((hours + 11) % 12) + 1;

  const hourStr = String(h).padStart(2, '0');
  const minStr = String(minutes).padStart(2, '0');

  return `${hourStr}:${minStr} ${ampm}`;  // Corrected line with template literal
}

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // -----------------------------
  // LOGIN
  // -----------------------------
  await page.goto('https://billing.therapdev.net/');

  await page.fill('#loginName', 'istiak');
  await page.fill('#providerCode', 'ISTLP-NY');

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')  // Click continue button
  ]);

  await page.fill('#password', 'therap321#');

  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')  // Click login button
  ]);

  // -----------------------------
  // AGREE TO CONTRACT
  // -----------------------------
//   await Promise.all([
//     page.waitForNavigation(),
//     page.click('input[name="_action_agree"]')  // Click Agree button
//   ]);

  // -----------------------------
  // CANCEL MODAL
  // -----------------------------
  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_cancel"]')  // Click Cancel button
  ]);

  // -----------------------------
  // NAVIGATION TO ISP DATA
  // -----------------------------
  await page.click('#tab_Individual');
  await page.click('a[aria-label="New for ISP Data"]');
 // await page.getByRole('combobox', { name: /Select number of records per page/ }).selectOption({ label: '100' });
  await page.getByRole('row', { name: /P-02/ }).click();
  //await page.getByRole('combobox', { name: /Select number of records per page/ }).selectOption({ label: '100' });
  await page.getByText('Ind 2').click();
  await page.getByText('ISP-ISTLPNY-Q7E2BRK3ZMULF', { exact: true }).click();

  // -----------------------------
  // LOOP SETTINGS
  // -----------------------------
  let hours = 0;
  let minutes = 0;

  const totalIterations = 2;
  const totalDays = 30;
  let currentDate = new Date('03/01/2026');  // Start with 04/01/2026

  for (let day = 0; day < totalDays; day++) {
    const formattedDate = `${currentDate.getMonth() + 1}/${currentDate.getDate()}/${currentDate.getFullYear()}`;
    
    // Reset time to 12:00 AM at the start of each new day
    hours = 0;
    minutes = 0;

    for (let i = 1; i <= totalIterations; i++) {
      const beginTime = formatTime(hours, minutes);

      minutes += 15;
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

      await page.fill('#ispData\\.dataCollectionDate', formattedDate);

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
      
      // Select location
     // await page.selectOption('#ispData\\.location', '16039');
      //await page.click('#ispData\\.groupCount1');  // Select the radio button with value "1"
      await page.click(`#ispData\\.groupCount${[1, 4][((i-1) % 2)]}`);
     // await page.fill('#ispData\\.comments', 'ABC');  // Fill the textarea with 'ABC'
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

    // Increment the date by one day
    currentDate.setDate(currentDate.getDate() + 1);
  }

  await page.screenshot({ path: 'isp_done.png' });

  await browser.close();
})();
