import { useState } from "react";
import { modules } from "../content/course";
import { curriculumGoals, curriculumSources } from "../content/curriculum";
import { lessonMeta, learningOrder } from "../content/learning";
import { TeacherNotes } from "./CoursePrint";

const routes = [
  {
    grade: "8", title: "Lag, test og forbedre en algoritme",
    prompt: "Hvor går grensen for en billettpris? Test rett før og rett etter en bursdag.",
    steps: [
      ["learn/1", "Variabler"], ["learn/2", "Vilkår"], ["learn/3", "Løkker"],
      ["challenge/ticket-price", "Test billettpriser"], ["challenge/multiplication-table", "Lag en gangetabell"],
    ],
  },
  {
    grade: "9", title: "Utforsk sannsynlighet",
    prompt: "Prøv 20 og 2 000 kast flere ganger. Hva skjer med spredningen i andel treff?",
    steps: [
      ["learn/2", "Vilkår"], ["learn/3", "Løkker"], ["learn/5", "Simulering"],
      ["challenge/dice-simulation", "Kast to terninger"], ["exam/dice-simulation", "Hvor ofte blir summen sju?"],
    ],
  },
  {
    grade: "10", title: "Les og forklar Python-kode",
    prompt: "Hvilke linjer styrer veksten? Bruk en graf til å vise når modellen slutter å være rimelig.",
    steps: [
      ["learn/4", "Funksjoner"], ["learn/6", "Vekst og modellering"], ["learn/9", "Funksjonsgrafer"],
      ["exam/savings-growth", "Når passeres sparemålet?"], ["exam/water-model-validity", "Vurder modellen"],
    ],
  },
] as const;

type Props = { onModule: (id: number) => void; onPrint: (teacher: boolean) => void };

export default function TeacherView({ onModule, onPrint }: Props) {
  const [selected, setSelected] = useState(learningOrder[0]);
  const current = modules.find(m => m.id === selected)!;
  return <section className="directory teacher-directory">
    <header>
      <small>UNDERVISNING OG VURDERING</small>
      <h1>Lærerrommet</h1>
      <p>Velg en vei gjennom stoffet eller planlegg én økt. Heftene følger samme rekkefølge som modulene i Lær.</p>
      <div className="button-row">
        <button onClick={() => onPrint(false)}>Skriv ut elevhefte</button>
        <button onClick={() => onPrint(true)}>Skriv ut lærerhefte</button>
      </div>
    </header>
    <h2>Tre forslag til undervisningsforløp</h2>
    <div className="directory-grid teaching-routes">
      {routes.map(({ grade, title, prompt, steps }) => <article key={grade}>
        <strong>{grade}. trinn</strong>
        <h3>{title}</h3>
        <p>{prompt}</p>
        <ol>{steps.map(([route, label]) => <li key={route}><a href={`#${route}`}>{label}</a></li>)}</ol>
        <a href={curriculumSources[grade]} target="_blank" rel="noreferrer">Kompetansemål etter {grade}. trinn ↗</a>
      </article>)}
    </div>

    <h2>Planlegg en økt</h2>
    <div className="teaching-session">
      <div className="button-row">
        <label>Emne
          <select value={selected} onChange={event => setSelected(Number(event.target.value))}>
            {learningOrder.map(id => <option key={id} value={id}>{modules.find(m => m.id === id)!.shortTitle} · Modul {id}</option>)}
          </select>
        </label>
        <button className="primary" onClick={() => onModule(selected)}>Åpne modul i Lær →</button>
      </div>
      <h3>{current.title}</h3>
      <p><strong>Mål:</strong> {lessonMeta[selected].goal}</p>
      <details>
        <summary>Forberedelser og faglig hensikt</summary>
        <p>{current.teacher.purpose}</p>
        <ul>{current.teacher.before.map(t => <li key={t}>{t}</li>)}</ul>
        <p><strong>Videre arbeid:</strong> {current.teacher.extension}</p>
      </details>
      <TeacherNotes module={current} />
    </div>

    <h2>Læreplan og kildegrunnlag</h2>
    <p>Skolepython har laget aktivitetene og eksamenstreningen. Oppgavene er ikke offisielle eksamensoppgaver. Koblingene til læreplanen er undervisningsforslag.</p>
    {routes.map(({ grade }) => <details key={grade}>
      <summary>Etter {grade}. trinn</summary>
      <a href={curriculumSources[grade]} target="_blank" rel="noreferrer">Original læreplan hos Udir ↗</a>
      {curriculumGoals.filter(g => g.grade === grade).map(g => <article key={g.id}>
        <h3>{g.fit}</h3>
        <blockquote>{g.goal}</blockquote>
        <p>{g.activity}</p>
        <div className="button-row">
          {g.moduleIds.map(id => <button key={id} onClick={() => onModule(id)}>{modules.find(m => m.id === id)!.shortTitle}</button>)}
        </div>
      </article>)}
    </details>)}
  </section>;
}
