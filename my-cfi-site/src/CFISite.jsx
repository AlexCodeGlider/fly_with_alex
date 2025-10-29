import React, { useEffect, useMemo, useRef, useState } from "react";
import cockpitLoopMp4 from "./assets/video/cockpit-loop.mp4";
import heroPoster from "./assets/img/pexels-leah-newhouse-50725-9293262.jpg";

// ---- Helper utils ----
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const load = (k, d) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; }
};

// ---- Data (edit me) ----
const PROFILE = {
  name: "Alex The Pilot",
  tagline: "Certified Flight Instructor – Private & Commercial",
  location: "Los Angeles, CA (Van Nuys • Whiteman • LAX Area)",
  phone: "+1 (555) 555‑0123",
  email: "fly@yourdomain.com",
  heroCTA: "Schedule Your Discovery Flight",
  about:
   "I’m a Certified Flight Instructor based in Los Angeles, dedicated to helping future pilots turn their dreams into professional flying careers. My mission is to make quality flight training accessible, affordable, and goal-driven. With access to my own Piper Cherokee PA-28 trainer, I provide high-quality instruction at the lowest rate in the area—without the overhead of big flight schools. Whether you’re starting from zero or advancing toward your commercial or CFI certificate, I’ll help you train smarter, fly safer, and reach your aviation goals faster through a proven, career-focused training path.",
  benefits:
    "Get the skills, confidence, and mentorship you need to launch your aviation career—without breaking the bank. Train in my privately owned Piper Cherokee PA-28, the most affordable and efficient trainer in the Los Angeles area. With personalized instruction, flexible scheduling, and a clear path from Private Pilot through Commercial and CFI certification, you’ll save time and money while building a strong foundation for success. I’ll guide you every step of the way, from your first flight to your first airline interview, in a supportive, safety-first learning environment that puts your goals front and center.",  
  ratings: [
    "CFI (Airplane)",
    "Commercial Pilot – Instrument Rated",
  ],
};

const AIRPORTS = [
  { code: "VNY", name: "Van Nuys" },
  { code: "WHP", name: "Whiteman" },
];

const PRICING = [
  {
    title: "Hourly Instruction",
    price: "$70/hr",
    items: ["Dual instruction", "Syllabus and lesson notes", "Text support between lessons"],
    footnote: "Aircraft, fuel, and landing fees not included.",
  },
  {
    title: "Aircraft Rental",
    price: "$120/hr (incl. fuel)",
    items: ["Piper Cherokee PA-28-141", "4-seat, fixed gear", "150 HP Lycoming O-320"],
  },
  {
    title: "Starter Pack",
    price: "$499",
    items: ["3 dual lessons (1.0 hr each)", "Post‑flight debrief + homework", "Custom study plan"],
    highlight: true,
    footnote: "Great for brand‑new students.",
  },
];

const FAQS = [
  {
    q: "How fast can I solo?",
    a: "It depends on your study and frequency. Training 2–3x/week, many solo between 12–25 hours. We’ll set honest milestones and track them together.",
  },
  {
    q: "Do you provide the airplane?",
    a: "Yes, I have a Piper Cherokee hangared at Whiteman Airport and available for rental at $120/hr. I can also work with other rental aircraft if you have a preference.",
  },
  {
    q: "What should I study first?",
    a: "Start with the Pilot's Handbook of Aeronautical Knowledge (PHAK) and Airplane Flying Handbook (AFH), and enroll in a reputable online ground school. See the Resources section below.",
  },
];

// Based on your sketch: first‑steps checklist with local persistence
const FIRST_STEPS = [
  {
    title: "Confirm TSA/IACRA/Medical",
    items: [
      { id: "tsa", label: "TSA FTSP (if non‑US citizen)" },
      { id: "iacra", label: "Create IACRA account + submit Student Pilot application" },
      { id: "medical", label: "Schedule Aviation Medical (3rd or 2nd class)" },
    ],
  },
  {
    title: "Enroll in Ground School",
    items: [
      { id: "groundschool", label: "Pick an online course (Sporty’s, Pilot Institute, etc.)" },
      { id: "studyplan", label: "Adopt a weekly study plan (3×60 min)" },
    ],
  },
  {
    title: "Training Rhythm",
    items: [
      { id: "schedule", label: "Book 2–3 lessons/week" },
      { id: "wings", label: "Create FAASafety (WINGS) account" },
    ],
  },
];

