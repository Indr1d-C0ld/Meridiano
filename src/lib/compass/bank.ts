export type Lang = "it" | "en";
export type Axis = "e" | "a" | "c" | "s";

export type Weights = Record<Axis, number>;

export type Question = {
  id: number;
  it: string;
  en: string;
  w: Weights;
};

const z = (partial: Partial<Weights>): Weights => ({
  e: partial.e ?? 0,
  a: partial.a ?? 0,
  c: partial.c ?? 0,
  s: partial.s ?? 0,
});

export const QUESTIONS: Question[] = [
  {
    id: 1,
    it: "Aumentare le imposte sui grandi patrimoni è un modo equo per finanziare sanità, scuola e infrastrutture.",
    en: "Raising taxes on large fortunes is a fair way to fund healthcare, schools and infrastructure.",
    w: z({ e: -2 }),
  },
  {
    id: 2,
    it: "Energia, acqua e trasporti funzionano meglio se gestiti da imprese private piuttosto che dallo Stato.",
    en: "Energy, water and transport work better when run by private companies rather than the state.",
    w: z({ e: 2 }),
  },
  {
    id: 3,
    it: "La legge dovrebbe garantire un salario minimo alto, anche se alcune imprese assumessero meno.",
    en: "The law should guarantee a high minimum wage, even if some firms then hired fewer people.",
    w: z({ e: -2 }),
  },
  {
    id: 4,
    it: "Commercio aperto e investimenti esteri fanno, nel complesso, più bene che male a chi lavora.",
    en: "Open trade and foreign investment do, on balance, more good than harm for working people.",
    w: z({ e: 2, s: -1 }),
  },
  {
    id: 5,
    it: "Se un'impresa è strategica per il Paese, lo Stato deve poter assumerne il controllo.",
    en: "If a company is strategically vital, the state should be able to take control of it.",
    w: z({ e: -2, a: 1 }),
  },
  {
    id: 6,
    it: "Prima di nuova spesa sociale, il bilancio pubblico dovrebbe tornare in equilibrio.",
    en: "Public budgets should be brought back to balance before any new social spending.",
    w: z({ e: 2 }),
  },
  {
    id: 7,
    it: "Per prevenire i reati è giusto ampliare i poteri di perquisizione e fermo della polizia.",
    en: "Preventing crime justifies giving the police broader powers to search and detain.",
    w: z({ a: 2 }),
  },
  {
    id: 8,
    it: "Si deve poter pubblicare anche opinioni che la maggioranza trova offensive.",
    en: "People should be free to publish opinions that most of society finds offensive.",
    w: z({ a: -2, c: -1 }),
  },
  {
    id: 9,
    it: "In una crisi grave, un leader deciso dovrebbe poter scavalcare il parlamento per un tempo limitato.",
    en: "In a serious crisis, a decisive leader should be able to bypass parliament for a limited time.",
    w: z({ a: 2 }),
  },
  {
    id: 10,
    it: "Lo Stato non dovrebbe raccogliere dati di massa sui cittadini, nemmeno in nome della sicurezza.",
    en: "The state should not collect mass data on citizens, even in the name of security.",
    w: z({ a: -2 }),
  },
  {
    id: 11,
    it: "Clima, commercio e migrazioni si decidono meglio insieme ad altri Paesi che da soli.",
    en: "Climate, trade and migration are better decided together with other countries than alone.",
    w: z({ s: -2, c: -1 }),
  },
  {
    id: 12,
    it: "Se l'interesse nazionale contrasta con un trattato, deve prevalere l'interesse nazionale.",
    en: "When the national interest conflicts with a treaty, the national interest should prevail.",
    w: z({ s: 2 }),
  },
  {
    id: 13,
    it: "L'immigrazione, con regole chiare, è una risorsa per il futuro del Paese.",
    en: "Immigration, under clear rules, is an asset for a country's future.",
    w: z({ c: -2, s: -1 }),
  },
  {
    id: 14,
    it: "La scuola dovrebbe trasmettere prima di tutto storia, lingua e tradizioni nazionali.",
    en: "Schools should first of all pass on national history, language and traditions.",
    w: z({ c: 2, s: 1 }),
  },
  {
    id: 15,
    it: "Famiglia e patrimonio religioso meritano una protezione particolare nella legge.",
    en: "Family and religious heritage deserve special protection in law.",
    w: z({ c: 2 }),
  },
  {
    id: 16,
    it: "La legge deve rimuovere gli ostacoli subiti da donne, minoranze e persone LGBTQ+, anche se questo cambia consuetudini antiche.",
    en: "The law should remove barriers faced by women, minorities and LGBTQ+ people, even when that changes long-standing customs.",
    w: z({ c: -2 }),
  },
  {
    id: 17,
    it: "I limiti ambientali devono poter frenare la crescita, anche a costo di posti di lavoro nel breve periodo.",
    en: "Environmental limits should be allowed to restrain growth, even at the cost of jobs in the short term.",
    w: z({ e: -1, c: -1 }),
  },
  {
    id: 18,
    it: "Istituzioni indipendenti ed esperti dovrebbero a volte poter correggere ciò che vuole una maggioranza del momento.",
    en: "Independent institutions and experts should sometimes be able to overrule what a momentary majority wants.",
    w: z({ a: 1, s: -1 }),
  },
  {
    id: 19,
    it: "È accettabile limitare una protesta che blocca in modo grave la vita quotidiana.",
    en: "It is acceptable to restrict a protest that seriously disrupts daily life.",
    w: z({ a: 2, c: 1 }),
  },
  {
    id: 20,
    it: "Il welfare pieno dovrebbe spettare prima a chi è già cittadino; chi arriva dovrebbe attendere.",
    en: "Full welfare should go first to existing citizens; newcomers should wait before receiving it.",
    w: z({ s: 2, c: 1, e: 1 }),
  },
  {
    id: 21,
    it: "Sanità e istruzione devono restare pubbliche e gratuite, anche se questo richiede più tasse.",
    en: "Healthcare and education should stay public and free, even if that takes higher taxes.",
    w: z({ e: -2 }),
  },
  {
    id: 22,
    it: "Meno vincoli su contratti e licenziamenti aiuterebbero le imprese a creare più lavoro.",
    en: "Fewer rules on contracts and dismissals would help firms create more jobs.",
    w: z({ e: 2 }),
  },
  {
    id: 23,
    it: "Il consumo personale di cannabis non dovrebbe essere un reato.",
    en: "Personal cannabis use should not be a crime.",
    w: z({ a: -2, c: -1 }),
  },
  {
    id: 24,
    it: "Pene più severe sono il modo più efficace per ridurre la criminalità.",
    en: "Harsher sentences are the most effective way to reduce crime.",
    w: z({ a: 2, c: 1 }),
  },
  {
    id: 25,
    it: "Un giudice deve poter bloccare una legge voluta dal governo se viola i diritti fondamentali.",
    en: "A judge should be able to block a law the government wants if it violates fundamental rights.",
    w: z({ a: -2 }),
  },
  {
    id: 26,
    it: "Il fine vita assistito dovrebbe essere una scelta legale per chi lo chiede in modo consapevole.",
    en: "Assisted dying should be a legal choice for people who request it knowingly.",
    w: z({ c: -2, a: -1 }),
  },
  {
    id: 27,
    it: "Una società funziona meglio quando condivide valori morali comuni, anche di origine religiosa.",
    en: "A society works better when it shares common moral values, including religious ones.",
    w: z({ c: 2 }),
  },
  {
    id: 28,
    it: "Il Paese dovrebbe produrre in casa energia, farmaci e tecnologia strategica, anche se costa di più.",
    en: "The country should produce its own energy, medicines and strategic technology, even at higher cost.",
    w: z({ s: 2, e: -1 }),
  },
  {
    id: 29,
    it: "Le sentenze delle corti internazionali dovrebbero valere anche quando danno torto al nostro governo.",
    en: "International court rulings should apply even when they go against our own government.",
    w: z({ s: -2, a: -1 }),
  },
  {
    id: 30,
    it: "I confini vanno controllati con fermezza, anche a costo di rallentare commercio e viaggi.",
    en: "Borders should be firmly controlled, even if that slows down trade and travel.",
    w: z({ s: 2, a: 1 }),
  },
];

