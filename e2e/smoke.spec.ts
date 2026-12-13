import { expect, test } from "@playwright/test";
import { UI_STYLE_IDS } from "../lib/theme/styles";

test("welcome page loads", async ({ page }) => {
  await page.goto("/welcome");
  await expect(page).toHaveURL(/welcome/);
  await expect(page.locator("body")).toBeVisible();
});

test("login page is reachable", async ({ page }) => {
  await page.goto("/auth/login");
  await expect(page.getByLabel("Username or email")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Password" })).toBeVisible();
});

test("theme packs switch via data-theme", async ({ page }) => {
  await page.goto("/welcome");
  for (const style of UI_STYLE_IDS) {
    await page.evaluate((id) => {
      document.documentElement.dataset.theme = id;
      localStorage.setItem("ef-ui-style", id);
      window.dispatchEvent(new Event("ef-ui-style-change"));
    }, style);
    await expect(page.locator("html")).toHaveAttribute("data-theme", style);
    await expect(page.locator(".app-bg")).toBeVisible();
  }
});

test("public screens and the theme sketchbook fit common viewport sizes", async ({
  page,
}) => {
  const viewports = [320, 375, 430, 768, 1280];
  const routes = ["/welcome", "/auth/login", "/auth/register"];

  for (const route of routes) {
    await page.goto(route);
    for (const width of viewports) {
      await page.setViewportSize({ width, height: 800 });
      const measurements = await page.evaluate((styleIds) => {
        return styleIds.map((id) => {
          document.documentElement.dataset.theme = id;
          return {
            theme: id,
            documentWidth: document.documentElement.scrollWidth,
            viewportWidth: document.documentElement.clientWidth,
          };
        });
      }, UI_STYLE_IDS);

      for (const { theme, documentWidth, viewportWidth } of measurements) {
        expect(
          documentWidth,
          `${route} overflows at ${width}px with ${theme}`,
        ).toBeLessThanOrEqual(viewportWidth + 1);
      }
    }
  }

  await page.goto("/welcome");
  await page.getByRole("button", { name: "Open theme sketchbook" }).click();
  await expect(page.getByRole("button", { name: "Dismiss theme sketchbook" }))
    .toBeVisible();

  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 800 });
    const measurements = await page.evaluate((styleIds) => {
      const panel = document.querySelector('[style*="perspective"]');
      if (!panel) {
        throw new Error("Theme sketchbook panel is missing");
      }

      return styleIds.map((id) => {
        document.documentElement.dataset.theme = id;
        const rect = panel.getBoundingClientRect();
        return {
          theme: id,
          left: rect.left,
          right: rect.right,
          viewport: document.documentElement.clientWidth,
        };
      });
    }, UI_STYLE_IDS);

    for (const bounds of measurements) {
      expect(bounds.left, `theme panel left edge at ${width}px with ${bounds.theme}`)
        .toBeGreaterThanOrEqual(0);
      expect(bounds.right, `theme panel right edge at ${width}px with ${bounds.theme}`)
        .toBeLessThanOrEqual(bounds.viewport + 1);
    }
  }
});
