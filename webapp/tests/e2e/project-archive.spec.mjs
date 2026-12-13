import { expect, test } from "@playwright/test";

const editor = page => page.getByRole("textbox", { name: "Skriv Python-kode" });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const projectInput = page => page.locator('input[type="file"][accept*=".skolepython"]');

async function openFiles(page, url) {
  await page.goto(url);
  await page.getByRole("button", { name: /^Filer/ }).click();
}

async function addFile(page, name, code) {
  page.once("dialog", dialog => dialog.accept(name));
  await button(page, "+ Ny fil").click();
  await expect(button(page, name)).toHaveAttribute("aria-pressed", "true");
  await editor(page).fill(code);
}

async function checkResult(page) {
  await page.getByRole("button", { name: /Kjør kode/ }).click();
  await expect(page.locator(".console-output")).toHaveText("Bjørnsveen: 42");
}

test("to Python-filer og en CSV gir samme resultat i en ny profil", async ({ page, browser }, testInfo) => {
  const helper = 'def summer(filnavn):\n    with open(filnavn, encoding="utf-8") as fil:\n        return sum(int(rad.split(";")[1]) for rad in fil)';
  const main = 'from hjelper import summer\nprint("Bjørnsveen:", summer("Vår måling.csv"))';
  await openFiles(page, "/");
  await projectInput(page).setInputFiles({
    name: "hjelper.py", mimeType: "text/x-python", buffer: Buffer.from(helper),
  });
  await expect(editor(page)).toHaveValue(helper);
  await addFile(page, "Vis måling.py", main);
  await page.locator('.data-file-shelf input[type="file"]').setInputFiles({
    name: "Vår måling.csv", mimeType: "text/csv", buffer: Buffer.from("første;17\nandre;25\n"),
  });
  await expect(button(page, "Fjern Vår måling.csv")).toBeVisible();
  await checkResult(page);

  const download = page.waitForEvent("download");
  await button(page, "Last ned hele prosjektet").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("hjelper.skolepython");
  const path = testInfo.outputPath(file.suggestedFilename());
  await file.saveAs(path);

  const profile = await browser.newContext();
  try {
    const copy = await profile.newPage();
    await openFiles(copy, page.url());
    await expect(editor(copy)).toHaveValue("");
    await projectInput(copy).setInputFiles(path);
    await expect(copy.getByLabel("Åpent prosjekt").locator("option:checked")).toHaveText("hjelper");
    await expect(button(copy, "Vis måling.py")).toHaveAttribute("aria-pressed", "true");
    await expect(editor(copy)).toHaveValue(main);
    await expect(button(copy, "Fjern Vår måling.csv")).toBeVisible();
    await expect(copy.locator(".console-output")).toContainText("Åpnet en kopi");
    await checkResult(copy);
    await button(copy, "hjelper.py").click();
    await expect(editor(copy)).toHaveValue(helper);
  } finally {
    await profile.close();
  }
});

test("Mac: en ny fil får eget lagringsmål og den første beholder sitt", async ({ page }) => {
  await page.addInitScript(() => {
    window.projectSaves = [];
    window.bjornsveenDesktop = {
      isDesktop: true,
      async openProject() {
        return { name: "A", filePath: "/tmp/A.py", code: "print(111)" };
      },
      async saveProject(payload) {
        window.projectSaves.push(payload);
        return { name: payload.name, filePath: payload.filePath ?? `/tmp/ny-${payload.name}.py` };
      },
    };
  });
  await openFiles(page, "/");
  await button(page, "Åpne fra Mac").click();
  await expect(editor(page)).toHaveValue("print(111)");
  await addFile(page, "B.py", "print(222)");
  const save = button(page, "Lagre på Mac");
  await save.click();
  await expect(page.locator(".workspace-files")).toContainText("/tmp/ny-B.py");
  await button(page, "A.py").click();
  await expect(page.locator(".workspace-files")).toContainText("/tmp/A.py");
  await save.click();
  await button(page, "B.py").click();
  await save.click();
  await button(page, "Lagre som …").click();
  expect(await page.evaluate(() => window.projectSaves)).toEqual([
    { name: "B", code: "print(222)", filePath: undefined },
    { name: "A", code: "print(111)", filePath: "/tmp/A.py" },
    { name: "B", code: "print(222)", filePath: "/tmp/ny-B.py" },
    { name: "B", code: "print(222)", filePath: undefined },
  ]);
});