export type Profile = {
  id: string;
  e: number;
  a: number;
  c: number;
  s: number;
  name: Record<Lang, string>;
  short: Record<Lang, string>;
  blurb: Record<Lang, string>;
  figure: string;
  years: string;
  role: Record<Lang, string>;
  why: Record<Lang, string>;
};

const P = (
  id: string,
  e: number,
  a: number,
  c: number,
  s: number,
  nameIt: string,
  nameEn: string,
  shortIt: string,
  shortEn: string,
  blurbIt: string,
  blurbEn: string,
  figure: string,
  years: string,
  roleIt: string,
  roleEn: string,
  whyIt: string,
  whyEn: string,
): Profile => ({
  id,
  e,
  a,
  c,
  s,
  name: { it: nameIt, en: nameEn },
  short: { it: shortIt, en: shortEn },
  blurb: { it: blurbIt, en: blurbEn },
  figure,
  years,
  role: { it: roleIt, en: roleEn },
  why: { it: whyIt, en: whyEn },
});

export const PROFILES: Profile[] = [
  P(
    "libertarian-socialist",
    -78,
    -72,
    -30,
    -8,
    "Socialismo libertario",
    "Libertarian socialism",
    "Soc. libertario",
    "Lib. socialist",
    "Privilegi l'eguaglianza economica senza consegnarla a uno Stato padrone. Il potere, pubblico o privato, convince poco se non resta controllabile da chi lo subisce.",
    "You favour economic equality without handing it to a master state. Power, public or private, carries little weight unless the people under it can check it.",
    "Noam Chomsky",
    "1928–",
    "Linguista e saggista politico",
    "Linguist and political writer",
    "Ha difeso un socialismo antiautoritario, ostile sia al capitale concentrato sia alla burocrazia di partito. Il punto in comune è la diffidenza verso il comando, non la biografia.",
    "He argued for an anti-authoritarian socialism, hostile both to concentrated capital and to party bureaucracy. What you share is the distrust of command, not the biography.",
  ),
  P(
    "social-democrat",
    -62,
    8,
    -28,
    -42,
    "Socialdemocrazia",
    "Social democracy",
    "Socialdemocrazia",
    "Social democrat",
    "Ti riconosci in un welfare ampio, finanziato dalla fiscalità, dentro la democrazia parlamentare. Il mercato resta, ma non decide da solo di scuola, salute e lavoro.",
    "You recognise yourself in a broad, tax-funded welfare state inside parliamentary democracy. Markets stay, but they do not alone decide schools, health or work.",
    "Olof Palme",
    "1927–1986",
    "Primo ministro svedese",
    "Prime minister of Sweden",
    "Volto della socialdemocrazia scandinava: welfare universale, eguaglianza fiscale e una politica estera che guardava oltre il confine nazionale.",
    "A face of Scandinavian social democracy: universal welfare, fiscal equality, and a foreign policy that looked past the national border.",
  ),
  P(
    "green",
    -42,
    -28,
    -82,
    -48,
    "Ecologismo progressista",
    "Green progressivism",
    "Ecologismo",
    "Green",
    "Il limite ecologico viene prima della crescita, e i diritti di chi ha meno voce contano quanto il prodotto interno. Diffidi delle soluzioni che concentrano il potere anche quando promettono efficienza.",
    "Ecological limits come before growth, and the rights of people with less voice count as much as output. You distrust solutions that concentrate power, even when they promise efficiency.",
    "Petra Kelly",
    "1947–1992",
    "Cofondatrice dei Verdi tedeschi",
    "Co-founder of the German Greens",
    "Ha tenuto insieme ecologia, pacifismo e diritti civili, rifiutando sia il produttivismo sia l'autorità centrale come risposte sufficienti.",
    "She held ecology, pacifism and civil rights together, refusing both productivism and central authority as sufficient answers.",
  ),
  P(
    "social-liberal",
    -22,
    -18,
    -48,
    -38,
    "Liberalismo sociale",
    "Social liberalism",
    "Lib. sociale",
    "Social liberal",
    "Difendi i diritti individuali e una rete pubblica contro l'esclusione, senza voler sostituire il mercato. Il cambiamento culturale ti sembra un fatto da accompagnare, non da frenare.",
    "You defend individual rights and a public net against exclusion, without wanting to replace the market. Cultural change looks like something to accompany, not to brake.",
    "Barack Obama",
    "1961–",
    "Presidente degli Stati Uniti",
    "President of the United States",
    "Liberalismo sociale di governo: diritti civili, protezione pubblica e apertura internazionale, dentro un'economia di mercato regolata e non rovesciata.",
    "Governing social liberalism: civil rights, a public safety net and international openness, inside a regulated market economy rather than a replaced one.",
  ),
  P(
    "third-way",
    22,
    12,
    -12,
    -22,
    "Centro riformista",
    "Reformist centre",
    "Centro riformista",
    "Reformist centre",
    "Cerchi un centro che riformi senza rovesciare: economia aperta, Stato utile, poca bandiera. La competenza e il risultato ti interessano più della purezza ideologica.",
    "You look for a centre that reforms without overturning: an open economy, a useful state, few flags. Competence and results interest you more than ideological purity.",
    "Tony Blair",
    "1953–",
    "Primo ministro britannico",
    "Prime minister of the United Kingdom",
    "La «terza via» laburista: mercato, riforma dello Stato sociale e ancoraggio internazionale, a distanza dalla sinistra classista e dal conservatorismo identitario.",
    "The Labour “third way”: markets, welfare-state reform and an international anchor, at a distance from both class left and identity conservatism.",
  ),
  P(
    "christian-democrat",
    8,
    32,
    68,
    18,
    "Democrazia cristiana",
    "Christian democracy",
    "Dem. cristiana",
    "Christian democrat",
    "L'ordine sociale, per te, nasce da corpi intermedi — famiglia, comunità, tradizione — più che dal solo individuo o da uno Stato onnipresente. Mediazione e continuità battono la rottura.",
    "For you, social order grows from intermediate bodies — family, community, tradition — more than from the lone individual or an ever-present state. Mediation and continuity beat rupture.",
    "Alcide De Gasperi",
    "1881–1954",
    "Statista italiano",
    "Italian statesman",
    "Padre della Democrazia Cristiana e tra i fondatori dell'integrazione europea: centro sociale, radici popolari e costruzione istituzionale paziente.",
    "A founder of Italian Christian Democracy and of European integration: a social centre, popular roots, and patient institution-building.",
  ),
  P(
    "market-liberal",
    82,
    -42,
    -8,
    8,
    "Liberalismo di mercato",
    "Market liberalism",
    "Lib. di mercato",
    "Market liberal",
    "La prosperità, nella tua lettura, viene da prezzi, concorrenza e scelta. Lo Stato deve fissare regole chiare — e poi farsi da parte, soprattutto nell'economia.",
    "In your reading, prosperity comes from prices, competition and choice. The state should set clear rules — then step aside, especially in the economy.",
    "Milton Friedman",
    "1912–2006",
    "Economista",
    "Economist",
    "Ha argomentato che la libertà economica produce prosperità meglio della direzione pubblica, con uno Stato limitato nelle imprese e presente, semmai, sulla moneta.",
    "He argued that economic freedom produces prosperity better than public direction, with a state limited in enterprise and, if anything, present in money.",
  ),
  P(
    "libertarian",
    74,
    -82,
    6,
    28,
    "Libertarismo",
    "Libertarianism",
    "Libertarismo",
    "Libertarian",
    "Libertà personale e libertà economica ti sembrano la stessa cosa. Un piano centrale, fiscale o morale, ti appare come una conoscenza che nessuno possiede per intero.",
    "Personal freedom and economic freedom look like the same thing to you. A central plan, fiscal or moral, looks like knowledge that nobody fully possesses.",
    "Friedrich Hayek",
    "1899–1992",
    "Economista e filosofo",
    "Economist and philosopher",
    "Liberismo classico: l'ordine nasce da regole generali e dalla conoscenza dispersa fra milioni di persone, non da un progetto disegnato al centro.",
    "Classical liberalism: order comes from general rules and from knowledge scattered across millions of people, not from a design drawn at the centre.",
  ),
  P(
    "thatcherite",
    72,
    48,
    52,
    48,
    "Conservatorismo di mercato",
    "Market conservatism",
    "Cons. di mercato",
    "Market conservative",
    "Mercato, responsabilità individuale e una nazione che intende decidere da sé. Lo Stato è legittimo quando garantisce ordine e proprietà, non quando redistribuisce a largo raggio.",
    "Markets, individual responsibility, and a nation that means to decide for itself. The state is legitimate when it secures order and property, not when it redistributes widely.",
    "Margaret Thatcher",
    "1925–2013",
    "Prima ministra britannica",
    "Prime minister of the United Kingdom",
    "Ha unito disciplina di mercato, proprietà diffusa e un'idea esigente di nazione e di ordine pubblico. Il ritratto riguarda quell'insieme, non ogni scelta di governo.",
    "She joined market discipline, wider ownership, and a demanding idea of nation and public order. The portrait is that combination, not every act of her government.",
  ),
  P(
    "gaullist",
    4,
    58,
    32,
    86,
    "Sovranismo istituzionale",
    "Institutional souverainism",
    "Sovranismo istituz.",
    "Souverainism",
    "Lo Stato è lo strumento della sovranità, non un male necessario. Indipendenza strategica, istituzioni salde e un interesse nazionale esplicito contano più del libero scambio come dogma.",
    "The state is the instrument of sovereignty, not a necessary evil. Strategic independence, firm institutions and an explicit national interest count more than free trade as a dogma.",
    "Charles de Gaulle",
    "1890–1970",
    "Presidente francese",
    "President of France",
    "Sovranità dello Stato, indipendenza strategica e istituzioni forti, con un conservatorismo che non si risolve nel liberismo economico.",
    "State sovereignty, strategic independence and strong institutions, with a conservatism that does not reduce to economic liberalism.",
  ),
  P(
    "center-pragmatic",
    6,
    10,
    12,
    -12,
    "Centrismo pragmatico",
    "Pragmatic centrism",
    "Centrismo",
    "Pragmatic centre",
    "Preferisci il passo corto e l'accordo largo alla purezza. Stabilità, conti sorvegliati e un cambiamento incrementale ti descrivono meglio di uno schema ideologico.",
    "You prefer a short step and a wide agreement to purity. Stability, watched accounts and incremental change describe you better than an ideological scheme.",
    "Angela Merkel",
    "1954–",
    "Cancelliera tedesca",
    "Chancellor of Germany",
    "Centrismo di lunga durata: compromesso, cautela fiscale, Europa pratica. È il riferimento di chi non si lascia tirare agli estremi degli assi.",
    "Long-run centrism: compromise, fiscal caution, practical Europe. The reference for someone who is not pulled to the ends of the axes.",
  ),
  P(
    "labor-left",
    -68,
    28,
    -18,
    22,
    "Sinistra del lavoro",
    "Labour left",
    "Sinistra del lavoro",
    "Labour left",
    "Lavoro e redistribuzione sono il cuore, insieme a un orgoglio di popolo che non si scioglie nel solo cosmopolitismo. Il pubblico deve poter correggere il mercato senza dissolvere le istituzioni.",
    "Work and redistribution are the core, together with a popular pride that does not dissolve into cosmopolitanism alone. The public should be able to correct the market without dissolving institutions.",
    "Luiz Inácio Lula da Silva",
    "1945–",
    "Presidente brasiliano",
    "President of Brazil",
    "Sinistra del lavoro nel Sud globale: redistribuzione, ruolo pubblico nell'economia e un nazionalismo popolare che non rinnega le istituzioni elettive.",
    "A labour left of the global South: redistribution, a public role in the economy, and a popular nationalism that does not renounce elective institutions.",
  ),
  P(
    "civil-libertarian",
    -8,
    -78,
    -22,
    -18,
    "Liberismo dei diritti",
    "Civil libertarianism",
    "Diritti civili",
    "Civil liberties",
    "La politica vale se protegge la coscienza e il diritto contro l'ideologia armata di Stato. Diffidi di chi promette il bene comune sospendendo le libertà di parola, di privato e di dissenso.",
    "Politics is worth something when it protects conscience and law against an ideology armed with the state. You distrust anyone who promises the common good by suspending speech, privacy and dissent.",
    "Václav Havel",
    "1936–2011",
    "Drammaturgo e presidente ceco",
    "Playwright and Czech president",
    "Ha opposto la libertà di coscienza e lo stato di diritto al potere ideologico. Il tratto comune è la precedenza della persona sul progetto politico.",
    "He set freedom of conscience and the rule of law against ideological power. The shared trait is the priority of the person over the political project.",
  ),
  P(
    "new-deal",
    -48,
    42,
    -12,
    8,
    "Interventismo democratico",
    "Democratic interventionism",
    "Interventismo",
    "Interventionist",
    "Nella difficoltà, lo Stato deve poter agire in grande: lavoro, sicurezza sociale, direzione. Non abolisci il capitale: gli imponi un argine e una responsabilità verso chi non sta al tavolo.",
    "In hard times the state must be able to act at scale: jobs, social security, direction. You do not abolish capital: you put a bank around it and a duty toward people not at the table.",
    "Franklin D. Roosevelt",
    "1882–1945",
    "Presidente degli Stati Uniti",
    "President of the United States",
    "Il New Deal è l'esempio classico: intervento pubblico contro la crisi, sicurezza sociale e una leadership esecutiva energica, dentro la democrazia.",
    "The New Deal is the classic example: public action against a crisis, social security, and an energetic executive, inside democracy.",
  ),
  P(
    "progressive-intl",
    -36,
    -8,
    -58,
    -74,
    "Progressismo internazionale",
    "International progressivism",
    "Progr. internazionale",
    "Intl. progressive",
    "Inclusione, welfare e cooperazione tra Stati sono per te la forma adulta del progresso. I problemi grandi — clima, diritti, migrazioni — non si chiudono al confine.",
    "Inclusion, welfare and cooperation between states are, for you, the adult form of progress. Large problems — climate, rights, migration — do not stop at the border.",
    "Jacinda Ardern",
    "1980–",
    "Prima ministra neozelandese",
    "Prime minister of New Zealand",
    "Progressismo di governo: welfare, inclusione e multilateralismo, con uno stile che tiene il conflitto politico dentro regole civili.",
    "Governing progressivism: welfare, inclusion and multilateralism, with a style that keeps political conflict inside civil rules.",
  ),
  P(
    "national-conservative",
    28,
    42,
    58,
    62,
    "Conservatorismo nazionale",
    "National conservatism",
    "Cons. nazionale",
    "National conservative",
    "Istituzioni, continuità e difesa della comunità politica vengono prima degli esperimenti. Il cambiamento è ammesso se non smonta ciò che ha tenuto insieme il Paese.",
    "Institutions, continuity and the defence of the political community come before experiments. Change is allowed if it does not dismantle what has held the country together.",
    "Winston Churchill",
    "1874–1965",
    "Primo ministro britannico",
    "Prime minister of the United Kingdom",
    "Conservatorismo nazionale: continuità istituzionale, priorità della sovranità e diffidenza verso i mutamenti radicali di costume e di assetto.",
    "National conservatism: institutional continuity, the priority of sovereignty, and distrust of radical changes in custom and settlement.",
  ),
];

