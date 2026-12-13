import assert from "node:assert/strict";
import test from "node:test";
import { evaluateChallengeAttempt, pythonChallenges } from "../app/challenges.ts";
import { evaluateExamAttempt, examTasks } from "../app/examTraining.ts";

const challenge = (id, output, index = 0, code) => {
  const task = pythonChallenges.find(task => task.id === id);
  return evaluateChallengeAttempt(task, code ?? task.solutionCode, output, index);
};
const exam = (id, output, index = 0, code) => {
  const task = examTasks.find(task => task.id === id);
  return evaluateExamAttempt(task, code ?? task.solutionCode, output, index);
};

function accepted(lines) {
  assert.match(lines[0], /^✓ Resultat:/, lines.join("\n"));
  assert.ok(lines.some(line => line.startsWith("✓ Metode:")), lines.join("\n"));
  assert.match(lines.at(-1), /Forklaring:/);
}
function rejected(lines) {
  assert.match(lines[0], /^○ Resultat:/, lines.join("\n"));
  assert.match(lines[0], /Forventet/);
}

const ordered = Array.from({ length: 10 }, (_, i) => `${i + 1} · 5 = ${(i + 1) * 5}`);
for (const [id, correct, wrong, otherIndex, otherCorrect] of [
  ["sum-variables", "Du betaler 648 kr", "Totalprisen er 1648 kr", 2, "599 kroner"],
  ["discount", "Prisen blir 600,00 kr", "Du sparer 600 kr", 1, "450 kr"],
  ["even-odd", "14 er et partall", "14 er et oddetall", 2, "0 er et partall"],
  ["input-age", "Navn: Ada\nAlder: 14\nOm 5 år er Ada 19 år", "Ada blir 119 år", 2, "Bo blir 5 år"],
  ["hypotenuse", "5.0 cm", "15 cm", 1, "13,0 cm"],
  ["multiplication-table", ordered.join("\n"), [...ordered].reverse().join("\n"), 1, "7 14 21 28 35 42 49 56 63 70"],
  ["ticket-price", "En person på 15 år betaler 90 kr", "15 år: 190 kr", 3, "18 år: 140 kr"],
  ["right-triangle", "Trekanten er rettvinklet", "Den er ikke rettvinklet.", 1, "Ikke rettvinklet"],
  ["missing-leg", "12,0 cm", "-12 cm", 1, "8 cm"],
  ["largest-without-max", "Ny rekord: 19\nStørst: 19", "Ny rekord: 19\nStørst: 119", 1, "−2"],
  ["average-analysis", "Gjennomsnitt 14 og 2 over", "2 og 14", 1, "Gjennomsnitt: 2. Antall over: 0"],
  ["count-vowels", "Det er 7 vokaler", "17 vokaler", 1, "2 vokaler"],
  ["triangle-classifier", "uliksidet og rettvinklet", "uliksidet og ikke rettvinklet", 3, "Ikke en gyldig trekant"],
  ["prime-number", "97 er et primtall", "97 er ikke et primtall", 2, "1 er ikke et primtall"],
  ["growth-threshold", "År 6", "16 år", 1, "0 år"],
  ["caesar-cipher", "Kodet tekst: sbwkrq", "sbwkrqx", 1, "abc"],
]) test(`Utfordring: ${id} skiller resultat fra nesten like svar og andre inndata`, () => {
  accepted(challenge(id, correct));
  rejected(challenge(id, wrong));
  accepted(challenge(id, otherCorrect, otherIndex));
  rejected(challenge(id, correct, otherIndex));
});

