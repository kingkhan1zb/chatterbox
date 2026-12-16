import { expect, test } from "@playwright/test";

test("login → post → like → comment → chat", async ({ page }) => {
  await page.goto("/login");
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /demo account/i }).click();
  await expect(page).toHaveURL("/");

  await page.getByLabel("What's happening?").fill("Hello from Playwright 👋");
  await page.getByRole("button", { name: "Post", exact: true }).click();
  await expect(page.getByText("Hello from Playwright 👋").first()).toBeVisible();

  const article = page.locator("article").filter({ hasText: "Hello from Playwright" }).first();
  const like = article.getByRole("button", { name: "Like" });
  await like.click();
  await expect(like).toHaveAttribute("aria-pressed", "true");

  await article.getByRole("button", { name: "Comment" }).click();
  await article.getByLabel("Write a reply…").fill("First comment");
  await article.getByRole("button", { name: "Send" }).click();
  await expect(article.getByText("First comment")).toBeVisible();

  await page.goto("/messages?c=conv_1");
  await page.getByLabel("Message…").fill("Hi Sara, testing chat!");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("paragraph").filter({ hasText: "Hi Sara, testing chat!" })).toBeVisible();
});