export type ScoreResult = {
  e: number;
  a: number;
  c: number;
  s: number;
  confidence: number;
  intensity: number;
  neutralShare: number;
  coherence: number;
  profileId: string;
  secondId: string | null;
  distance: number;
  affinity: number;
  cautious: boolean;
};

export type AxisReading = {
  axis: Axis;
  label: string;
  value: number;
  neg: string;
  pos: string;
  text: string;
};

export const AXES: Axis[] = ["e", "a", "c", "s"];

export const META: Record<
  Axis,
  { it: string; en: string; neg: Record<Lang, string>; pos: Record<Lang, string> }
> = {
  e: {
    it: "Economia",
    en: "Economy",
    neg: {
      it: "redistribuzione e intervento pubblico",
      en: "redistribution and an active state",
    },
    pos: { it: "mercato e iniziativa privata", en: "markets and private enterprise" },
  },
  a: {
    it: "Autorità",
    en: "Authority",
    neg: { it: "libertà civili e limiti al potere", en: "civil liberty and limits on power" },
    pos: { it: "ordine, sicurezza e decisione", en: "order, security and decisiveness" },
  },
  c: {
    it: "Cultura",
    en: "Culture",
    neg: { it: "cambiamento e apertura dei costumi", en: "change and more open customs" },
    pos: { it: "tradizione e continuità", en: "tradition and continuity" },
  },
  s: {
    it: "Sovranità",
    en: "Sovereignty",
    neg: { it: "cooperazione tra Stati", en: "cooperation between states" },
    pos: { it: "priorità nazionale", en: "the national priority" },
  },
};