const RESOURCES = [
  {
    group: "Core FAA Handbooks",
    links: [
      { href: "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak", label: "PHAK — Pilot’s Handbook of Aeronautical Knowledge" },
      { href: "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook", label: "AFH — Airplane Flying Handbook" },
    ],
  },
  {
    group: "Admin & Accounts",
    links: [
      { href: "https://iacra.faa.gov/", label: "IACRA — Create account & student app" },
      { href: "https://www.fts.tsa.dhs.gov/home", label: "TSA FTSP — Non‑US citizen process" },
      { href: "https://www.faasafety.gov/", label: "FAASafety.gov — WINGS Program" },
    ],
  },
  {
    group: "Recommended Videos",
    links: [
      { href: "https://www.youtube.com/watch?v=EKp6rr6TJvU", label: "IACRA Student Pilot Tutorial" },
      { href: "https://www.youtube.com/watch?v=DvCv2SuKCE8", label: "Cessna 172 — How it works" },
      { href: "https://www.youtube.com/playlist?list=PLwr4eb5N5Dr6qqVuHy__GMl9ORfcA9YP1", label: "The Secret of Flight — Univ. of Iowa (Lippisch)" },
    ],
  },
];

const TIMELINE = [
  { phase: "Discovery", items: ["Intro flight", "Learning goals", "Training plan"] },
  { phase: "Pre‑Solo", items: ["Checklist mastery", "Pattern work", "Normal/crosswind landings", "Stalls & slow flight"] },
  { phase: "Solo", items: ["Local solo", "Cross‑country training", "Written test passed"] },
  { phase: "Checkride", items: ["Mock oral", "ACS maneuvers", "Practical test"] },
];

// ---- Components ----
function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="scroll-mt-24 py-16" aria-labelledby={`${id}-title`}>
      <div className="max-w-6xl mx-auto px-4">
        <h2 id={`${id}-title`} className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">{title}</h2>
        {intro && <p className="text-lg text-gray-600 mb-8">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium shadow-sm">
      {children}
    </span>
  );
}

