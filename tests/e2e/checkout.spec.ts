import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env.SCREENSHOTS === '1';
const shot = async (page: Page, name: string, project: string) => {
  if (!SHOTS) return;
  await page.addStyleTag({ content: ".toasts{display:none}" });
  await page.screenshot({ path: `docs/screenshots/${project}-${name}.png`, fullPage: true });
};

test('full guest checkout with card, no card data persisted', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const p = info.project.name;

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Considered clothes');
  await page.evaluate(() => document.fonts.ready); // avoid clicking mid font-swap reflow
  await shot(page, 'shop', p);

  // filter to footwear
  // URL-driven filter state updates in a transition, so click then assert rather than check().
  await page.getByRole('checkbox', { name: 'Footwear' }).click();
  await expect(page.getByRole('checkbox', { name: 'Footwear' })).toBeChecked();
  await expect(page.getByRole('heading', { name: /2 pieces/ })).toBeVisible();
  await page.getByRole('link', { name: 'Court sneaker' }).click();

  // size required
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await expect(page.getByText('Pick a size to add this to your bag.')).toBeVisible();
  await page.getByRole('radio', { name: 'UK 8' }).check();
  await shot(page, 'product', p);
  await page.getByRole('button', { name: 'Buy now' }).click();

  // bag: qty, coupon
  await expect(page).toHaveURL(/#\/bag/);
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByTestId('bag-count')).toHaveText('2');
  await page.getByLabel('Coupon code').fill('nope');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText(/is not a valid code/)).toBeVisible();
  await page.getByRole('button', { name: 'Apply WELCOME10' }).click();
  await expect(page.getByTestId('order-total')).toHaveText('₹6,098');
  await shot(page, 'bag', p);
  await page.getByRole('button', { name: 'Continue to address' }).click();

  // address: error summary then valid
  await page.getByRole('button', { name: 'Continue to payment' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'need fixing' })).toBeVisible();
  await page.getByLabel('Email').fill('guest@example.com');
  await page.getByLabel('Full name').fill('Asha Kumar');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByLabel('PIN code').fill('05600');
  await page.getByLabel('Town or city').click();
  await expect(page.locator('#pincode-error')).toHaveText(/exactly 6 digits/);
  await page.getByLabel('PIN code').fill('560001');
  await page.getByLabel('Town or city').fill('Bengaluru');
  await page.getByLabel('House number and street').fill('12 Lavelle Road');
  await page.getByLabel('State').selectOption('Karnataka');
  await shot(page, 'address', p);
  await page.getByRole('button', { name: 'Continue to payment' }).click();

  // payment: card
  await expect(page).toHaveURL(/payment/);
  await page.getByLabel('Credit or debit card').check();
  await page.getByLabel('Card number').fill('4242424242424241');
  await page.getByLabel('Name on card').click();
  await expect(page.getByText(/has a typo/)).toBeVisible();
  await page.getByLabel('Card number').fill('4242424242424242');
  await page.getByLabel('Name on card').fill('Asha Kumar');
  await page.getByLabel('Expiry (MM/YY)').fill('1230');
  await page.getByLabel('Security code').fill('123');
  await shot(page, 'payment', p);
  await page.getByRole('button', { name: 'Review order' }).click();

  // review
  await expect(page.getByText('Visa ending 4242')).toBeVisible();
  await shot(page, 'review', p);
  await page.getByRole('button', { name: /Place order/ }).click();

  // confirmation
  const id = await page.getByTestId('order-id').textContent();
  expect(id).toMatch(/^LL-\d{6}-[2-9A-HJ-NP-Z]{6}$/);
  await shot(page, 'confirmation', p);
  await expect(page.getByTestId('bag-count')).toHaveCount(0);

  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).toContain(id!);
  expect(stored).not.toContain('4242');
  expect(stored).not.toMatch(/"cvv"|1230|12\/30/);

  await page.getByRole('link', { name: 'View order history' }).click();
  await expect(page.getByRole('link', { name: id! })).toBeVisible();
  expect(errors).toEqual([]);
});

test('bag persists, remove can be undone, wishlist and save for later work', async ({ page }) => {
  await page.goto('./#/product/p09');
  await page.getByRole('button', { name: 'Add to bag' }).click(); // one-size
  await page.goto('./#/product/p01');
  await page.getByRole('radio', { name: 'M', exact: true }).check();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await page.reload();
  await page.goto('./#/bag');
  await expect(page.getByTestId('bag-count')).toHaveText('2');

  await page.getByRole('button', { name: 'Remove' }).first().click();
  await expect(page.getByTestId('bag-count')).toHaveText('1');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByTestId('bag-count')).toHaveText('2');

  await page.getByRole('button', { name: 'Save for later' }).first().click();
  await expect(page.getByRole('heading', { name: /Saved for later/ })).toBeVisible();
  await page.getByRole('button', { name: 'Move to wishlist' }).first().click();
  await expect(page.getByRole('heading', { name: 'Your bag is empty' })).toBeVisible();
  await page.getByRole('button', { name: 'Move to bag' }).click();
  await expect(page.getByTestId('bag-count')).toHaveText('1');
});

test('UPI and COD validation; checkout guarded when bag empty', async ({ page }) => {
  await page.goto('./#/checkout/payment');
  await expect(page).toHaveURL(/#\/bag/);
  await page.goto('./#/product/p09');
  await page.getByRole('button', { name: 'Buy now' }).click();
  await page.getByRole('button', { name: 'Continue to address' }).click();
  await page.getByLabel('Email').fill('g@example.com');
  await page.getByLabel('Full name').fill('Ravi Shah');
  await page.getByLabel('Mobile number').fill('9123456789');
  await page.getByLabel('PIN code').fill('400001');
  await page.getByLabel('Town or city').fill('Mumbai');
  await page.getByLabel('House number and street').fill('4 Marine Drive');
  await page.getByLabel('State').selectOption('Maharashtra');
  await page.getByRole('button', { name: 'Continue to payment' }).click();
  await page.getByLabel('UPI ID').fill('bad');
  await page.getByRole('button', { name: 'Review order' }).click();
  await expect(page.getByText('Enter a UPI ID like name@bank.').first()).toBeVisible();
  await page.getByLabel('Cash on delivery').check();
  await expect(page.getByText('Cash on delivery fee')).toBeVisible();
  await page.getByRole('button', { name: 'Review order' }).click();
  await expect(page.getByText('Cash on delivery').first()).toBeVisible();
  await page.getByRole('button', { name: /Place order/ }).click();
  await expect(page.getByTestId('order-id')).toBeVisible();
});
