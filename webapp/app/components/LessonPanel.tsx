import { readStored, writeStored } from "../lib/storage";
import { controls, targetText } from "../content/lessonChecks";
import { lessonPath } from "../content/lessonPath";
import { useState } from "react";
import type { Module } from "../content/course";
import { lessonMeta, lessonSteps } from "../content/learning";
export default function LessonPanel({module:m, step, onStep, onTry, onCheck, onComplete, completed, feedback, onHelp, onPygame, onAnswer, onPractice,code,output,fresh,onResetCheck}:{module:Module;step:number;onStep:(step:number)=>void;onTry:(code:string)=>void;onCheck:(index:number)=>void; onAnswer:()=>void;onPractice:(id:string,exam?:boolean)=>void;code:string;output:string;fresh:boolean;onResetCheck:()=>void;onComplete:()=>void;completed:boolean;feedback:string;onHelp:(query:string)=>void;onPygame:()=>void}) {
  const meta=lessonMeta[m.id],path=lessonPath[m.id],cases=controls[m.id];
  const [caseIndex,setCaseIndex]=useState(0);
  const [hints,setHints]=useState(0);
  const [prediction,setPrediction]=useState(()=>readStored<string>(`skolepython-prediction-${m.id}`, "", v=>typeof v==="string"));
  const [reflection,setReflection]=useState(()=>readStored<string>(`skolepython-reflection-${m.id}`,"",v=>typeof v==="string"));
  const [reflectionSaved,setReflectionSaved]=useState(true);
  const [noteSaved,setNoteSaved]=useState(true);
  const [trial,setTrial]=useState(0);
  return <aside className="lesson-panel" aria-label="Læringssteg">
    <div className="lesson-title"><small>MODUL {m.id} · {meta.minutes}</small><h1>{m.title}</h1></div>
    <nav className="lesson-step-nav" aria-label="Arbeidsflyt">{lessonSteps.map((label,i)=><button key={label} aria-current={step===i?"step":undefined} onClick={()=>onStep(i)}><span>{i+1}</span>{label}</button>)}</nav>
    <div className="lesson-body" key={step}>
      {step===0 && <><h2>{m.question}</h2><p className="notice">{path?.opening}</p><p>{meta.goal}</p><details><summary>Før du begynner</summary><p>{meta.before}</p></details><p>{m.intro}</p><h3>{m.refresh.title}</h3><p>{m.refresh.body}</p>{m.refresh.examples.map(e=><div className="small-example" key={e.code}><code>{e.code}</code><p>{e.explanation}</p></div>)}{m.theory.map(t=><details key={t.title}><summary>{t.title}</summary><p>{t.body}</p>{t.code&&<pre><code>{t.code}</code></pre>}<ol>{t.steps.map(s=><li key={s}>{s}</li>)}</ol><p>{t.why}</p></details>)}</>}
      {step===1 && <><h2>Les før du kjører</h2><p>{path?.predict}</p><pre><code>{m.starterCode}</code></pre><label>Min forutsigelse<textarea value={prediction} onChange={e=>{setPrediction(e.target.value);setNoteSaved(writeStored(`skolepython-prediction-${m.id}`,e.target.value));}} placeholder="Jeg tror resultatet blir … fordi …" /></label><p className="muted">{noteSaved?"Forutsigelsen lagres på denne enheten.":"Kunne ikke lagre notatet. Kopier det før du lukker siden."}</p><button onClick={()=>onTry(m.starterCode)}>Prøv eksemplet i koden</button>{m.id===1&&<details><summary>Vis forklaring og sportabell</summary><p>1 er hele prisen. 800 ganger 1 er fortsatt 800. Med 25 % rabatt trekker vi fra en firedel: 1 − 0,25 = 0,75. Du betaler de 75 prosentene som er igjen, altså 600 kr. De 200 kronene er det du sparer.</p><table><thead><tr><th>Etter linje</th><th>Det Python husker</th></tr></thead><tbody><tr><td>1</td><td>pris = 800</td></tr><tr><td>2</td><td>rabatt = 0.25</td></tr><tr><td>3</td><td>ny_pris = 600.0</td></tr></tbody></table></details>}</>}
      {step===2 && <><h2>Prøv hovedeksemplet</h2><pre><code>{m.starterCode}</code></pre><button onClick={()=>onTry(m.starterCode)}>Prøv eksemplet i koden</button><h3>Øv på en mindre del</h3><label>Velg et delsteg<select value={Math.min(trial,m.progression.steps.length-1)} onChange={e=>setTrial(Number(e.target.value))}>{m.progression.steps.map((t,i)=><option key={t.title} value={i}>{i+1}. {t.title}{m.id===1&&i>1?" · Valgfritt":""}{m.id===10?i<2?" · Lister":i===2?" · TXT":" · CSV":""}</option>)}</select></label>{(()=>{const t=m.progression.steps[Math.min(trial,m.progression.steps.length-1)];return <><h3>{t.title}</h3><p>{t.body}</p><pre><code>{t.code}</code></pre><button className="primary" onClick={()=>onTry(t.code)}>Prøv koden</button><p>{t.tryThis}</p>{t.upgrade&&<details><summary>{t.upgrade.title}</summary><p>{t.upgrade.body}</p><pre><code>{t.upgrade.code}</code></pre></details>}</>})()}<details><summary>Skrivehjelp linje for linje</summary><ol>{m.typingSteps.map((t,i)=><li key={i}>{t.code&&<pre><code>{t.code}</code></pre>}<p>{t.explanation}</p>{t.think&&<strong>{t.think}</strong>}{t.breakdown&&<ul>{t.breakdown.map(x=><li key={x}>{x}</li>)}</ul>}{t.why&&<p>{t.why}</p>}</li>)}</ol></details>{m.id===3&&<button onClick={()=>onHelp("while")}>Hvordan virker while?</button>}</>}
      {step===3 && <><h2>Forklar det du ser</h2><p>Min forutsigelse: {prediction||"Fortell hva du trodde ville skje."}</p>
      {fresh&&<><h3>Din siste kjøring</h3><pre>{output.slice(0,500)}</pre></>}
      {code!==m.starterCode&&<p>Du ser en annen variant. Hva endret seg? Sammenlign med hovedeksemplet nedenfor.</p>}
      <pre><code>{m.starterCode}</code></pre><h3>Spørsmål til hovedeksemplet</h3><ol>{m.observe.map(q=><li key={q}>{q}</li>)}</ol><div className="notice">«Programmet skal … Først … Deretter … Resultatet blir … fordi …»</div><p>Bruk «Følg stegvis» under Flere verktøy. Forutsi en variabel før du går til neste linje.</p>
      <label>Min forklaring (valgfritt)<textarea value={reflection} placeholder="Jeg trodde … Nå ser jeg at … fordi …" onChange={e=>{setReflection(e.target.value);setReflectionSaved(writeStored(`skolepython-reflection-${m.id}`,e.target.value));}}/></label>
      {!reflectionSaved&&<p role="alert">Kopier forklaringen før du går videre. Den ble ikke lagret.</p>}</>}
      {step===4 && <><h2>Endre programmet</h2><p>{m.task}</p>{path?.hints.slice(0,hints).map((h,i)=><div key={h} className="notice">{i===2?<pre><code>{h}</code></pre>:h}</div>)}
      {hints<3&&<button onClick={()=>setHints(hints+1)}>Vis neste hint ({hints}/3)</button>}
      <h3>Kontroller løsningen</h3>
      {cases?<><label>Velg kontrolltilfelle<select value={caseIndex} onChange={e=>{setCaseIndex(Number(e.target.value));onResetCheck();}}>{cases.map((c,i)=><option key={c.label} value={i}>{c.label}</option>)}</select></label>
      <p>Endre koden selv og kjør. Sjekken leser siste utskrift.</p><details><summary>Forventet svar</summary>{targetText(cases[caseIndex])}</details></>:<ul>{meta.tests.map(t=><li key={t}>{t}</li>)}</ul>}
      <button className="primary" onClick={()=>onCheck(caseIndex)}>Sjekk resultatet</button>{feedback&&<p className="notice" role="status">{feedback}</p>}<details><summary>Løsningsforslag med forklaring</summary><pre>{path?.solution}</pre><p>{path?.reasoning}</p><button onClick={onAnswer}>Åpne redigerbart løsningsforslag</button></details></>}
      {step===5&&<><h2>Bruk ideen i noe nytt</h2><p className="notice">{path?.transfer}</p>
      {m.id===1&&<details><summary>Et hint om frakten</summary><p>Hva får rabatt? Legg til frakt etter at du har regnet ut vareprisen i den første butikken. I den andre kan du samle vare og frakt i en parentes først.</p></details>}
      <h3>Utforsk videre</h3><p>{meta.extra}</p>{m.id===8&&<button onClick={onPygame}>Åpne Pygame-kurset →</button>}<details><summary>{m.polish.title}</summary><p>{m.polish.body}</p><pre><code>{m.polish.after}</code></pre><p>{m.polish.explanation}</p></details><p className="muted">Fullført er din egen vurdering etter at du har testet og forklart løsningen.</p><button onClick={onComplete}>{completed?"✓ Markert som fullført":"Jeg har testet og forklart"}</button></>}
      {step===5&&path&&<div className="button-row"><button onClick={()=>onPractice(path.challenge)}>Prøv en utfordring →</button>{path.exam&&<button onClick={()=>onPractice(path.exam!,true)}>Eksamenstrening →</button>}</div>}
    </div>
    <footer><button disabled={step===0} onClick={()=>onStep(step-1)}>← Forrige</button><span>{step+1} av {lessonSteps.length}</span><button disabled={step===lessonSteps.length-1} onClick={()=>onStep(step+1)}>Neste →</button></footer>
  </aside>;
}
