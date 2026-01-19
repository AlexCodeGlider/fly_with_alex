import React, { useEffect, useMemo, useRef, useState } from "react";
import cockpitLoopMp4 from "./assets/video/cockpit-loop.mp4";
import heroPoster from "./assets/img/pexels-leah-newhouse-50725-9293262.jpg";

// ---- Helper utils ----
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const load = (k, d) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; }
};

// Small helper to auto-link known phrases (e.g., Ascent, Gold Seal)
const ASCENT_NAME = "Ascent Aviation Academy";
const ASCENT_ABBR = "Ascent";
const ASCENT_URL = "https://ascentaviationacademy.com/";
const GOLD_SEAL_NAME = "Gold Seal Ground School";
const GOLD_SEAL_URL = "https://groundschool.com/";

function linkify(text) {
  if (text == null) return text;
  const links = [
    { label: ASCENT_NAME, href: ASCENT_URL },
    { label: ASCENT_ABBR, href: ASCENT_URL },
    { label: GOLD_SEAL_NAME, href: GOLD_SEAL_URL },
  ];

  // Work over an array of nodes so multiple phrases can be linked in one pass
  let nodes = [text];
  for (const { label, href } of links) {
    nodes = nodes.flatMap((node, idx) => {
      if (typeof node !== "string" || !node.includes(label)) return [node];
      const parts = node.split(label);
      return parts.flatMap((p, i) => (
        i < parts.length - 1
          ? [p, <a key={`${label}-${idx}-${i}`} href={href} target="_blank" rel="noreferrer" className="underline">{label}</a>]
          : [p]
      ));
    });
  }
  return nodes;
}

// Minimal inline markdown renderer for bold/italics + paragraph/newline handling
// Supported:
// - **bold** and *italic*
// - Preserves single/multiple spaces and newlines via CSS (whitespace-pre-wrap)
// - Splits paragraphs by blank lines
function RichText({ text, inline = false }) {
  if (text == null) return null;
  const str = String(text);

  const renderInline = (s) => {
    const out = [];
    let idx = 0;
    const regex = /(\*\*.+?\*\*|\*.+?\*)/g; // minimal: **bold** or *italic*
    let m;
    while ((m = regex.exec(s)) !== null) {
      const before = s.slice(idx, m.index);
  if (before) out.push(...[].concat(linkify(before)));

      const token = m[0];
      if (token.startsWith("**")) {
        const inner = token.slice(2, -2);
        out.push(
          <strong key={`b-${m.index}`}>{[].concat(linkify(inner))}</strong>
        );
      } else if (token.startsWith("*")) {
        const inner = token.slice(1, -1);
        out.push(
          <em key={`i-${m.index}`}>{[].concat(linkify(inner))}</em>
        );
      }
      idx = m.index + token.length;
    }
    const tail = s.slice(idx);
    if (tail) out.push(...[].concat(linkify(tail)));
    return out;
  };

  if (inline) {
    const lines = str.split("\n");
    return lines.flatMap((line, i) =>
      i > 0 ? [<br key={`br-${i}`} />, ...renderInline(line)] : renderInline(line)
    );
  }

  const paragraphs = str.trim().split(/\n\s*\n/);
  return (
    <>
      {paragraphs.map((p, i) => (
        <p key={i} className={i < paragraphs.length - 1 ? "mb-4" : undefined}>
          {renderInline(p)}
        </p>
      ))}
    </>
  );
}