function CTAButtons() {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <a href="#contact" className="px-5 py-3 rounded-xl shadow hover:shadow-md transition text-white bg-black">{PROFILE.heroCTA}</a>
      <a href="#first-steps" className="px-5 py-3 rounded-xl shadow hover:shadow-md transition border">Start Learning</a>
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const links = [
    ["About", "about"],
    ["First Steps", "first-steps"],
    ["Training", "training"],
    ["Resources", "resources"],
    ["Pricing", "pricing"],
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
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/60 via-white/25 to-white/80" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-20 pb-12">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
              Start your pilot journey today and go from zero experience to Certified Flight Instructor in as little as one year.
            </h1>
            <p className="mt-5 text-lg text-gray-700 max-w-prose">{PROFILE.about}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {PROFILE.ratings.map((r) => (
                <Badge key={r}>{r}</Badge>
              ))}
              <Badge>{PROFILE.location}</Badge>
            </div>
            <CTAButtons />
          </div>
          <div className="relative">
            <div className="aspect-video rounded-3xl shadow-lg overflow-hidden border">
              {/* Keep the image card; it complements the background video */}
              <img
                src={heroPoster}
                alt="Piper cockpit"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {AIRPORTS.map((a) => (
                <div key={a.code} className="rounded-2xl border p-3 shadow-sm">
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-gray-600">{a.code}</div>
                </div>
              ))}
            </div>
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
              {it.label}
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
      id="first-steps"
      title="First Steps: Your Pre‑Solo Roadmap"
      intro="Save your progress locally with this interactive checklist. Bring questions to our next lesson — we’ll hit obstacles together."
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
    <Section id="training" title="Training Flow" intro="Clear milestones, fewer surprises. Here’s how we’ll structure your progress.">
      <div className="grid md:grid-cols-4 gap-4">
        {TIMELINE.map((t) => (
          <div key={t.phase} className="rounded-2xl border p-4 bg-white shadow-sm">
            <div className="font-semibold mb-2">{t.phase}</div>
            <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
              {t.items.map((i) => (
                <li key={i}>{i}</li>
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

function Pricing() {
  return (
    <Section id="pricing" title="Simple Pricing" intro="Transparent rates. No surprises. Custom packages on request.">
      <div className="grid md:grid-cols-3 gap-4">
        {PRICING.map((p) => (
          <div key={p.title} className={`rounded-2xl border p-6 bg-white shadow-sm relative ${p.highlight ? "ring-2" : ""}`}>
            {p.highlight && <div className="absolute -top-3 right-6 text-xs bg-black text-white px-2 py-1 rounded-full shadow">Popular</div>}
            <div className="font-semibold text-lg">{p.title}</div>
            <div className="mt-1 text-3xl font-bold">{p.price}</div>
            <ul className="mt-4 text-sm grid gap-2 list-disc pl-5">
              {p.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            {p.footnote && <div className="mt-4 text-xs text-gray-600">{p.footnote}</div>}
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
            {open === i && <p className="mt-2 text-gray-700">{f.a}</p>}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Contact() {
  return (
    <Section id="contact" title="Ready to fly?" intro="Tell me about your goals, schedule, and any previous experience. I’ll get right back to you.">
      <div className="grid lg:grid-cols-2 gap-8 items-start">
        <form
          className="rounded-3xl border p-6 bg-white shadow-sm grid gap-4"
          action="https://formspree.io/f/your-id" method="POST"
        >
          <div>
            <label className="text-sm">Name</label>
            <input name="name" required className="mt-1 w-full border rounded-xl p-3" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm">Email</label>
              <input type="email" name="email" required className="mt-1 w-full border rounded-xl p-3" />
            </div>
            <div>
              <label className="text-sm">Phone</label>
              <input name="phone" className="mt-1 w-full border rounded-xl p-3" />
            </div>
          </div>
          <div>
            <label className="text-sm">Message</label>
            <textarea name="message" rows={4} className="mt-1 w-full border rounded-xl p-3" placeholder="I’d like to book an intro flight…" />
          </div>
          <button className="px-5 py-3 rounded-xl shadow hover:shadow-md transition text-white bg-black" type="submit">Send</button>
          <p className="text-xs text-gray-500">Prefer direct? Email {PROFILE.email} or call {PROFILE.phone}.</p>
        </form>
        <div className="grid gap-5">
          <div className="rounded-3xl border p-6 bg-white shadow-sm">
            <div className="font-semibold">Where I fly</div>
            <p className="text-gray-700 mt-2">Primary training out of Van Nuys with options across the LA basin. We can also plan cross‑countries to coastal airports as training milestones.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {AIRPORTS.map((a) => (
                <div key={a.code} className="rounded-2xl border p-3 shadow-sm">
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-gray-600">{a.code}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="border-t py-10">
      <div className="max-w-6xl mx-auto px-4 text-sm text-gray-600 grid md:grid-cols-3 gap-6 items-center">
        <div>
          <div className="font-semibold">{PROFILE.name}</div>
          <div>{PROFILE.tagline}</div>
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
    description: PROFILE.tagline,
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
      <Section id="about" title="Why train with me?" intro={PROFILE.benefits}>
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="rounded-3xl border p-6 bg-white shadow-sm">
            <div className="font-semibold mb-2">Safety as a Habit</div>
            <p className="text-gray-700">We build risk management into every lesson using practical 3P/5P flows and short debriefs. You’ll leave each flight knowing what to keep, fix, and try next.</p>
          </div>
          <div className="rounded-3xl border p-6 bg-white shadow-sm">
            <div className="font-semibold mb-2">Progress You Can See</div>
            <p className="text-gray-700">A clear syllabus, shared notes, and milestone tracking keep you motivated. When you’re ready for solo, you’ll know it — and so will I.</p>
          </div>
        </div>
      </Section>

      <FirstSteps />
      <Training />
      <Resources />
      <Pricing />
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
