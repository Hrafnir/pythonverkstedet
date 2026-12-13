import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { modules } from "../app/content/course.ts";
import { lessonPath } from "../app/content/lessonPath.ts";
import { assessLesson, controls } from "../app/content/lessonChecks.ts";
import { pythonChallenges } from "../app/challenges.ts";
import { examTasks } from "../app/examTraining.ts";
import { exampleFiles, exampleDataFiles } from "../app/lib/exampleFiles.ts";

test("Alle moduler har tre hint, egne løsninger og gyldige veier videre", () => {
  assert.deepEqual(Object.keys(lessonPath).map(Number), modules.map(m => m.id));
  for (const { id, starterCode } of modules) {
    const path = lessonPath[id];
    assert.equal(path.hints.length, 3);
    assert.equal(new Set(path.hints).size, 3);
    for (const text of [path.opening, path.predict, ...path.hints, path.solution, path.reasoning, path.transfer]) {
      assert.ok(text.trim(), "Mangler innhold i modul " + id);
    }
    assert.notEqual(path.solution, starterCode);
    assert.ok(pythonChallenges.some(c => c.id === path.challenge), "Ukjent utfordring i modul " + id);
    if (path.exam !== undefined) assert.ok(examTasks.some(e => e.id === path.exam), "Ukjent eksamensoppgave i modul " + id);
  }
});

const skip = spawnSync("python3", ["--version"]).status === 0 ? false : "Krever Python 3";

// Bruk vanlig Python for regnestykkene og filene. For grafikk og spill kontrollerer
// vi kallene til bibliotekene her, mens nettlesertestene sjekker selve visningen.
function run(id, code, files = exampleFiles(code), checkSolution = false) {
  const result = spawnSync("python3", ["-I", "-c", `
import json, os, pathlib, random, sys, tempfile, types
from unittest.mock import Mock, call
item = json.load(sys.stdin)
module = item["id"]
solution = item["checkSolution"]
if module == 5 and solution:
    # Bare kombinasjonen 1 og 2 gir 150 treff i denne serien.
    random.randint = Mock(side_effect=[1]*70 + [2]*80 + [3]*90 + [4]*100 + [5]*120 + [6]*140)
elif module == 7:
    turtle = types.ModuleType("turtle")
    turtle.forward, turtle.left, turtle.done = Mock(), Mock(), Mock()
    sys.modules["turtle"] = turtle
elif module == 8:
    sys.modules["spill"] = spill = types.ModuleType("spill")
    spill.Snake = Mock()
elif module == 9:
    sys.modules["matplotlib"] = matplotlib = types.ModuleType("matplotlib")
    sys.modules["matplotlib.pyplot"] = matplotlib.pyplot = plot = Mock()
with tempfile.TemporaryDirectory() as directory:
    os.chdir(directory)
    for f in item["files"]:
        pathlib.Path(f["name"]).write_text(f["content"], encoding="utf-8")
    env = {}
    exec(compile(item["code"], "modul-" + str(module), "exec"), env)
if module == 5 and solution:
    assert random.randint.call_count == 600
    assert env["treff"] == 150
if module == 7 and solution:
    assert turtle.forward.call_args_list == [call(80)] * 8
    assert turtle.left.call_args_list == [call(45)] * 8
if module == 8 and solution:
    settings = spill.Snake.call_args[1]
    assert len({settings[key] for key in ("hodefarge", "slangefarge", "matfarge")}) == 3
    assert settings["gjennom_vegg"] is True
    spill.Snake.return_value.start.assert_called_once()
if module == 9 and solution:
    x, y = plot.plot.call_args[0]
    assert {(0, 6), (2, 0), (4, -6)} <= set(zip(x, y))
    assert plot.scatter.call_args[0] == (2, 0)
    plot.xlabel.assert_called_once()
    plot.ylabel.assert_called_once()
    plot.show.assert_called_once()
`], { input: JSON.stringify({ id, code, files, checkSolution }), encoding: "utf8", timeout: 5000 });
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  return result.stdout.trim();
}

for (const { id, starterCode } of modules) {
  test("Modul " + id + ": hovedeksempel og løsningsforslag kjører", { skip }, () => {
    const example = run(id, starterCode);
    const { solution } = lessonPath[id];
    const output = run(id, solution, exampleFiles(solution), true);
    if (controls[id]) assert.match(assessLesson(id, 0, output), /stemmer/);
    if (id === 5) assert.equal(output, "0.25");
    if (id === 10) {
      assert.match(example, /Gjennomsnitt: 13\.0/);
      assert.deepEqual(exampleFiles(solution), [exampleDataFiles.csv]);
      assert.match(output, /Gjennomsnitt: 13\.0/);
      assert.match(output, /Varmest: torsdag/);
    }
  });
}

test("Modul 10: tomme rader, delt førsteplass, desimalkomma og tom fil", { skip }, () => {
  const csv = rows => run(10, lessonPath[10].solution, [{ name: "maalinger.csv", content: "dag;temperatur\n" + rows }]);
  const output = csv("mandag;10\ntirsdag;16,5\n\nonsdag;9\ntorsdag;16,5\nfredag;12\n");
  assert.match(output, /Gjennomsnitt: 12\.8/);
  assert.match(output, /Varmest: tirsdag\nVarmest: torsdag/);
  assert.equal(csv(""), "Ingen målinger.");
});