// ---- Data (rebranded for CFI @ Ascent Aviation Academy) ----
const PROFILE = {
  name: "Alejandro Leda - CFI/CFII", // or your real name if you want it public
  title: "Flight Instructor – Ascent Aviation Academy (VNY)",
  tagline: "*GO FROM ZERO TO CFI IN AS LITTLE AS ONE YEAR*",
  location: "Van Nuys Airport (KVNY) – Los Angeles, CA",
  phone: "+1 (555) 555-0123", // optional: keep for student comms
  email: "alex@yourdomain.com", // or route to your Ascent email if they give you one
  heroCTA: "Train With Me at Ascent",
  about:
    "I’m a Certified Flight Instructor at **Ascent Aviation Academy** in Van Nuys (KVNY). I work with brand-new students, career-track pilots, and anyone who wants structured, FAA-compliant training inside an established Part 61 environment. This page is for my current and future students — so you can learn more about me, how to get on my schedule through Ascent, and access important resources.",
  benefits:
    "What you get with me at Ascent: a **clear training roadmap**, **consistent lesson debriefs**, and **real mentorship** toward your long-term goals — whether that’s the airlines, career CFI, or improving your pilot skills. Because we train inside Ascent’s fleet and scheduling system, you get **properly maintained aircraft**, and the largest **standardized fleet** in California to supports your training pace.",
  ratings: [
    "CFI (Airplane)",
    "CFII (Instrument Instructor)",
    "Commercial Pilot – Instrument Rated",
    "Based at Ascent Aviation Academy",
  ],
};

const ABOUT_ME = `Aviation has been a lifelong passion of mine. From an early age, I was fascinated by the freedom of human flight. I’m that guy who knows (almost) every model of airplane ever made. But my aviation journey only began after a friend gifted me my first discovery flight in a glider. I was instantly hooked and started my primary training here in **California**, also flying in **France** and **Argentina**. I earned my first certificate, **Glider Private Pilot**, 15 years ago.

In 2024, I decided to go after a career in aviation full-time and went to **Ascent Aviation Academy** to pursue my airplane ratings. I completed my **Airplane Add On**, **Instrument**, **Commercial**, and **Certified Flight Instructor (CFI)** certificates in under a year. This immersive experience deepened not only my technical proficiency but also my appreciation for the structured, safety-driven approach that Ascent embodies.

I bring a **detail-oriented** and **procedural mindset** to every flight. Whether it’s a preflight briefing or a complex cross-country lesson, I emphasize understanding *why* each step matters. My students learn to think like pilots early on — developing **judgment**, **precision**, and **confidence** in real-world flying.

Above all, my goal as an instructor is to help each student achieve their aviation dreams in the most **efficient**, **effective**, and **enjoyable** way possible. I believe that learning to fly should be as rewarding as it is challenging, and I strive to make every lesson a blend of **professionalism**, **curiosity**, and **fun**.`;

// Replaced “PRICING” with how to actually book/fly with you at Ascent
const TRAINING_AT_ASCENT = [
  {
    title: "1. New to Ascent?",
    items: [
      "Call or visit Ascent Aviation Academy at Van Nuys (VNY)",
      "Tell them you want to train with Alejandro (CFI/CFII)",
      "Complete school onboarding / student profile",
    ],
    footnote: "All billing, aircraft rental, and dispatch are handled by Ascent.",
  },
  {
    title: "2. Aircraft & Scheduling",
    items: [
      "Book **aircraft** and **instructor** via Ascent’s *Flight Schedule Pro* system",
      "Schedule 3-5 lessons a week for the most efficient progress",
      "For best availability book your lessons 2-3 weeks in advance",
      "Typical aircraft: *Piper Archer II/III*, *Warrior II/III*",
    ],
  },
  {
    title: "3. Lesson Format",
    items: [
      "Pre-brief (objectives, ACS task, risk management)",
      "Flight lesson (maneuvers/pattern/cross-country as applicable)",
      "Post-flight debrief + study/homework assignment",
    ],
    highlight: true,
    footnote: "I track your progress against the ACS and your checkride goals.",
  },
];

