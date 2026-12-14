/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — edit everything about the brand from this file.
 *  Values marked TODO are placeholders until the client's
 *  writeup / documents are confirmed.
 * ─────────────────────────────────────────────────────────────
 */

export type CertificateCategory = "awards" | "clinical" | "workshops" | "community" | "academic";
export type Certificate = { id: string; title: string; issuer: string; year: string; category: CertificateCategory; src: string; w: number; h: number };

export const certificateCategories: { id: CertificateCategory; label: string }[] = [
  { id: "awards", label: "Awards & Research" },
  { id: "clinical", label: "Clinical Training" },
  { id: "workshops", label: "Workshops & Certifications" },
  { id: "community", label: "Community Service" },
  { id: "academic", label: "Academic Development" },
];

export const site = {
  name: "Dincharyaa",
  legalName: "Dincharyaa Mind Wellness Private Limited",
  hindiName: "दिनचर्या",
  tagline: "Making mental fitness a daily habit",
  description:
    "Culturally rooted mental fitness — online counselling and therapy, psychologist-written journals and the Ayurvedic idea of dincharya, turned into a daily habit for your mind. Sessions in English or Hindi.",
  /** Production origin — set NEXT_PUBLIC_SITE_URL (e.g. https://www.dincharyaa.com) before launch. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://dincharyaa.com").replace(/\/$/, ""),
  psychologist: {
    name: "Vidhanika Sishir Srivastava",
    firstName: "Vidhanika",
    title: "Founder & Counselling Psychologist",
    qualification: "MSc Clinical Psychology",
    /** Degrees shown on the About page (confirmed by the client). RCI registration is in progress — add it here once issued. */
    education: [
      { degree: "MSc Clinical Psychology", place: "CHRIST (Deemed to be University), Delhi NCR", year: "2026" },
      { degree: "BSc (Hons) Psychology", place: "CHRIST University", year: "2024" },
    ],
    shortBio:
      "A practising counselling psychologist with expertise in psychological assessment, stress management and therapeutic intervention — bringing modern clinical psychology together with the Bhagavad Gita, Ayurvedic daily rhythm and Indian lived realities.",
    photo: "/images/vidhanika-sishir-srivastava.jpg",
    /** Certificates for the About page gallery (files in /public/certificates). */
    certificates: [
      { id: "best-paper", title: "Best Paper Award", issuer: "National Conference on Emerging Trends in Psychology · CHRIST University", year: "2024", category: "awards", src: "/certificates/best-paper-award-christ-2024.jpg", w: 1275, h: 946 },
      { id: "naop", title: "Paper Presentation — 34th NAOP Convention", issuer: "National Academy of Psychology, India", year: "2025", category: "awards", src: "/certificates/naop-convention-paper-2025.jpg", w: 1287, h: 910 },
      { id: "kgmu-geriatric", title: "Internship — Geriatric Mental Health", issuer: "King George's Medical University (KGMU), Lucknow", year: "2025", category: "clinical", src: "/certificates/kgmu-geriatric-mental-health-internship-2025.jpg", w: 927, h: 1400 },
      { id: "nur-manzil-2023", title: "Clinical Training — Psychiatry", issuer: "Nur Manzil Psychiatric Centre, Lucknow", year: "2023", category: "clinical", src: "/certificates/nur-manzil-clinical-training-2023.jpg", w: 910, h: 1287 },
      { id: "nur-manzil-2022", title: "Clinical Training — Psychiatry", issuer: "Nur Manzil Psychiatric Centre, Lucknow", year: "2022", category: "clinical", src: "/certificates/nur-manzil-clinical-training-2022.jpg", w: 910, h: 1287 },
      { id: "palliative", title: "Palliative Care Skills Workshop", issuer: "King George's Medical University (KGMU), Lucknow", year: "2025", category: "workshops", src: "/certificates/kgmu-palliative-care-workshop-2025.jpg", w: 1400, h: 1064 },
      { id: "accessability", title: "AccessAbility National Conference", issuer: "National Institute of Health & Family Welfare, Delhi", year: "2025", category: "workshops", src: "/certificates/accessability-national-conference-2025.jpg", w: 1287, h: 910 },
      { id: "ai-psychology", title: "AI and its Intricacies in Psychology", issuer: "Global Workshop Series · CHRIST University", year: "2024", category: "workshops", src: "/certificates/ai-in-psychology-workshop-2024.jpg", w: 910, h: 1287 },
      { id: "vikalp", title: "Community Service in Clinical Psychology", issuer: "Vikalp De-addiction & Rehabilitation Centre, C.C.A.A. Trust", year: "", category: "community", src: "/certificates/ccaa-trust-deaddiction-community-service.jpg", w: 910, h: 1287 },
      { id: "psychopharmacology", title: "Basics of Psychopharmacology (30 hours)", issuer: "CHRIST University, Delhi NCR", year: "2026", category: "academic", src: "/certificates/psychopharmacology-course-christ-2026.jpg", w: 1400, h: 990 },
    ] as Certificate[],
    /** Shown large at the top of the credentials section. */
    featuredCertificate: "best-paper",
    /** The four highlight cards under it (the featured one is not repeated here). */
    highlightCertificates: ["kgmu-geriatric", "psychopharmacology", "palliative", "naop"],
    /** Training & clinical exposure, shown as a timeline on the About page. */
    training: [
      { year: "2025", title: "Department of Geriatric Mental Health, KGMU Lucknow", text: "Internship on mental health problems of older adults — cognition, psycho-social issues, assessment and non-pharmacological management." },
      { year: "2025", title: "34th NAOP Annual Convention", text: "Presented research at the National Academy of Psychology convention." },
      { year: "2024", title: "Best Paper Award", text: "National conference on Emerging Trends in Psychology: Interdisciplinary Approaches to Health and Well-being." },
      { year: "2023", title: "Nur Manzil Psychiatric Centre, Lucknow", text: "Clinical training in the rehabilitation unit and group therapy sessions at the substance use clinic." },
      { year: "2022", title: "Nur Manzil Psychiatric Centre, Lucknow", text: "Clinical exposure with patients and families — rapport building and behavioural techniques." },
      { year: "—", title: "Vikalp De-addiction & Rehabilitation Centre", text: "Community service programme in clinical psychology." },
    ],
  },
  contact: {
    phone: "+91 94150 23828",
    whatsapp: "919415023828", // digits only, with country code
    email: "hello@dincharyaa.com", // Zoho business mailbox (set up once the GoDaddy domain is connected)
    city: "Lucknow",
    address: "In-person sessions in Lucknow — coming soon",
    registeredOffice: "261/74A Sarai Aga Meer, Rajendranagar, Lucknow",
    languages: "English & Hindi",
  },
  social: {
    instagram: "https://www.instagram.com/dincharyaamindwellness/",
    linkedin: "https://www.linkedin.com/in/vidhanika-sishir-srivastava-8400ba216/", // founder's personal profile
    medium: "#", // TODO: Medium profile URL
  },
  /** GST registration is in progress — set to true once the GSTIN arrives; every price on the site updates automatically. */
  gstEnabled: false,
  gstRate: 0.18,
  offlineComingSoon: true,
  /**
   * Online payment switch. Razorpay waits for the company bank account, so while this is false
   * paid sessions are taken as requests (slot held, confirmed personally on WhatsApp/email).
   * Set to true once the live Razorpay keys are added to the environment variables.
   */
  paymentsLive: false,
  booking: {
    /** Sessions are held on Google Meet; the link is sent before each session. */
    videoPlatform: "Google Meet",
    /** How far ahead clients can book, in calendar days. */
    daysAhead: 14,
    /** Minimum notice before a session, in hours. */
    minNoticeHours: 1,
    /** Maximum paid sessions (counselling + therapy) per day, per counsellor. Free calls don't count. */
    maxSessionsPerDay: 3,
  },
} as const;

