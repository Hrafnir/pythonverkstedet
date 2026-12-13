import { pythonCodeOnly } from "./pythonSource.ts";

export type Method = {
  description: string;
  signs: RegExp[];
  avoid?: RegExp;
  advice?: { sign: RegExp; text: string };
};

// null means that the output cannot be interpreted unambiguously.
type Verdict = boolean | null | "last-row";
export type PracticeCase = {
  change: string;
  expect: string;
  why?: string;
  compare?: (text: string) => Verdict;
  tip?: string;
};

const format = (value: number) => value.toLocaleString("nb-NO", { maximumFractionDigits: 2 });
const lastLine = (text: string) => text.split("\n").at(-1) ?? "";

// Keep the complete token, sign and unit together. A space separates thousands
// only in groups of three; a newline always starts a new output row.
function numbers(text: string) {
  const numeric = /[+-]?(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)|\d+)(?:[.,]\d+)?(?:e[+-]?\d+)?/gi;
  return Array.from(text.matchAll(numeric), match => ({
    value: Number(match[0].replace(/\s/g, "").replace(",", ".")),
    before: text.slice(Math.max(0, match.index - 50), match.index).trimEnd(),
    after: text.slice(match.index + match[0].length, match.index + match[0].length + 40).trimStart(),
  }));
}

type Token = ReturnType<typeof numbers>[number];
const unique = (values: Token[]) => values.length === 1 ? values[0] : undefined;
const money = (n: Token) => /^(?:kr(?:oner)?|nok)\b/.test(n.after);
const payment = (n: Token) => /(?:betal(?:er|e)?|total(?:pris(?:en)?)?|til sammen|(?:ny|nye) pris(?:en)?|sluttpris(?:en)?|koster|til betaling)\s*(?:er|blir|:|=)?$/.test(n.before);
const saved = (n: Token) => /(?:spar(?:er|t|te)?|rabatt(?:en|beløp(?:et)?)?)\s*(?:er|blir|:|=)?$/.test(n.before);
const year = (n: Token) => /^(?:år|aar)(?!\p{L})/u.test(n.after) ||
  (!money(n) && /(?:^|\s)(?:år|aar)\s*[:=]?$/.test(n.before));
const rounded = (value: number, expected: number) => Math.abs(value - expected) < 0.005;
const sequence = (values: number[], expected: number[]) =>
  values.length === expected.length && values.every((value, i) => value === expected[i]);

function amount(change: string, expected: number, unit = ""): PracticeCase {
  return {
    change, expect: `${format(expected)} ${unit}`.trim(),
    compare(text) {
      const all = numbers(text);
      if (unit === "kr" && all.filter(money).length > 1 && !all.some(saved)) return null;
      const result = unit === "kr"
        ? unique(all.filter(payment)) ?? unique(all.filter(money)) ?? unique(all)
        : unit === "cm" ? unique(all.filter(n => /^cm\b/.test(n.after))) ?? unique(all)
        : unique(numbers(lastLine(text)));
      if (!result || saved(result) || /(?:\bikke\b|\bfeil\b|-\s*)$/.test(result.before)) return null;
      if (unit && !money(result) && /^(?:%|cm\b|kg\b|m\b|år)/.test(result.after) && !result.after.startsWith(unit)) return false;
      if (unit === "cm" && money(result)) return false;
      return result.value === expected;
    },
    tip: unit ? `Skriv hva svaret betyr, med ${unit} som enhet.` : "Forklar hvordan du fant den største verdien.",
  };
}

