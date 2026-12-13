type Control = { label:string; values?:number[]; word?:string; saved?:number; why:string };
export const controls: Record<number,Control[]> = {
  1:[
    {label:"800 kr med 30 % rabatt",values:[560],saved:240,why:"Hva betyr 0.70 i regnestykket?"},
    {label:"500 kr med 20 % rabatt",values:[400],saved:100,why:"Hvor stor del av prisen betaler du?"},
    {label:"500 kr, 20 % rabatt, deretter 49 kr frakt",values:[449],why:"Hvorfor legger du til frakten til slutt?"},
    {label:"20 % rabatt på både 500 kr og 49 kr frakt",values:[439.2],why:"Hva må stå inne i parentesen nå?"},
  ],
  2:[37,0,18,-3].map(n=>({label:"Undersøk "+n,word:n%2===0?"partall":"oddetall",why:"Hva gir resten ved deling på 2?"})),
  3:[3,4].map(n=>({label:"De fem første i "+n+"-gangen",values:[1,2,3,4,5].map(i=>i*n),why:"Hvilket tall øker verdien med for hver runde?"})),
  4:[6,0,-2].map(x=>({label:"Finn f("+x+")",values:[3*x-2],why:"Hvor i programmet blir x erstattet med et tall?"})),
  6:[
    {label:"1 000 kr, 5 % vekst, 3 år",values:[1157.625],why:"Hvorfor er økningen større det tredje året?"},
    {label:"1 000 kr, 5 % vekst, 0 år",values:[1000],why:"Hva er vekstfaktoren opphøyd i null?"},
    {label:"1 000 kr, 0 % vekst, 3 år",values:[1000],why:"Hva betyr vekstfaktoren 1?"}
  ]
};

const format=(n:number)=>n.toLocaleString("nb-NO",{maximumFractionDigits:2});
export function targetText(c:Control) {
  return c.word ?? c.values!.map(format).join(" · ");
}

export function assessLesson(id:number,index:number,output:string){
  const c=controls[id]?.[index];
  if(!c) return "Velg et kontrolltilfelle før du sjekker.";
  const goal=targetText(c);
  const ok="Resultat: Det stemmer for «"+c.label+"» ("+goal+"). Forklar: "+c.why;
  if(c.word){
    const words=output.toLowerCase().match(/\b(?:partall|oddetall)\b/g);
    if(words?.length===1 && !/\bikke\b/i.test(output) && words[0]===c.word) return ok;
    return "For «"+c.label+"» forventer vi "+goal+". Hvilken gren valgte programmet? "+c.why;
  }
  const expected=c.values!;
  // Se etter hele verdier. Ikke forveksle 648 og 1648, eller et desimaltall med en liste.
  const lines=output.trim().split(/\n+/);
  const read=(s:string)=>(s.replace(/−/g,"-").match(/-?\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d+)?|-?\d+(?:[.,]\d+)?/g)??[]).map(x=>Number(x.replace(/\s/g,"").replace(",",".")));
  const numbers=expected.length===1 ? read(lines.at(-1)!).slice(-1) :
    lines.flatMap(line=>read(line.split("=").at(-1)!));
  if(numbers.length===expected.length && expected.every((n,i)=>Math.abs(n-numbers[i])<=(id===6?0.00501:1e-7))) return ok;
  const observed=numbers.slice(0,8).map(format).join(" · ");
  if(numbers.length===1 && c.saved===numbers[0])return "Du fikk "+observed+" kr. Kan det være beløpet du sparer? Hva gjenstår å betale?";
  return "Jeg "+(observed?"leste "+observed:"fant ikke et tydelig tall")+" i utskriften. For «"+c.label+"» ser jeg etter "+goal+". "+c.why;
}
