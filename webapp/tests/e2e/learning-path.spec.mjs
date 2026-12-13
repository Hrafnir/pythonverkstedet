import {test,expect} from "@playwright/test";

test("Oppgave og kode deler skjermen, og smal visning bevarer plass og utkast",async({page})=>{
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/#learn/1");
  await page.locator(".lesson-step-nav").getByRole("button",{name:/Oppgave/}).click();
  const body=page.locator(".lesson-body");
  const editor=page.getByRole("textbox",{name:"Skriv Python-kode"});
  await expect(page.getByLabel("Velg kontrolltilfelle")).toBeInViewport();
  await expect(editor).toBeInViewport();
  await expect(body).toHaveCSS("font-size","16px");
  expect(await body.evaluate(el=>el.clientHeight)).toBeGreaterThan(320);
  const tabs=await page.locator(".lab-tabs button").evaluateAll(items=>items.map(el=>el.getBoundingClientRect().toJSON()));
  expect(tabs.length).toBe(3);
  for(const [i,tab] of tabs.entries())for(const other of tabs.slice(i+1)){
    expect(tab.right<=other.left||tab.bottom<=other.top).toBe(true);
  }
  const draft='print("'+"a".repeat(110)+'")';
  await editor.fill(draft);
  await page.getByLabel("Appmeny").click();
  await page.locator(".header-actions").getByText("Storskjerm",{exact:true}).click();
  await expect(body).toHaveCSS("font-size","20px");
  for(const [width,height] of [[1024,768],[390,844]]){
    await page.setViewportSize({width,height});
    const tabs=page.locator(".workspace-tabs");
    const open=name=>tabs.getByRole("button",{name,exact:true}).click();
    await open("Oppgave");
    await body.evaluate(el=>el.scrollTop=80);
    const before=await body.evaluate(el=>el.scrollTop);
    expect(before).toBeGreaterThan(0);
    await open("Kode");
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue(draft);
    expect(await editor.evaluate(el=>{el.scrollLeft=90;return el.scrollLeft;})).toBeGreaterThan(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await open("Oppgave");
    expect(await body.evaluate(el=>el.scrollTop)).toBe(before);
  }
});

test("rabatt: forutsi, forklar, prøv kontrolltilfellet og behold tre uavhengige utkast",async({page})=>{
  await page.goto("/#learn/1");
  const button=name=>page.getByRole("button",{name,exact:true});
  const step=name=>page.locator(".lesson-step-nav").getByRole("button",{name}).click();
  const editor=page.getByRole("textbox",{name:"Skriv Python-kode"});
  await step(/Forutsi/);
  await expect(page.locator(".lesson-body table")).toBeHidden();
  await page.getByLabel("Min forutsigelse").fill("Jeg tror 600 kr fordi en firedel går bort.");
  await page.getByText("Vis forklaring og sportabell").click();
  await expect(page.locator(".lesson-body table")).toContainText("600.0");
  await step(/Forklar/);
  await expect(page.locator(".lesson-body")).toContainText("en firedel går bort");
  const own="pris = 500\nrabatt = 0.20\nprint(pris * (1 - rabatt))";
  await editor.fill(own);
  await step(/Oppgave/);
  await page.getByLabel("Velg kontrolltilfelle").selectOption("1");
  await button("Kjør kode").click();
  await expect(page.locator(".console-output")).toContainText("400.0");
  await button("Sjekk resultatet").click();
  await expect(page.locator(".lesson-body [role=status]")).toContainText("stemmer");
  await button("Eksempelkode").click();
  await expect(editor).toHaveValue(/0.25/);
  await button("Løsningsforslag").click();
  await expect(editor).toHaveValue(/0.30/);
  await editor.fill("print(777)");
  await button("Skriv selv").click();
  await expect(editor).toHaveValue(own);
  await page.reload();
  await expect(editor).toHaveValue(own);
  await button("Løsningsforslag").click();
  await expect(editor).toHaveValue("print(777)");
  await step(/Prøv/);
  await button("Prøv koden").click();
  await expect(button("Eksempelkode")).toHaveAttribute("aria-pressed","true");
  await button("Løsningsforslag").click();
  await expect(editor).toHaveValue("print(777)");
  await button("Skriv selv").click();
  await button("Prøv eksemplet i koden").click();
  await expect(editor).toHaveValue(/0.25/);
  await button("Skriv selv").click();
  await expect(editor).toHaveValue(own);
  await step(/Overfør/);
  await expect(page.locator(".lesson-body")).toContainText("frakt");
  await button("Prøv en utfordring →").click();
  await expect(page).toHaveURL(/#challenge\/discount/);
});

test("Lærer- og elevhefte har ulik vurderingsstøtte og samme rekkefølge",async({page})=>{
  await page.addInitScript(()=>{window.print=()=>{};});
  await page.goto("/#teacher");
  const print=page.locator(".course-print");
  const menu=page.getByLabel("Appmeny");
  for(const teacher of [false,true]){
    await menu.click();
    await page.getByRole("button",{name:teacher?"Skriv ut lærerhefte":"Skriv ut elevhefte",exact:true}).click();
    await expect(print.locator("article")).toHaveCount(10);
    if(teacher)await expect(print).toContainText("Løsningsforslag");
    else await expect(print).not.toContainText("Løsningsforslag");
  }
});
