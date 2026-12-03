import type { Lang, Weights } from "@/lib/compass/types";

/** Policy areas: used to group statements and to draw the "map of topics". */
export type Topic =
  | "fisco"
  | "lavoro"
  | "welfare"
  | "mercato"
  | "ambiente"
  | "sicurezza"
  | "giustizia"
  | "liberta"
  | "istituzioni"
  | "digitale"
  | "diritti"
  | "valori"
  | "istruzione"
  | "migrazioni"
  | "mondo"
  | "difesa";

export const TOPICS: Record<Topic, Record<Lang, string>> = {
  fisco: { it: "Fisco", en: "Taxation" },
  lavoro: { it: "Lavoro", en: "Work" },
  welfare: { it: "Welfare", en: "Welfare" },
  mercato: { it: "Mercato e imprese", en: "Markets and firms" },
  ambiente: { it: "Ambiente", en: "Environment" },
  sicurezza: { it: "Sicurezza", en: "Security" },
  giustizia: { it: "Giustizia", en: "Justice" },
  liberta: { it: "Libertà civili", en: "Civil liberties" },
  istituzioni: { it: "Istituzioni", en: "Institutions" },
  digitale: { it: "Digitale", en: "Digital" },
  diritti: { it: "Diritti", en: "Rights" },
  valori: { it: "Valori e religione", en: "Values and religion" },
  istruzione: { it: "Scuola", en: "Schools" },
  migrazioni: { it: "Migrazioni", en: "Migration" },
  mondo: { it: "Europa e mondo", en: "Europe and the world" },
  difesa: { it: "Difesa", en: "Defence" },
};

export type Question = {
  /** Stable id: stored answers refer to it, never reassign. */
  id: number;
  it: string;
  en: string;
  /** Shift on each axis for "strongly agree" (−2…+2); disagreement flips it. */
  w: Weights;
  topic: Topic;
  /** Part of the 24-statement quick route. */
  core?: true;
};

const z = (partial: Partial<Weights>): Weights => ({
  e: partial.e ?? 0,
  a: partial.a ?? 0,
  c: partial.c ?? 0,
  s: partial.s ?? 0,
});

const Q = (
  id: number,
  topic: Topic,
  w: Partial<Weights>,
  it: string,
  en: string,
  core?: true,
): Question => ({ id, topic, w: z(w), it, en, ...(core ? { core } : {}) });