// Your FAQs can now reference Ascent instead of “my rates”
const FAQS = [
  {
    q: "How do I get on your schedule?",
    a: "Contact Ascent Aviation Academy at Van Nuys and **request to train with Alejandro**. Once you’re set up in the school’s *system*, you’ll be able to book me and an aircraft on the same platform.",
  },
  {
    q: "Do you train zero-time students?",
    a: "Yes. I work with pilots from **Day 1** — including *TSA/IACRA* setup, help setting up your *medical* appointment, and getting you into a weekly training rhythm.",
  },
  {
    q: "What should I study first?",
    a: "Start with the *Pilot’s Handbook of Aeronautical Knowledge (PHAK)* and *Airplane Flying Handbook (AFH)*, and enroll in *Gold Seal Ground School*. See the Resources section below.",
  },
  {
    q: "How fast can I solo?",
    a: "That depends on study habits, frequency (*2–3x/week* is ideal), and proficiency. Many students solo between **12–25 hours**. I’ll give you transparent milestones and we’ll review them often.",
  },
  {
    q: "Do you train instrument students?",
    a: "Yes! I’m a CFII and love instrument flying.",
  },
];

// Your first-steps checklist is still great — just branded to Ascent
const FIRST_STEPS = [
  {
    title: "Admin & Eligibility",
    items: [
      { id: "ascent-onboard", label: "Complete Ascent Academy onboarding" },
      { id: "tsa", label: "*TSA FTSP* (if non-US citizen)" },
      { id: "iacra", label: "Create *IACRA* account + Student Pilot application" },
      { id: "medical", label: "Schedule *Aviation Medical* (3rd or 2nd class)" },
    ],
  },
  {
    title: "Enroll in Ground School",
    items: [
      { id: "groundschool", label: "Enroll in Gold Seal Ground School and add me as your instructor" },
      { id: "studyplan", label: "Adopt a weekly *study plan* (3×60 min)" },
    ],
  },
  {
    title: "Training Rhythm",
    items: [
      { id: "schedule", label: "Book *2–3 lessons/week* in Ascent’s system" },
    { id: "wings", label: <>Create <a href="https://www.faasafety.gov/" target="_blank" rel="noreferrer" className="underline">FAASafety</a> (*WINGS*) account</> },
    ],
  },
];

const RESOURCES = [
  {
    group: "Admin & Accounts",
    links: [
      { href: "https://iacra.faa.gov/", label: "IACRA — Create account & student app" },
      { href: "https://www.fts.tsa.dhs.gov/home", label: "TSA FTSP — Non-US citizen process" },
      { href: "https://www.faasafety.gov/", label: "FAASafety.gov — WINGS Program" },
      { href: "https://groundschool.com/", label: "Gold Seal Ground School — Online ground school" },
      { href: "https://courses.sportys.com/training/portal/demo/course/PRIVATE/testprep", label: "Sporty’s FREE Test Prep — FAA written test prep" },
      { href: "https://ascentaviationacademy.com/", label: "Ascent Aviation Academy — School info & contact" },
    ],
  },
  {
    group: "Core FAA Handbooks",
    links: [
      { href: "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak", label: "PHAK — Pilot’s Handbook of Aeronautical Knowledge" },
      { href: "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook", label: "AFH — Airplane Flying Handbook" },
    ],
  },
  {
    group: "Recommended Videos",
    links: [
      { href: "https://www.youtube.com/watch?v=eAIGNjcqRX4", label: "Aircraft Systems - Parts of an Airplane" },
      { href: "https://youtu.be/PGFqA0HOia0?si=tE6FmTA7ryVRKGMR", label: "Piper Cherokee Preflight" },
      { href: "https://youtu.be/oQjOxHqBV8Q?si=ZkLFnaLTWLFvxbYV", label: "From the Flight Deck - Van Nuys Airport" },
      { href: "https://www.youtube.com/playlist?list=PLwr4eb5N5Dr6qqVuHy__GMl9ORfcA9YP1", label: "The Secret of Flight — Univ. of Iowa (Lippisch)" },
    ],
  },
];

