import { expect, test } from "@playwright/test";

async function tool(page, name) {
  await page.getByText("Flere verktøy", { exact: true }).click();
  await page.getByRole("button", { name, exact: true }).click();
}

async function newFile(page, name) {
  await page.getByRole("button", { name: /^Filer/ }).click();
  page.once("dialog", dialog => dialog.accept(name));
  await page.getByRole("button", { name: "+ Ny fil", exact: true }).click();
  await expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
}

async function newProject(page, name) {
  page.once("dialog", dialog => dialog.accept(name));
  await page.getByRole("button", { name: "+ Nytt prosjekt", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Åpent prosjekt" }).locator("option:checked")).toHaveText(name);
}

test("angre og gjenoppretting følger fil og prosjekt, også etter ny innlasting", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Skriv Python-kode" });
  const undo = page.getByRole("button", { name: "Angre byttet", exact: true });
  const files = page.locator(".project-file-tabs");
  const projects = page.getByRole("combobox", { name: "Åpent prosjekt" });
  const firstProject = await projects.inputValue();
  const fileA = await page.locator(".file-strip strong").innerText();

  await editor.fill("print(111)");
  await page.getByRole("button", { name: /^(Tutorials|Lag et program)$/ }).click();
  await page.getByRole("button", { name: /Gjett det hemmelige tallet/ }).click();
  await page.getByRole("button", { name: "Bruk stegets kode" }).click();
  await page.getByRole("button", { name: "Lukk hjelpen og gå til koden" }).click();
  await expect(editor).toHaveValue(/randint/);
  await expect(undo).toBeVisible();

  await newFile(page, "b.py");
  await editor.fill("print(222)");
  await expect(undo).toBeHidden();
  await tool(page, "Tøm kodefeltet");
  await expect(editor).toHaveValue("");
  await expect(undo).toBeVisible();

  await newProject(page, "Annet prosjekt");
  await editor.fill("print(333)");
  await expect(undo).toBeHidden();
  await projects.selectOption(firstProject);
  await page.reload();
  await expect(projects).toHaveValue(firstProject);
  await page.getByRole("button", { name: /^Filer/ }).click();
  await expect(files.getByRole("button", { name: "b.py" })).toHaveAttribute("aria-pressed", "true");
  await expect(editor).toHaveValue("");

  await files.getByRole("button", { name: fileA, exact: true }).click();
  await expect(editor).toHaveValue(/randint/);
  await tool(page, "Gjenopprett forrige utkast");
  await expect(editor).toHaveValue("print(111)");
  await undo.click();
  await expect(editor).toHaveValue(/randint/);
  await files.getByRole("button", { name: "b.py" }).click();
  await tool(page, "Gjenopprett forrige utkast");
  await expect(editor).toHaveValue("print(222)");
  await projects.selectOption({ label: "Annet prosjekt" });
  await expect(editor).toHaveValue("print(333)");
});

test("modul 10 krever ny kjøring når temperaturer.txt blir fjernet", async ({ page }) => {
  await page.goto("/#learn/10");
  await page.getByRole("button", { name: /Forutsi/ }).click();
  await page.getByRole("button", { name: "Prøv eksemplet i koden" }).click();
  await page.getByRole("button", { name: /Kjør kode/ }).click();
  await expect(page.locator(".console-output")).toContainText(/Gjennomsnitt:\s*13\b/);
  await page.locator(".lesson-step-nav").getByRole("button", { name: /Oppgave/ }).click();
  const check = page.getByRole("button", { name: "Sjekk resultatet" });
  const feedback = page.locator(".lesson-body [role='status']");
  await check.click();
  await expect(feedback).toBeVisible();
  const previousAdvice = await feedback.innerText();

  await page.getByRole("button", { name: /^Filer/ }).click();
  const remove = page.getByRole("button", { name: "Fjern temperaturer.txt" });
  await expect(remove).toBeVisible();
  await expect(page.locator(".data-file-shelf")).not.toContainText("Ingen datafiler");
  await remove.click();
  await expect(remove).toBeHidden();
  await expect(page.locator(".lesson-body")).not.toContainText(previousAdvice);
  await expect(page.locator(".stale-result-notice")).toContainText("Datafilen er endret");
  await expect(page.getByRole("button", { name: "Kopier resultat" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Kopier kode + svar" })).toBeDisabled();
  await check.click();
  await expect(feedback).toContainText(/Datafilen er endret.*Kjør på nytt/i);
  await expect(feedback).not.toContainText(previousAdvice);
});

test("grafikk og bildeeksport følger ikke med til en annen Python-fil", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Skriv Python-kode" });
  const output = page.locator(".output-panel:visible");
  const drawing = output.locator(".turtle-player");
  const save = output.getByRole("button", { name: "Lagre SVG" });
  const code = "from turtle import forward, done\nforward(100)\ndone()";
  await editor.fill(code);
  await page.getByRole("button", { name: /Kjør kode/ }).click();
  await expect(drawing).toBeVisible();
  await expect(save).toBeVisible();

  await newFile(page, "annen.py");
  await expect(drawing).toBeHidden();
  await expect(save).toBeHidden();
  // Samme kildekode i en annen fil er fortsatt ikke samme kjøring.
  await editor.fill(code);
  await expect(drawing).toBeHidden();
  await expect(save).toBeHidden();
});

test("lagret prosjektvalg skjuler ikke full lagringsplass for selve koden", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Skriv Python-kode" });
  const status = page.locator(".save-state");
  await editor.fill("print(111)");
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    window.restoreStorage = () => { Storage.prototype.setItem = setItem; };
    Storage.prototype.setItem = function (key, value) {
      if (key === "bjornsveen-python-projects") throw new DOMException("Full lagringsplass", "QuotaExceededError");
      setItem.call(this, key, value);
    };
  });
  await newProject(page, "Full lagringsplass");
  await expect(status).toContainText(/Ikke lagret/i);
  await editor.fill("print(222)");
  await tool(page, "Større kodetekst");
  await expect(status).toContainText(/Ikke lagret/i);
  await expect(editor).toHaveValue("print(222)");
  expect(await page.evaluate(() => localStorage.getItem("bjornsveen-python-projects"))).toContain("print(111)");

  await page.evaluate(() => window.restoreStorage());
  await editor.fill("print(223)");
  await expect(status).not.toContainText(/Ikke lagret/i);
  await expect(status).toContainText(/Lagret/i);
  await page.reload();
  await expect(editor).toHaveValue("print(223)");
  await page.getByRole("combobox", { name: "Åpent prosjekt" }).selectOption({ index: 0 });
  await expect(editor).toHaveValue("print(111)");
});
