export const email = 'megh.vyas@yahoo.com';
export const resume = '/megh-vyas-resume.pdf';

export const socials = [
  { label: 'GitHub', href: 'https://github.com/MeghVyas3132' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/meghvyas3132' },
  { label: 'X', href: 'https://x.com/MeghVyas3132' },
  { label: 'Instagram', href: 'https://instagram.com/megh.3132' },
];

export const timeline = [
  {
    head: 'Work experience',
    items: [
      { role: 'SDE-L1, Aigenthix', note: 'Backend and DevOps, 2025 to 2026' },
      { role: 'Salesforce intern, Codiot', note: 'Developer and Admin, 2025' },
    ],
  },
  {
    head: 'Studies',
    items: [{ role: 'B.Tech AI, Vijaybhoomi', note: 'Artificial Intelligence, 2023 to 2027' }],
  },
];


export type Step = { k: string; t: string };
export type Fact = { n: string; l: string };
export type Project = {
  slug: string; name: string; tag: string; year: string; color: string; alt: string;
  body: string; stack: string[]; intro: string;
  how: Step[]; facts: Fact[]; decisions: Step[]; next?: string;
  links: { label: string; href: string }[];
};

// Facts come from each repository's README. Plates are drawn in ink with one colour each.
export const projects: Project[] = [
  {
    slug: 'zyphron',
    name: 'Zyphron',
    tag: 'Lead',
    year: '2026',
    color: '#5f8a6a',
    alt: 'Diagram: new code is tested, then shown to 5 percent of visitors and slowly to everyone, while its errors and speed are compared with the old version.',
    body: "Your own private cloud, on a server you already have.",
    stack: ['Go', 'Docker', 'Caddy'],
    intro: "Zyphron turns any Linux server into your own private cloud. You push code to GitHub, and it tests the app, puts it online and keeps it running. If a new version misbehaves, it brings the old one back by itself.",
    how: [
      { k: "Push", t: "You push your code to GitHub. Zyphron tests it and builds it, with nothing extra to set up." },
      { k: "Try", t: "The new version goes to 5% of visitors first, then 25%, then 50%, then everyone. The site stays up the whole time." },
      { k: "Compare", t: "At each step, Zyphron checks if the new version is slower or has more errors than the old one." },
      { k: "Decide", t: "If it is fine, everyone gets it. If not, the old version is back in seconds and you get an email that says why." },
    ],
    facts: [
      { n: "1", l: "program that does the work of three" },
      { n: "4", l: "small steps before a new version reaches everyone" },
      { n: "0", l: "visitors who have to pass through Zyphron itself" },
    ],
    decisions: [
      { k: "It remembers what should be running", t: "You say what you want online, and Zyphron keeps the server that way. If its main part goes down, your apps stay up." },
      { k: "Numbers decide, not people", t: "Nobody has to sit and watch a graph. Errors and slow pages undo a bad release automatically." },
      { k: "Simple parts", t: "It is made for one person with one server, so I used tools that are well known and easy to fix." },
    ],
    next: "Next: a web dashboard, the first public release, and moving a live server with paying users onto it.",
    links: [{ label: 'Website', href: 'https://zyphron.art' }, { label: 'Source', href: 'https://github.com/MeghVyas3132/Zyphron-OSS' }],
  },
  {
    slug: 'healthtrack',
    name: 'HealthTrack',
    tag: 'SRE',
    year: '2026',
    color: '#4f7596',
    alt: 'Diagram: a pen draws how fast a website answers. When it gets too slow, an alert goes to Slack, and every result is saved as history and charts.',
    body: "Watches your website and tells you when it is slow or down.",
    stack: ['Go', 'Redis', 'Prometheus', 'Grafana', 'Docker'],
    intro: "HealthTrack keeps an eye on any website or API. It checks again and again if the site is up, how fast it answers and how often it fails, then shows it all on one dashboard.",
    how: [
      { k: "Check", t: "It visits your site on a schedule you choose." },
      { k: "Measure", t: "It records how long each visit took and whether it worked, then marks the result green, yellow or red." },
      { k: "Alert", t: "If 2 of 3 signs (failed, slow, many errors) stay bad for 3 checks in a row, it sends one message to Slack. It remembers what it sent, so you are not flooded." },
      { k: "Show", t: "Every result is saved and drawn as charts, so you can see how the site did over time." },
    ],
    facts: [
      { n: "4", l: "parts that all start with one command" },
      { n: "6", l: "health numbers for every site, like how often it is up and how fast it answers" },
      { n: "1", l: "message for each problem, not fifty" },
    ],
    decisions: [
      { k: "No false alarms", t: "One slow visit does not wake anyone up. A few things have to go wrong together first." },
      { k: "One problem, one message", t: "While a problem is still going on, you hear about it once." },
      { k: "Use tools people know", t: "The history and charts run on Prometheus and Grafana, which most teams already use." },
    ],
    links: [{ label: 'Live site', href: 'https://sre.zyphron.art' }, { label: 'Source', href: 'https://github.com/MeghVyas3132/Metrics-Health-Tracker' }],
  },
  {
    slug: 'floor',
    name: 'Floor.eth',
    tag: 'Web3',
    year: '2026',
    color: '#a5506a',
    alt: 'Diagram: five blockchains look separate but all depend on one checker, so the token is rated unsafe, lending is paused and the attack is blocked.',
    body: "Safety ratings for crypto assets, so lenders know the risk before a hack.",
    stack: ['Solidity', 'Chainlink CRE', 'LayerZero', 'Aave'],
    intro: "Lending apps accept crypto tokens as security for loans. Some of those tokens can be stolen if just one party is hacked. Floor finds those weak spots, gives each token a safety rating, and helps lenders act on it.",
    how: [
      { k: "Look", t: "Floor looks up who controls a token on every blockchain it lives on, and saves the proof." },
      { k: "Rate", t: "It finds who can really release the token. For one token, the day before it was hacked, 24 of 26 paths led to the same single party." },
      { k: "Double-check", t: "A separate Chainlink network repeats the check and signs the result. If it is given false data, it refuses." },
      { k: "Protect", t: "A bad rating pauses new loans against that token. People can still pay back what they owe." },
    ],
    facts: [
      { n: "$0", l: "is what the attacker could borrow when we replayed a real hack with Floor on" },
      { n: "31/64", l: "links between blockchains let one message release everything they hold" },
      { n: "624", l: "lookups your own browser can repeat to check a rating" },
    ],
    decisions: [
      { k: "It can only make things safer", t: "Floor can pause lending or lower a limit. It can never move anyone's money." },
      { k: "You do not have to trust me", t: "Your browser can repeat every step and work out the rating again. If one detail was changed, it tells you." },
      { k: "Tested on a real attack", t: "We ran the real attacker's steps again on a copy of the blockchain. With Floor on, the attack failed." },
    ],
    next: "Built at ETHGlobal Mumbai in November 2026. It runs on test networks for now and has not been audited yet.",
    links: [{ label: 'Live site', href: 'https://floor.aexiz.in' }, { label: 'Source', href: 'https://github.com/MeghVyas3132/Floor.eth' }],
  },
  {
    slug: 'trikal',
    name: 'Trikal.eth',
    tag: 'Agents',
    year: '2026',
    color: '#2f7f7a',
    alt: 'Diagram: the price moves away from where the money sits, the rule moves the money to follow it, and each decision is written to a public log.',
    body: "Two AI agents compete with a simple rule to manage a crypto pool.",
    stack: ['Hedera', 'Solidity', 'ERC-8004', 'ENS'],
    intro: "Can an AI manage money better than a simple rule? Trikal lets two AI agents and one plain rule compete on the same pool. Whoever has the better public record gets to manage it.",
    how: [
      { k: "Read", t: "Every 4 hours, all three look at the live price and how much it has been moving." },
      { k: "Decide", t: "Each one decides: is it worth paying a small fee to move the money, or better to wait?" },
      { k: "Write it down", t: "Every decision is saved on a public blockchain, with the reason. Nobody can edit it later." },
      { k: "Act", t: "The leader's choice is followed after a 60-second wait and a safety check. If it breaks the owner's limits, it is refused." },
    ],
    facts: [
      { n: "0.3%", l: "is what each move costs, so it has to earn more than that" },
      { n: "267", l: "rounds in the first test" },
      { n: "85", l: "automated tests on the code" },
    ],
    decisions: [
      { k: "The simple rule starts in charge", t: "An AI only takes over after it proves, in public, that it makes better choices." },
      { k: "I said how I would test it first", t: "In the first test, the AI lost to the rule because it moved too often. The second version fixes that." },
      { k: "Limits the AI cannot break", t: "The owner sets the limits. Any move outside them is refused, and the refusal is public too." },
    ],
    next: "Running on Hedera's test network and scored every 4 hours. No real money is involved.",
    links: [{ label: 'Live site', href: 'https://trikal.aexiz.in' }, { label: 'Source', href: 'https://github.com/MeghVyas3132/Trikal.eth' }],
  },
];

export const zyphron = projects[0];

export const merged = [
  { n: 'Open Policy Agent', t: 'Tidying code no longer breaks special characters', href: 'https://github.com/open-policy-agent/opa/pull/9716' },
  { n: 'Open Policy Agent', t: 'Tidying code no longer changes the maths', href: 'https://github.com/open-policy-agent/opa/pull/9752' },
  { n: 'Grafana Alloy', t: 'Tidying code no longer edits your text', href: 'https://github.com/grafana/alloy/pull/7947' },
  { n: 'Grafana Tempo', t: 'Correct searches are no longer rejected', href: 'https://github.com/grafana/tempo/pull/8610' },
  { n: 'OpenTelemetry', t: 'Data no longer goes missing without a warning', href: 'https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/53969' },
  { n: 'OpenTelemetry', t: 'Test data is sent on time, not minutes late', href: 'https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/54021' },
  { n: 'Grafana Operator', t: 'Zipped dashboards can no longer use up all the memory', href: 'https://github.com/grafana/grafana-operator/pull/3103' },
  { n: 'Open Policy Agent', t: 'Hidden characters no longer break the saved file', href: 'https://github.com/open-policy-agent/opa/pull/9817' },
];

export const experience = [
  { title: 'Open to new roles!', when: 'Graduating 2027', body: 'Looking for cloud, platform and SRE roles.', tags: [] as string[], cta: true },
  { title: 'SDE-L1, Aigenthix', when: '2025 to 2026', body: 'Built backend services and looked after how they are deployed.', tags: [] as string[] },
  { title: 'Salesforce intern, Codiot', when: '2025', body: 'Worked as a Salesforce developer and admin.', tags: [] as string[] },
  { title: 'B.Tech AI, Vijaybhoomi', when: '2023 to 2027', body: 'Degree in Artificial Intelligence.', tags: [] as string[] },
];

// Accordion cards, keyed by post id (file name without the number prefix).
export const cards: Record<string, { quote: string; name: string; pr: string; ini: string; merged: string }> = {
  'opa-fmt-changed-my-policy': { quote: 'A tidy-up tool should change how code looks. This one changed what it did.', name: 'Open Policy Agent', pr: 'PRs #9716 and #9752, merged', ini: 'OPA', merged: '2026-12-10' },
  'opa-hidden-characters': { quote: 'It was writing rules that it could not read back.', name: 'Open Policy Agent', pr: 'PR #9817, merged', ini: 'OPA', merged: '2026-12-21' },
  'alloy-fmt-tabwriter': { quote: 'A tool that tidies code was also changing the text inside it.', name: 'Grafana Alloy', pr: 'PR #7947, merged', ini: 'A', merged: '2026-12-15' },
  'tempo-traceql-lexer-scope': { quote: 'Correct searches were being rejected. The fix was one small line.', name: 'Grafana Tempo', pr: 'PR #8610, merged', ini: 'T', merged: '2026-12-11' },
  'otel-spanmetrics-zero-sum': { quote: 'Everything said success. Some of the data never arrived.', name: 'OpenTelemetry', pr: 'PR #53969, merged', ini: 'OT', merged: '2026-12-15' },
  'otel-telemetrygen-batch-timeout': { quote: 'My first fix had a hidden bug. The reviewer caught it before users did.', name: 'OpenTelemetry', pr: 'PR #54021, merged', ini: 'OT', merged: '2026-12-15' },
  'grafana-operator-gzip-limit': { quote: 'A 1 MB file could make it use 1 GB of memory. Now there is a limit.', name: 'Grafana Operator', pr: 'PR #3103, merged', ini: 'GO', merged: '2026-12-16' },
};