// The same inputs generate the displayed control answer and its comparator.
// Nothing in these checks runs the student's program again.
export const cases = {
  amount,
  manual(change: string, expect: string): PracticeCase {
    return { change, expect };
  },
  parity(value: number): PracticeCase {
    const even = value % 2 === 0;
    return {
      change: `tall = ${value}`, expect: `${value} er et ${even ? "partall" : "oddetall"}`,
      compare(text) {
        const kinds = text.match(/\b(?:par|odde)tall\b/g);
        if (kinds?.length !== 1 || /\bikke\b/.test(text)) return null;
        return kinds[0] === (even ? "partall" : "oddetall") && numbers(text).every(n => n.value === value);
      },
    };
  },
  age(name: string, age: number): PracticeCase {
    return {
      change: `Navn: ${name}, alder: ${age}`, expect: `${name} er ${age + 5} år om fem år`,
      compare(text) {
        const line = lastLine(text);
        const ageResult = unique(numbers(line).filter(n => !/om$/.test(n.before)));
        if (!ageResult) return null;
        return line.split(/[^\p{L}]+/u).includes(name.toLowerCase()) && ageResult.value === age + 5;
      },
    };
  },
  ticket(age: number): PracticeCase {
    const price = age < 12 ? 60 : age < 18 ? 90 : 140;
    return {
      change: `alder = ${age}`, expect: `${age} år: ${price} kr`,
      compare(text) {
        const all = numbers(text);
        const ages = all.filter(year);
        if (ages.some(n => n.value !== age)) return false;
        const cost = unique(all.filter(n => !ages.includes(n)));
        return cost ? cost.value === price && !cost.after.startsWith("%") : null;
      },
    };
  },
  table(factor: number): PracticeCase {
    const products = Array.from({ length: 10 }, (_, i) => (i + 1) * factor);
    return {
      change: `gangen = ${factor}`, expect: `Produkter i rekkefølge: ${products.join(", ")}`,
      compare(text) {
        const rows = text.split("\n").map(row => numbers(row).map(n => n.value)).filter(row => row.length);
        const matches = (row: number[], i: number) =>
          sequence(row, [i + 1, factor, products[i]]) || sequence(row, [factor, i + 1, products[i]]);
        if (!rows.length) return null;
        if (rows.length === 1 && matches(rows[0], 9)) return "last-row";
        if (rows.length === 1 || rows.every(row => row.length === 1)) return sequence(rows.flat(), products);
        return rows.length === 10 && rows.every(matches);
      },
    };
  },
  average(values: number[]): PracticeCase {
    const mean = values.reduce((sum, n) => sum + n) / values.length;
    const above = values.filter(n => n > mean).length;
    return {
      change: `[${values.join(", ")}]`, expect: `Gjennomsnitt ${format(mean)}, ${above} over`,
      compare(text) {
        const all = numbers(text);
        if (all.length !== 2) return null;
        const reverse = /^målinger|^over\b/.test(all[0].after) || /\bover\s*[:=]?$/.test(all[0].before);
        const [avg, count] = reverse ? all.reverse() : all;
        return rounded(avg.value, mean) && count.value === above;
      },
    };
  },
  vowels(input: string): PracticeCase {
    const count = input.match(/[aeiouyæøå]/gi)?.length ?? 0;
    return { ...amount(input, count), expect: `${count} vokaler`, tip: "Husk at y, æ, ø og å også er vokaler." };
  },
  triangle(change: string, right: boolean | null, kind?: string, deviation?: number): PracticeCase {
    const conclusion = right === null ? "Ikke en gyldig trekant" : (kind ? kind + " og " : "") + (right ? "" : "ikke ") + "rettvinklet";
    return {
      change, expect: conclusion + (deviation === undefined ? "" : `, avvik ${format(deviation)}`),
      compare(text) {
        const invalid = /(?:ikke|ingen|ugyldig)(?: danne)?(?: en)?(?: gyldig)? trekant|trekant[^.\n]{0,15}ugyldig/.test(text);
        if (right === null) return invalid && !/rettvinklet/.test(text);
        if (invalid) return false;
        const angles = text.match(/\brettvinkl(?:et|a)\b/g);
        if (angles?.length !== 1) return null;
        const denied = /\bikke\b[^.\n]{0,35}rettvinkl/.test(text);
        if (denied === right) return false;
        if (kind) {
          const kinds = text.match(/\b(?:likesidet|uliksidet|likebeint|likebent)\b/g);
          if (kinds?.length !== 1 || kinds[0].replace("likebent", "likebeint") !== kind) return false;
        }
        const gaps = numbers(text).filter(n => /(?:avvik|forskjell)(?:et|en)?\s*(?:er|:|=)?$/.test(n.before));
        return deviation === undefined || gaps.every(n => rounded(n.value, deviation));
      },
    };
  },
  prime(value: number, divisor?: number): PracticeCase {
    const prime = value >= 2 && !divisor;
    return {
      change: `tall = ${value}`, expect: value + (prime ? " er et primtall" : " er ikke et primtall") + (divisor ? `. En divisor er ${divisor}.` : ""),
      compare(text) {
        if (text.match(/\bprimtall\b/g)?.length !== 1) return null;
        const negative = /\bikke\b[^.\n]{0,20}primtall/.test(text);
        const all = numbers(text);
        if (negative === prime || (all.length && all[0].value !== value)) return false;
        if (divisor) return all.length < 2 ? null : all.slice(1).every(n => n.value > 1 && n.value < value && value % n.value === 0);
        return true;
      },
    };
  },
  cipher(change: string, expect: string): PracticeCase {
    return { change, expect, compare: text => lastLine(text).split(/:\s*|\ber\s+/).at(-1)?.replace(/[.«»"']/g, "") === expect };
  },
  years(change: string, years: number, balance?: number): PracticeCase {
    return {
      change, expect: `År ${years}` + (balance === undefined ? "" : `, saldo ${format(balance)} kr`),
      compare(text) {
        const all = numbers(balance === undefined ? lastLine(text) : text);
        const time = unique(all.filter(year));
        if (balance === undefined) {
          const result = time ?? unique(all);
          return result && !money(result) ? result.value === years : null;
        }
        if (all.length !== 2) return null;
        if (all.every(year) || all.every(money)) return null;
        const sum = unique(all.filter(n => money(n) || /saldo(?:en)?\s*(?:er|:|=)?$/.test(n.before)));
        const actualYear = time ?? all.find(n => n !== sum);
        const actualBalance = sum ?? all.find(n => n !== actualYear);
        if (!actualYear || !actualBalance || actualYear === actualBalance) return null;
        return actualYear.value === years && rounded(actualBalance.value, balance);
      },
      tip: balance === undefined ? "Kontroller om likhet er nok for å stoppe." : "Skriv år og saldo hver for seg. Husk at lik saldo ikke betyr at målet er passert.",
    };
  },
  discount(price: number, percent: number, why: string): PracticeCase {
    const saving = price * percent / 100;
    return {
      change: `Pris ${format(price)} kr, rabatt ${percent} %`, why,
      expect: `Du sparer ${format(saving)} kr og betaler ${format(price - saving)} kr`,
      compare(text) {
        const all = numbers(text);
        const amounts = all.filter(money).length === 2 ? all.filter(money) : all;
        if (amounts.length !== 2) return null;
        const savings = unique(amounts.filter(saved));
        const cost = unique(amounts.filter(payment));
        if ((savings && cost === savings) || amounts.every(saved) || amounts.every(payment)) return null;
        const reverse = savings === amounts[1] || cost === amounts[0];
        const [off, total] = reverse ? amounts.reverse() : amounts;
        return off.value === saving && total.value === price - saving;
      },
      tip: "Vis hva kunden sparer og hva som skal betales, hver for seg.",
    };
  },
  taxi(km: number): PracticeCase {
    const cost = 85 + 17 * km;
    return {
      change: `km = ${km}`, expect: `${cost} kr`, why: `85 + 17 · ${km} = ${cost}.`,
      compare(text) {
        const all = numbers(text);
        const distances = all.filter(n => /^km\b/.test(n.after));
        if (!distances.length) return unique(all)?.value === cost;
        const distance = unique(distances.filter(n => n.value === km));
        if (!distance) return null;
        const row = all[all.indexOf(distance) + 1];
        return row && !/^km\b/.test(row.after) ? row.value === cost : null;
      },
    };
  },
  outlier(values: number[]): PracticeCase {
    const mean = values.reduce((s, n) => s + n) / values.length;
    const outliers = values.filter(n => Math.abs(n - mean) > 20);
    return {
      change: `[${values.join(", ")}]`,
      expect: `Gjennomsnitt ${format(mean)} cm. ` + (outliers.length ? `Mulig avvik: ${outliers.join(", ")} cm` : "Ingen mulige avvik."),
      compare(text) {
        const all = numbers(text);
        if (!all.length) return null;
        if (outliers.length && /ingen.*avvik/.test(text)) return false;
        return rounded(all[0].value, mean) && sequence(all.slice(1).map(n => n.value), outliers);
      },
    };
  },
  tickets(total: number, income: number): PracticeCase {
    const adults = (income - 90 * total) / (150 - 90);
    const children = total - adults;
    return {
      change: `${total} billetter og ${format(income)} kr`, expect: `${adults} voksne og ${children} barn`,
      why: `150 · ${adults} + 90 · ${children} = ${format(income)}.`,
      compare(text) {
        const all = numbers(text).filter(n => !/^kandidat/.test(n.after));
        const a = unique(all.filter(n => /^voks/.test(n.after) || /voks\w*\s*[:=]$/.test(n.before)));
        const b = unique(all.filter(n => /^barn/.test(n.after) || /barn\w*\s*[:=]$/.test(n.before)));
        if (!a || !b || a === b) return null;
        return a.value === adults && b.value === children;
      },
      tip: "Skill mellom antall voksne, barn og undersøkte kandidater.",
    };
  },
  water(minutes: number): PracticeCase {
    const model = 900 - 65 * minutes;
    const volume = Math.max(0, model);
    const firstNegative = model < 0 && model + 65 >= 0;
    return {
      change: `t = ${minutes}`, expect: `${volume} liter` + (firstNegative ? `, opprinnelig modell ${model} liter` : ""),
      compare(text) {
        const all = numbers(text);
        const rows = all.filter(n => n.value === minutes && /^(?:min|minutt(?:er)?)\b/.test(n.after));
        const measured = rows.length ? all[all.indexOf(rows[0]) + 1] : all[0];
        if (!measured) return null;
        if (measured.value !== volume) return false;
        if (!firstNegative) return true;
        // The original program only reports the first negative model value.
        const original = rows.length > 1 ? all[all.indexOf(rows[1]) + 1] : all[all.indexOf(measured) + 1];
        if (!original || /^min/.test(original.after)) return null;
        return original.value === model;
      },
    };
  },
};

export function assessPractice(item: PracticeCase | undefined, method: Method, code: string, output: string, question: string) {
  if (!item) return ["○ Velg et kontrolltilfelle før du sjekker svaret."];
  const text = output.trim().toLocaleLowerCase("nb").replace(/−/g, "-");
  const source = pythonCodeOnly(code);
  const verdict = item.compare?.(text);
  const lines: string[] = [];
  const preview = output.trim().slice(-140).replace(/\s+/g, " ");
  if (verdict === "last-row") {
    lines.push(`✓ Resultat: Siste rad stemmer: ${preview}. Bare siste rad er kontrollert.`);
  } else if (verdict === true) {
    lines.push(`✓ Resultat: Du fikk «${preview}». Det stemmer med ${item.expect} for ${item.change}.`);
  } else if (item.compare) {
    const status = verdict === false ? "Sammenlign med kontrollsvaret." : "Jeg kan ikke tolke svaret sikkert.";
    lines.push(`○ Resultat: ${status} Du fikk «${preview || "ingen utskrift"}». Forventet for ${item.change}: ${item.expect}.`);
  }

  // A source pattern is evidence, not proof that the code produced the result.
  const found = method.signs.every(sign => sign.test(source)) && !method.avoid?.test(source);
  lines.push(found
    ? `✓ Metode: Jeg ser tegn til ${method.description}.`
    : `○ Metode: Kan du vise hvor du bruker ${method.description}? En annen metode kan også virke.`);
  if (method.advice && !method.advice.sign.test(source)) lines.push(`△ Råd: ${method.advice.text}`);

  const prompts = [];
  if (!item.compare) prompts.push(`Resultat · egenvurdering: ${item.expect}`);
  if (verdict === "last-row") prompts.push("Råd: Sjekk også de ni første radene i rekkefølge.");
  const bareNumber = !/\p{L}/u.test(text.replace(/\b(?:kr|kroner|nok|cm)\b/g, ""));
  if (item.tip && (verdict !== true || bareNumber)) prompts.push(`Råd: ${item.tip}`);
  prompts.push(`Forklaring: ${question} Én kontroll er ikke bevis på at programmet alltid virker.`);
  lines.push("△ " + prompts.join(" "));
  return lines;
}
