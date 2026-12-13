import test from "node:test";
import assert from "node:assert/strict";
import {controls,assessLesson} from "../app/content/lessonChecks.ts";
for (const [id, cases] of Object.entries(controls)) {
  test("Modul "+id+": kontroller alle valg med riktig og feil utskrift",()=>{
    cases.forEach((c,i)=>{
      const evaluate=out=>assessLesson(Number(id),i,out);
      const correct=c.word??c.values.join("\n");
      assert.match(evaluate(correct),/stemmer/);
      assert.match(evaluate("Svar: "+correct.replace(".",",")),/stemmer/);
      assert.doesNotMatch(evaluate(""),/stemmer/);
      assert.doesNotMatch(evaluate(c.word?(c.word==="partall"?"oddetall":"partall"):c.values.map(n=>n+1).join("\n")),/stemmer/);
    });
  });
}
test("Beløp, ordnet følge og grenseverdier",()=>{
  assert.match(assessLesson(1,1,"100 kr"),/sparer/);
  assert.doesNotMatch(assessLesson(1,1,"1400 kr"),/stemmer/);
  assert.match(assessLesson(6,0,"1 157,63 kr"),/stemmer/);
  assert.doesNotMatch(assessLesson(3,0,"15 12 9 6 3"),/stemmer/);
  assert.match(assessLesson(3,0,"3, 6, 9, 12, 15"),/stemmer/);
  assert.doesNotMatch(assessLesson(2,1,"ikke partall"),/stemmer/);
});