export const QUESTIONS: Question[] = [
  // ── 1–30: the original bank (ids are stored with every answer) ──────────────
  Q(
    1,
    "fisco",
    { e: -2 },
    "Aumentare le imposte sui grandi patrimoni è un modo equo per finanziare sanità, scuola e infrastrutture.",
    "Raising taxes on large fortunes is a fair way to fund healthcare, schools and infrastructure.",
    true,
  ),
  Q(
    2,
    "mercato",
    { e: 2 },
    "Energia, acqua e trasporti funzionano meglio se gestiti da imprese private piuttosto che dallo Stato.",
    "Energy, water and transport work better when run by private companies rather than the state.",
    true,
  ),
  Q(
    3,
    "lavoro",
    { e: -2 },
    "La legge dovrebbe garantire un salario minimo alto, anche se alcune imprese assumessero meno.",
    "The law should guarantee a high minimum wage, even if some firms then hired fewer people.",
  ),
  Q(
    4,
    "mercato",
    { e: 2, s: -1 },
    "Commercio aperto e investimenti esteri fanno, nel complesso, più bene che male a chi lavora.",
    "Open trade and foreign investment do, on balance, more good than harm for working people.",
  ),
  Q(
    5,
    "mercato",
    { e: -2, a: 1 },
    "Se un'impresa è strategica per il Paese, lo Stato deve poter assumerne il controllo.",
    "If a company is strategically vital, the state should be able to take control of it.",
  ),
  Q(
    6,
    "fisco",
    { e: 2 },
    "Prima di nuova spesa sociale, il bilancio pubblico dovrebbe tornare in equilibrio.",
    "Public budgets should be brought back to balance before any new social spending.",
  ),
  Q(
    7,
    "sicurezza",
    { a: 2 },
    "Per prevenire i reati è giusto ampliare i poteri di perquisizione e fermo della polizia.",
    "Preventing crime justifies giving the police broader powers to search and detain.",
    true,
  ),
  Q(
    8,
    "liberta",
    { a: -2, c: -1 },
    "Si deve poter pubblicare anche opinioni che la maggioranza trova offensive.",
    "People should be free to publish opinions that most of society finds offensive.",
    true,
  ),
  Q(
    9,
    "istituzioni",
    { a: 2 },
    "In una crisi grave, un leader deciso dovrebbe poter scavalcare il parlamento per un tempo limitato.",
    "In a serious crisis, a decisive leader should be able to bypass parliament for a limited time.",
    true,
  ),
  Q(
    10,
    "digitale",
    { a: -2 },
    "Lo Stato non dovrebbe raccogliere dati di massa sui cittadini, nemmeno in nome della sicurezza.",
    "The state should not collect mass data on citizens, even in the name of security.",
    true,
  ),
  Q(
    11,
    "mondo",
    { s: -2, c: -1 },
    "Clima, commercio e migrazioni si decidono meglio insieme ad altri Paesi che da soli.",
    "Climate, trade and migration are better decided together with other countries than alone.",
    true,
  ),
  Q(
    12,
    "mondo",
    { s: 2 },
    "Se l'interesse nazionale contrasta con un trattato, deve prevalere l'interesse nazionale.",
    "When the national interest conflicts with a treaty, the national interest should prevail.",
    true,
  ),
  Q(
    13,
    "migrazioni",
    { c: -2, s: -1 },
    "L'immigrazione, con regole chiare, è una risorsa per il futuro del Paese.",
    "Immigration, under clear rules, is an asset for a country's future.",
  ),
  Q(
    14,
    "istruzione",
    { c: 2, s: 1 },
    "La scuola dovrebbe trasmettere prima di tutto storia, lingua e tradizioni nazionali.",
    "Schools should first of all pass on national history, language and traditions.",
  ),
  Q(
    15,
    "valori",
    { c: 2 },
    "Famiglia e patrimonio religioso meritano una protezione particolare nella legge.",
    "Family and religious heritage deserve special protection in law.",
    true,
  ),
  Q(
    16,
    "diritti",
    { c: -2 },
    "La legge deve rimuovere gli ostacoli subiti da donne, minoranze e persone LGBTQ+, anche se questo cambia consuetudini antiche.",
    "The law should remove barriers faced by women, minorities and LGBTQ+ people, even when that changes long-standing customs.",
    true,
  ),
  Q(
    17,
    "ambiente",
    { e: -1, c: -1 },
    "I limiti ambientali devono poter frenare la crescita, anche a costo di posti di lavoro nel breve periodo.",
    "Environmental limits should be allowed to restrain growth, even at the cost of jobs in the short term.",
  ),
  Q(
    18,
    "istituzioni",
    { a: 1, s: -1 },
    "Istituzioni indipendenti ed esperti dovrebbero a volte poter correggere ciò che vuole una maggioranza del momento.",
    "Independent institutions and experts should sometimes be able to overrule what a momentary majority wants.",
  ),
  Q(
    19,
    "liberta",
    { a: 2, c: 1 },
    "È accettabile limitare una protesta che blocca in modo grave la vita quotidiana.",
    "It is acceptable to restrict a protest that seriously disrupts daily life.",
  ),
  Q(
    20,
    "migrazioni",
    { s: 2, c: 1, e: 1 },
    "Il welfare pieno dovrebbe spettare prima a chi è già cittadino; chi arriva dovrebbe attendere.",
    "Full welfare should go first to existing citizens; newcomers should wait before receiving it.",
  ),
  Q(
    21,
    "welfare",
    { e: -2 },
    "Sanità e istruzione devono restare pubbliche e gratuite, anche se questo richiede più tasse.",
    "Healthcare and education should stay public and free, even if that takes higher taxes.",
    true,
  ),
  Q(
    22,
    "lavoro",
    { e: 2 },
    "Meno vincoli su contratti e licenziamenti aiuterebbero le imprese a creare più lavoro.",
    "Fewer rules on contracts and dismissals would help firms create more jobs.",
    true,
  ),
  Q(
    23,
    "liberta",
    { a: -2, c: -1 },
    "Il consumo personale di cannabis non dovrebbe essere un reato.",
    "Personal cannabis use should not be a crime.",
  ),
  Q(
    24,
    "giustizia",
    { a: 2, c: 1 },
    "Pene più severe sono il modo più efficace per ridurre la criminalità.",
    "Harsher sentences are the most effective way to reduce crime.",
    true,
  ),
  Q(
    25,
    "istituzioni",
    { a: -2 },
    "Un giudice deve poter bloccare una legge voluta dal governo se viola i diritti fondamentali.",
    "A judge should be able to block a law the government wants if it violates fundamental rights.",
    true,
  ),
  Q(
    26,
    "diritti",
    { c: -2, a: -1 },
    "Il fine vita assistito dovrebbe essere una scelta legale per chi lo chiede in modo consapevole.",
    "Assisted dying should be a legal choice for people who request it knowingly.",
    true,
  ),
  Q(
    27,
    "valori",
    { c: 2 },
    "Una società funziona meglio quando condivide valori morali comuni, anche di origine religiosa.",
    "A society works better when it shares common moral values, including religious ones.",
    true,
  ),
  Q(
    28,
    "mondo",
    { s: 2, e: -1 },
    "Il Paese dovrebbe produrre in casa energia, farmaci e tecnologia strategica, anche se costa di più.",
    "The country should produce its own energy, medicines and strategic technology, even at higher cost.",
  ),
  Q(
    29,
    "mondo",
    { s: -2, a: -1 },
    "Le sentenze delle corti internazionali dovrebbero valere anche quando danno torto al nostro governo.",
    "International court rulings should apply even when they go against our own government.",
    true,
  ),
  Q(
    30,
    "migrazioni",
    { s: 2, a: 1 },
    "I confini vanno controllati con fermezza, anche a costo di rallentare commercio e viaggi.",
    "Borders should be firmly controlled, even if that slows down trade and travel.",
    true,
  ),

  // ── 31–60: Meridiano 3 ───────────────────────────────────────────────────────
  Q(
    31,
    "welfare",
    { e: -2 },
    "Le pensioni dovrebbero essere garantite soprattutto dallo Stato, non da fondi privati.",
    "Pensions should be guaranteed mainly by the state, not by private funds.",
  ),
  Q(
    32,
    "fisco",
    { e: 2 },
    "Un'aliquota unica e bassa sarebbe più giusta di un sistema di imposte progressive.",
    "A single low flat tax rate would be fairer than a progressive tax system.",
    true,
  ),
  Q(
    33,
    "digitale",
    { e: -1 },
    "Le grandi piattaforme digitali andrebbero divise in più società quando dominano il loro mercato.",
    "Large digital platforms should be split up when they dominate their market.",
  ),
  Q(
    34,
    "welfare",
    { e: 2 },
    "I sussidi a chi non lavora andrebbero ridotti per incoraggiare la ricerca di un impiego.",
    "Benefits for people out of work should be cut to encourage job seeking.",
  ),
  Q(
    35,
    "mercato",
    { e: -2 },
    "Nelle città dove la casa costa troppo, lo Stato dovrebbe fissare un tetto agli affitti.",
    "In cities where housing costs too much, the state should cap rents.",
    true,
  ),
  Q(
    36,
    "mercato",
    { e: 2 },
    "Licenze di taxi, farmacie e ordini professionali andrebbero liberalizzate per far entrare nuovi concorrenti.",
    "Licences for taxis, pharmacies and the regulated professions should be opened up to new competitors.",
  ),
  Q(
    37,
    "lavoro",
    { e: -2 },
    "I lavoratori dovrebbero eleggere propri rappresentanti nei consigli di amministrazione delle grandi imprese.",
    "Workers should elect their own representatives to the boards of large companies.",
  ),
  Q(
    38,
    "ambiente",
    { e: 2 },
    "Per ridurre le emissioni funziona meglio un prezzo del carbonio lasciato al mercato che divieti e sussidi pubblici.",
    "To cut emissions, a carbon price left to the market works better than public bans and subsidies.",
  ),
  Q(
    39,
    "digitale",
    { a: 2 },
    "Il riconoscimento facciale nei luoghi pubblici è uno strumento legittimo per la sicurezza.",
    "Facial recognition in public places is a legitimate security tool.",
  ),
  Q(
    40,
    "giustizia",
    { a: -2, c: -1 },
    "Il carcere dovrebbe servire prima di tutto a rieducare, non a punire.",
    "Prison should serve first of all to rehabilitate, not to punish.",
  ),
  Q(
    41,
    "difesa",
    { a: 1, c: 1, s: 1 },
    "Un servizio militare o civile obbligatorio per i giovani rafforzerebbe il Paese.",
    "Compulsory military or civil service for young people would strengthen the country.",
  ),
  Q(
    42,
    "liberta",
    { a: -2 },
    "Le piattaforme online non dovrebbero rimuovere contenuti legali, nemmeno se vengono giudicati disinformazione.",
    "Online platforms should not remove legal content, even when it is judged to be misinformation.",
  ),
  Q(
    43,
    "istituzioni",
    { a: 2 },
    "Un governo eletto dovrebbe poter governare senza essere frenato da troppi contrappesi.",
    "An elected government should be able to govern without being held back by too many checks and balances.",
  ),
  Q(
    44,
    "istituzioni",
    { a: -1 },
    "Referendum e iniziative popolari dovrebbero avere più peso nelle decisioni pubbliche.",
    "Referendums and citizens' initiatives should carry more weight in public decisions.",
  ),
  Q(
    45,
    "lavoro",
    { a: 1, e: 1 },
    "Il diritto di sciopero nei servizi essenziali andrebbe limitato più di oggi.",
    "The right to strike in essential services should be restricted more than it is today.",
  ),
  Q(
    46,
    "diritti",
    { c: -2 },
    "Le coppie dello stesso sesso dovrebbero poter adottare figli alle stesse condizioni delle altre.",
    "Same-sex couples should be able to adopt children on the same terms as other couples.",
    true,
  ),
  Q(
    47,
    "valori",
    { c: 2, s: 1 },
    "Il calo delle nascite è un'emergenza nazionale che giustifica un forte sostegno alla famiglia tradizionale.",
    "Falling birth rates are a national emergency that justifies strong support for the traditional family.",
    true,
  ),
  Q(
    48,
    "valori",
    { c: -2 },
    "Le religioni non dovrebbero ricevere alcun finanziamento o privilegio pubblico.",
    "Religions should receive no public funding or privilege of any kind.",
  ),
  Q(
    49,
    "istruzione",
    { c: 2 },
    "L'educazione sessuale e affettiva spetta alle famiglie, non alla scuola.",
    "Sex and relationships education belongs to families, not to schools.",
  ),
  Q(
    50,
    "ambiente",
    { c: -1, e: -1 },
    "Per il clima è giusto chiedere a tutti di cambiare abitudini quotidiane come dieta, auto e voli.",
    "For the climate's sake it is right to ask everyone to change daily habits such as diet, driving and flying.",
  ),
  Q(
    51,
    "valori",
    { c: 2 },
    "La ricerca scientifica va fermata quando tocca la vita umana nascente, per esempio con la modifica genetica degli embrioni.",
    "Scientific research should stop where it touches early human life, for example the genetic editing of embryos.",
  ),
  Q(
    52,
    "diritti",
    { c: -2, a: -1 },
    "Una persona dovrebbe poter cambiare il genere sui documenti senza passare da un giudice o da un medico.",
    "A person should be able to change the gender on their documents without going through a judge or a doctor.",
  ),
  Q(
    53,
    "istruzione",
    { c: 1, a: 1 },
    "Nelle scuole servono più disciplina e più rispetto per l'autorità degli insegnanti.",
    "Schools need more discipline and more respect for teachers' authority.",
  ),
  Q(
    54,
    "mondo",
    { s: -2 },
    "Il Paese dovrebbe cedere più poteri all'Unione Europea, fino a un vero governo federale.",
    "The country should hand more powers to the European Union, up to a true federal government.",
    true,
  ),
  Q(
    55,
    "difesa",
    { s: -2 },
    "Un esercito europeo comune sarebbe preferibile a eserciti solo nazionali.",
    "A common European army would be preferable to purely national armies.",
  ),
  Q(
    56,
    "mondo",
    { s: 2 },
    "La legge nazionale dovrebbe sempre prevalere su quella europea.",
    "National law should always prevail over European law.",
    true,
  ),
  Q(
    57,
    "mondo",
    { s: -2 },
    "I Paesi ricchi dovrebbero aumentare gli aiuti allo sviluppo, anche se costano ai contribuenti.",
    "Rich countries should increase development aid, even though it costs taxpayers.",
  ),
  Q(
    58,
    "migrazioni",
    { s: 1, c: 1 },
    "Chi chiede la cittadinanza dovrebbe superare un esame su lingua, storia e valori del Paese.",
    "People applying for citizenship should pass a test on the country's language, history and values.",
  ),
  Q(
    59,
    "migrazioni",
    { s: -1, c: -1 },
    "Chi fugge da guerre e persecuzioni ha diritto all'accoglienza, anche se gli arrivi aumentano.",
    "People fleeing war and persecution are entitled to protection, even if arrivals increase.",
  ),
  Q(
    60,
    "mercato",
    { s: 2, e: -1 },
    "Lo Stato dovrebbe impedire la vendita di imprese strategiche ad acquirenti stranieri.",
    "The state should block the sale of strategic companies to foreign buyers.",
  ),
];

export type Mode = "rapido" | "completo";

export const MODES: Mode[] = ["rapido", "completo"];

/** Statements in a route, minus the ones the admin switched off. */
export function routeQuestions(mode: Mode, disabled: number[]): Question[] {
  const off = new Set(disabled);
  return QUESTIONS.filter((q) => !off.has(q.id) && (mode === "completo" || q.core));
}
