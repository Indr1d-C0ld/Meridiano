import type { L, Lang } from "@/lib/compass/types";

/**
 * The atlas: 24 democratic political families placed in the four-axis space.
 * Coordinates are editorial (−100…+100), not computed from data. Each family
 * has a reference figure, a few more names in the same tradition, three key
 * values and the objection its opponents raise most often.
 */
export type Profile = {
  id: string;
  e: number;
  a: number;
  c: number;
  s: number;
  name: L;
  short: L;
  blurb: L;
  figure: string;
  years: string;
  role: L;
  why: L;
  also: string[];
  values: Record<Lang, [string, string, string]>;
  critique: L;
};

export const PROFILES: Profile[] = [
  {
    id: "libertarian-socialist",
    e: -78,
    a: -72,
    c: -30,
    s: -8,
    name: { it: "Socialismo libertario", en: "Libertarian socialism" },
    short: { it: "Soc. libertario", en: "Lib. socialist" },
    blurb: {
      it: "Privilegi l'eguaglianza economica senza consegnarla a uno Stato padrone. Il potere, pubblico o privato, convince poco se non resta controllabile da chi lo subisce.",
      en: "You favour economic equality without handing it to a master state. Power, public or private, carries little weight unless the people under it can check it.",
    },
    figure: "Noam Chomsky",
    years: "1928–",
    role: { it: "Linguista e saggista politico", en: "Linguist and political writer" },
    why: {
      it: "Ha difeso un socialismo antiautoritario, ostile sia al capitale concentrato sia alla burocrazia di partito. Il punto in comune è la diffidenza verso il comando, non la biografia.",
      en: "He argued for an anti-authoritarian socialism, hostile both to concentrated capital and to party bureaucracy. What you share is the distrust of command, not the biography.",
    },
    also: ["Bertrand Russell", "Colin Ward"],
    values: {
      it: ["autogestione", "eguaglianza", "potere dal basso"],
      en: ["self-management", "equality", "power from below"],
    },
    critique: {
      it: "Chi lo critica sostiene che senza un centro di coordinamento le società complesse non reggono: l'autogestione funziona in piccolo e si inceppa in grande.",
      en: "Critics argue that complex societies cannot hold without a coordinating centre: self-management works on a small scale and jams on a large one.",
    },
  },
  {
    id: "social-democrat",
    e: -62,
    a: 8,
    c: -28,
    s: -42,
    name: { it: "Socialdemocrazia", en: "Social democracy" },
    short: { it: "Socialdemocrazia", en: "Social democrat" },
    blurb: {
      it: "Ti riconosci in un welfare ampio, finanziato dalla fiscalità, dentro la democrazia parlamentare. Il mercato resta, ma non decide da solo di scuola, salute e lavoro.",
      en: "You recognise yourself in a broad, tax-funded welfare state inside parliamentary democracy. Markets stay, but they do not alone decide schools, health or work.",
    },
    figure: "Olof Palme",
    years: "1927–1986",
    role: { it: "Primo ministro svedese", en: "Prime minister of Sweden" },
    why: {
      it: "Volto della socialdemocrazia scandinava: welfare universale, eguaglianza fiscale e una politica estera che guardava oltre il confine nazionale.",
      en: "A face of Scandinavian social democracy: universal welfare, fiscal equality, and a foreign policy that looked past the national border.",
    },
    also: ["Willy Brandt", "Sandro Pertini"],
    values: {
      it: ["welfare universale", "contrattazione", "riformismo"],
      en: ["universal welfare", "collective bargaining", "reformism"],
    },
    critique: {
      it: "I critici temono che un welfare molto esteso pesi sui conti e sulla crescita, e che una tassazione alta scoraggi chi investe e produce.",
      en: "Critics fear that a very broad welfare state weighs on public finances and growth, and that high taxes discourage those who invest and produce.",
    },
  },
  {
    id: "green",
    e: -42,
    a: -28,
    c: -82,
    s: -48,
    name: { it: "Ecologismo progressista", en: "Green progressivism" },
    short: { it: "Ecologismo", en: "Green" },
    blurb: {
      it: "Il limite ecologico viene prima della crescita, e i diritti di chi ha meno voce contano quanto il prodotto interno. Diffidi delle soluzioni che concentrano il potere anche quando promettono efficienza.",
      en: "Ecological limits come before growth, and the rights of people with less voice count as much as output. You distrust solutions that concentrate power, even when they promise efficiency.",
    },
    figure: "Petra Kelly",
    years: "1947–1992",
    role: { it: "Cofondatrice dei Verdi tedeschi", en: "Co-founder of the German Greens" },
    why: {
      it: "Ha tenuto insieme ecologia, pacifismo e diritti civili, rifiutando sia il produttivismo sia l'autorità centrale come risposte sufficienti.",
      en: "She held ecology, pacifism and civil rights together, refusing both productivism and central authority as sufficient answers.",
    },
    also: ["Alexander Langer", "Wangari Maathai"],
    values: {
      it: ["limite ecologico", "nonviolenza", "giustizia climatica"],
      en: ["ecological limits", "non-violence", "climate justice"],
    },
    critique: {
      it: "L'obiezione ricorrente: i vincoli ambientali costano soprattutto a chi ha meno, e una crescita frenata per scelta colpisce l'occupazione.",
      en: "The recurring objection: environmental constraints cost most to those with least, and growth slowed by choice hits employment.",
    },
  },
  {
    id: "social-liberal",
    e: -22,
    a: -18,
    c: -48,
    s: -38,
    name: { it: "Liberalismo sociale", en: "Social liberalism" },
    short: { it: "Lib. sociale", en: "Social liberal" },
    blurb: {
      it: "Difendi i diritti individuali e una rete pubblica contro l'esclusione, senza voler sostituire il mercato. Il cambiamento culturale ti sembra un fatto da accompagnare, non da frenare.",
      en: "You defend individual rights and a public net against exclusion, without wanting to replace the market. Cultural change looks like something to accompany, not to brake.",
    },
    figure: "Barack Obama",
    years: "1961–",
    role: { it: "Presidente degli Stati Uniti", en: "President of the United States" },
    why: {
      it: "Liberalismo sociale di governo: diritti civili, protezione pubblica e apertura internazionale, dentro un'economia di mercato regolata e non rovesciata.",
      en: "Governing social liberalism: civil rights, a public safety net and international openness, inside a regulated market economy rather than a replaced one.",
    },
    also: ["John Rawls", "Piero Gobetti"],
    values: {
      it: ["pari opportunità", "diritti civili", "mercato regolato"],
      en: ["equal opportunity", "civil rights", "regulated markets"],
    },
    critique: {
      it: "Da sinistra gli si rimprovera di accettare troppo il mercato; da destra di allargare lo Stato in nome dei diritti.",
      en: "The left faults it for accepting the market too readily; the right for expanding the state in the name of rights.",
    },
  },
  {
    id: "third-way",
    e: 22,
    a: 12,
    c: -12,
    s: -22,
    name: { it: "Centro riformista", en: "Reformist centre" },
    short: { it: "Centro riformista", en: "Reformist centre" },
    blurb: {
      it: "Cerchi un centro che riformi senza rovesciare: economia aperta, Stato utile, poca bandiera. La competenza e il risultato ti interessano più della purezza ideologica.",
      en: "You look for a centre that reforms without overturning: an open economy, a useful state, few flags. Competence and results interest you more than ideological purity.",
    },
    figure: "Tony Blair",
    years: "1953–",
    role: { it: "Primo ministro britannico", en: "Prime minister of the United Kingdom" },
    why: {
      it: "La «terza via» laburista: mercato, riforma dello Stato sociale e ancoraggio internazionale, a distanza dalla sinistra classista e dal conservatorismo identitario.",
      en: "The Labour “third way”: markets, welfare-state reform and an international anchor, at a distance from both class left and identity conservatism.",
    },
    also: ["Bill Clinton", "Romano Prodi"],
    values: {
      it: ["modernizzazione", "merito", "pragmatismo"],
      en: ["modernisation", "merit", "pragmatism"],
    },
    critique: {
      it: "Le critiche: ha diluito la sinistra nel mercato e lasciato indietro una parte del lavoro dipendente e dei territori industriali.",
      en: "The criticism: it diluted the left into the market and left behind part of the workforce and the old industrial regions.",
    },
  },
  {
    id: "christian-democrat",
    e: 8,
    a: 32,
    c: 68,
    s: 18,
    name: { it: "Democrazia cristiana", en: "Christian democracy" },
    short: { it: "Dem. cristiana", en: "Christian democrat" },
    blurb: {
      it: "L'ordine sociale, per te, nasce da corpi intermedi — famiglia, comunità, tradizione — più che dal solo individuo o da uno Stato onnipresente. Mediazione e continuità battono la rottura.",
      en: "For you, social order grows from intermediate bodies — family, community, tradition — more than from the lone individual or an ever-present state. Mediation and continuity beat rupture.",
    },
    figure: "Alcide De Gasperi",
    years: "1881–1954",
    role: { it: "Statista italiano", en: "Italian statesman" },
    why: {
      it: "Padre della Democrazia Cristiana e tra i fondatori dell'integrazione europea: centro sociale, radici popolari e costruzione istituzionale paziente.",
      en: "A founder of Italian Christian Democracy and of European integration: a social centre, popular roots, and patient institution-building.",
    },
    also: ["Konrad Adenauer", "Robert Schuman"],
    values: {
      it: ["sussidiarietà", "famiglia", "mediazione"],
      en: ["subsidiarity", "family", "mediation"],
    },
    critique: {
      it: "Le si rimprovera la tendenza alla mediazione infinita e al clientelismo, e una morale pubblica di matrice religiosa che non tutti condividono.",
      en: "It is faulted for endless mediation and patronage, and for a religiously rooted public morality that not everyone shares.",
    },
  },
  {
    id: "market-liberal",
    e: 82,
    a: -42,
    c: -8,
    s: 8,
    name: { it: "Liberalismo di mercato", en: "Market liberalism" },
    short: { it: "Lib. di mercato", en: "Market liberal" },
    blurb: {
      it: "La prosperità, nella tua lettura, viene da prezzi, concorrenza e scelta. Lo Stato deve fissare regole chiare — e poi farsi da parte, soprattutto nell'economia.",
      en: "In your reading, prosperity comes from prices, competition and choice. The state should set clear rules — then step aside, especially in the economy.",
    },
    figure: "Milton Friedman",
    years: "1912–2006",
    role: { it: "Economista", en: "Economist" },
    why: {
      it: "Ha argomentato che la libertà economica produce prosperità meglio della direzione pubblica, con uno Stato limitato nelle imprese e presente, semmai, sulla moneta.",
      en: "He argued that economic freedom produces prosperity better than public direction, with a state limited in enterprise and, if anything, present in money.",
    },
    also: ["Luigi Einaudi", "Adam Smith"],
    values: {
      it: ["concorrenza", "libera scelta", "Stato leggero"],
      en: ["competition", "free choice", "a light state"],
    },
    critique: {
      it: "La critica principale: il mercato lasciato a sé produce disuguaglianze e non vede i costi che scarica su altri, come l'inquinamento.",
      en: "The main criticism: a market left to itself breeds inequality and ignores the costs it pushes onto others, such as pollution.",
    },
  },
  {
    id: "libertarian",
    e: 74,
    a: -82,
    c: 6,
    s: 28,
    name: { it: "Libertarismo", en: "Libertarianism" },
    short: { it: "Libertarismo", en: "Libertarian" },
    blurb: {
      it: "Libertà personale e libertà economica ti sembrano la stessa cosa. Un piano centrale, fiscale o morale, ti appare come una conoscenza che nessuno possiede per intero.",
      en: "Personal freedom and economic freedom look like the same thing to you. A central plan, fiscal or moral, looks like knowledge that nobody fully possesses.",
    },
    figure: "Friedrich Hayek",
    years: "1899–1992",
    role: { it: "Economista e filosofo", en: "Economist and philosopher" },
    why: {
      it: "Liberalismo classico: l'ordine nasce da regole generali e dalla conoscenza dispersa fra milioni di persone, non da un progetto disegnato al centro.",
      en: "Classical liberalism: order comes from general rules and from knowledge scattered across millions of people, not from a design drawn at the centre.",
    },
    also: ["Robert Nozick", "Ayn Rand"],
    values: {
      it: ["proprietà di sé", "ordine spontaneo", "Stato minimo"],
      en: ["self-ownership", "spontaneous order", "minimal state"],
    },
    critique: {
      it: "Gli si obietta che senza uno Stato sociale la libertà formale vale poco per chi parte svantaggiato.",
      en: "The objection: without a welfare state, formal freedom is worth little to those who start out disadvantaged.",
    },
  },
  {
    id: "thatcherite",
    e: 72,
    a: 48,
    c: 52,
    s: 48,
    name: { it: "Conservatorismo di mercato", en: "Market conservatism" },
    short: { it: "Cons. di mercato", en: "Market conservative" },
    blurb: {
      it: "Mercato, responsabilità individuale e una nazione che intende decidere da sé. Lo Stato è legittimo quando garantisce ordine e proprietà, non quando redistribuisce a largo raggio.",
      en: "Markets, individual responsibility, and a nation that means to decide for itself. The state is legitimate when it secures order and property, not when it redistributes widely.",
    },
    figure: "Margaret Thatcher",
    years: "1925–2013",
    role: { it: "Prima ministra britannica", en: "Prime minister of the United Kingdom" },
    why: {
      it: "Ha unito disciplina di mercato, proprietà diffusa e un'idea esigente di nazione e di ordine pubblico. Il ritratto riguarda quell'insieme, non ogni scelta di governo.",
      en: "She joined market discipline, wider ownership, and a demanding idea of nation and public order. The portrait is that combination, not every act of her government.",
    },
    also: ["Ronald Reagan", "Nigel Lawson"],
    values: {
      it: ["responsabilità", "proprietà", "ordine"],
      en: ["responsibility", "ownership", "order"],
    },
    critique: {
      it: "I critici ricordano i costi sociali delle privatizzazioni e lo scontro frontale con sindacati e territori industriali.",
      en: "Critics recall the social cost of privatisation and the head-on clash with unions and industrial regions.",
    },
  },
  {
    id: "gaullist",
    e: 4,
    a: 58,
    c: 32,
    s: 86,
    name: { it: "Sovranismo istituzionale", en: "Institutional souverainism" },
    short: { it: "Sovranismo istituz.", en: "Souverainism" },
    blurb: {
      it: "Lo Stato è lo strumento della sovranità, non un male necessario. Indipendenza strategica, istituzioni salde e un interesse nazionale esplicito contano più del libero scambio come dogma.",
      en: "The state is the instrument of sovereignty, not a necessary evil. Strategic independence, firm institutions and an explicit national interest count more than free trade as a dogma.",
    },
    figure: "Charles de Gaulle",
    years: "1890–1970",
    role: { it: "Presidente francese", en: "President of France" },
    why: {
      it: "Sovranità dello Stato, indipendenza strategica e istituzioni forti, con un conservatorismo che non si risolve nel liberismo economico.",
      en: "State sovereignty, strategic independence and strong institutions, with a conservatism that does not reduce to economic liberalism.",
    },
    also: ["Georges Pompidou", "Enrico Mattei"],
    values: {
      it: ["indipendenza", "Stato forte", "grandeur"],
      en: ["independence", "a strong state", "grandeur"],
    },
    critique: {
      it: "Il rischio indicato dai critici: un esecutivo troppo forte e una diffidenza verso gli alleati che finisce per isolare il Paese.",
      en: "The risk critics point to: an over-strong executive and a distrust of allies that ends up isolating the country.",
    },
  },
  {
    id: "center-pragmatic",
    e: 6,
    a: 10,
    c: 12,
    s: -12,
    name: { it: "Centrismo pragmatico", en: "Pragmatic centrism" },
    short: { it: "Centrismo", en: "Pragmatic centre" },
    blurb: {
      it: "Preferisci il passo corto e l'accordo largo alla purezza. Stabilità, conti sorvegliati e un cambiamento incrementale ti descrivono meglio di uno schema ideologico.",
      en: "You prefer a short step and a wide agreement to purity. Stability, watched accounts and incremental change describe you better than an ideological scheme.",
    },
    figure: "Angela Merkel",
    years: "1954–",
    role: { it: "Cancelliera tedesca", en: "Chancellor of Germany" },
    why: {
      it: "Centrismo di lunga durata: compromesso, cautela fiscale, Europa pratica. È il riferimento di chi non si lascia tirare agli estremi degli assi.",
      en: "Long-run centrism: compromise, fiscal caution, practical Europe. The reference for someone who is not pulled to the ends of the axes.",
    },
    also: ["Helmut Kohl", "Carlo Azeglio Ciampi"],
    values: {
      it: ["stabilità", "compromesso", "prudenza"],
      en: ["stability", "compromise", "prudence"],
    },
    critique: {
      it: "Le si rimprovera di rinviare le scelte difficili e di scambiare la prudenza per una visione.",
      en: "It is faulted for postponing hard choices and mistaking caution for a vision.",
    },
  },
  {
    id: "labor-left",
    e: -68,
    a: 28,
    c: -18,
    s: 22,
    name: { it: "Sinistra del lavoro", en: "Labour left" },
    short: { it: "Sinistra del lavoro", en: "Labour left" },
    blurb: {
      it: "Lavoro e redistribuzione sono il cuore, insieme a un orgoglio di popolo che non si scioglie nel solo cosmopolitismo. Il pubblico deve poter correggere il mercato senza dissolvere le istituzioni.",
      en: "Work and redistribution are the core, together with a popular pride that does not dissolve into cosmopolitanism alone. The public should be able to correct the market without dissolving institutions.",
    },
    figure: "Luiz Inácio Lula da Silva",
    years: "1945–",
    role: { it: "Presidente brasiliano", en: "President of Brazil" },
    why: {
      it: "Sinistra del lavoro nel Sud globale: redistribuzione, ruolo pubblico nell'economia e un nazionalismo popolare che non rinnega le istituzioni elettive.",
      en: "A labour left of the global South: redistribution, a public role in the economy, and a popular nationalism that does not renounce elective institutions.",
    },
    also: ["Giuseppe Di Vittorio", "Clement Attlee"],
    values: {
      it: ["lavoro", "redistribuzione", "popolo"],
      en: ["labour", "redistribution", "the people"],
    },
    critique: {
      it: "Le obiezioni: un'economia guidata dal pubblico rischia l'inefficienza, e il nazionalismo popolare può scivolare nel paternalismo.",
      en: "The objections: a publicly steered economy risks inefficiency, and popular nationalism can slide into paternalism.",
    },
  },
  {
    id: "civil-libertarian",
    e: -8,
    a: -78,
    c: -22,
    s: -18,
    name: { it: "Garantismo liberale", en: "Civil libertarianism" },
    short: { it: "Garantismo", en: "Civil liberties" },
    blurb: {
      it: "La politica vale se protegge la coscienza e il diritto contro l'ideologia armata di Stato. Diffidi di chi promette il bene comune sospendendo le libertà di parola, di privato e di dissenso.",
      en: "Politics is worth something when it protects conscience and law against an ideology armed with the state. You distrust anyone who promises the common good by suspending speech, privacy and dissent.",
    },
    figure: "Václav Havel",
    years: "1936–2011",
    role: { it: "Drammaturgo e presidente ceco", en: "Playwright and Czech president" },
    why: {
      it: "Ha opposto la libertà di coscienza e lo stato di diritto al potere ideologico. Il tratto comune è la precedenza della persona sul progetto politico.",
      en: "He set freedom of conscience and the rule of law against ideological power. The shared trait is the priority of the person over the political project.",
    },
    also: ["John Stuart Mill", "Hannah Arendt"],
    values: {
      it: ["stato di diritto", "libertà di parola", "privacy"],
      en: ["rule of law", "free speech", "privacy"],
    },
    critique: {
      it: "I critici sostengono che mette i diritti individuali davanti alla sicurezza e alla coesione anche quando la minaccia è concreta.",
      en: "Critics argue that it puts individual rights ahead of security and cohesion even when the threat is real.",
    },
  },
  {
    id: "new-deal",
    e: -48,
    a: 42,
    c: -12,
    s: 8,
    name: { it: "Interventismo democratico", en: "Democratic interventionism" },
    short: { it: "Interventismo", en: "Interventionist" },
    blurb: {
      it: "Nella difficoltà, lo Stato deve poter agire in grande: lavoro, sicurezza sociale, direzione. Non abolisci il capitale: gli imponi un argine e una responsabilità verso chi non sta al tavolo.",
      en: "In hard times the state must be able to act at scale: jobs, social security, direction. You do not abolish capital: you put a bank around it and a duty toward people not at the table.",
    },
    figure: "Franklin D. Roosevelt",
    years: "1882–1945",
    role: { it: "Presidente degli Stati Uniti", en: "President of the United States" },
    why: {
      it: "Il New Deal è l'esempio classico: intervento pubblico contro la crisi, sicurezza sociale e una leadership esecutiva energica, dentro la democrazia.",
      en: "The New Deal is the classic example: public action against a crisis, social security, and an energetic executive, inside democracy.",
    },
    also: ["John Maynard Keynes", "Lyndon B. Johnson"],
    values: {
      it: ["piena occupazione", "investimento pubblico", "decisione"],
      en: ["full employment", "public investment", "decisiveness"],
    },
    critique: {
      it: "Gli si obietta che un esecutivo energico accumula potere, e che la spesa in deficit lascia il conto alle generazioni future.",
      en: "The objection: an energetic executive accumulates power, and deficit spending leaves the bill to future generations.",
    },
  },
  {
    id: "progressive-intl",
    e: -36,
    a: -8,
    c: -58,
    s: -74,
    name: { it: "Progressismo internazionale", en: "International progressivism" },
    short: { it: "Progr. internazionale", en: "Intl. progressive" },
    blurb: {
      it: "Inclusione, welfare e cooperazione tra Stati sono per te la forma adulta del progresso. I problemi grandi — clima, diritti, migrazioni — non si chiudono al confine.",
      en: "Inclusion, welfare and cooperation between states are, for you, the adult form of progress. Large problems — climate, rights, migration — do not stop at the border.",
    },
    figure: "Jacinda Ardern",
    years: "1980–",
    role: { it: "Prima ministra neozelandese", en: "Prime minister of New Zealand" },
    why: {
      it: "Progressismo di governo: welfare, inclusione e multilateralismo, con uno stile che tiene il conflitto politico dentro regole civili.",
      en: "Governing progressivism: welfare, inclusion and multilateralism, with a style that keeps political conflict inside civil rules.",
    },
    also: ["Kofi Annan", "Gro Harlem Brundtland"],
    values: {
      it: ["inclusione", "multilateralismo", "cooperazione"],
      en: ["inclusion", "multilateralism", "cooperation"],
    },
    critique: {
      it: "Il dubbio dei critici: le istituzioni sovranazionali sono lontane dagli elettori e possono imporre scelte senza consenso locale.",
      en: "Critics' doubt: supranational institutions are remote from voters and can impose choices without local consent.",
    },
  },
  {
    id: "national-conservative",
    e: 28,
    a: 42,
    c: 58,
    s: 62,
    name: { it: "Conservatorismo nazionale", en: "National conservatism" },
    short: { it: "Cons. nazionale", en: "National conservative" },
    blurb: {
      it: "Istituzioni, continuità e difesa della comunità politica vengono prima degli esperimenti. Il cambiamento è ammesso se non smonta ciò che ha tenuto insieme il Paese.",
      en: "Institutions, continuity and the defence of the political community come before experiments. Change is allowed if it does not dismantle what has held the country together.",
    },
    figure: "Winston Churchill",
    years: "1874–1965",
    role: { it: "Primo ministro britannico", en: "Prime minister of the United Kingdom" },
    why: {
      it: "Conservatorismo nazionale: continuità istituzionale, priorità della sovranità e diffidenza verso i mutamenti radicali di costume e di assetto.",
      en: "National conservatism: institutional continuity, the priority of sovereignty, and distrust of radical changes in custom and settlement.",
    },
    also: ["Edmund Burke", "Benjamin Disraeli"],
    values: {
      it: ["continuità", "patria", "istituzioni"],
      en: ["continuity", "homeland", "institutions"],
    },
    critique: {
      it: "Le si rimprovera di difendere privilegi in nome della tradizione e di diffidare del cambiamento anche quando è dovuto.",
      en: "It is faulted for defending privilege in the name of tradition and for distrusting change even when change is owed.",
    },
  },

  // ── added in Meridiano 3 ─────────────────────────────────────────────────────
  {
    id: "catholic-social",
    e: -48,
    a: 12,
    c: 58,
    s: 4,
    name: { it: "Cattolicesimo sociale", en: "Catholic social thought" },
    short: { it: "Catt. sociale", en: "Catholic social" },
    blurb: {
      it: "La giustizia sociale per te ha radici morali e comunitarie: lavoro, casa e dignità vengono prima del profitto, ma dentro un orizzonte di valori condivisi, famiglia e fede comprese.",
      en: "For you, social justice has moral and communal roots: work, housing and dignity come before profit, but within a horizon of shared values, family and faith included.",
    },
    figure: "Giorgio La Pira",
    years: "1904–1977",
    role: {
      it: "Sindaco di Firenze e costituente",
      en: "Mayor of Florence, member of the Constituent Assembly",
    },
    why: {
      it: "Ha unito fede, difesa dei poveri e del lavoro, e un'idea della città come comunità: il caso classico di chi sta a sinistra sull'economia e resta legato alla tradizione sui valori.",
      en: "He joined faith, the defence of the poor and of labour, and an idea of the city as a community: the classic case of being left on the economy and attached to tradition on values.",
    },
    also: ["Giuseppe Dossetti", "Dorothy Day"],
    values: {
      it: ["dignità del lavoro", "bene comune", "comunità"],
      en: ["dignity of work", "common good", "community"],
    },
    critique: {
      it: "Da destra gli si rimprovera lo statalismo; da sinistra un'etica pubblica troppo legata alla dottrina religiosa.",
      en: "The right faults its statism; the left a public ethic too tied to religious doctrine.",
    },
  },
  {
    id: "sovereign-left",
    e: -74,
    a: -8,
    c: -18,
    s: 62,
    name: { it: "Sinistra sovranista", en: "Sovereigntist left" },
    short: { it: "Sin. sovranista", en: "Sovereign left" },
    blurb: {
      it: "Vuoi un'economia guidata dall'interesse pubblico e pensi che solo lo Stato nazionale, controllato dagli elettori, possa garantirla. Le istituzioni sovranazionali ti sembrano spesso un modo per sottrarre scelte alla democrazia.",
      en: "You want an economy steered by the public interest, and you think only the nation state, answerable to voters, can deliver it. Supranational bodies often look to you like a way to take choices away from democracy.",
    },
    figure: "Tony Benn",
    years: "1925–2014",
    role: { it: "Ministro laburista britannico", en: "British Labour minister" },
    why: {
      it: "Socialista democratico e critico della Comunità europea perché sottraeva potere al parlamento eletto: redistribuzione e sovranità democratica nello stesso programma.",
      en: "A democratic socialist who opposed the European Community because it took power away from the elected parliament: redistribution and democratic sovereignty in one programme.",
    },
    also: ["Jean-Pierre Chevènement", "Peter Shore"],
    values: {
      it: ["sovranità democratica", "pianificazione", "lavoro"],
      en: ["democratic sovereignty", "planning", "labour"],
    },
    critique: {
      it: "I critici osservano che le economie medie da sole hanno poco margine, e che il ritorno al nazionale può alimentare chiusure culturali.",
      en: "Critics note that mid-sized economies have little room on their own, and that a return to the national can feed cultural closure.",
    },
  },
  {
    id: "european-federalist",
    e: -18,
    a: -22,
    c: -36,
    s: -92,
    name: { it: "Federalismo europeo", en: "European federalism" },
    short: { it: "Federalismo eur.", en: "EU federalist" },
    blurb: {
      it: "La nazione ti sembra una misura troppo piccola per le sfide del secolo. Vuoi un'Europa federale e democratica, con un parlamento che conti davvero e diritti uguali da un capo all'altro del continente.",
      en: "The nation looks too small a measure for this century's challenges. You want a federal, democratic Europe, with a parliament that really counts and equal rights from one end of the continent to the other.",
    },
    figure: "Altiero Spinelli",
    years: "1907–1986",
    role: { it: "Coautore del Manifesto di Ventotene", en: "Co-author of the Ventotene Manifesto" },
    why: {
      it: "Dal confino ha immaginato gli Stati Uniti d'Europa: una democrazia federale sopra le nazioni come risposta ai nazionalismi che avevano prodotto la guerra.",
      en: "From political exile he imagined a United States of Europe: a federal democracy above nations as the answer to the nationalisms that had produced the war.",
    },
    also: ["Ernesto Rossi", "Ursula Hirschmann"],
    values: {
      it: ["federazione", "pace", "cittadinanza europea"],
      en: ["federation", "peace", "European citizenship"],
    },
    critique: {
      it: "L'obiezione: un'Europa federale non ha ancora un popolo che la senta propria, e cedere sovranità senza consenso alimenta il rigetto.",
      en: "The objection: a federal Europe still lacks a people that feels it as its own, and giving up sovereignty without consent breeds rejection.",
    },
  },
  {
    id: "ordoliberal",
    e: 46,
    a: 18,
    c: 22,
    s: -28,
    name: { it: "Economia sociale di mercato", en: "Social market economy" },
    short: { it: "Ordoliberalismo", en: "Ordoliberal" },
    blurb: {
      it: "Credi nel mercato, ma come ordine da costruire: regole di concorrenza severe, conti in ordine, una rete sociale che non soffoca l'iniziativa. Lo Stato è l'arbitro, non un giocatore.",
      en: "You believe in markets, but as an order to be built: strict competition rules, sound finances, a social net that does not smother initiative. The state is the referee, not a player.",
    },
    figure: "Ludwig Erhard",
    years: "1897–1977",
    role: {
      it: "Cancelliere tedesco, padre del «miracolo economico»",
      en: "German chancellor, father of the “economic miracle”",
    },
    why: {
      it: "Concorrenza vera, moneta stabile e uno Stato arbitro che impedisce i monopoli: il mercato come ordine costruito dalle regole, non come giungla.",
      en: "Real competition, a stable currency and a referee state that prevents monopolies: the market as an order built by rules, not a jungle.",
    },
    also: ["Walter Eucken", "Wilhelm Röpke"],
    values: {
      it: ["concorrenza", "stabilità", "regole"],
      en: ["competition", "stability", "rules"],
    },
    critique: {
      it: "Da sinistra la si accusa di un rigore di bilancio che pesa sui più deboli; dai liberisti, di troppa regolazione.",
      en: "The left accuses it of budget rigour that weighs on the weakest; free-marketeers of too much regulation.",
    },
  },
  {
    id: "fusionist",
    e: 78,
    a: -36,
    c: 52,
    s: 48,
    name: { it: "Conservatorismo libertario", en: "Fusionist conservatism" },
    short: { it: "Fusionismo", en: "Fusionist" },
    blurb: {
      it: "Vuoi meno Stato in economia e nella vita privata, senza rinunciare a una cultura di valori tradizionali e a un'idea forte di nazione. La libertà, per te, poggia su comunità e virtù, non solo su diritti.",
      en: "You want less state in the economy and in private life, without giving up a culture of traditional values and a strong idea of nation. Freedom, for you, rests on community and virtue, not on rights alone.",
    },
    figure: "Barry Goldwater",
    years: "1909–1998",
    role: { it: "Senatore statunitense", en: "US senator" },
    why: {
      it: "Ha tenuto insieme governo minimo, libertà individuale e valori tradizionali: la sintesi «fusionista» della destra americana del dopoguerra.",
      en: "He held together minimal government, individual liberty and traditional values: the “fusionist” synthesis of the post-war American right.",
    },
    also: ["William F. Buckley Jr.", "Frank Meyer"],
    values: {
      it: ["governo limitato", "virtù", "autonomia locale"],
      en: ["limited government", "virtue", "local self-rule"],
    },
    critique: {
      it: "Gli si obietta che libertà individuale e valori tradizionali entrano spesso in conflitto, e che la sintesi regge solo contro un avversario comune.",
      en: "The objection: individual liberty and traditional values often clash, and the synthesis holds only against a common adversary.",
    },
  },
  {
    id: "radical-liberal",
    e: 38,
    a: -70,
    c: -72,
    s: -48,
    name: { it: "Radicalismo liberale", en: "Radical liberalism" },
    short: { it: "Radicalismo", en: "Radical liberal" },
    blurb: {
      it: "Per te la libertà individuale è il criterio di tutto: nei costumi, nella giustizia, nell'economia. Diffidi tanto dello Stato etico quanto dello Stato padrone, e guardi all'Europa come spazio di diritti.",
      en: "For you, individual freedom is the measure of everything: in morals, in justice, in the economy. You distrust the ethical state as much as the master state, and see Europe as a space of rights.",
    },
    figure: "Marco Pannella",
    years: "1930–2016",
    role: { it: "Leader del Partito Radicale", en: "Leader of the Italian Radical Party" },
    why: {
      it: "Divorzio, aborto, obiezione di coscienza, giustizia giusta e federalismo europeo: libertà civili radicali insieme all'economia di mercato e alla nonviolenza.",
      en: "Divorce, abortion, conscientious objection, fair trials and European federalism: radical civil liberties together with a market economy and non-violence.",
    },
    also: ["Emma Bonino", "Loris Fortuna"],
    values: {
      it: ["autodeterminazione", "laicità", "nonviolenza"],
      en: ["self-determination", "secularism", "non-violence"],
    },
    critique: {
      it: "La critica: un individualismo così marcato trascura i legami sociali e le disuguaglianze di partenza, e lascia soli i più fragili.",
      en: "The criticism: such marked individualism overlooks social bonds and unequal starting points, and leaves the most fragile on their own.",
    },
  },
  {
    id: "functional-europeanist",
    e: 18,
    a: 34,
    c: -6,
    s: -72,
    name: { it: "Europeismo funzionalista", en: "Functional Europeanism" },
    short: { it: "Europeismo funz.", en: "Functional EU" },
    blurb: {
      it: "Preferisci l'integrazione concreta, fatta di istituzioni competenti e regole comuni, alla politica dei simboli. Competenza, stabilità e cooperazione tra Stati ti sembrano la via più sicura.",
      en: "You prefer concrete integration, built from competent institutions and common rules, to the politics of symbols. Expertise, stability and cooperation between states look like the safest road.",
    },
    figure: "Jean Monnet",
    years: "1888–1979",
    role: { it: "Ispiratore della CECA", en: "Architect of the ECSC" },
    why: {
      it: "Ha costruito l'Europa per tappe concrete — carbone, acciaio, mercato comune — affidando molto a istituzioni tecniche e a solidarietà di fatto, più che ai grandi proclami.",
      en: "He built Europe in concrete steps — coal, steel, a common market — relying on technical institutions and de facto solidarity rather than grand proclamations.",
    },
    also: ["Paul-Henri Spaak", "Jacques Delors"],
    values: {
      it: ["competenza", "integrazione graduale", "stabilità"],
      en: ["expertise", "gradual integration", "stability"],
    },
    critique: {
      it: "Le si rimprovera un deficit democratico: decisioni prese da tecnici e negoziati, lontano dal voto e dal dibattito pubblico.",
      en: "It is faulted for a democratic deficit: decisions made by experts and negotiators, far from the vote and from public debate.",
    },
  },
  {
    id: "eco-communitarian",
    e: -22,
    a: -34,
    c: 34,
    s: 36,
    name: { it: "Ecologismo comunitario", en: "Communitarian ecology" },
    short: { it: "Eco. comunitario", en: "Eco-communitarian" },
    blurb: {
      it: "Diffidi del gigantismo, che sia di Stato, di mercato o di istituzioni lontane. Vuoi economie locali, comunità radicate, consumi misurati e un legame vivo con il territorio e le sue tradizioni.",
      en: "You distrust gigantism, whether of the state, of markets or of distant institutions. You want local economies, rooted communities, measured consumption and a living bond with the land and its traditions.",
    },
    figure: "E. F. Schumacher",
    years: "1911–1977",
    role: {
      it: "Economista, autore di «Piccolo è bello»",
      en: "Economist, author of Small Is Beautiful",
    },
    why: {
      it: "Ha difeso un'economia a misura d'uomo: tecnologie appropriate, imprese piccole, comunità locali capaci di bastare a sé stesse, con un fondamento etico e spirituale.",
      en: "He defended an economy on a human scale: appropriate technology, small enterprises, self-reliant local communities, on an ethical and spiritual footing.",
    },
    also: ["Adriano Olivetti", "Wendell Berry"],
    values: {
      it: ["misura umana", "territorio", "sobrietà"],
      en: ["human scale", "place", "sufficiency"],
    },
    critique: {
      it: "Gli si obietta che l'economia locale costa di più, che rinunciare alla scala riduce il benessere e che la comunità può diventare chiusa.",
      en: "The objection: local economies cost more, giving up scale reduces welfare, and community can turn closed.",
    },
  },
];

export function profileById(id: string): Profile | undefined {
  return PROFILES.find((p) => p.id === id);
}
