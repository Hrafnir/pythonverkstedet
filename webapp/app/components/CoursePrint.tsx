import { modules, type Module } from "../content/course";
import { learningOrder, lessonMeta } from "../content/learning";
import { controls, targetText } from "../content/lessonChecks";
import { lessonPath } from "../content/lessonPath";
import "../teaching.css";

const plans: Record<number, { agenda: string; support: string; sample: string }> = {
  1: {
    agenda: "3 min: Tegn fire like prisdeler. 4 min: Anslå prisen. 8 min: Kjør og følg variablene. 3 min: Forklar i par. 7 min: Prøv 30 % og deretter frakt.",
    support: "Fargelegg de delene kunden betaler for. Skill mellom spart beløp og ny pris.",
    sample: "Jeg sparer én av fire deler, altså 200 kr. De tre andre delene koster 600 kr.",
  },
  2: {
    agenda: "5 min: Del brikker i par. 5 min: Forutsi resten. 10 min: Kjør med 37, 0 og −3. 5 min: Begrunn hvilken gren som ble valgt.",
    support: "Dekk til else-grenen. Avgjør først om vilkåret er sant eller usant.",
    sample: "37 kan deles i 18 par med én til overs. Resten er ikke null, så else-grenen kjører.",
  },
  3: {
    agenda: "5 min: La fem elever være løkkevariabelen. 10 min: Spor togangen i en tabell. 10 min: Lag tre- og firegangen. 5 min: Beskriv regelen.",
    support: "Bruk to kolonner: verdien av n og det som skrives ut. Fyll ut første rad sammen.",
    sample: "Stoppverdien 6 er ikke med. Jeg får fem utskrifter når n går fra 1 til 5.",
  },
  4: {
    agenda: "5 min: Tegn en funksjonsmaskin. 10 min: Følg ett kall. 10 min: Bytt regel og prøv tre inndata. 5 min: Forklar return og print.",
    support: "Skriv innverdien på en lapp og legg den over x i uttrykket.",
    sample: "Når x er 6, returnerer funksjonen 16. Det er print som viser tallet.",
  },
  5: {
    agenda: "5 min: Tell gunstige utfall. 10 min: Simuler 20 kast flere ganger. 10 min: Gjenta med 2 000 kast. 10 min: Sammenlign spredningen i klassen.",
    support: "Før en strek for hvert treff i en kort kastserie før dere lager telleren.",
    sample: "To av seks utfall gir treff. Andelen varierer, men sprer seg vanligvis mindre med flere kast.",
  },
  6: {
    agenda: "5 min: Anslå veksten. 10 min: Regn år for år. 10 min: Sammenlign med potensmodellen. 5 min: Finn en antakelse som kan svikte.",
    support: "Marker beløpet prosenten regnes av i hvert år. Start tabellen med år 0.",
    sample: "År to får jeg rente på både innskuddet og renten fra år én. Modellen forutsetter fast rente.",
  },
  7: {
    agenda: "5 min: Gå et kvadrat. 10 min: Tegn en sekskant. 15 min: Test åttekanten og endre sidelengden. 5 min: Forklar samlet rotasjon.",
    support: "Marker retningen med en pil før og etter en sving. Mål endringen i retning.",
    sample: "Etter en hel runde peker jeg samme vei. Åtte like svinger deler 360° i åtte.",
  },
  8: {
    agenda: "5 min: Forutsi hva som skjer ved kanten. 10 min: Test begge veggreglene. 15 min: Bytt fart og prøv hverandres spill. 5 min: Begrunn valgene.",
    support: "Hold alle innstillinger unntatt én faste. Noter endringen før neste spillrunde.",
    sample: "Jeg endret veggregelen. Det er biblioteket som flytter slangen og sjekker kollisjoner.",
  },
  9: {
    agenda: "5 min: Skisser linjen. 10 min: Regn ut tre punkter. 15 min: Tegn grafen og varier utsnittet. 10 min: Tolk nullpunkt og stigningstall.",
    support: "Merk av x = 0 og x = 2 på papir. Finn tilhørende y-verdier før dere tegner.",
    sample: "Når x øker med én, synker f(x) med tre. Nullpunktet er det samme selv om jeg zoomer inn.",
  },
  10: {
    agenda: "Økt 1 · 20 min: Koble dager og tall med indeks. Økt 2 · 20 min: Les temperaturer.txt og kontroller snittet. Økt 3 · 20 min: Les maalinger.csv og finn varmeste dag.",
    support: "Legg dag og temperatur på samme lapp. Nummerer lappene fra 0 før dere deler dataene i lister.",
    sample: "Samme indeks peker på samme dag i begge lister. Sorterer jeg bare temperaturene, blir koblingen feil.",
  },
};

