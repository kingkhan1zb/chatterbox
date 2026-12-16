import { test } from "@playwright/test";

const sizes = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

for (const size of sizes) {
  test(`screenshots ${size.name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
    await page.goto("/login");
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: /demo account/i }).click();
    await page.waitForURL("/");
    await page.waitForTimeout(700);
    await page.screenshot({ path: `shots/feed-${size.name}.png` });

    await page.goto("/explore");
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/explore-${size.name}.png` });

    await page.goto("/messages?c=conv_1");
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/messages-${size.name}.png` });

    await page.goto("/profile/sara");
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/profile-${size.name}.png` });

    await page.goto("/notifications");
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/notifications-${size.name}.png` });
    await page.close();
  });
}