export function profileById(id: string): Profile | undefined {
  return PROFILES.find((p) => p.id === id);
}

export function enabledQuestions(disabled: number[]): Question[] {
  const off = new Set(disabled);
  return QUESTIONS.filter((q) => !off.has(q.id));
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function affinityFromDistance(distance: number) {
  return clamp(Math.round(100 - distance * 0.62), 0, 100);
}

export function scoreAnswers(answers: Record<number, number>, disabled: number[]): ScoreResult {
  const qs = enabledQuestions(disabled);
  if (qs.length < 8) {
    throw new Error("min-questions");
  }
  const raw: Record<Axis, number> = { e: 0, a: 0, c: 0, s: 0 };
  const max: Record<Axis, number> = { e: 0, a: 0, c: 0, s: 0 };
  let absSum = 0;
  let zeros = 0;

  for (const q of qs) {
    const v = answers[q.id];
    if (v !== -2 && v !== -1 && v !== 0 && v !== 1 && v !== 2) {
      throw new Error("bad-answer");
    }
    if (v === 0) zeros += 1;
    absSum += Math.abs(v);
    for (const axis of AXES) {
      raw[axis] += v * q.w[axis];
      max[axis] += 2 * Math.abs(q.w[axis]);
    }
  }

  const norm = (axis: Axis) => (max[axis] === 0 ? 0 : Math.round((raw[axis] / max[axis]) * 100));
  const e = norm("e");
  const a = norm("a");
  const c = norm("c");
  const s = norm("s");

  const coherences: number[] = [];
  for (const axis of AXES) {
    const primary = qs.filter((q) => {
      const aw = Math.abs(q.w[axis]);
      if (aw === 0) return false;
      return AXES.every((other) => Math.abs(q.w[other]) <= aw);
    });
    const signs = primary
      .map((q) => {
        const v = answers[q.id] ?? 0;
        if (v === 0 || q.w[axis] === 0) return 0;
        return Math.sign(v * q.w[axis]);
      })
      .filter((sign) => sign !== 0);
    if (signs.length < 2) continue;
    const pos = signs.filter((sign) => sign > 0).length;
    coherences.push(Math.max(pos, signs.length - pos) / signs.length);
  }
  const coherence = coherences.length
    ? coherences.reduce((sum, n) => sum + n, 0) / coherences.length
    : 0.5;
  const intensity = absSum / (2 * qs.length);
  const neutralShare = zeros / qs.length;
  let confidence = Math.round(100 * (0.4 * intensity + 0.2 * (1 - neutralShare) + 0.4 * coherence));
  const cautious = neutralShare > 0.4 || coherence < 0.45 || intensity < 0.28;
  if (cautious) confidence = Math.min(confidence, 54);
  confidence = clamp(confidence, 6, 96);

  const ranked = PROFILES.map((p) => ({
    id: p.id,
    d: Math.hypot(p.e - e, p.a - a, p.c - c, p.s - s),
  })).sort((x, y) => x.d - y.d);
  const best = ranked[0];
  const second = ranked[1];
  const showSecond = second != null && second.d - best.d < 16;

  return {
    e,
    a,
    c,
    s,
    confidence,
    intensity: Math.round(intensity * 100),
    neutralShare: Math.round(neutralShare * 100),
    coherence: Math.round(coherence * 100),
    profileId: best.id,
    secondId: showSecond ? second.id : null,
    distance: Math.round(best.d),
    affinity: affinityFromDistance(best.d),
    cautious,
  };
}

export function axisReadings(result: Pick<ScoreResult, Axis>, lang: Lang): AxisReading[] {
  return AXES.map((axis) => {
    const value = result[axis];
    const mag = Math.abs(value);
    const pole = value < 0 ? META[axis].neg[lang] : META[axis].pos[lang];
    let text: string;
    if (mag < 12) {
      text =
        lang === "it"
          ? "Quasi in centro: su questo asse nessun polo prevale in modo utile."
          : "Near the centre: on this axis neither pole usefully prevails.";
    } else {
      const word =
        mag < 35
          ? lang === "it"
            ? "Inclinazione moderata"
            : "Moderate lean"
          : mag < 62
            ? lang === "it"
              ? "Inclinazione netta"
              : "Clear lean"
            : lang === "it"
              ? "Inclinazione molto marcata"
              : "Very marked lean";
      text = lang === "it" ? `${word} verso ${pole}.` : `${word} toward ${pole}.`;
    }
    return {
      axis,
      label: META[axis][lang],
      value,
      neg: META[axis].neg[lang],
      pos: META[axis].pos[lang],
      text,
    };
  });
}

export const CHOICES: { value: -2 | -1 | 0 | 1 | 2; it: string; en: string }[] = [
  { value: -2, it: "Per niente d'accordo", en: "Strongly disagree" },
  { value: -1, it: "Poco d'accordo", en: "Disagree" },
  { value: 0, it: "Incerto", en: "Unsure" },
  { value: 1, it: "D'accordo", en: "Agree" },
  { value: 2, it: "Molto d'accordo", en: "Strongly agree" },
];

export type Scores = Record<Axis, number>;

export type RankedProfile = { profile: Profile; distance: number; affinity: number };

/** Every profile, nearest first, with geometric distance and affinity. */
export function rankProfiles(scores: Scores): RankedProfile[] {
  return PROFILES.map((profile) => {
    const distance = Math.hypot(
      profile.e - scores.e,
      profile.a - scores.a,
      profile.c - scores.c,
      profile.s - scores.s,
    );
    return { profile, distance: Math.round(distance), affinity: affinityFromDistance(distance) };
  }).sort((x, y) => x.distance - y.distance);
}

export type Contribution = { question: Question; answer: number; delta: number };

/**
 * How many points each answer moved each axis (on the −100…+100 scale).
 * Used for "what moved you most" on the verdict page.
 */
export function contributions(
  answers: Record<number, number>,
  disabled: number[],
): Record<Axis, Contribution[]> {
  const qs = enabledQuestions(disabled).filter((q) => answers[q.id] != null);
  const out: Record<Axis, Contribution[]> = { e: [], a: [], c: [], s: [] };
  for (const axis of AXES) {
    const max = qs.reduce((sum, q) => sum + 2 * Math.abs(q.w[axis]), 0);
    if (max === 0) continue;
    for (const q of qs) {
      if (q.w[axis] === 0) continue;
      const answer = answers[q.id];
      const delta = (answer * q.w[axis] * 100) / max;
      if (Math.abs(delta) < 0.5) continue;
      out[axis].push({ question: q, answer, delta: Math.round(delta * 10) / 10 });
    }
    out[axis].sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  }
  return out;
}

/** Axis accent colours (CSS variables defined in styles.css). */
export const AXIS_COLOR: Record<Axis, string> = {
  e: "var(--color-axis-e)",
  a: "var(--color-axis-a)",
  c: "var(--color-axis-c)",
  s: "var(--color-axis-s)",
};

export function choiceLabel(value: number, lang: Lang) {
  const choice = CHOICES.find((c) => c.value === value);
  return choice ? choice[lang] : "";
}