export type SessionId = "free-call" | "counseling" | "counseling-student" | "therapy";

export type Session = {
  id: SessionId;
  name: string;
  short: string;
  minutes: number;
  fee: number; // in INR, before GST
  description: string;
  highlight?: string;
};

export const sessions: Session[] = [
  {
    id: "free-call",
    name: "Free Introductory Call",
    short: "Free call",
    minutes: 15,
    fee: 0,
    description: "A short, no-obligation call to talk through what's going on and whether we're the right fit — before any commitment.",
    highlight: "Start here",
  },
  {
    id: "counseling",
    name: "Counselling Session",
    short: "Counselling",
    minutes: 50,
    fee: 1500,
    description: "A guided space for stress, relationships, life transitions and everyday overwhelm — weekly or fortnightly.",
  },
  {
    id: "counseling-student",
    name: "Counselling — Students",
    short: "Student",
    minutes: 50,
    fee: 950,
    description: "The same full counselling session at a student rate. A valid student ID is required.",
    highlight: "Student rate",
  },
  {
    id: "therapy",
    name: "Therapy Session",
    short: "Therapy",
    minutes: 50,
    fee: 2800,
    description: "Structured, evidence-based therapeutic work for deeper patterns — anxiety, low mood, burnout and long-held struggles.",
  },
];

/** True when a configured link points somewhere real (placeholders are "#" or empty). */
export const isLive = (href?: string) => !!href && href !== "#";

export const getSession =(id: string) => sessions.find((s) => s.id === id);

