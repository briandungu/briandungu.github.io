// Every project on the site lives here. Pages read this file; nothing is fetched at runtime.

export type Status = 'live' | 'in-progress' | 'complete';

export interface Repo {
  label: string;
  href: string;
  /** Private repositories are listed but not linked, so visitors don't hit a 404. */
  private?: boolean;
}

export interface Section {
  heading: string;
  /** Plain paragraphs. */
  body?: string[];
  /** Bullet points shown after the paragraphs. */
  points?: string[];
}

export interface Project {
  slug: string;
  name: string;
  /** One line, shown under the name everywhere. */
  tagline: string;
  kind: string;
  status: Status;
  /** Short status note for unfinished work, e.g. what is done and what isn't. */
  statusNote?: string;
  role?: string;
  stack: string[];
  /** Full paragraph, used on the project's own page and in search results. */
  summary: string;
  /** Two-line version for home-page cards. */
  blurb?: string;
  /** Short label above the name on home-page cards, e.g. "AI · Healthcare". */
  category?: string;
  highlights?: string[];
  live?: string;
  /** Button text for the live link when it isn't a website, e.g. "Try the demo". */
  liveLabel?: string;
  /** Show the interactive in-browser demo on the project's page. */
  demo?: boolean;
  /** Direct download, e.g. an Android APK. */
  download?: { label: string; href: string };
  repos: Repo[];
  image?: { src: string; alt: string };
  /** Shown in place of a screenshot until one exists: a label and a few facts about the app. */
  panel?: { eyebrow: string; rows: { label: string; value: string }[] };
  disclaimer?: string;
  /** Projects with sections get their own page at /work/<slug>/. */
  sections?: Section[];
  /** Set true for projects that don't use Render (e.g. Netlify + Supabase): suppress the "first load" sleep note. */
  noSleepNote?: boolean;
}

const gh = (repo: string) => `https://github.com/briandungu/${repo}`;

