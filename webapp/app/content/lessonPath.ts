export type LessonPath = {
  opening:string;
  predict:string;
  hints:[string,string,string];
  solution:string;
  reasoning:string;
  transfer:string;
  challenge:string;
  exam?:string;
};
export const lessonPath:Record<number,LessonPath> = {
  1:{
    opening:"En jakke koster 800 kr. Tegn fire like store deler og stryk én av dem. Er 200 kr det du betaler eller det du sparer?",
    predict:"Hva betyr 1 i parentesen? Hvor stor del av jakkeprisen betaler du når butikken tar bort 25 %?",
    hints:["Hvor mange av hundre kroner må du betale når du får 30 % rabatt?","La pris stå på 800. Gjør 30 % om til et desimaltall ved å dele på 100.","rabatt = 0.30"],
    solution:'pris = 800\nrabatt = 0.30\nny_pris = pris * (1 - rabatt)\nprint("Du betaler", ny_pris, "kr")',
    reasoning:"1 betyr hele den gamle prisen, altså 100 %. Ganger du 800 med 1, har du fortsatt 800. Med 30 % rabatt betaler du 1 − 0,30 = 0,70 av prisen. Det er 70 %, altså 560 kr. Prøv også å regne ut rabatten i kroner først og trekke den fra.",
    transfer:"Varen koster nå 500 kr med 20 % rabatt. Legg til 49 kr i frakt etter rabatten. En annen butikk gir også rabatt på frakten. Hvor må frakten stå i hvert regnestykke? Test begge butikkene.",
    challenge:"discount",exam:"discount-code-reading"
  },
  2:{
    opening:"18 elever skal jobbe to og to. Hvordan kan du finne ut om alle får en partner uten å dele inn gruppene først?",
    predict:"Hva står i rest etter at Python har regnet ut 18 % 2? Hvilken av de to print-linjene tror du blir kjørt?",
    hints:[
      "Hvor mange hele par kan du lage av 37 elever? Blir noen til overs?",
      "Bytt ut antall elever på første linje. Behold testen som spør om resten er null.",
      "tall = 37\nrest = tall % 2"
    ],
    solution:`tall = 37
rest = tall % 2

if rest == 0:
    print("partall")
else:
    print("oddetall")`,
    reasoning:"37 er 18 par og én til overs. Derfor blir rest lik 1. Testen rest == 0 er usann, så Python velger else og skriver «oddetall». Prøv også 0: Hvor mange blir til overs da?",
    transfer:"På kino koster en billett 60 kr for barn under 12 år, 90 kr for ungdom fra 12 til og med 17 år og 140 kr for voksne. Legg inn en ekstra gren med elif. Test 11, 12, 17 og 18 år. Hvorfor er akkurat disse fire aldrene nyttige?",
    challenge:"ticket-price",exam:"right-triangle-exam"
  },
  3:{
    opening:"Det står fem sykler på rad. Tell hjulene etter én sykkel, så etter to, og fortsett. Hva endrer seg hver gang du tar med en sykkel til?",
    predict:"Hva er den første og siste verdien n får i range(1, 6)? Skriv ned hva du tror kommer på hver linje når koden ganger n med 2.",
    hints:[
      "Tenk deg at hver sykkel har tre hjul. Hva skal legges til for hver ny sykkel?",
      "Du trenger fortsatt fem runder. Behold range og bytt ut tallet som ganges med n.",
      "print(3 * n)"
    ],
    solution:`for n in range(1, 6):
    print(3 * n)`,
    reasoning:"n teller sykler fra 1 til 5. Stoppgrensen 6 er ikke med. Hver sykkel har tre hjul, så 3 * n gir 3, 6, 9, 12 og 15. Med fire hjul per kjøretøy trenger du bare å bytte én verdi.",
    transfer:"En melding når én person første runde. Hver runde etterpå når den dobbelt så mange nye personer som i forrige runde. Bruk while til å finne den første runden som når minst 100 nye personer. Hva må endres i hver runde for at løkken skal stoppe?",
    challenge:"multiplication-table",exam:"ticket-equation-search"
  },
  4:{
    opening:"Du kjøper ark med to klistremerker på hvert ark og får tre løse på kjøpet. Hvilket tall avhenger av hvor mange ark du kjøper, og hvilket er fast?",
    predict:"Følg tallet 6 fra kallet f(6) inn i regelen 2 * x + 3. Hva kommer tilbake til resultat? Hvilken linje viser tallet på skjermen?",
    hints:[
      "Hva skal funksjonen gjøre først med tallet den får inn, og hva skal trekkes fra etterpå?",
      "Behold kallet f(6). Skriv den nye regelen etter return, med en stjerne mellom 3 og x.",
      "def f(x):\n    return 3 * x - 2"
    ],
    solution:`def f(x):
    return 3 * x - 2

resultat = f(6)
print(resultat)`,
    reasoning:"I kallet f(6) får x verdien 6. Funksjonen regner ut 3 · 6 − 2 = 16. return sender 16 tilbake til resultat. print viser verdien. Du kan teste f(0) og f(−2) uten å endre selve regelen.",
    transfer:"En skole skal legge heller på tre kvadratiske uteplasser med sidelengder 3, 5 og 8 meter. Lag funksjonen areal(side) og bruk den til å finne samlet areal i m². Hvorfor bør funksjonen returnere tallet i stedet for bare å skrive det ut?",
    challenge:"hypotenuse",exam:"taxi-linear-model"
  },
  5:{
    opening:"I et terninglotteri vinner du på sekser. Hvis seks personer kaster én gang hver, er det sikkert at akkurat én av dem vinner?",
    predict:"Omtrent hvor mange seksere venter du på 600 kast? Skriver programmet ut antallet eller andelen? Hva tror du skjer hvis du kjører det to ganger?",
    hints:[
      "Du skal nå vinne på både 1 og 2. Hvilke av de seks utfallene skal ikke endre telleren?",
      "Bruk or mellom to sammenligninger. Skriv kast på begge sider av or, og øk telleren bare når vilkåret er sant.",
      "if kast == 1 or kast == 2:\n    treff += 1"
    ],
    solution:`import random

antall_kast = 600
treff = 0
for _ in range(antall_kast):
    kast = random.randint(1, 6)
    if kast == 1 or kast == 2:
        treff += 1

andel = treff / antall_kast
print(round(andel, 3))`,
    reasoning:"To av seks like sannsynlige utfall gir treff. Sannsynligheten er 2/6 = 1/3. Telleren starter på null før løkken. Etter alle kastene deler vi antall treff på antall kast. Den målte andelen kan ligge både over og under 0,333.",
    transfer:"Et lykkehjul har åtte like store felt, nummerert fra 1 til 8. Du vinner på 1, 2 eller 3. Regn ut vinnersjansen først. Simuler så 20 og 2 000 spinn flere ganger. Hvilken serie pleier å variere mest i andel treff?",
    challenge:"dice-simulation",exam:"dice-simulation"
  },
  6:{
    opening:"Du setter 1 000 kr i banken og får 10 % rente hvert år. En venn sier at du får 100 kr til hvert år. Hvilket beløp regner banken renten av det andre året?",
    predict:"Skriv ned saldoen etter ett år og anslå saldoen etter to år. Hva tror du de to stjernene i vekstfaktor ** tid betyr?",
    hints:[
      "Hvis du beholder alle de 100 kronene du har og får 5 kr til, hvor mye har du da per hundrelapp?",
      "Legg 5 hundredeler til 1 for å finne vekstfaktoren. La eksponenten fortelle hvor mange år pengene står i banken.",
      "vekstfaktor = 1.05\ntid = 3"
    ],
    solution:`start = 1000
vekstfaktor = 1.05
tid = 3

verdi = start * vekstfaktor ** tid
print(round(verdi, 2), "kr")`,
    reasoning:"Hvert år beholder du saldoen og får 5 % i tillegg. Derfor ganger du med 1,05 tre ganger: 1 000 → 1 050 → 1 102,50 → 1 157,625 kr før avrunding. Regnestykket forutsetter samme rente hvert år og ingen innskudd eller uttak.",
    transfer:"Elevrådet har allerede 2 000 kr, og beløpet vokser med 5 % i året. Lag en while-løkke som teller år til dere har minst 2 000 kr. Bytt så kravet til over 2 000 kr. Hva blir forskjellen når dere teller fra år 0?",
    challenge:"growth-threshold",exam:"savings-growth"
  },
  7:{
    opening:"Gå langs kanten av en gulvflis med seks like lange sider og like store vinkler. Når du kommer tilbake og ser samme vei som da du startet, hvor mange grader har du til sammen snudd?",
    predict:"Hvor mye snur Turtle etter hver av de seks sidene i koden? Tegn de to første strekene på papir før du kjører.",
    hints:[
      "Skal hver sving bli større eller mindre når du går fra seks til åtte sider og fortsatt skal snu én hel runde?",
      "La antall_sider styre både antall runder og hvor mange like deler du deler 360 grader i.",
      "antall_sider = 8\nvinkel = 360 / antall_sider"
    ],
    solution:`from turtle import *

antall_sider = 8
vinkel = 360 / antall_sider
sidelengde = 80

for side in range(antall_sider):
    forward(sidelengde)
    left(vinkel)

done()`,
    reasoning:"Turtle snur 360° fordelt på åtte hjørner. Hver sving blir 360° / 8 = 45°. Det er endringen i retning, mens vinkelen inni hjørnet er 135°. Spill av tegningen, tell åtte like lange sider og se etter at siste strek treffer startpunktet.",
    transfer:"Du skal lage en ramme med omkrets 480 enheter. Tegn først et kvadrat og så en regulær åttekant med samme omkrets. Hvordan må sidelengden og svingen avhenge av antall sider?",
    challenge:"turtle-polygon"
  },
  8:{
    opening:"Tegn et brett med 18 kolonner nummerert fra 0 til 17. Slangen står i kolonne 17 på vei mot høyre. Hvilke to regler kan spillet bruke når hodet går over kanten?",
    predict:"Hva skjer ved kanten når gjennom_vegg er False? Hvor mange ruter kommer hodet på ett sekund med fart 6 hvis det ikke treffer noe?",
    hints:[
      "Skal en ny spiller få god tid til å snu? Hva kan du endre for å gjøre det lettere å skille hodet fra kroppen og maten?",
      "Velg bredde, hoyde og fart i Snake(...). Gi hode, kropp og mat hver sin farge i anførselstegn. Velg True eller False for veggregelen.",
      "spill = Snake(bredde=20, hoyde=14, fart=4, gjennom_vegg=True)"
    ],
    solution:`from spill import Snake

spill = Snake(
    bredde=20, hoyde=14, fart=4, gjennom_vegg=True,
    slangefarge="#58d3be",
    hodefarge="#fff1a8",
    matfarge="#ff7999",
    tittel="Gjennom tunnelen",
)
spill.start()`,
    reasoning:"Et stort brett og fire steg i sekundet gir tid til å svinge. Det lyse hodet skiller seg fra kroppen, og rosa mat er lett å finne. Med True dukker slangen opp på motsatt side. Test først False og deretter høyere fart, én endring om gangen. Biblioteket flytter slangen og leser tastene.",
    transfer:"Et bagasjebånd har 20 plasser merket 0 til 19. En koffert står på plass 18 og flytter seg fem plasser fram. Hvilken plass havner den på? Finn en regel med % som også virker når kofferten går flere runder.",
    challenge:"caesar-cipher"
  },
  9:{
    opening:"Klokka tolv er det 3 °C. Temperaturen stiger med 2 °C i timen. Hvis x er antall timer fra klokka tolv, hva betyr det at x er negativ?",
    predict:"Finn f(0) og f(1) i koden. Vil grafen stige eller synke mot høyre? Mellom hvilke to hele x-verdier tror du grafen krysser x-aksen?",
    hints:[
      "Den nye grafen starter på 6 når x er 0. Hva skjer med høyden hver gang du går én enhet mot høyre?",
      "La funksjonen trekke tre ganger x fra 6. Finn x som gir f(x) lik null, og marker punktet med scatter før plt.show().",
      "def f(x):\n    return -3 * x + 6"
    ],
    solution:`import matplotlib.pyplot as plt

def f(x):
    return -3 * x + 6

x = [-1, 0, 1, 2, 3, 4, 5]
y = [f(verdi) for verdi in x]
plt.plot(x, y)
plt.axhline(0, color="black")
plt.axvline(0, color="black")
plt.scatter(2, f(2), color="red", zorder=3)
plt.annotate("(2, 0)", (2, f(2)), xytext=(2.4, 1))
plt.xlabel("x")
plt.ylabel("f(x)")
plt.grid(True)
plt.show()
print("Grafen synker 3 for hvert steg på 1 mot høyre og krysser x-aksen ved x = 2.")`,
    reasoning:"Når x er 0, er f(x) lik 6. To steg mot høyre senker verdien med 6, så f(2) = 0. Ved x = 4 er verdien −6. Utsnittet fra −1 til 5 viser både skjæringen med y-aksen og punkter på hver side av nullpunktet.",
    transfer:"En kanne inneholder 6 liter vann. Det renner ut 3 liter i minuttet til kanna er tom. Gi aksene navn og enheter. Hvilken del av grafen gir mening nå? Vis hva som skjer etter at kanna er tom.",
    challenge:"multiplication-table",exam:"water-model-validity"
  },
  10:{
    opening:"En værstasjon har målt 12, 14, 11, 15 og 13 grader fra mandag til fredag. Hva mister du hvis du sorterer temperaturene uten å flytte dagene samtidig?",
    predict:"Se for deg at de fem målingene står på hver sin linje i temperaturer.txt. Hva ligger i listen etter de to første linjene? Anslå gjennomsnittet før du kjører.",
    hints:[
      "Hva må du hente fra hver rad i maalinger.csv for å kunne finne tilbake til dagen med høyest temperatur?",
      "Velg «Bruk eksempel .csv». Les radene med semikolon som skilletegn. Legg dag og temperatur til samtidig. Finn største temperatur med max, og sjekk hver indeks mot den.",
      'for i, temperatur in enumerate(temperaturer):\n    if temperatur == varmest:\n        print("Varmest:", dager[i])'
    ],
    solution:`import csv

dager = []
temperaturer = []
with open("maalinger.csv", encoding="utf-8-sig", newline="") as fil:
    for rad in csv.DictReader(fil, delimiter=";"):
        tekst = (rad["temperatur"] or "").strip()
        if rad["dag"].strip() and tekst:
            dager.append(rad["dag"].strip())
            temperaturer.append(float(tekst.replace(",", ".")))

if temperaturer:
    gjennomsnitt = sum(temperaturer) / len(temperaturer)
    print("Gjennomsnitt:", round(gjennomsnitt, 1), "°C")
    varmest = max(temperaturer)
    for i, temperatur in enumerate(temperaturer):
        if temperatur == varmest:
            print("Varmest:", dager[i])
else:
    print("Ingen målinger.")`,
    reasoning:"Dag og temperatur fra samme rad må få samme plass i hver sin liste. Torsdag og 15 °C ligger begge på indeks 3. De fem målingene gir 65 / 5 = 13 °C i snitt. Løkken finner alle som deler førsteplassen, mens index bare finner den første. En tom liste har ikke noe gjennomsnitt.",
    transfer:"En annen uke har målingene 10, 16, 9, 16 og 12 grader fra mandag til fredag. Lag en ny CSV-fil med en tom rad midt i. Hvilke to dager skal vises? Kontroller at den tomme raden ikke teller med i gjennomsnittet.",
    challenge:"average-analysis",exam:"statistics-outlier"
  }
};
