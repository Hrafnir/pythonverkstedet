import { setTimeout as delay } from "node:timers/promises";
import { expect, test } from "@playwright/test";

async function runLesson(page, code) {
  await page.goto("/#learn/9");
  await page.getByRole("textbox", { name: "Skriv Python-kode" }).fill(code);
  await page.getByRole("button", { name: /Kjør kode/ }).click();
  return page.locator(".console-output");
}

test("Lær: 12 sekunders nedlasting av Matplotlib bruker ikke av kjøretiden", async ({ page }) => {
  let delayed = false;
  await page.route(/\/matplotlib-[^/]+\.whl(?:\?.*)?$/, async (route) => {
    await delay(12_000);
    delayed = true;
    await route.continue();
  });
  const output = await runLesson(page, 'import matplotlib.pyplot as plt\nplt.plot([1, 2])\nplt.show()\nprint("GRAF_OK")');
  await expect(output).toContainText(/Laster bibliotek/i);
  await expect(page.locator(".plot-card img")).toBeVisible();
  expect(delayed).toBe(true);
  await expect(output).toHaveText("GRAF_OK");
});

test("Lær: en uendelig løkke stoppes og gir løkkeråd", async ({ page }) => {
  const output = await runLesson(page, "while True:\n    pass");
  await expect(output).toContainText(/Kjører koden din/i);
  await expect(output).toContainText(/løkke/i, { timeout: 15_000 });
  await expect(page.getByRole("button", { name: /Kjør kode/ })).toBeEnabled();
});

test("Kode: hent biblioteket fra en importert hjelpefil, men la ubrukte filer ligge", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Skriv Python-kode" });
  await editor.fill('import matplotlib.pyplot as plt\nraise RuntimeError("Ubrukt fil")');
  await page.getByRole("button", { name: /^Filer/ }).click();
  for (const [name, code] of [
    ["tall.py", "import numpy as np\nsvar = np.sum([1, 2, 3])"],
    ["hjelper.py", "from tall import svar"],
    ["start.py", 'from hjelper import svar\nprint("SUM", svar)'],
  ]) {
    page.once("dialog", (dialog) => dialog.accept(name));
    await page.getByRole("button", { name: "+ Ny fil" }).click();
    await editor.fill(code);
  }
  const requests = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.getByRole("button", { name: /Kjør kode/ }).click();
  await expect(page.locator(".console-output")).toHaveText("SUM 6");
  expect(requests.some((url) => url.includes("/matplotlib-"))).toBe(false);
});