export const withGst = (fee: number) => (site.gstEnabled ? Math.round(fee * (1 + site.gstRate)) : fee);

/** "₹1,500" or "₹1,500 + GST", depending on site.gstEnabled. */
export const feeLabel = (fee: number) => `₹${fee.toLocaleString("en-IN")}${site.gstEnabled ? " + GST" : ""}`;

/**
 * Weekly availability (online sessions), Asia/Kolkata time.
 * 0 = Sunday … 6 = Saturday. Thursday (4) is closed.
 */
export const schedule: Record<number, { start: number; end: number } | null> = {
  0: { start: 9, end: 17 },
  1: { start: 11, end: 19 },
  2: { start: 11, end: 19 },
  3: { start: 11, end: 19 },
  4: null,
  5: { start: 9, end: 17 },
  6: { start: 9, end: 17 },
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Counselling" },
  { href: "/journals", label: "Journals" },
  { href: "/awareness", label: "Awareness" },
  { href: "/corporate", label: "Corporate" },
  { href: "/contact", label: "Contact" },
];

export const audiences = [
  { title: "Children & Teens", text: "Exam stress, friendships, screen habits and growing-up worries — in a language they understand." },
  { title: "Adults", text: "Work pressure, relationships, anxiety, burnout and finding your footing again." },
  { title: "Older Adults", text: "Loneliness after retirement, health worries, loss and finding companionship again — with patience and dignity." },
  { title: "Families & Couples", text: "Better conversations, healthier boundaries and understanding each other." },
];

/** Original lines inspired by Indian wisdom traditions (paraphrased, not quotations). */
export const wisdom = [
  { line: "You have a right to your effort, not to its fruits. Act fully, and let the outcome go.", source: "Inspired by the Bhagavad Gita" },
  { line: "A steady mind is like a lamp in a windless place — it does not flicker.", source: "Inspired by the Bhagavad Gita" },
  { line: "When the breath wanders, the mind is unsteady. When the breath is calm, so is the mind.", source: "Inspired by the Hatha Yoga tradition" },
  { line: "Health is the balance of body, senses, mind and a contented self.", source: "Inspired by Ayurveda" },
  { line: "Rise by your own self; do not let yourself sink. You are your own best friend.", source: "Inspired by the Bhagavad Gita" },
];

/** Journals show "Launching soon" for now. Planned price when the shop opens: ₹1,500 + GST each. */
export const journals = [
  {
    id: "root",
    name: "The Root Journal",
    finish: "Indigo block print",
    when: "Morning",
    text: "A morning practice. Grounding prompts to set your intention before the day takes over — modelled on the first hour of a dincharya.",
    color: "#24315e",
    accent: "#f5ecdf",
  },
  {
    id: "bloom",
    name: "The Bloom Journal",
    finish: "Undyed linen",
    when: "Growth",
    text: "A growth-facing companion for the months you are actively working on something — a habit, a relationship, a version of yourself.",
    color: "#d9ccb4",
    accent: "#56704f",
  },
  {
    id: "ember",
    name: "The Ember Journal",
    finish: "Terracotta dabu print",
    when: "Evening",
    text: "An evening wind-down. Prompts written to be read by lamplight, closing the day the way it opened — on purpose.",
    color: "#c4623a",
    accent: "#f5ecdf",
  },
] as const;

export const fitnessPairs = [
  ["A gym membership, a mat, running shoes", "A journal, ten quiet minutes, a pen"],
  ["Stretching before you strain something", "Naming a feeling before it becomes a crisis"],
  ["A personal trainer for form and accountability", "A counsellor for perspective and support"],
  ["Rest days, planned and unapologetic", "Reflection days, planned and unapologetic"],
  ["Progress you can't see week to week, but trust", "Growth you can't see page to page, but trust"],
] as const;

/** Notes from the journal — link each to the Medium article once published. */
export const articles = [
  {
    date: "3 September",
    title: "What “mental fitness” actually means, day to day",
    excerpt: "It's not a mood or a mindset — it's a set of repeatable habits, the same way physical fitness is. Here's what that looks like in practice.",
    tag: "Mental fitness",
    href: site.social.medium,
  },
  {
    date: "27 August",
    title: "Why we built the journals around Ayurvedic dincharya",
    excerpt: "A short walk through the concept, and how a 5,000-year-old daily-routine framework ended up shaping a modern journaling prompt.",
    tag: "Indian wisdom",
    href: site.social.medium,
  },
  {
    date: "19 August",
    title: "When to journal, and when to call a counsellor",
    excerpt: "Journalling is maintenance. Therapy is repair. Most people need both, at different times — here's how to tell which one this week calls for.",
    tag: "Practice",
    href: site.social.medium,
  },
];
