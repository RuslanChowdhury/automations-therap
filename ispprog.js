const { chromium } = require('playwright');  // Import Playwright

(async () => {
  // Launch the Chromium browser with normal speed (no slowMo)
  const browser = await chromium.launch({ headless: false });  // Set headless to false for visual debugging
  const page = await browser.newPage();

  // -----------------------------
  // LOGIN
  // -----------------------------
  await page.goto('https://suite2-imon.therapdev.net/');

  await page.fill('#loginName', 'jubayer');
  await page.fill('#providerCode', 'ABH-PA');

  // Wait for navigation after clicking the continue button
  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')  // Click continue button
  ]);

  await page.fill('#password', 'Therap321#');

  // Wait for navigation after clicking login
  await Promise.all([
    page.waitForNavigation(),
    page.click('input[name="_action_submit"]')  // Click login button
  ]);

  // -----------------------------
  // NAVIGATION
  // -----------------------------
  await page.waitForSelector('#tab_Individual');  // Ensure the Individual tab is visible
  await page.click('#tab_Individual');  // Click the "Individual" tab

  // -----------------------------
  // CLICK 'NEW' FOR ISP PROGRAM
  // -----------------------------
  await page.waitForSelector('a[aria-label="New for ISP Program"]');  // Wait for the 'New' link
  await page.click('a[aria-label="New for ISP Program"]');  // Click the 'New' link for ISP Program

  // -----------------------------
  // LOOP FOR CREATING ISP PROGRAMS (50 iterations)
  // -----------------------------
  for (let i = 152; i <= 501; i++) {
    const programName = `CN 100 ISP ${i}`;  // Increment ISP Program name with each iteration

    console.log(`Creating ISP Program: ${programName}`);  // Log current program name

    // -----------------------------
    // STEP 4: SELECT THE PROGRAM (Program-236643)
    // -----------------------------
    await page.waitForSelector('table#programList');  // Ensure the program table is loaded
    await page.click('text=Program-236643');  // Click the program "Program-236643" by its text content

    // -----------------------------
    // STEP 5: SELECT INDIVIDUAL (CN 100)
    // -----------------------------
    await page.waitForSelector('table#clientList');  // Wait for the individual list table to load
    await page.click('text=CN 100');  // Select the individual "CN 100" by its text content

    // -----------------------------
    // STEP 6: ENTER ISP PROGRAM NAME AND START DATE
    // -----------------------------
    await page.waitForSelector('#isp\\.programName');
    await page.fill('#isp\\.programName', programName);  // Enter ISP Program Name

    await page.waitForSelector('#isp\\.createDate');
    await page.fill('#isp\\.createDate', '01/01/2020');  // Enter Start Date

    // -----------------------------
    // STEP 7: SELECT MAXIMUM NUMBER OF TIMES A DAY (50)
    // -----------------------------
    await page.waitForSelector('#isp\\.maxNumberOfTimes');
    await page.selectOption('#isp\\.maxNumberOfTimes', { value: '50' });  // Select the value "50" from the dropdown

    // -----------------------------
    // STEP 8: SELECT "YES" FOR BEGIN TIME/END TIME REQUIRED AND "NONE" FOR LOCATION
    // -----------------------------
    await page.waitForSelector('#isp\\.durationRequired');
    await page.selectOption('#isp\\.durationRequired', { value: '1' });  // Select "Yes"

    await page.waitForSelector('#isp\\.locationOption');
    await page.selectOption('#isp\\.locationOption', { value: '3' });  // Select "None"

    // -----------------------------
    // STEP 9: PRESS THE APPROVE BUTTON
    // -----------------------------
    await page.waitForSelector('input[name="_action_approve"]');  // Wait for the approve button
    await page.click('input[name="_action_approve"]');  // Click the approve button

    // -----------------------------
    // STEP 10: PRESS YES IN THE POPUP
    // -----------------------------
    await page.waitForSelector('button.btn-prompt-yes');  // Wait for the "Yes" button in the popup
    await page.click('button.btn-prompt-yes');  // Click the "Yes" button to confirm

    // -----------------------------
    // STEP 11: PRESS "ENTER DATA FOR THIS ISP PROGRAM"
    // -----------------------------
    await page.waitForSelector('a[href*="dateSelect"]');  // Wait for the "Enter data for this ISP Program" link
    await page.click('a[href*="dateSelect"]');  // Click the "Enter data for this ISP Program" link

    // -----------------------------
    // STEP 12: PRESS THE "ACKNOWLEDGE" BUTTON
    // -----------------------------
    await page.waitForSelector('input[name="_action_acknowledge"]');  // Wait for the acknowledge button
    await page.click('input[name="_action_acknowledge"]');  // Click the acknowledge button

    // -----------------------------
    // STEP 13: PRESS YES IN THE ACKNOWLEDGE POPUP
    // -----------------------------
    await page.waitForSelector('button.btn-prompt-yes');  // Wait for the "Yes" button in the popup
    await page.click('button.btn-prompt-yes');  // Click the "Yes" button to confirm

    // -----------------------------
    // STEP 14: PRESS HOME PAGE BUTTON
    // -----------------------------
    await page.waitForSelector('#dashboard-link');  // Wait for the HomePage button
    await page.click('#dashboard-link');  // Click the HomePage button

    // -----------------------------
    // STEP 15: CLICK 'NEW' AGAIN FOR ISP PROGRAM
    // -----------------------------
    // Wait for the 'New' link under ISP Program section and click it again
    await page.waitForSelector('a[aria-label="New for ISP Program"]');  // Wait for the 'New' link
    await page.click('a[aria-label="New for ISP Program"]');  // Click the 'New' link for ISP Program again
  }

  // Close the browser after completing all iterations
  await browser.close();
})();