import { test, expect } from '@playwright/test';

test.describe('Option 2 Inquiry Form — Email (Web3Forms) & WhatsApp Flow', () => {
  test('renders Option 2 cleanly at the root path / as well as /option-2', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('.opt2-intro-curtain')).toHaveCount(0, { timeout: 5000 });

    await expect(
      page.getByRole('heading', { level: 1, name: /The details make a home\./i })
    ).toBeVisible();
    await expect(page.locator('#services')).toBeVisible();
    await expect(page.locator('#projects')).toBeVisible();
    await expect(page.locator('#estimate')).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('validates required fields, opens structured WhatsApp chat for 919375544199, and submits Web3Forms inquiry without spamming real inbox', async ({
    page,
  }) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('BROWSER CONSOLE ERROR:', msg.text());
    });
    page.on('pageerror', (err) => {
      console.error('BROWSER PAGE ERROR:', err);
    });

    const web3formsPayloads = [];
    await page.route('https://api.web3forms.com/submit', async (route) => {
      const postData = route.request().postData();
      if (postData) {
        web3formsPayloads.push(JSON.parse(postData));
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    await page.addInitScript(() => {
      window.__openedUrls = [];
      window.open = (url, target, features) => {
        window.__openedUrls.push({ url, target, features });
        return null;
      };
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/option-2#estimate', { waitUntil: 'networkidle' });
    await expect(page.locator('.opt2-intro-curtain')).toHaveCount(0, { timeout: 5000 });

    const estimateSection = page.locator('#estimate');
    await estimateSection.scrollIntoViewIfNeeded();
    await expect(estimateSection).toBeVisible();

    const sendInquiryBtn = estimateSection.getByRole('button', { name: /Send an Inquiry/i });
    const sendWhatsAppBtn = estimateSection.getByRole('button', { name: /Send on WhatsApp/i });

    await expect(sendInquiryBtn).toBeVisible();
    await expect(sendWhatsAppBtn).toBeVisible();
    await expect(sendInquiryBtn).toHaveAttribute('data-ready', 'false');
    await expect(sendWhatsAppBtn).toHaveAttribute('data-ready', 'false');

    // 1. Clicking Send on WhatsApp while empty must trigger validation first
    await sendWhatsAppBtn.click();
    await expect(estimateSection.getByText(/Please enter your full name/i)).toBeVisible();
    await expect(estimateSection.getByLabel(/Full name/i)).toHaveAttribute('aria-invalid', 'true');
    await expect(estimateSection.getByLabel(/Email address/i)).toHaveAttribute('aria-invalid', 'true');
    await expect(estimateSection.getByLabel(/Phone or WhatsApp/i)).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    await expect(estimateSection.getByLabel(/What are you planning\?/i)).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    const openedWhileInvalid = await page.evaluate(() => window.__openedUrls.length);
    expect(openedWhileInvalid).toBe(0);

    // 2. Fill all details
    await estimateSection.getByLabel(/Full name/i).fill('Aarav Patel');
    await estimateSection.getByLabel(/Email address/i).fill('aarav@example.com');
    await estimateSection.getByLabel(/Phone or WhatsApp/i).fill('+91 98250 12345');
    await estimateSection
      .getByLabel(/What are you planning\?/i)
      .selectOption('interior-architecture');
    await estimateSection
      .getByLabel(/Any notes or floor-plan details/i)
      .fill('4BHK apartment in Rajkot, looking for full interior design.');
    await estimateSection.getByRole('checkbox').check();

    await expect(sendInquiryBtn).toHaveAttribute('data-ready', 'true');
    await expect(sendWhatsAppBtn).toHaveAttribute('data-ready', 'true');

    await sendWhatsAppBtn.screenshot({
      path: 'test-results/option2-whatsapp-btn.png',
    });

    // 3. Click Send on WhatsApp -> opens https://wa.me/919375544199?text=...
    await sendWhatsAppBtn.click();
    await expect(
      estimateSection.getByText(/Opening WhatsApp with your inquiry\./i)
    ).toBeVisible();

    const openedCalls = await page.evaluate(() => window.__openedUrls);
    expect(openedCalls).toHaveLength(1);
    const waUrl = openedCalls[0].url;
    expect(waUrl).toMatch(/^https:\/\/wa\.me\/919375544199\?text=/);
    const decodedWa = decodeURIComponent(waUrl.split('?text=')[1]);
    expect(decodedWa).toContain('Name: Aarav Patel');
    expect(decodedWa).toContain('Email: aarav@example.com');
    expect(decodedWa).toContain('Phone / WhatsApp: +91 98250 12345');
    expect(decodedWa).toContain('Project Scope: Interior Design (Full Home)');
    expect(decodedWa).toContain('Notes: 4BHK apartment in Rajkot, looking for full interior design.');

    await expect(
      estimateSection.getByRole('link', { name: /Open WhatsApp again/i })
    ).toHaveAttribute('href', waUrl);

    await expect.poll(() => web3formsPayloads.length).toBeGreaterThanOrEqual(1);
    expect(web3formsPayloads[0]).toMatchObject({
      replyto: 'aarav@example.com',
      name: 'Aarav Patel',
      email: 'aarav@example.com',
      phone: '+91 98250 12345',
      service: 'Interior Design (Full Home)',
      message: '4BHK apartment in Rajkot, looking for full interior design.',
      channel: 'whatsapp',
    });
    expect(web3formsPayloads[0].access_key).toBeTruthy();

    await page.screenshot({
      path: 'test-results/option2-inquiry-desktop.png',
      fullPage: false,
    });

    // 4. Reset form and test Send an Inquiry -> submits via Web3Forms REST API
    await estimateSection.getByRole('button', { name: /Send another note/i }).click();
    await estimateSection.getByLabel(/Full name/i).fill('Aarav Patel');
    await estimateSection.getByLabel(/Email address/i).fill('aarav@example.com');
    await estimateSection.getByLabel(/Phone or WhatsApp/i).fill('+91 98250 12345');
    await estimateSection
      .getByLabel(/What are you planning\?/i)
      .selectOption('interior-architecture');
    await estimateSection
      .getByLabel(/Any notes or floor-plan details/i)
      .fill('4BHK apartment in Rajkot, looking for full interior design.');
    await estimateSection.getByRole('checkbox').check();

    await sendInquiryBtn.click();
    await expect(
      estimateSection.getByText(/Thank you — we got your note\./i)
    ).toBeVisible();
    const refLocator = estimateSection.locator('.opt2-ref-code');
    await expect(refLocator).toHaveText(/^LUM-\d{4}-\d{4}$/);
    const renderedRef = (await refLocator.textContent())?.trim();

    await expect.poll(() => web3formsPayloads.length).toBe(2);
    expect(web3formsPayloads[1]).toMatchObject({
      replyto: 'aarav@example.com',
      name: 'Aarav Patel',
      email: 'aarav@example.com',
      phone: '+91 98250 12345',
      service: 'Interior Design (Full Home)',
      message: '4BHK apartment in Rajkot, looking for full interior design.',
      channel: 'email',
      reference_number: renderedRef,
    });
    expect(web3formsPayloads[1].access_key).toBeTruthy();

    // 5. Mobile viewport check (375x812)
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('.opt2-intro-curtain')).toHaveCount(0, { timeout: 5000 });
    await estimateSection.scrollIntoViewIfNeeded();
    await expect(sendInquiryBtn).toBeVisible();
    await expect(sendWhatsAppBtn).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(hasHorizontalOverflow).toBe(false);

    await page.screenshot({
      path: 'test-results/option2-inquiry-mobile.png',
      fullPage: false,
    });
  });
});