export function TeacherNotes({ module: m }: { module: Module }) {
  const path = lessonPath[m.id], plan = plans[m.id], cases = controls[m.id];
  const meta = lessonMeta[m.id];
  return <div className="teacher-notes">
    <section className="session-plan">
      <h3>Øktplan · {meta.minutes}</h3>
      <p><strong>Forkunnskaper:</strong> {meta.before}.</p>
      <p>{plan.agenda}</p>
      <p><strong>Start med:</strong> {path?.opening ?? m.question}</p>
      <p><strong>Oppgave:</strong> {m.task}</p>
    </section>
    <section className="session-solution">
      <div>
        <h3>Løsningsforslag</h3>
        {path?.solution && <pre><code>{path.solution}</code></pre>}
        <p>{path?.reasoning ?? m.teacher.purpose}</p>
      </div>
      <div>
        <h3>Kontroll og samtale</h3>
        {cases ? <ul>{cases.map(c => <li key={c.label}>{c.label} → <strong>{targetText(c)}</strong>. {c.why}</li>)}</ul>
          : <ul>{meta.tests.map(t => <li key={t}>{t}</li>)}</ul>}
      </div>
    </section>
    <section>
      <h3>Tilpass oppgaven</h3>
      <p><strong>Støtte:</strong> {plan.support}</p>
      <p><strong>Utvidelse:</strong> {path?.transfer ?? meta.extra}</p>
    </section>
    <section>
      <h3>Vanlige misforståelser</h3>
      <ul>{m.teacher.misconceptions.map(t => <li key={t}>{t}</li>)}</ul>
      <h3>Kjennetegn på forståelse</h3>
      <p>{m.teacher.assess}</p>
      <p><strong>Eksempel på elevsvar:</strong> «{plan.sample}»</p>
    </section>
  </div>;
}

function StudentSheet({ module: m }: { module: Module }) {
  const path = lessonPath[m.id], cases = controls[m.id];
  return <>
    <p className="sheet-name">Navn: _______________________________________ &nbsp; Dato: __________________</p>
    <h3>Forstå</h3>
    <p>{path?.opening ?? m.question}</p>
    <h3>Forutsi før du kjører</h3>
    <p>{path?.predict ?? m.question}</p>
    <pre><code>{m.starterCode}</code></pre>
    <p>Jeg tror … fordi …</p><div className="writing-lines" />
    <h3>Prøv og forklar</h3>
    <p>Kjør eksemplet. Sammenlign med det du trodde. {m.observe[0]}</p>
    <div className="writing-lines" />
    <h3>Oppgave</h3>
    <p>{m.task}</p>
    {cases && <p>Prøv også: {cases.slice(1).map(c => c.label).join(" · ")}</p>}
    <p>Jeg endret … Det førte til …</p><div className="writing-lines" />
    <h3>Overfør til en ny situasjon</h3>
    <p>{path?.transfer ?? lessonMeta[m.id].extra}</p>
    <div className="writing-lines" />
  </>;
}

export default function CoursePrint({ teacher }: { teacher: boolean }) {
  return <div className="course-print">
    {learningOrder.map((id, index) => {
      const m = modules.find(item => item.id === id)!;
      return <article key={id}>
        <header>
          <div>Skolepython · {teacher ? "Lærerhefte" : "Elevhefte"} · {index + 1} av {learningOrder.length}</div>
          <h2>{m.title} <span>Modul {id}</span></h2>
          <p><strong>Mål:</strong> {lessonMeta[id].goal}</p>
        </header>
        {teacher ? <TeacherNotes module={m} /> : <StudentSheet module={m} />}
      </article>;
    })}
  </div>;
}