// Slightly reworded to sound like your actual training flow at Ascent
const TIMELINE = [
  { phase: "Discovery @ Ascent", items: ["Intro/Discovery flight", "Training goals", "School onboarding"] },
  { phase: "Pre-Solo", items: ["Checklist & flows", "Pattern work", "Normal/crosswind landings", "Stalls & slow flight"] },
  { phase: "Solo", items: ["Local solo (per instructor approval)", "XC training", "Written test completed"] },
  { phase: "Checkride Prep", items: ["Mock oral", "ACS maneuvers to standard", "Practical test sign-off"] },
];

// ---- Components ----
function Section({ id, title, intro, children, className = "", padding = "py-16" }) {
  return (
    <section id={id} className={`scroll-mt-24 ${padding} ${className}`.trim()} aria-labelledby={`${id}-title`}>
      <div className="max-w-6xl mx-auto px-4">
        <h2 id={`${id}-title`} className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">{title}</h2>
        {intro && (
          <div className="text-base sm:text-lg text-gray-600 mb-8 whitespace-pre-wrap">
            {typeof intro === "string" ? <RichText text={intro} /> : intro}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

function Badge({ children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-medium shadow-sm">
      {children}
    </span>
  );
}

function CTAButtons() {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <a href="#first-steps" className="px-5 py-3 rounded-xl shadow hover:shadow-md transition text-white bg-black">{PROFILE.heroCTA}</a>
      <a href="#resources" className="px-5 py-3 rounded-xl shadow hover:shadow-md transition border">Start Learning</a>
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const links = [
    ["About", "about"],
    ["First Steps", "first-steps"],
    ["Training", "training"],
    ["Pre-Solo Roadmap", "roadmap"],
    ["Resources", "resources"],
    ["FAQ", "faq"],
    ["Contact", "contact"],
  ];
  return (
    <header className="sticky top-0 z-50 backdrop-blur bg-white/70 border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <a href="#top" className="font-semibold">{PROFILE.name}</a>
        <nav className="hidden md:flex gap-6 text-sm">
          {links.map(([label, id]) => (
            <a key={id} href={`#${id}`} className="hover:opacity-70">{label}</a>
          ))}
        </nav>
        <button aria-label="Open menu" className="md:hidden" onClick={() => setOpen(!open)}>☰</button>
      </div>
      {open && (
        <div className="md:hidden border-t">
          <div className="max-w-6xl mx-auto px-4 py-3 grid gap-2">
            {links.map(([label, id]) => (
              <a key={id} href={`#${id}`} className="py-2" onClick={() => setOpen(false)}>{label}</a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function Hero() {
  const videoRef = useRef(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    // Respect reduced-motion users
    const prefersReduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const tryPlay = () => {
      v.play().catch(() => {});
    };
    tryPlay();

    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) tryPlay();
        else v.pause();
      }, { threshold: 0.25 });
      io.observe(v);
      return () => io.disconnect();
    }
  }, []);

  return (
  <section id="top" className="relative overflow-hidden">
      {/* Background video with overlay and mobile/reduced-motion fallback */}
  <div className="absolute inset-0 z-0">
        {/* Fallback gradient for mobile */}
        <div className="md:hidden block w-full h-full bg-gradient-to-b from-sky-50 to-white" />

        {/* Background video (hidden on small screens) */}
        <video
          ref={videoRef}
          className="hidden md:block w-full h-full object-cover motion-reduce:hidden"
          autoPlay
          muted
          loop
          playsInline
          poster={heroPoster}
          aria-hidden="true"
        >
          {/* Prefer WebM when available for better compression */}
          <source src="/video/cockpit-loop.webm" type="video/webm" />
          <source src={cockpitLoopMp4} type="video/mp4" />
        </video>

        {/* Readability overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/70 via-white/70 to-white/25" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-20 pb-12">
        <div className="grid grid-cols-1 gap-10 items-center">
          <div>
            <h1 
              className="text-3xl sm:text-5xl md:text-6xl font-extrabold leading-tight uppercase"
              style={{ letterSpacing: '-0.03em' }}
            >
              <RichText text={PROFILE.tagline} inline />
            </h1>
            <div className="mt-5 text-base sm:text-lg text-gray-500 max-w-4xl">
              <RichText text={PROFILE.about} />
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {PROFILE.ratings.map((r) => (
                <Badge key={r}><RichText text={r} inline /></Badge>
              ))}
              <a
                href="https://www.iflyvny.com/pilot-information"
                target="_blank"
                rel="noreferrer"
                className="inline-block"
                aria-label="Van Nuys Airport pilot information (opens in new tab)"
              >
                <Badge><RichText text={PROFILE.location} inline /></Badge>
              </a>
            </div>
            <CTAButtons />
          </div>
        </div>
      </div>
    </section>
  );
}

function ChecklistCard({ sectionKey, title, items }) {
  const [checks, setChecks] = useState(() => load(sectionKey, {}));
  useEffect(() => save(sectionKey, checks), [checks, sectionKey]);
  return (
    <div className="rounded-2xl border p-4 shadow-sm bg-white">
      <div className="font-semibold mb-3">{title}</div>
      <ul className="grid gap-2">
        {items.map((it) => (
          <li key={it.id} className="flex items-start gap-3">
            <input
              id={`${sectionKey}-${it.id}`}
              type="checkbox"
              checked={Boolean(checks[it.id])}
              onChange={(e) => setChecks({ ...checks, [it.id]: e.target.checked })}
              className="mt-1"
            />
            <label htmlFor={`${sectionKey}-${it.id}`} className="cursor-pointer select-none">
              {typeof it.label === "string" ? <RichText text={it.label} inline /> : it.label}
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 text-sm text-gray-600">
        Progress: {Math.round((Object.values(checks).filter(Boolean).length / items.length) * 100) || 0}%
      </div>
    </div>
  );
}

function FirstSteps() {
  return (
    <Section
      id="roadmap"
      title="Your Pre‑Solo Roadmap"
      intro="Bring questions to our next lesson — we’ll overcome obstacles together."
    >
      <div className="grid md:grid-cols-3 gap-4">
        {FIRST_STEPS.map((s, i) => (
          <ChecklistCard key={s.title} sectionKey={`fs-${i}`} title={s.title} items={s.items} />
        ))}
      </div>
      <div className="mt-6 text-sm text-gray-600">
        Reference: 14 CFR §61.87(d) pre‑solo proficiency areas (normal/crosswind TO/LNDG, stalls, slow flight, etc.).
      </div>
    </Section>
  );
}

function Training() {
  return (
    <Section id="training" title="New Student Training Flow" intro="Clear milestones, fewer surprises. Here’s how we’ll structure your progress.">
      <div className="grid md:grid-cols-4 gap-4">
        {TIMELINE.map((t) => (
          <div key={t.phase} className="rounded-2xl border p-4 bg-white shadow-sm">
            <div className="font-semibold mb-2">{t.phase}</div>
            <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
              {t.items.map((i) => (
                <li key={i}><RichText text={i} inline /></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Resources() {
  const [open, setOpen] = useState({});
  return (
    <Section id="resources" title="Student Resources" intro="Study smarter, not harder. Start with the FAA handbooks, then use video to reinforce.">
      <div className="grid lg:grid-cols-3 gap-4">
        {RESOURCES.map((grp, idx) => (
          <div key={grp.group} className="rounded-2xl border p-0 overflow-hidden bg-white shadow-sm">
            <button
              className="w-full text-left px-4 py-3 font-semibold hover:bg-gray-50"
              onClick={() => setOpen({ ...open, [idx]: !open[idx] })}
              aria-expanded={open[idx] ? "true" : "false"}
            >
              {grp.group}
            </button>
            <div className={`${open[idx] ? "block" : "hidden"} border-t p-4`}>
              <ul className="grid gap-2">
                {grp.links.map((l) => (
                  <li key={l.href}>
                    <a className="hover:underline" href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function TrainingAtAscent() {
  return (
    <Section id="first-steps" title="First Steps at Ascent" intro="Experience top-notch flight training.">
      <div className="grid md:grid-cols-3 gap-4">
        {TRAINING_AT_ASCENT.map((t) => (
          <div key={t.title} className="rounded-2xl border p-6 bg-white shadow-sm relative">
            <div className="font-semibold text-lg">{t.title}</div>
              <ul className="mt-4 text-sm grid gap-2 list-disc pl-5">
              {t.items.map((i) => (
                <li key={i}><RichText text={i} inline /></li>
              ))}
            </ul>
            {t.footnote && <div className="mt-4 text-xs text-gray-600">{t.footnote}</div>}
          </div>
        ))}
      </div>
    </Section>
  );
}

function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <Section id="faq" title="FAQ">
      <div className="max-w-3xl">
        {FAQS.map((f, i) => (
          <div key={f.q} className="border-b py-4">
            <button className="w-full text-left font-medium" onClick={() => setOpen(open === i ? null : i)}>
              {f.q}
            </button>
            {open === i && (
              <div className="mt-2 text-gray-700">
                <RichText text={f.a} />
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Contact() {
  return (
    // Pass raw string so Section handles formatting and auto-linking internally
    <Section id="contact" title="Ready to fly?" intro={"Contact Ascent Aviation Academy to book your first lesson with me."}>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="border-t py-10">
      <div className="max-w-6xl mx-auto px-4 text-sm text-gray-600 grid md:grid-cols-3 gap-6 items-center">
        <div>
          <div className="font-semibold">{PROFILE.name}</div>
          <div><RichText text={PROFILE.title} inline /></div>
        </div>
        <div className="md:text-center">© {new Date().getFullYear()} {PROFILE.name}. All rights reserved.</div>
        <div className="md:text-right">
          <a href="#top" className="hover:underline">Back to top</a>
        </div>
      </div>
    </footer>
  );
}

export default function CFISite() {
  // Smooth scrolling for in‑page anchors
  useEffect(() => {
    const handler = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', `#${id}`);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  // Minimal SEO schema (adjust phone/email/ratings for accuracy)
  const schema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: PROFILE.name,
    description: PROFILE.title,
    areaServed: PROFILE.location,
    email: PROFILE.email,
    telephone: PROFILE.phone,
    url: "https://your-domain.com",
    sameAs: [
      "https://www.instagram.com/", "https://www.linkedin.com/" // fill in
    ],
  }), []);

  return (
    <main className="font-sans text-gray-900 bg-white">
      <Nav />
      <Hero />
  {/* Pass raw string so Section -> RichText can handle markdown + auto-link */}
  <Section id="about" title="About Me" intro={ABOUT_ME} padding="pt-16 pb-6" />
      <Section id="why-train-with-me" title="Why train with me?" intro={PROFILE.benefits} padding="pt-6 pb-16">
        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-3xl border p-6 bg-white shadow-sm flex flex-col h-full">
            <div className="font-semibold mb-2">Progress You Can See</div>
            <p className="text-gray-700">A clear syllabus, shared notes, and milestone tracking keep you motivated.</p>
          </div>
          <div className="rounded-3xl border p-6 bg-white shadow-sm flex flex-col h-full">
            <div className="font-semibold mb-2">Safety as a Habit</div>
            <p className="text-gray-700">We build Aeronautical Decision Making (ADM) into every lesson using practical flows and short debriefs. You’ll leave each flight knowing what to keep, fix, and try next.</p>
          </div>
        </div>
      </Section>
      <TrainingAtAscent />
      <Training />
      <FirstSteps />
      <Resources />
      
      <FAQ />
      <Contact />
      <Footer />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </main>
  );
}

// ---- Styling note ----
// This component expects TailwindCSS. If you’re dropping this into a non‑Tailwind project,
// replace classes with your CSS or add Tailwind (recommended for speed).
