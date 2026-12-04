const { test, expect } = require('@playwright/test');

test('UI-01: Application loads successfully',
    async ({ page }) => {
        const response = await page.goto('/');

        expect(response.status()).toBe(200);
        await expect(page.locator('body')).toBeVisible();
    }
);