export const projects: Project[] = [
  {
    slug: 'parknairobi',
    category: 'Payments · Real-time',
    blurb: 'Find a free bay on a live map, hold it for 15 minutes and pay with M-Pesa. Bay status comes straight from sensors.',
    name: 'ParkNairobi',
    tagline: 'Smart parking for Kenyan towns',
    kind: 'Web app and API',
    status: 'live',
    role: 'Sole developer: API, database, web client and deployment',
    stack: ['Java 21', 'Spring Boot 3', 'MySQL', 'STOMP over WebSocket', 'Leaflet', 'Docker', 'Flyway'],
    summary:
      'Drivers find a free bay on a map, hold it for 15 minutes and pay with M-Pesa. Bay status comes from entry and exit sensor events and is pushed to every open map over WebSockets, so nobody has to refresh.',
    highlights: [
      'M-Pesa callbacks are idempotent: Safaricom can send the same result twice and the payment still settles once.',
      'JWT auth with driver and admin roles, checked on the WebSocket channel as well as the REST API.',
      'Eight Flyway migrations own the schema, and the whole stack runs from Docker Compose.',
    ],
    live: 'https://parknairobi.netlify.app',
    repos: [
      { label: 'API source', href: gh('Park-Nairobi-Backend') },
      { label: 'Web source', href: gh('Park-Nairobi-Frontend') },
    ],
    image: {
      src: '/img/parknairobi.webp',
      alt: 'ParkNairobi driver dashboard: a map of Nairobi parking bays within a 5 km radius, with free, taken and reserved counts and a list of bays to book',
    },
    sections: [
      {
        heading: 'The problem',
        body: [
          "In Nairobi's CBD you can spend twenty minutes circling for a space that may not exist, then pay a clerk or an SMS code without knowing which bay you're actually in. I wanted a system where the bay itself reports whether it's free, and where paying for it is tied to that bay.",
        ],
      },
      {
        heading: 'What I built',
        points: [
          'A map of parking lots and bays, coloured by status, that updates live as cars enter and leave.',
          'Booking: a driver holds a bay for 15 minutes, and an unpaid hold expires on its own.',
          'M-Pesa STK Push payment, with the phone prompt, the callback and status polling in the web client.',
          'A sensor endpoint that accepts entry and exit events, so real hardware can drive occupancy.',
          'An admin console for lots, bays, bookings and payments.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          "Safaricom retries callbacks, and a retry must not mark a booking paid twice or flip a failed payment to paid. Each callback is matched to its checkout request, and only a payment that is still pending can change, so a duplicate does nothing. The amount paid is also checked against the price of the booking before it is accepted.",
          'WebSocket subscriptions go through the same JWT check as the REST API. Without that, anyone could subscribe to admin topics just by guessing the channel name.',
        ],
      },
      {
        heading: 'Hosting and limits',
        body: [
          'The web client is on Netlify, the API on Render and the database on TiDB Cloud, all on free tiers. The API sleeps when idle, so the first request can take up to a minute.',
          'The public demo runs without live Daraja credentials, so M-Pesa checkout is switched off there.',
        ],
      },
    ],
  },
  {
    slug: 'trainsmart',
    category: 'Health systems',
    blurb: 'Replaces an ageing national system: sessions, test scores, certificate approvals, and a public page to check any certificate.',
    name: 'TrainSMART',
    tagline: 'A registry for healthcare-worker training',
    kind: 'Web app and API',
    status: 'live',
    role: 'Sole developer, built on my own time',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'SQLAlchemy 2', 'Alembic', 'React 19', 'TypeScript', 'TanStack Query', 'Zod'],
    summary:
      'During my internship at the Ministry of Health I came across an ageing registry for HIV-programme training records. I designed and built a replacement: training sessions, attendance and test scores, a certificate approval pipeline, and a public page where anyone can check a certificate, including pre-2018 serials.',
    highlights: [
      'Six roles, from trainer to system admin, with county and site staff limited to their own data.',
      'Cookie-based JWT with CSRF protection, optional TOTP two-factor sign-in, rate limits and a full audit log.',
      'Eleven Alembic migrations, 28 pytest tests, and indexes and caching sized for national use.',
    ],
    live: 'https://trainsmart-fronted.vercel.app',
    repos: [
      { label: 'API source', href: gh('trainsmart-backend') },
      { label: 'Web source', href: gh('trainsmart-frontend') },
    ],
    image: { src: '/img/trainsmart.webp', alt: 'TrainSMART public certificate verification page' },
    disclaimer:
      'An independent project and a proposal, not an official Ministry of Health or NASCOP system. The live site is a demo with sample data.',
    sections: [
      {
        heading: 'The problem',
        body: [
          "Health workers on HIV programmes attend a lot of training, and each certificate matters for their next posting. The records lived in an old system that was slow, hard to report from, and had no public way to check whether a certificate was real.",
        ],
      },
      {
        heading: 'What I built',
        points: [
          'Training sessions with attendance and pre- and post-test scores, including bulk CSV import of participants.',
          'An approval pipeline: sessions are approved nationally, and certificates are issued and then signed before they count.',
          'A public verification page that also checks certificates issued before 2018, imported from the old records.',
          'Overview statistics and CSV exports of sessions and participants, limited to the data each role may see.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'Tokens are kept in httpOnly cookies rather than local storage, which means the API has to defend against CSRF. Every state-changing request carries a token from a second cookie that a third-party page cannot read.',
          'County and site limits are enforced by the API on every request, not by hiding buttons in the interface, so a county officer cannot reach another county by editing a URL.',
        ],
      },
    ],
  },
  {
    slug: 'daktariassist',
    category: 'AI · Healthcare',
    blurb: 'A clinician fills in a case, or just describes the patient in a chat. Safety scores run first, then an AI model reviews the picture and suggests what else to rule out.',
    name: 'DaktariAssist',
    tagline: 'A second opinion for clinicians',
    kind: 'Web app',
    status: 'live',
    role: 'Sole developer',
    stack: ['Java 21', 'Spring Boot 4', 'Groq (GPT-OSS 120B)', 'JavaScript', 'Docker', 'GitHub Actions'],
    summary:
      "A clinician enters a patient's symptoms, observations and, if they have one, a proposed diagnosis. Fixed, tested rules calculate NEWS2, qSOFA and red-flag alerts first, so the safety checks work even when the AI is down. A language model then reviews the case, suggests differentials and tests available in Kenya, and answers follow-up questions. For problems that don't need those observations, such as a rash or a red eye, a chat mode lets the clinician describe the patient in their own words, with no form.",
    highlights: [
      "The model's reply is parsed into validated, size-limited objects and never rendered as HTML.",
      'Separate scoring for pregnancy and postpartum (MEOWS) and IMCI danger signs for children.',
      'An evaluation script runs 20 Kenyan cases against the live server after every prompt change.',
      'A chat mode with no form, for problems that blood pressure, glucose and the other observations would not help with.',
    ],
    live: 'https://daktariassist.onrender.com',
    repos: [{ label: 'Source', href: gh('DaktariAssist') }],
    image: {
      src: '/img/daktariassist.webp',
      alt: 'DaktariAssist showing a NEWS2 score, safety alerts and an AI second opinion for a sample malaria case',
    },
    disclaimer: 'A decision-support prototype, not a medical device. It has not been clinically validated.',
    sections: [
      {
        heading: 'The problem',
        body: [
          'A clinical officer at a rural dispensary often has nobody to ask. A second opinion that flags a deteriorating patient or a missed differential could change what happens next, but only if it is reliable when it matters and honest about what it does not know.',
        ],
      },
      {
        heading: 'What I built',
        points: [
          'Rule-based scores: NEWS2, qSOFA, MEOWS in pregnancy and postpartum, IMCI danger signs, and checks on glucose, weight and MUAC.',
          'An AI review of the proposed diagnosis, with differentials, investigations and red flags, then a follow-up chat on the same case.',
          'A chat mode with no form: the clinician describes the patient or asks any clinical question, and gets likely and dangerous causes, what to check next, tests, first steps and when to refer.',
          'A server-side guard that strips drug doses and formatting the model should not produce, and a check in the browser that stops names, phone and ID numbers from being sent.',
          'A privacy page, an installable web app, and recent cases kept only in the browser session.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'The safety scores are deterministic Java with unit tests, and they run before the model is called. If Groq is slow or down, the clinician still gets the alerts.',
          "The model must answer in JSON that is parsed into typed objects with length limits. Anything that doesn't fit is rejected, and nothing it writes is ever inserted as HTML. Case text is fenced off as data in the prompt to make prompt injection harder.",
          "Chat mode came from a simple observation: most conditions don't need every measurement, and a form that asks for blood pressure and glucose gets in the way of a question about a rash. Chat is kept separate from the case form, because the safety scores need real measurements and are only calculated there. It has its own instructions to the model but the same dose guard, identifier check and rate limit.",
          'Responses are not streamed. Streaming looks faster, but a JSON answer cannot be validated until it is complete, and showing half-validated medical advice is worse than waiting ten seconds.',
        ],
      },
      {
        heading: 'Hosting and limits',
        body: [
          'Runs on Render free with a per-client rate limit of ten requests a minute, so a public demo cannot drain the API key. The server sleeps when idle, so the first request can take up to a minute.',
        ],
      },
    ],
  },
  {
    slug: 'ticket-operations',
    category: 'Automation · n8n',
    blurb: 'Every support ticket, from first report to resolution: urgent issues go straight to the incident team, deadlines are watched and the right team is alerted.',
    name: 'Ticket Operations',
    tagline: 'Support-ticket automation on n8n',
    kind: 'Workflow automation',
    status: 'live',
    role: 'Sole developer: workflows, database, tests and documentation',
    stack: ['n8n', 'PostgreSQL', 'PL/pgSQL', 'JavaScript', 'Docker Compose', 'GitHub Actions'],
    summary:
      'Five n8n workflows that run a support desk on their own. A new ticket is checked, marked urgent or standard and sent to the right team. Agents acknowledge, resolve and reopen it, deadlines are watched, alerts go to Slack, Microsoft Teams or a team inbox, and a shift report is put together every morning.',
    highlights: [
      'A request sent twice creates one ticket, not two, and an alert that fails is retried and never lost.',
      'Deadline breaches are recorded exactly once, even when a ticket is resolved and reopened between checks.',
      'Automated tests run on PostgreSQL 13, 16 and 17 on every push, and the full lifecycle was run end to end on n8n Cloud.',
    ],
    live: '/work/ticket-operations/#demo',
    liveLabel: 'Try the demo',
    demo: true,
    noSleepNote: true,
    repos: [{ label: 'Source', href: gh('n8n-ticket-operations') }],
    image: {
      src: '/img/ticket-operations.webp',
      alt: 'The notification delivery workflow in n8n after a real run: six alerts claimed, routed to the team inbox, a webhook and a paused queue, then settled',
    },
    sections: [
      {
        heading: 'The problem',
        body: [
          "Support teams rarely let customers down because a problem is hard to fix. They let them down in the gaps: a report lands in the wrong queue, an outage waits behind password resets, a deadline passes and nobody notices, or the alert that should have woken someone up quietly fails to send.",
          'I wanted an automation that closes those gaps, and that stays correct when things go wrong: a sender retries a request, a worker stops halfway, or Slack is down for an hour.',
        ],
      },
      {
        heading: 'What it does',
        points: [
          'Intake: a secured webhook takes new tickets and customer replies. Outages, and anything affecting 10 or more people, are urgent and go to Incident response. Billing goes to Billing, degraded service to Technical support, and the rest to the Service desk.',
          'Lifecycle: agents acknowledge a ticket (taking ownership), resolve it, and reopen it if the problem comes back. Anything else, such as resolving a ticket nobody has picked up, is refused.',
          'Deadlines: urgent tickets must be acknowledged within 15 minutes and resolved within 4 hours, standard ones within 2 and 24 hours. Reopening starts a fresh clock.',
          'Alerts: each team can have its own Slack, Microsoft Teams or other webhook, or use a built-in team inbox. A team can be paused during an outage and its alerts are held, not dropped.',
          'Shift report: every morning a summary of open and overdue tickets, alerts still waiting and alerts that failed.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'Every request carries an event ID, and the ticket change and the record of that event are saved together. If the same request arrives again, the original answer is sent back and nothing changes. If an ID is reused with different data, the request is rejected.',
          "An alert is written in the same database transaction as the ticket change, so a saved change always has its alert (the transactional outbox pattern). A delivery worker takes a five-minute lease on each alert and only the current holder can mark it done. Failed sends wait longer each time, and after five failures the alert is set aside for a person to check and replay, instead of disappearing.",
          'The database holds the business rules; n8n handles the triggers, routing and calls to Slack and Teams. That keeps the rules testable on their own, and either side can change without weakening the other.',
          'The app connects with a least-privilege database role. It can run the workflows but cannot change where alerts are sent or replay failed ones.',
        ],
      },
      {
        heading: 'About the demo',
        body: [
          'The demo above runs in your browser and follows the same rules as the real workflows, so you can try it without an account. The real system runs on n8n with PostgreSQL. Its deadline check and alert delivery run every 15 minutes; the demo sends alerts straight away and lets you skip time forward instead.',
        ],
      },
    ],
  },
  {
    slug: 'drip',
    category: 'E-commerce',
    blurb: '173 products, guest checkout with M-Pesa or cash on delivery, order tracking by link, and an admin console behind it.',
    name: 'DRIP',
    tagline: 'An online store',
    kind: 'Web app and API',
    status: 'live',
    role: 'Sole developer',
    stack: ['Java 17', 'Spring Boot 3', 'Spring Security', 'JPA', 'MySQL', 'JavaScript'],
    summary:
      'A complete shop with 173 products across nine categories. Customers can check out as guests, pay by M-Pesa or on delivery, and follow their order from a tracking link. Admins manage products, photos, orders and customers.',
    highlights: [
      'Prices, delivery fees and stock are calculated on the server, never trusted from the browser.',
      'Emailed password resets and order updates, and sign-in that pauses after five wrong passwords.',
      'A sitemap built from the live catalogue, plus product structured data for search results.',
    ],
    live: 'https://dripkenya.netlify.app',
    repos: [
      { label: 'API source', href: gh('drip-store-backend') },
      { label: 'Web source', href: gh('drip-store-frontend') },
    ],
    image: { src: '/img/drip.webp', alt: 'DRIP online store home page with fashion, electronics and shoe categories' },
    sections: [
      {
        heading: 'What I built',
        points: [
          'Catalogue with categories, search, wishlist and cart, and product pages with several photos.',
          'Guest and account checkout, with M-Pesa STK Push or pay on delivery, and delivery options priced on the server.',
          'Order tracking by link, and emails when an order changes status.',
          'An admin area for products, photo uploads, stock, orders and customers.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'The browser sends only product IDs and quantities. The server looks up prices, works out the delivery fee and reserves stock inside one transaction, so a tampered request cannot change what someone pays or oversell an item.',
          'Product photos are real photographs with their licences recorded in the repository, rather than placeholder images.',
        ],
      },
      {
        heading: 'Hosting and limits',
        body: [
          'The storefront is on Netlify and the API on Render free, which sleeps when idle. The storefront retries while the API wakes up and tells the customer what is happening.',
        ],
      },
    ],
  },
  {
    slug: 'hotellux',
    category: 'Hospitality · Bookings',
    blurb: 'Live room availability, bookings with airport transfers, self-service changes for guests and a dashboard for staff.',
    name: 'HotelLux Karen',
    tagline: 'Booking site for a garden hotel in Nairobi',
    kind: 'Web app and API',
    status: 'live',
    role: 'Sole developer',
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS 4', 'Node.js', 'Express 5', 'Zod', 'SQLite'],
    summary:
      'A hotel website where guests check live availability, book rooms with an airport transfer, and find or cancel their booking later. Staff get a dashboard for arrivals, occupancy, bookings, rates and messages. Re-engineered from a PHP site into a typed React and Node.js platform.',
    highlights: [
      'Bookings run in a write-locking transaction that checks every night of the stay, so a room cannot be double-booked.',
      'Offers apply automatically: 15% off four or more nights, or 10% off when booked 30 days ahead, whichever is better.',
      'Hardened end to end: parameterised queries, modern password hashing and protected staff routes throughout.',
    ],
    live: 'https://hotellux-karen.onrender.com',
    repos: [{ label: 'Source', href: gh('hotelwebsite'), private: true }],
    image: {
      src: '/img/hotellux.webp',
      alt: 'HotelLux Karen home page with a pool at dusk and an availability search bar',
    },
    disclaimer: 'HotelLux Karen is a fictional hotel. The site works end to end, but it is a demo.',
    sections: [
      {
        heading: 'Security and reliability',
        body: [
          'HotelLux began as an HTML and PHP site, which I re-engineered into a typed React and Node.js platform. Every query is parameterised, passwords use modern hashing, staff pages sit behind authentication, and bookings run in a write-locking transaction that checks every night of the stay, so two guests can never hold the same room.',
        ],
      },
      {
        heading: 'What guests can do',
        points: [
          'Search availability by dates, adults, children and rooms, with prices in shillings or approximate dollars.',
          'Book with no payment upfront and get a reference such as HLX-7KQ2MD.',
          'Add a private transfer from JKIA, the arrival time and an occasion being celebrated.',
          'Find or cancel the booking with the reference and email, free until the day before arrival.',
          'Send event and wedding enquiries, and read about dining, the spa and the area.',
        ],
      },
      {
        heading: 'What staff can do',
        points: [
          'See occupancy tonight, arrivals, departures, in-house guests and revenue for the month.',
          'Search and filter bookings, then confirm, check in, check out, cancel or restore them.',
          'Change nightly rates, how many rooms of each type are sold online, or hide a room type.',
          'Read and answer contact and event messages.',
        ],
      },
      {
        heading: 'Security',
        body: [
          'Passwords are hashed with bcrypt, the session is a JWT in an httpOnly cookie, every query is parameterised, input is validated with Zod, and Helmet sets a strict Content-Security-Policy. The API has tests for availability, overbooking, offers, transfers, cancellation and admin access.',
        ],
      },
      {
        heading: 'Hosting and limits',
        body: [
          "It runs as one Node service on Render free. The database is SQLite on the server's temporary disk, so demo bookings are cleared when the free instance restarts. There is no staff account on the public demo.",
        ],
      },
    ],
  },

  // In progress
  {
    slug: 'scoutbridge',
    category: 'AI · Sport',
    blurb: 'Football scouting from full-match evidence. Every rating shows how many actions it rests on and links to the clips behind it.',
    name: 'ScoutBridge AI',
    tagline: 'Football scouting built on match evidence',
    kind: 'Web platform',
    status: 'in-progress',
    statusNote:
      'Accounts, the API and all four dashboards are built. Footage-analysis models from the team’s AI lead plug in next; until then, player analysis shows clean empty states, never invented numbers.',
    role: 'API, database and dashboards',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Playwright'],
    summary:
      'A scouting platform for players at every level, from Europe to the Kenya Premier League and college football. Every rating keeps the position, phase of play, pressure, sample size and confidence it came from, and links back to the clips that prove it.',
    repos: [{ label: 'Source', href: gh('ScoutBridgeAI'), private: true }],
    sections: [
      {
        heading: 'The idea',
        body: [
          'A player in Kisumu can be as good as one in a European academy and never be seen. Scouts rely on highlight reels that show only the good moments. ScoutBridge is meant to turn full match footage into ratings a scout can check: every number says how many actions it is based on and links to the clips behind it.',
        ],
      },
      {
        heading: 'What exists today',
        points: [
          'Invitation-only accounts for players, clubs, scouts and admins, each with their own dashboard.',
          'Player profiles with a pitch drawn to scale, a radar, match-by-match graphs and a proof reel.',
          'Scout reports that lock on submission and are kept in a permanent log, and can be shared with a club.',
          'An admin console for leagues, seasons, fixtures, squads and transfers.',
          "Under-18s are hidden from scouts and other clubs until a parent's or guardian's consent is recorded.",
          'Browser tests that scan every screen against WCAG 2.1 AA.',
        ],
      },
      {
        heading: 'Next milestones',
        body: [
          'Integrating the footage-analysis models, the service that ingests their results, and video upload on a dedicated storage provider.',
        ],
      },
    ],
  },
  {
    slug: 'orchestrator',
    category: 'AI agents · Android',
    blurb:
      'One Android app for Claude, ChatGPT and Gemini on your own keys, with MCP tool-using agents, agent teams and scheduled or webhook automations, backed by a Python API.',
    name: 'Orchestrator',
    tagline: 'Chat, agents and automations across AI providers, from your phone',
    kind: 'Android app and API',
    status: 'live',
    statusNote:
      'Version 1.0.0 is out for Android, running against the live API on Render with a Neon Postgres database. All seven build phases are complete, with 474 API tests and 116 Android unit tests passing.',
    role: 'Sole developer',
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'Python',
      'FastAPI',
      'LangGraph',
      'MCP',
      'PostgreSQL',
      'Docker',
      'GitHub Actions',
    ],
    summary:
      'Orchestrator brings Claude, ChatGPT and Gemini into one Android app using the keys you already have. You can chat and compare models side by side, bring in your ChatGPT and Claude history and search all of it, and set up agents that use tools from MCP servers, work in teams and run on a schedule or from a webhook. Important agent steps wait for your approval on the phone, and every agent stays inside a token budget you set.',
    highlights: [
      'Streaming chat with Claude, ChatGPT and Gemini, with stop, regenerate, edit and version history',
      'Agents built on LangGraph that use MCP tools, pause for approval and resume after a server restart',
      'Automations on a weekday schedule or a secret webhook, and drafted from a plain-language description',
      'Envelope-encrypted API keys, rotating refresh tokens and full-text search across imported chats',
    ],
    panel: {
      eyebrow: 'Android app · v1.0.0',
      rows: [
        { label: 'Chat', value: 'Claude, ChatGPT and Gemini on your own keys' },
        { label: 'Agents', value: 'MCP tools, approvals and token budgets' },
        { label: 'Teams', value: 'A lead agent hands work to up to ten others' },
        { label: 'Automations', value: 'Weekday schedules and secret webhooks' },
      ],
    },
    download: {
      label: 'Download for Android',
      href: 'https://github.com/briandungu/Orchestrator/releases/latest/download/Orchestrator.apk',
    },
    repos: [{ label: 'Source', href: gh('Orchestrator') }],
    sections: [
      {
        heading: 'Chat',
        points: [
          'Replies stream word by word from Claude, ChatGPT or Gemini, and keep being written on the server if the phone loses its connection.',
          'Stop, regenerate or edit any message and move between versions. Compare sends one question to several providers at once.',
          'Chats too long for the chosen model, missing or rejected keys, rate limits and provider outages each get a clear message.',
        ],
      },
      {
        heading: 'Imports and search',
        points: [
          'ChatGPT and Claude exports are read from the downloaded zip, with every version ChatGPT kept, and importing the same file twice adds nothing.',
          'PostgreSQL full-text search finds any chat, imported or started in the app, with the matching words highlighted.',
        ],
      },
      {
        heading: 'Agents, teams and automations',
        points: [
          'Agents use tools from the MCP servers you add. Tools marked "ask first" pause the run until you approve or decline the exact call from your phone.',
          'Runs are checkpointed with LangGraph, so they carry on from their last step after a restart without repeating finished tool calls. Monthly token budgets, step limits and time limits stop runaway work.',
          'A lead agent can hand parts of a task to up to ten member agents, each with its own instructions, model and budget.',
          'Automations run on chosen weekdays in your timezone or when another service calls a secret webhook. You can also describe one in your own words and get a complete draft to check.',
        ],
      },
      {
        heading: 'Security',
        points: [
          'Each API key is encrypted with its own AES-256-GCM data key, wrapped by a versioned master key that never touches the database.',
          'Short-lived access tokens with rotating refresh tokens; reusing an old refresh token ends the whole session.',
          'MCP servers must resolve to public addresses, webhook payloads are passed to agents as information rather than instructions, and logs redact keys, tokens and webhook secrets.',
          'Deleting an account needs a fresh Google sign-in and removes everything in one transaction.',
        ],
      },
      {
        heading: 'How it was built',
        body: [
          'Before each phase I studied how n8n, LangGraph and CrewAI handle the same problem and wrote the decisions down, then built the API and the Compose screens together with tests on both sides. GitHub Actions builds and signs the release APK, and the API ships as a Docker image.',
        ],
      },
    ],
  },
  {
    slug: 'cryptobot',
    category: 'Machine learning',
    blurb: 'A crypto trading research platform: multi-source data pipeline, cost-aware backtester and walk-forward validation that keeps unproven models away from real capital.',
    name: 'CryptoBot',
    tagline: 'A trading research system that is honest about its results',
    kind: 'Research system',
    status: 'in-progress',
    statusNote:
      'The data pipeline, backtester, validation framework and risk limits are built. A model trades real capital only after clearing a strict out-of-sample holdout.',
    role: 'Sole developer',
    stack: ['Python', 'pandas', 'LightGBM', 'Binance API'],
    summary:
      'A research system for crypto trading: price, positioning, on-chain, news-attention and macro data, a backtester with realistic costs, and walk-forward testing that rejects models which only look good by luck. Seven LightGBM models have been evaluated so far, including a volatility-aware model that beat holding Bitcoin on return and Sharpe ratio in development.',
    repos: [{ label: 'Source', href: gh('CryptoBot'), private: true }],
    sections: [
      {
        heading: 'The approach',
        body: [
          'Most trading-bot projects show a backtest that went up. This one is built around the discipline that matters in real trading: realistic costs, no look-ahead or survivorship bias, and a model must prove itself on data it has never seen before it touches money.',
        ],
      },
      {
        heading: 'What is built',
        points: [
          'Data for every coin Binance has listed against USDT since 2017, including about 200 that stopped trading, so results are not skewed towards survivors.',
          'Funding rates, open interest, Bitcoin on-chain activity, the Fear & Greed index, stablecoin supply, news attention from GDELT, and stocks, the dollar, oil and rates.',
          'Every source is only used from the moment it was public. A check samples cut points to catch strategies that use future data.',
          'A backtester that fills at the next candle and charges fees and slippage on every trade.',
          'Hard limits on position size, daily loss and drawdown, enforced outside any model.',
        ],
      },
      {
        heading: 'Results so far',
        body: [
          'Seven LightGBM models were tested walk-forward on Bitcoin from 2020 to 2024 against simply holding it. The early ones predicted slightly better than chance, but the edge was smaller than the cost of trading on it. The seventh, which forecasts volatility and holds less in wild weeks, beat holding on both return and Sharpe ratio, but with a p-value of 0.15 after seven attempts it could easily be luck.',
          'It then had a single run on data no model had seen, from November 2024 to December 2026, where it tracked buy and hold closely after costs. It stays in research, and the next step is diagnosing that gap rather than tuning to the holdout, which would invalidate it.',
        ],
      },
    ],
  },
  {
    slug: 'sokoni',
    name: 'Sokoni',
    category: 'Mobile · Marketplace',
    blurb: 'An Android and web shop with 266 products, flash deals, cart, checkout, order tracking, returns and reviews, plus an admin console for stock, orders and sales.',
    tagline: 'A shopping app for Android and the web',
    kind: 'Mobile and web app',
    status: 'live',
    role: 'Sole developer',
    stack: ['React Native', 'Expo Router', 'TypeScript', 'Supabase', 'PostgreSQL', 'Edge Functions', 'SQLite'],
    summary:
      'A Kenyan shopping app built once in TypeScript and shipped to Android and the web. Shoppers browse 266 products across 14 categories, catch flash deals, search, save a wishlist, check out to saved addresses, follow each order, request returns and leave reviews. Store staff run stock, orders, returns, payments and sales reports from an admin console in the same app.',
    highlights: [
      'Orders are placed by a database function that checks stock, prices and limits in one transaction, so the app cannot be tricked into a wrong total or an oversold item.',
      'Row-level security on every table: shoppers only ever see their own orders, addresses and reviews, and admin actions are checked inside the database.',
      'Every stock change is logged as a movement, and cancelled or returned orders put stock back automatically.',
    ],
    noSleepNote: true,
    live: 'https://sokonikenya.netlify.app',
    download: { label: 'Download for Android', href: 'https://github.com/briandungu/SokoniApp/releases/latest/download/Sokoni.apk' },
    repos: [{ label: 'Source', href: gh('SokoniApp') }],
    image: { src: '/img/sokoni.webp', alt: 'Sokoni shop home page with categories, flash deals and product cards' },
    sections: [
      {
        heading: 'What I built',
        points: [
          'Catalogue with categories, search, flash deals, product options and paged reviews.',
          'Cart that survives restarts, checkout to saved addresses, and order history with a status timeline and update alerts.',
          'Returns with tracked status, a wishlist that remembers the price you saved at, and account settings with light and dark themes.',
          'Admin console: dashboard, product editor with photo upload, stock adjustments and restocks, order fulfilment, returns, payment settings and sales reports.',
          'M-Pesa STK Push through a Supabase Edge Function that talks to Safaricom Daraja and confirms payments by callback.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'The business rules live in PostgreSQL functions behind row-level security rather than in the app. The phone, the browser and the admin console all go through the same checks, and a modified client gains nothing.',
          'An expiry job cancels orders left unpaid past a set number of hours and releases their stock, so abandoned checkouts do not lock items away from other shoppers.',
          'One Expo Router codebase serves Android and the web, with a web-specific top bar and storage layer where the platforms differ.',
        ],
      },
      {
        heading: 'Hosting',
        body: [
          'The web version is on Netlify, the database, sign-in and Edge Functions on Supabase, and the signed Android APK is published as a GitHub release, all on free plans.',
        ],
      },
    ],
  },

  {
    slug: 'devapex',
    category: 'Company website · Motion design',
    blurb: 'The website for my software company: eight practice areas, scroll-driven motion, a WebGL hero and validated quote forms.',
    name: 'DevApex Technologies',
    tagline: 'Website for a Nairobi software company',
    kind: 'Website',
    status: 'live',
    role: 'Founder and sole developer: design, front end, server code and hosting',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Motion', 'WebGL', 'Prisma', 'PostgreSQL', 'Zod'],
    summary:
      'The website for DevApex Technologies, a software company I am starting in Nairobi. It presents eight practice areas, from software development and workflow automation to data and AI, cybersecurity and cloud, with case studies, a quote form and a contact form. It scores 100 in Lighthouse for accessibility, SEO and best practices.',
    highlights: [
      'A plain-WebGL wave field behind the hero that waits until the browser is idle and freezes itself if it cannot hold 30 frames a second.',
      'Featured work is a pinned scroll showcase on desktop and a stacked list on phones; all motion turns off for visitors who ask for reduced motion.',
      'Quote and contact forms run as server actions, validated with Zod, including a Kenyan phone number check and a spam honeypot.',
    ],
    live: 'https://devapextechnologies.netlify.app',
    repos: [{ label: 'Source', href: gh('DevApex-Technologies') }],
    image: {
      src: '/img/devapex.webp',
      alt: 'DevApex Technologies home page with the headline "Replace spreadsheets and guesswork with systems your team trusts" beside an M-Pesa collections dashboard',
    },
    noSleepNote: true,
    sections: [
      {
        heading: 'What I built',
        points: [
          'Home, services, work, process, about, contact, quote, privacy and terms pages, with a Services mega menu covering all eight practice areas.',
          'Case studies written for clients, with a visual for each project and private source marked as available on request.',
          'Quote and contact forms that check every field on the server and save enquiries to PostgreSQL through Prisma.',
          'Generated sitemap, robots file, Open Graph images and a web app manifest.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'I wanted the site to feel as fluid as the best SaaS sites without becoming slow. Motion is loaded lazily, every animated part is a small client component, and the rest of each page is rendered on the server.',
          'The WebGL hero only starts when the browser is idle, refuses to run on software rendering, and stops if the first second and a half drops below 30 frames a second, so slower phones get a still background instead of a stutter.',
          'Strict security headers, including a Content Security Policy, are set for every page.',
        ],
      },
      {
        heading: 'Hosting',
        body: [
          'The site is deployed on Netlify from the main branch of the repository.',
        ],
      },
    ],
  },

  {
    slug: 'hollow-song',
    category: 'Game · Web Audio',
    blurb: 'A browser game set in pitch-black caves where you only see by singing, while blind creatures hunt you by sound. Every cave is generated, and every sound is synthesised live.',
    name: 'Hollow Song',
    tagline: 'An echolocation game for the browser',
    kind: 'Game',
    status: 'live',
    role: 'Sole developer: game design, code, sound and level generation',
    stack: ['JavaScript', 'Canvas 2D', 'Web Audio API', 'Service Worker', 'Node.js', 'GitHub Actions'],
    summary:
      'An original stealth and exploration game. The caves are dark, and singing sends out an echo that outlines the walls for a moment. Blind creatures called Hushers hunt by sound, so every song that shows you the way also tells them where you are. Players follow chiming notes by ear, throw pebbles as decoys and use crystals that repeat their song from across the cave. It has a ten-level story mode, an endless mode with a high score, and a daily cave that is the same for everyone. It runs on desktop and phones, works with a keyboard, mouse, touch screen or gamepad, and can be installed to play offline.',
    highlights: [
      'Echoes are real ray casts: each song fires up to 640 rays through the cave grid, and walls light up the moment the expanding wavefront reaches them.',
      'Caves are generated from a seed with cellular automata, and every one is checked so that all notes and the exit can be reached without stepping on thorns.',
      'There are no image or audio files. Every visual is drawn in code and every sound, including the cave reverb, is synthesised in the browser.',
    ],
    live: 'https://briandungu.github.io/hollow-song/',
    liveLabel: 'Play the game',
    noSleepNote: true,
    repos: [{ label: 'Source', href: gh('hollow-song') }],
    image: {
      src: '/img/hollow-song.webp',
      alt: 'Hollow Song title screen: the glowing title over a dark cave whose walls are traced in blue echo lines, with Journey, Endless Descent, Daily Echo, How to Play and Settings buttons',
    },
    sections: [
      {
        heading: 'What I built',
        points: [
          'Journey mode: ten depths with a short story, new mechanics introduced one at a time, and up to three stars per depth.',
          'Endless Descent, where caves grow larger and more hunters appear with each depth, and Daily Echo, the same cave for every player each day with a result to share.',
          'Husher AI that wanders, investigates noises, searches and chases, hears sounds by loudness and distance, and finds its way around walls with path finding.',
          'A melody for every cave: each note collected fills in the tune, and songs sound hollow until the whole melody is found.',
          'Calm mode with no enemies for children or relaxed play, plus high contrast, longer echoes and reduced motion. Key moments also show on screen, such as a note found or a pulsing red edge when a Husher closes in.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'I wanted a game where seeing and being heard are the same action. A short song is safe but shows little; a long, loud song lights whole halls but carries far. That one trade-off drives every decision the player makes.',
          'Hushers are never drawn directly. Players only see a fading image of where one was when the echo touched it, and a heartbeat speeds up as one gets close, so the tension comes from sound rather than from what is on screen.',
          'There is no framework and no build step. The game is plain JavaScript modules, so it loads quickly on slow connections and keeps running smoothly on phones.',
        ],
      },
      {
        heading: 'Testing and hosting',
        body: [
          'An automated test generates about 500 caves across every mode and checks each one for fairness. It runs on GitHub Actions after every push. The game is hosted on GitHub Pages, and a service worker keeps it playable offline.',
        ],
      },
    ],
  },

  {
    slug: 'njia',
    category: 'Education · Maps',
    blurb: 'A guide for Grade 9 learners in Kenya and their parents: what the new KJSEA grades mean, the three senior school pathways, and a map of over 7,000 secondary schools. In English and Kiswahili.',
    name: 'Njia',
    tagline: 'Grade 10 placement, explained for Kenyan families',
    kind: 'Website',
    status: 'live',
    role: 'Sole developer: research, design, data, code and hosting',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Motion', 'MapLibre GL', 'Node.js'],
    summary:
      'Kenya replaced the 8-4-4 system with Competency-Based Education, and the first Grade 9 learners moved to senior school in 2026. Many parents read a result of EE as a fail, when it is the top level, and few knew how the new C1 to C4 school clusters or the three pathways work. Njia explains all of it in plain English and Kiswahili. Learners enter their KJSEA levels and see total points and which pathway their strengths suit, browse all 511 official subject combinations, find schools on a map sorted by distance from home, and plan their eight school choices against the Ministry\'s rules. Nothing a family types leaves their phone.',
    highlights: [
      'A results calculator that turns the eight KJSEA levels into points, shows how each pathway fits, and explains how the 60/20/20 weighting of KJSEA, school assessments and KPSEA works.',
      'A map of 7,073 secondary schools, which I extracted from the Ministry of Education school census by decoding its public vector map tiles.',
      'A plan that checks the selection rules live: one pathway, three schools from C1, two from C2, two from C3 and one from C4, a backup combination on the same pathway, and warnings for a school of the wrong gender or a day school far from home.',
    ],
    live: 'https://njia-kenya.netlify.app',
    noSleepNote: true,
    repos: [{ label: 'Source', href: gh('kjsea-placement-finder'), private: true }],
    image: {
      src: '/img/njia.webp',
      alt: 'Njia home page with the headline "Grade 10, made clear." beside a path that runs from KJSEA results through a pathway, a subject combination and 8 schools to Grade 10',
    },
    disclaimer:
      'An independent guide, not an official Ministry of Education or KNEC system. Selection and placement happen only on the official portal, through the junior school.',
    sections: [
      {
        heading: 'What I built',
        points: [
          'A results decoder and calculator for all nine KJSEA subjects, with a plain-words summary and a printable result.',
          'A six-question interest check and a searchable list of all 511 subject combinations from the Ministry\'s 2026 list, with careers each subject can lead to.',
          'A schools map with filters for county, girls, boys or mixed, and public or private, plus the distance from home and directions to each school.',
          'A placement plan with a fee estimate, a printable sheet for the visit to the junior school, and the Ministry\'s steps for changing a selection.',
          'A help page for when placement goes wrong: pick the problem, get the steps, and send a ready-made note by WhatsApp or copy it.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'Parents kept asking for cut-off points for each school cluster, but neither KNEC nor the Ministry has published any. Rather than invent numbers, the site says so clearly and explains what actually decides placement.',
          'There is no public list of which cluster each school belongs to, so every school links to the official portal, and families choose the cluster as they add the school to their plan.',
          'Everything a family enters stays in the browser. There are no accounts and no server, which suits a tool that holds a child\'s results.',
        ],
      },
      {
        heading: 'Testing and hosting',
        body: [
          'I checked every page and the main flows in a headless browser at desktop and phone sizes, in both languages. The site is a static export hosted on Netlify with a strict Content Security Policy, and the map runs on free OpenStreetMap tiles.',
        ],
      },
    ],
  },

  {
    slug: 'school-records',
    category: 'Education · Records',
    blurb: 'Students, staff, registers, marks, report cards and fees for a school, in the browser and on the desktop. Try it as the principal, the bursar or a teacher.',
    name: 'School Record Management',
    tagline: 'Runs a school\'s records, from registers to fee receipts',
    kind: 'Web and desktop app',
    status: 'live',
    role: 'Sole developer',
    stack: ['Java 21', 'Spring Boot 4', 'Spring Security', 'Thymeleaf', 'JavaFX 21', 'PostgreSQL', 'Docker', 'JUnit 5', 'GitHub Actions'],
    summary:
      'A school runs its records from one system: admissions and class lists, teachers and subjects, daily registers, mark sheets and report cards, and fees from billing a whole class to printing the receipt. The principal, the bursar and each teacher see only what their role allows, and a teacher can enter marks only for the subjects they teach. It runs in the browser on computers and phones, and as a desktop application. Both share the same business rules and the same PostgreSQL database, so a rule added once holds everywhere.',
    highlights: [
      'Fees work like a ledger: invoices, M-Pesa, bank and cash receipts, partial payments, balances owed and voided receipts with a reason, all numbered without gaps or duplicates.',
      'Every change is written to an audit log that the database itself refuses to edit or delete.',
      'The live demo rebuilds a made-up Kenyan secondary school every night, and refuses to run on a database that holds real accounts.',
    ],
    live: 'https://schoolms-demo-2161.onrender.com',
    liveLabel: 'Try the demo',
    repos: [{ label: 'Source', href: gh('SchoolRecordManagementSystem'), private: true }],
    image: {
      src: '/img/school-records.webp',
      alt: 'School dashboard for the demo Kilele Hills Secondary School: student, teacher and fee totals, charts of students by class and fees collected by month, and the latest announcements',
    },
    disclaimer: 'Kilele Hills Secondary is a made-up school, and every record in the demo is sample data.',
    sections: [
      {
        heading: 'What I built',
        points: [
          'Student and teacher records, class promotion at the end of the year, and subjects linked to the teachers who teach them.',
          'Daily registers with present, late, absent and excused, and attendance summaries for any class and date range.',
          'Mark sheets for CATs, mid-terms and end-of-term exams, graded on the school\'s own scale, with class positions and report cards as PDF.',
          'Fees: a fee structure per class and term, one-click billing, receipts by M-Pesa, bank transfer or cash, statements, and a list of who still owes.',
          'Administration: user accounts, school settings, announcements for staff, and CSV exports.',
        ],
      },
      {
        heading: 'Decisions worth explaining',
        body: [
          'Rules live in shared services, not in the screens. Each service checks the signed-in role before it reads or changes anything, so the web and desktop apps cannot disagree and a hidden button is never the only protection.',
          'Sign-in is built for a school office: passwords are hashed with bcrypt, an account locks for 15 minutes after five wrong attempts, one address trying many usernames is slowed down, sessions end after 15 idle minutes, and changing a password signs out every other device.',
          'Version 2 moved fees from one row per payment to invoices and payments. The upgrade runs in a single transaction and keeps the original rows, so a school can upgrade without losing any history.',
          'The public demo signs visitors in with one click and switches off password and account changes, so the next visitor always finds it working.',
        ],
      },
      {
        heading: 'Testing and hosting',
        body: [
          'The automated tests start a real, throwaway PostgreSQL and drive the web app the way a browser does, including its CSRF and session protections. GitHub Actions runs them, with the desktop screens, on every push. The demo runs in Docker on Render with a Neon PostgreSQL database, behind a strict Content Security Policy with no scripts at all.',
        ],
      },
    ],
  },

  // More projects
  {
    slug: 'expert-system',
    name: 'Expert Diagnostic System',
    tagline: 'Rule-based troubleshooting',
    kind: 'Expert system',
    status: 'complete',
    stack: ['Prolog'],
    summary: 'Diagnoses eleven common computer faults from yes/no questions and explains the chain of rules behind its answer.',
    repos: [{ label: 'Source', href: gh('ExpertDiagnosticSystem') }],
  },
  {
    slug: 'tournament-sort',
    name: 'Tournament Sort',
    tagline: 'Knockout-bracket sorting',
    kind: 'Algorithm',
    status: 'complete',
    stack: ['C++'],
    summary: 'O(n log n) sorting with a winner tree stored in a flat array; only the champion’s path is replayed after each round.',
    repos: [{ label: 'Source', href: gh('TournamentSortAlgorithm') }],
  },
  {
    slug: 'selection-sort',
    name: 'Selection Sort',
    tagline: 'Strict ANSI C',
    kind: 'Algorithm',
    status: 'complete',
    stack: ['C'],
    summary: 'In-place selection sort on a heap-allocated array of up to ten million integers, with validated input.',
    repos: [{ label: 'Source', href: gh('SelectionSortAlgorithm') }],
  },
  {
    slug: 'first-site',
    name: 'Interactive Website',
    tagline: 'Framework-free front end',
    kind: 'Website',
    status: 'complete',
    stack: ['HTML', 'CSS', 'JavaScript'],
    summary: 'Navigation, a dark-mode toggle and a validated contact form, written without a framework.',
    repos: [{ label: 'Source', href: gh('GitHubProjects'), private: true }],
  },
  {
    slug: 'portfolio',
    name: 'This site',
    tagline: 'Portfolio',
    kind: 'Website',
    status: 'live',
    stack: ['Astro', 'TypeScript', 'CSS'],
    summary: 'Static pages generated from one typed data file, deployed to GitHub Pages by a GitHub Actions workflow.',
    live: 'https://briandungu.github.io',
    repos: [{ label: 'Source', href: gh('briandungu.github.io') }],
  },
];

export const featured = projects.filter((p) => p.status === 'live' && (p.image || p.panel));
/** Unfinished work shown on the home page; the rest stays in the "More projects" table. */
const inProgressOnHome = ['scoutbridge', 'cryptobot'];
export const inProgress = projects.filter((p) => p.status === 'in-progress' && inProgressOnHome.includes(p.slug));
/** Everything not already shown in "Selected work" or "In progress". */
export const more = projects.filter((p) => !featured.includes(p) && !inProgress.includes(p));
export const withPage = projects.filter((p) => p.sections && p.sections.length > 0);

export const contact = {
  email: 'ndungub058@gmail.com',
  phone: '+254 113 544 825',
  whatsapp: 'https://wa.me/254113544825',
  linkedin: 'https://www.linkedin.com/in/brian-ndung-u-7a0a31345/',
  github: 'https://github.com/briandungu',
  cv: '/Brian-Ndungu-CV.pdf',
} as const;
