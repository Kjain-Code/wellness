/**
 * FAQ content, grouped by category.
 * Draft answers — to be reviewed by Vidhanika before going live.
 */
export type FaqItem = { q: string; a: string };
export type FaqCategory = { id: string; label: string; hindi: string; intro: string; items: FaqItem[] };

export const faqCategories: FaqCategory[] = [
  {
    id: "sessions",
    label: "Sessions & booking",
    hindi: "सत्र",
    intro: "Everything about how counselling and therapy work here.",
    items: [
      {
        q: "What's the difference between counselling and therapy?",
        a: "Both are 50-minute sessions. Counselling is a guided space for current concerns — stress, relationships, life changes and everyday overwhelm. Therapy is more structured, evidence-based work for deeper or long-standing patterns such as persistent anxiety, low mood or burnout. Not sure which one fits? That is exactly what the free 15-minute call is for.",
      },
      {
        q: "Is the first call really free?",
        a: "Yes. The introductory call is 15 minutes, free and without obligation. We talk through what's going on and whether we're the right fit before you commit to anything.",
      },
      {
        q: "What are the fees and timings?",
        a: "Counselling is ₹1,500 per session (students ₹950 with a valid ID) and therapy is ₹2,800 per session. Sessions are available Monday–Wednesday 11 AM – 7 PM and Friday–Sunday 9 AM – 5 PM (IST). We are closed on Thursdays.",
      },
      {
        q: "Are sessions online or in person?",
        a: "All sessions are currently held online on Google Meet, in English or Hindi. We send your Meet link before the session — no app or account is needed beyond a browser or the Meet app. In-person sessions in Lucknow are coming soon — join the newsletter to hear first.",
      },
      {
        q: "How far ahead can I book?",
        a: "You can book any open slot in the next two weeks, up to one hour before it starts. If you can't find a time that suits you, message us on WhatsApp and we'll try to help.",
      },
      {
        q: "Is what I share confidential?",
        a: "Yes. Everything you share is kept confidential. The only exceptions are the ones every psychologist follows: if there is a serious risk of harm to you or someone else, or if the law requires disclosure. We will always explain this to you first.",
      },
      {
        q: "Can I reschedule or cancel?",
        a: "Yes — you can reschedule or cancel up to 24 hours before your session for a full refund or a free reschedule. Please see our Refund & Cancellation Policy for the details.",
      },
      {
        q: "Is this for emergencies?",
        a: "No. If you are in crisis or thinking about harming yourself, please call Tele-MANAS on 14416 (free, 24×7) or go to your nearest hospital right away.",
      },
    ],
  },
  {
    id: "mental-fitness",
    label: "Mental fitness & why it matters",
    hindi: "मानसिक स्वास्थ्य",
    intro: "Why caring for your mind shouldn't wait for a crisis.",
    items: [
      {
        q: "What is “mental fitness”?",
        a: "Mental fitness is your mind's ability to handle stress, bounce back from setbacks, stay focused and relate well to others. Like physical fitness, it isn't something you either have or don't — it's built through small, repeated habits: noticing your thoughts, naming feelings, resting on purpose and asking for help early.",
      },
      {
        q: "Is mental fitness the same as mental illness or mental health problems?",
        a: "No. Everyone has mental health, just as everyone has physical health. Mental fitness is the everyday practice that keeps it strong — the way a morning walk keeps your heart strong. Working on it does not mean something is “wrong” with you, just as going to the gym doesn't mean you are ill.",
      },
      {
        q: "I'm not struggling right now. Why should I care?",
        a: "Because it is far easier to build strength before you need it. Most people in India seek support only when things become unbearable. A few minutes of daily practice — and a session when life gets heavy — helps you catch stress, burnout and low mood early, before they turn into a crisis.",
      },
      {
        q: "We spend on gyms and skincare. Why does therapy feel “too expensive”?",
        a: "Because we can see the results of a workout in the mirror, but the results of caring for the mind are quieter: better sleep, fewer arguments, clearer decisions, more patience with yourself. Therapy is not “just talking” — it is skilled work by a professional with years of supervised training, and it pays back in every part of life.",
      },
      {
        q: "What does a mentally fit day look like?",
        a: "Nothing dramatic. Ten quiet minutes with a journal in the morning, a few slow breaths before a stressful meeting, a short walk without your phone, a kind word to yourself after a mistake, and a moment at night to close the day. Small, repeatable, unremarkable — which is exactly why it works.",
      },
      {
        q: "“Log kya kahenge?” — what if people find out I see a counsellor?",
        a: "Your sessions are private and confidential, and nobody needs to know unless you choose to tell them. More and more Indians — students, professionals, parents and grandparents — now see counselling the way they see a check-up with a doctor: a sensible, responsible thing to do.",
      },
    ],
  },
  {
    id: "indian-wisdom",
    label: "Indian wisdom for modern minds",
    hindi: "भारतीय ज्ञान",
    intro: "Old ideas from our own traditions, used as practical tools for today.",
    items: [
      {
        q: "How can ancient Indian wisdom help with modern stress?",
        a: "Long before psychology had a name, Indian traditions studied the mind closely — how attention wanders, how attachment to outcomes creates anxiety, how routine steadies us. We use these ideas alongside modern, evidence-based psychology, because they speak to Indian lives in a language that already feels familiar.",
      },
      {
        q: "Is this religious? Do I need to follow any faith?",
        a: "No. We draw on the philosophy and practical wisdom of texts like the Bhagavad Gita and the Yoga Sutras, and on Ayurvedic daily routines — not on rituals or belief. You are welcome whatever your faith, or if you have none. Our sessions are grounded in clinical psychology first.",
      },
      {
        q: "What is dincharya, and how does it help the mind?",
        a: "Dincharya (“the conduct of the day”) is Ayurveda's framework of daily routine — waking, moving, eating, resting and reflecting at their own time. A steady rhythm calms the nervous system and reduces decision fatigue. We borrow that structure for the mind: a short morning intention, a mid-day pause and an evening reflection.",
      },
      {
        q: "What does the Bhagavad Gita say about anxiety and overthinking?",
        a: "One of its central ideas is nishkama karma — giving your full effort to the work in front of you while loosening your grip on the result. Much anxiety comes from living in outcomes we can't control. The Gita also describes the sthitaprajna, a person of steady mind who is not thrown about by praise or blame — a picture of emotional balance we can all practise towards.",
      },
      {
        q: "What is svadhyaya?",
        a: "Svadhyaya means “self-study” — one of the niyamas in Patanjali's Yoga Sutras. It is the practice of observing your own thoughts and patterns honestly, without judgment. It is very close to what happens in counselling and in good journalling, which is why every journal prompt we write is built around it.",
      },
      {
        q: "Are there simple techniques I can start with today?",
        a: "Yes. Try slow breathing with a longer out-breath (in for 4, out for 6) for one minute — it signals safety to the body. Before sleep, recall your day backwards, gently, like watching a film in reverse. And once a day, ask yourself: “What is my effort here, and what is outside my control?” Our “Breathe with the turtle” exercise on the home page is a good first step.",
      },
    ],
  },
  {
    id: "journals",
    label: "Journals for Indian lives",
    hindi: "जर्नल",
    intro: "Why our journals are written for how we actually grow up and live.",
    items: [
      {
        q: "How are Dincharyaa journals different from other journals?",
        a: "Most self-help journals in India are translations of Western templates. Ours are written from scratch by a counselling psychologist for Indian realities — joint families, parental expectations, caregiving, comparison, career and marriage pressure — with prompts in Hindi, Hinglish and English.",
      },
      {
        q: "What kind of Indian struggles do the prompts address?",
        a: "The things we rarely say out loud: living up to family expectations, being compared to cousins or neighbours, choosing a career for others, the guilt of putting yourself first, caring for ageing parents, adjusting after marriage, loneliness after retirement, and the habit of “adjusting” instead of expressing how we feel.",
      },
      {
        q: "We grew up being told not to talk about feelings. Will journalling feel strange?",
        a: "It might at first — and that is normal. Many of us were raised to “stay strong” and not burden others. The prompts start gently, with everyday observations, and slowly help you put words to feelings. Writing privately, in your own language, is often the safest first step.",
      },
      {
        q: "Who are the journals for?",
        a: "Students facing exam and career pressure, working professionals heading towards burnout, homemakers carrying invisible load, new parents, couples, and seniors looking for meaning and connection. The Root journal is for mornings, Bloom for a period of personal growth and Ember for evening wind-down.",
      },
      {
        q: "Can a journal replace therapy?",
        a: "No — and it isn't meant to. Journalling is maintenance; therapy is repair. A journal helps you notice patterns and stay steady day to day. If feelings become too heavy, or last for weeks, please speak to a professional. Our free 15-minute call is a gentle place to start.",
      },
      {
        q: "When will the journals launch, and what will they cost?",
        a: "They are launching soon. Join the waitlist on the Journals page and we'll write to you the day they are available.",
      },
    ],
  },
];