for (const [id, correct, wrong, otherIndex, otherCorrect] of [
  ["discount-code-reading", "Ny pris 840 kr. Du sparer 360 kr.", "Du sparer 840 kr og betaler 360 kr", 1, "Du sparer 100 kr og betaler 400 kr"],
  ["taxi-linear-model", "0 km koster 85 kr. 5 km koster 170 kr.", "0 km: 170 kr, 5 km: 85 kr", 2, "12 km: 289 kr"],
  ["savings-growth", "År 6. Saldo 15 183,83 kr", "År 16. Saldo 15 183,83 kr", 2, "Etter 1 år: 12 480 kr"],
  ["statistics-outlier", "Gjennomsnitt 133.8333 cm. Mulig avvik 182 cm", "Gjennomsnitt 133.83. Avvik 1182", 2, "Gjennomsnitt: 120. Ingen avvik"],
  ["right-triangle-exam", "Rettvinklet. Avvik: 0", "Ikke rettvinklet. Avvik: 0", 1, "Ikke rettvinklet. Avvik: 40,04"],
  ["ticket-equation-search", "60 voksne og 60 barn. Undersøkte 61 kandidater.", "60 voksne og 61 barn", 2, "0 voksne og 20 barn"],
  ["water-model-validity", "14 min: 0 liter. Modellen blir negativ ved 14 minutter (-10 liter).", "14 min: 0 liter, modell 10 liter", 1, "0 min: 900 liter"],
]) test(`Eksamen: ${id} sammenligner hele verdier i riktig sammenheng`, () => {
  accepted(exam(id, correct));
  rejected(exam(id, wrong));
  accepted(exam(id, otherCorrect, otherIndex));
  rejected(exam(id, correct, otherIndex));
});

test("sparing: avrunding, tusenskille og år må stemme hver for seg", () => {
  for (const output of ["År 6: 15\u00a0183,83 kr", "Saldoen er 15183.83 kr etter 6.00 år", "6 år, saldo 15\u202f183.828221952 kr"]) {
    accepted(exam("savings-growth", output));
  }
  for (const output of ["15183.83 år, saldo 6 kr", "År 6, saldo 15183.84 kr", "År 6. Saldo 151830", "Saldo: 15183,83 kr", "År 6, saldo -15183.83 kr"]) {
    rejected(exam("savings-growth", output));
  }
  const lines = exam("savings-growth", "6 år, 15183.83 kr", 0, "while belop <= 15000:\n    belop *= 1.04\n    tid += 1");
  accepted(lines);
  assert.ok(lines.some(line => line.startsWith("△ Råd:") && line.includes("egen variabel")));
});

test("metoden sjekkes uavhengig av beløpet, uten ord i tekst og kommentarer", () => {
  accepted(challenge("sum-variables", "Det blir 648 kroner", 0, "vare = 599\nporto = 49\nprint(vare + porto)"));
  const hardcoded = challenge("sum-variables", "648 kr", 0, "print('648 kr') # pris + frakt");
  assert.match(hardcoded[0], /^✓ Resultat:/);
  assert.match(hardcoded[1], /^○ Metode:/);
  for (const output of ["648.01", "-648", "648 000", "6 648 kr", "648 %", "648 kr eller 1648 kr"]) {
    rejected(challenge("sum-variables", output));
  }
});

test("grafikk og simulering gir egenvurdering, aldri resultatgodkjenning", () => {
  for (const lines of [challenge("turtle-polygon", ""), challenge("turtle-spiral", ""), challenge("dice-simulation", ""), exam("dice-simulation", "1667 treff. 16,7 %")]) {
    assert.ok(!lines.some(line => line.startsWith("✓ Resultat")));
    assert.match(lines[0], /^✓ Metode:/);
    assert.match(lines.at(-1), /egenvurdering/);
  }
});

test("alle automatiske kontrollsvar i menyen samsvarer med vurderingen", () => {
  for (const [tasks, evaluate] of [[pythonChallenges, evaluateChallengeAttempt], [examTasks, evaluateExamAttempt]]) {
    for (const task of tasks) {
      for (const [index, item] of task.testCases.entries()) {
        if (item.compare) accepted(evaluate(task, task.solutionCode, item.expect, index));
      }
    }
  }
});
