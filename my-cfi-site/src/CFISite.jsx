import React, { useEffect, useMemo, useRef, useState } from "react";
import cockpitLoopMp4 from "./assets/video/cockpit-loop.mp4";
import heroPoster from "./assets/img/pexels-leah-newhouse-50725-9293262.jpg";
import flightDeckPhoto from "./assets/img/flight-deck-1400.jpg";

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

// ---- Icons (inline, stroke-based) ----
function IconBase({ children, className = "", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}
const ArrowRightIcon = (p) => (
  <IconBase {...p}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></IconBase>
);
const ArrowUpRightIcon = (p) => (
  <IconBase {...p}><path d="M7 7h10v10" /><path d="M7 17 17 7" /></IconBase>
);
const ChevronDownIcon = (p) => (
  <IconBase {...p}><path d="m6 9 6 6 6-6" /></IconBase>
);
const PlusIcon = (p) => (
  <IconBase {...p}><path d="M5 12h14" /><path d="M12 5v14" /></IconBase>
);
const PlaneIcon = (p) => (
  <IconBase {...p}>
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
  </IconBase>
);
const RouteIcon = (p) => (
  <IconBase {...p}>
    <circle cx="6" cy="19" r="3" />
    <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
    <circle cx="18" cy="5" r="3" />
  </IconBase>
);
const ShieldCheckIcon = (p) => (
  <IconBase {...p}>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </IconBase>
);
const MenuIcon = (p) => (
  <IconBase {...p}><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></IconBase>
);
const CloseIcon = (p) => (
  <IconBase {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></IconBase>
);

// ---- Components ----
function Kicker({ children, dark = false, center = false }) {
  return (
    <div
      className={`mb-4 flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.3em] ${
        dark ? "text-gold-300" : "text-gold-700"
      } ${center ? "justify-center" : ""}`.trim()}
    >
      <span aria-hidden="true" className={`h-px w-8 ${dark ? "bg-gold-300/60" : "bg-gold-600/50"}`} />
      {children}
      {center && <span aria-hidden="true" className={`h-px w-8 ${dark ? "bg-gold-300/60" : "bg-gold-600/50"}`} />}
    </div>
  );
}

function Section({
  id,
  title,
  kicker,
  intro,
  children,
  className = "",
  padding = "py-20 sm:py-24",
  tone = "light",
  align = "left",
  titleClassName = "",
  backdrop = null,
}) {
  const dark = tone === "dark";
  return (
    <section
      id={id}
      className={`relative scroll-mt-24 ${padding} ${className}`.trim()}
      aria-labelledby={`${id}-title`}
    >
      {backdrop}
      <div className={`relative mx-auto max-w-6xl px-4 ${align === "center" ? "text-center" : ""}`.trim()}>
        {kicker && <Kicker dark={dark} center={align === "center"}>{kicker}</Kicker>}
        <h2
          id={`${id}-title`}
          className={`font-display font-semibold tracking-tight ${
            titleClassName || "text-3xl sm:text-4xl"
          } ${dark ? "text-white" : "text-night-900"}`.trim()}
        >
          {title}
        </h2>
        {intro && (
          <div
            className={`mt-4 max-w-3xl whitespace-pre-wrap text-base leading-relaxed sm:text-lg ${
              dark
                ? "text-white/70 [&_a]:text-gold-300 [&_strong]:text-white"
                : "text-night-900/70 [&_a]:text-gold-800 [&_strong]:text-night-900"
            } [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:opacity-80 [&_strong]:font-semibold ${
              align === "center" ? "mx-auto" : ""
            }`.trim()}
          >
            {typeof intro === "string" ? <RichText text={intro} /> : intro}
          </div>
        )}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}

function CTAButtons({ className = "", center = false }) {
  return (
    <div className={`mt-9 flex flex-wrap gap-3 ${center ? "justify-center" : ""} ${className}`.trim()}>
      <a
        href="#first-steps"
        className="group inline-flex items-center gap-2.5 rounded-full bg-gold-400 px-6 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-night-950 shadow-[0_10px_30px_-10px_rgba(222,149,38,0.7)] transition hover:-translate-y-0.5 hover:bg-gold-300"
      >
        {PROFILE.heroCTA}
        <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
      </a>
      <a
        href="#resources"
        className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/10"
      >
        Start Learning
      </a>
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
    <header className="sticky top-0 z-50 border-b border-white/10 bg-night-950/85 backdrop-blur-md">
      {/* Instrument-gold hairline along the very top */}
      <div aria-hidden="true" className="h-0.5 bg-gradient-to-r from-gold-700 via-gold-400 to-gold-700" />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <a href="#top" className="flex items-center gap-2.5 font-display text-[15px] font-semibold tracking-tight text-white">
          <PlaneIcon className="size-[18px] text-gold-400" />
          {PROFILE.name}
        </a>
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-white/65 transition hover:text-gold-300"
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          aria-label="Open menu"
          aria-expanded={open}
          className="grid size-10 place-content-center rounded-lg border border-white/15 text-white transition hover:border-white/35 lg:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/10 bg-night-950/95 lg:hidden">
          <div className="mx-auto grid max-w-6xl gap-1 px-4 py-4">
            {links.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className="rounded-lg px-3 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-white/80 transition hover:bg-white/5 hover:text-gold-300"
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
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
    <section id="top" className="relative flex min-h-svh flex-col overflow-hidden bg-night-950">
      {/* Background video with overlay and mobile/reduced-motion fallback */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        {/* Static cockpit photo for mobile (and reduced-motion desktop) */}
        <img
          src={heroPoster}
          alt=""
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover md:hidden motion-reduce:md:block"
        />

        {/* Background video (hidden on small screens) */}
        <video
          ref={videoRef}
          className="hidden h-full w-full object-cover md:block motion-reduce:hidden"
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

        {/* Readability overlays: night gradient + faint gold horizon glow */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night-950/85 via-night-900/65 to-night-950/95" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(85%_60%_at_50%_100%,rgba(222,149,38,0.12),transparent_65%)]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 pb-16 pt-28">
        <div className="max-w-3xl">
          <p className="anim-rise flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-gold-300 sm:tracking-[0.3em] [&_a]:decoration-gold-400/40 [&_a]:underline-offset-4">
            <span aria-hidden="true" className="h-px w-10 flex-none bg-gold-400/70" />
            <span><RichText text={PROFILE.title} inline /></span>
          </p>
          <h1 className="anim-rise anim-delay-1 mt-6 bg-gradient-to-br from-white via-white to-gold-300 bg-clip-text font-display text-4xl font-bold uppercase leading-[0.98] tracking-[-0.02em] text-transparent sm:text-6xl md:text-7xl [&_em]:not-italic">
            <RichText text={PROFILE.tagline} inline />
          </h1>
          <div className="anim-rise anim-delay-2 mt-7 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg [&_a]:text-gold-300 [&_a]:underline-offset-2 [&_strong]:font-semibold [&_strong]:text-white">
            <RichText text={PROFILE.about} />
          </div>
          <CTAButtons className="anim-rise anim-delay-3" />
        </div>
      </div>

      {/* Flight-data strip: certificates & ratings */}
      <div className="relative z-10 border-t border-white/10 bg-night-950/60 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-8 gap-y-2.5 px-4 py-4">
          {PROFILE.ratings.map((r) => (
            <span key={r} className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/65 [&_a]:decoration-white/30 [&_a]:underline-offset-4">
              <span aria-hidden="true" className="size-1.5 flex-none rounded-full bg-gold-400/80" />
              <RichText text={r} inline />
            </span>
          ))}
          <a
            href="https://www.iflyvny.com/pilot-information"
            target="_blank"
            rel="noreferrer"
            aria-label="Van Nuys Airport pilot information (opens in new tab)"
            className="group inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-gold-300 transition hover:text-gold-200"
          >
            <span aria-hidden="true" className="size-1.5 flex-none rounded-full bg-gold-400" />
            <RichText text={PROFILE.location} inline />
            <ArrowUpRightIcon className="size-3 flex-none opacity-70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <Section id="about" kicker="01" title="About Me" padding="pt-20 pb-10 sm:pt-24">
      <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.8fr] lg:gap-16">
        <div className="text-base leading-relaxed text-night-900/75 sm:text-lg [&_a]:text-gold-800 [&_a]:underline-offset-2 [&_a:hover]:opacity-80 [&_strong]:font-semibold [&_strong]:text-night-900">
          <RichText text={ABOUT_ME} />
        </div>
        <figure className="relative mx-auto w-full max-w-md lg:sticky lg:top-24">
          <div aria-hidden="true" className="absolute -inset-3 -rotate-2 rounded-[2rem] border border-gold-500/40" />
          <img
            src={flightDeckPhoto}
            alt="View from the cockpit of a Piper trainer in flight"
            loading="lazy"
            className="relative aspect-[3/4] w-full rounded-3xl border border-night-900/10 object-cover shadow-lift"
          />
          <figcaption className="absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)]">
            <span className="inline-flex items-center gap-2 rounded-full bg-night-950/75 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
              <span aria-hidden="true" className="size-1.5 flex-none rounded-full bg-gold-400" />
              {PROFILE.location}
            </span>
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}

function WhyTrainWithMe() {
  const cards = [
    {
      icon: RouteIcon,
      title: "Progress You Can See",
      body: "A clear syllabus, shared notes, and milestone tracking keep you motivated.",
    },
    {
      icon: ShieldCheckIcon,
      title: "Safety as a Habit",
      body: "We build Aeronautical Decision Making (ADM) into every lesson using practical flows and short debriefs. You’ll leave each flight knowing what to keep, fix, and try next.",
    },
  ];
  return (
    <Section id="why-train-with-me" kicker="02" title="Why train with me?" intro={PROFILE.benefits} padding="pt-10 pb-20 sm:pb-24">
      <div className="grid items-stretch gap-5 md:grid-cols-2">
        {cards.map((c) => (
          <div
            key={c.title}
            className="flex gap-5 rounded-2xl border border-night-900/10 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="grid size-11 flex-none place-content-center rounded-xl border border-gold-500/25 bg-gold-500/10 text-gold-700">
              <c.icon className="size-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold tracking-tight text-night-900">{c.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-night-900/70">{c.body}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function TrainingAtAscent() {
  return (
    <Section id="first-steps" kicker="03" title="First Steps at Ascent" intro="Experience top-notch flight training." className="bg-white">
      <div className="grid items-stretch gap-5 md:grid-cols-3">
        {TRAINING_AT_ASCENT.map((t) => {
          const parsed = t.title.match(/^(\d+)\.\s*(.*)$/);
          const num = parsed ? parsed[1].padStart(2, "0") : null;
          const heading = parsed ? parsed[2] : t.title;
          const dark = Boolean(t.highlight);
          return (
            <div
              key={t.title}
              className={`relative flex flex-col rounded-2xl border p-6 transition hover:-translate-y-1 ${
                dark
                  ? "border-gold-500/30 bg-night-900 shadow-lift ring-1 ring-gold-500/20"
                  : "border-night-900/10 bg-white shadow-card hover:shadow-lift"
              }`}
            >
              <div className="flex items-center gap-3.5">
                {num && (
                  <span
                    className={`grid size-9 flex-none place-content-center rounded-lg border font-mono text-sm font-semibold ${
                      dark
                        ? "border-gold-400/40 bg-gold-400/10 text-gold-300"
                        : "border-gold-500/40 bg-gold-500/10 text-gold-700"
                    }`}
                  >
                    {num}
                  </span>
                )}
                <h3 className={`font-display text-lg font-semibold tracking-tight ${dark ? "text-white" : "text-night-900"}`}>
                  {heading}
                </h3>
              </div>
              <ul className={`mb-6 mt-5 grid gap-2.5 text-[15px] leading-relaxed ${dark ? "text-white/75 [&_a]:text-gold-300" : "text-night-900/75 [&_a]:text-gold-800"}`}>
                {t.items.map((i) => (
                  <li key={i} className="flex gap-3">
                    <span aria-hidden="true" className={`mt-[9px] size-1.5 flex-none rounded-full ${dark ? "bg-gold-400/80" : "bg-gold-500/70"}`} />
                    <span><RichText text={i} inline /></span>
                  </li>
                ))}
              </ul>
              {t.footnote && (
                <div className={`mt-auto border-t pt-4 font-mono text-xs leading-relaxed ${dark ? "border-white/10 text-white/55" : "border-night-900/10 text-night-900/55"}`}>
                  {t.footnote}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function Training() {
  return (
    <Section
      id="training"
      kicker="04"
      title="New Student Training Flow"
      intro="Clear milestones, fewer surprises. Here’s how we’ll structure your progress."
      tone="dark"
      className="overflow-hidden bg-night-900"
      backdrop={
        <>
          <div aria-hidden="true" className="absolute inset-0 bg-chart-dark" />
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_0%,rgba(222,149,38,0.1),transparent_70%)]" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />
        </>
      }
    >
      <ol className="relative grid gap-10 md:grid-cols-4 md:gap-8">
        {/* Flight-path connector (vertical on mobile, horizontal on desktop) */}
        <div aria-hidden="true" className="absolute bottom-6 left-[7px] top-1 border-l-2 border-dashed border-white/15 md:hidden" />
        <div aria-hidden="true" className="absolute left-1 right-12 top-[7px] hidden border-t-2 border-dashed border-white/15 md:block" />
        <PlaneIcon aria-hidden="true" className="absolute right-2 top-[7px] hidden size-[22px] -translate-y-1/2 rotate-45 text-gold-400 md:block" />

        {TIMELINE.map((t) => (
          <li key={t.phase} className="relative pl-9 md:pl-0">
            <span
              aria-hidden="true"
              className="absolute left-0 top-0.5 size-4 rounded-full border-2 border-gold-400 bg-night-900 shadow-[0_0_0_5px_rgba(222,149,38,0.15)] md:static md:mb-5 md:block"
            />
            <h3 className="font-display text-lg font-semibold tracking-tight text-white">{t.phase}</h3>
            <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-white/65">
              {t.items.map((i) => (
                <li key={i} className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-[8px] size-1 flex-none rounded-full bg-gold-400/60" />
                  <span><RichText text={i} inline /></span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function ChecklistCard({ sectionKey, title, items }) {
  const [checks, setChecks] = useState(() => load(sectionKey, {}));
  useEffect(() => save(sectionKey, checks), [checks, sectionKey]);
  const pct = Math.round((Object.values(checks).filter(Boolean).length / items.length) * 100) || 0;
  return (
    <div className="flex flex-col rounded-2xl border border-night-900/10 bg-white p-5 shadow-card">
      <div className="font-display text-base font-semibold tracking-tight text-night-900">{title}</div>
      <ul className="mb-5 mt-4 grid gap-3">
        {items.map((it) => (
          <li key={it.id} className="flex items-start gap-3">
            <input
              id={`${sectionKey}-${it.id}`}
              type="checkbox"
              checked={Boolean(checks[it.id])}
              onChange={(e) => setChecks({ ...checks, [it.id]: e.target.checked })}
              className="checkbox"
            />
            <label
              htmlFor={`${sectionKey}-${it.id}`}
              className="cursor-pointer select-none text-[15px] leading-relaxed text-night-900/80 transition-colors [&_a]:text-gold-800 [&_a]:underline-offset-2"
            >
              {typeof it.label === "string" ? <RichText text={it.label} inline /> : it.label}
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-auto border-t border-night-900/10 pt-4">
        <div className="h-1.5 overflow-hidden rounded-full bg-night-900/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-400 transition-all duration-300"
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
        <div className="mt-2 font-mono text-xs text-night-900/55">
          Progress: {pct}%
        </div>
      </div>
    </div>
  );
}

function FirstSteps() {
  return (
    <Section
      id="roadmap"
      kicker="05"
      title="Your Pre‑Solo Roadmap"
      intro="Bring questions to our next lesson — we’ll overcome obstacles together."
      className="bg-paper bg-chart"
    >
      <div className="grid items-stretch gap-5 md:grid-cols-3">
        {FIRST_STEPS.map((s, i) => (
          <ChecklistCard key={s.title} sectionKey={`fs-${i}`} title={s.title} items={s.items} />
        ))}
      </div>
      <div className="mt-8 font-mono text-xs leading-relaxed text-night-900/50">
        Reference: 14 CFR §61.87(d) pre‑solo proficiency areas (normal/crosswind TO/LNDG, stalls, slow flight, etc.).
      </div>
    </Section>
  );
}

function FeaturedTool({ href, title, text, button }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group relative mb-8 flex flex-col gap-6 overflow-hidden rounded-2xl bg-night-950 p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift sm:p-8 md:flex-row md:items-center md:justify-between"
    >
      <span aria-hidden="true" className="absolute inset-0 bg-chart-dark" />
      <span className="relative block max-w-2xl">
        <span className="block font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">{title}</span>
        <span className="mt-2 block text-[15px] leading-relaxed text-white/70">
          {text}
        </span>
      </span>
      <span className="relative inline-flex flex-none items-center gap-2.5 self-start rounded-full bg-gold-400 px-6 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-night-950 transition group-hover:bg-gold-300 md:self-auto">
        {button}
        <ArrowUpRightIcon className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </a>
  );
}

function Resources() {
  const [open, setOpen] = useState({ 0: true });
  return (
    <Section
      id="resources"
      kicker="06"
      title="Student Resources"
      intro="Study smarter, not harder. Start with the FAA handbooks, then use video to reinforce."
      className="bg-white"
    >
      <FeaturedTool
        href="https://glide.flywithalejandro.com/"
        title="Engine-Out Glide Planner"
        text="See how high you need to be to glide to the fields you choose, with forecast winds and terrain. Free, for pre-flight planning only."
        button="Open planner"
      />
      <FeaturedTool
        href="https://airspace.flywithalejandro.com/"
        title="3D Airspace Trainer"
        text="Fly through every class of airspace and see the rules change, day and night. Then test yourself with drills and checkride scenarios. Free, for study only."
        button="Open trainer"
      />
      <div className="grid items-start gap-5 lg:grid-cols-3">
        {RESOURCES.map((grp, idx) => (
          <div key={grp.group} className="overflow-hidden rounded-2xl border border-night-900/10 bg-white shadow-card">
            <button
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-paper/70"
              onClick={() => setOpen({ ...open, [idx]: !open[idx] })}
              aria-expanded={open[idx] ? "true" : "false"}
            >
              <span className="font-display text-base font-semibold tracking-tight text-night-900">{grp.group}</span>
              <span className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-night-900/45">{String(grp.links.length).padStart(2, "0")}</span>
                <ChevronDownIcon className={`size-4 text-night-900/50 transition-transform duration-200 ${open[idx] ? "rotate-180" : ""}`} />
              </span>
            </button>
            {open[idx] && (
              <div className="anim-fade-down border-t border-night-900/10 px-5 py-3">
                <ul className="grid">
                  {grp.links.map((l) => (
                    <li key={l.href}>
                      <a
                        className="group -mx-2 flex items-start justify-between gap-3 rounded-lg px-2 py-2 text-[15px] leading-snug text-night-900/80 transition hover:bg-gold-500/10 hover:text-night-900"
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>{l.label}</span>
                        <ArrowUpRightIcon className="mt-1 size-3.5 flex-none text-night-900/30 transition group-hover:text-gold-700" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <Section id="faq" kicker="07" title="FAQ" className="bg-paper bg-chart">
      <div className="max-w-3xl divide-y divide-night-900/10 rounded-2xl border border-night-900/10 bg-white shadow-card">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q}>
              <button
                className="flex w-full items-center justify-between gap-5 px-6 py-5 text-left transition hover:bg-paper/60"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
              >
                <span className="font-display text-[15px] font-semibold tracking-tight text-night-900 sm:text-base">{f.q}</span>
                <span
                  aria-hidden="true"
                  className={`grid size-7 flex-none place-content-center rounded-full border transition-all duration-200 ${
                    isOpen ? "rotate-45 border-gold-500 bg-gold-400 text-night-950" : "border-night-900/20 text-night-900/60"
                  }`}
                >
                  <PlusIcon className="size-3.5" />
                </span>
              </button>
              {isOpen && (
                <div className="anim-fade-down px-6 pb-6 text-[15px] leading-relaxed text-night-900/75 [&_a]:text-gold-800 [&_strong]:font-semibold [&_strong]:text-night-900">
                  <RichText text={f.a} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function Contact() {
  return (
    // Pass raw string so Section handles formatting and auto-linking internally
    <Section
      id="contact"
      kicker="08"
      title="Ready to fly?"
      intro={"Contact Ascent Aviation Academy to book your first lesson with me."}
      tone="dark"
      align="center"
      titleClassName="text-4xl sm:text-6xl"
      padding="py-24 sm:py-28"
      className="overflow-hidden bg-night-950"
      backdrop={
        <>
          <div aria-hidden="true" className="absolute inset-0 bg-chart-dark" />
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,rgba(222,149,38,0.16),transparent_70%)]" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />
        </>
      }
    >
      <CTAButtons center />
    </Section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-night-950 py-12">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 text-sm text-white/60 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight text-white">
            <PlaneIcon className="size-4 text-gold-400" />
            {PROFILE.name}
          </div>
          <div className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 [&_a]:decoration-white/30 [&_a]:underline-offset-4">
            <RichText text={PROFILE.title} inline />
          </div>
        </div>
        <div className="font-mono text-xs text-white/40 md:text-center">© {new Date().getFullYear()} {PROFILE.name}. All rights reserved.</div>
        <div className="md:text-right">
          <a href="#top" className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-white/60 transition hover:text-gold-300">
            Back to top
            <ArrowUpRightIcon className="size-3.5 transition-transform group-hover:-translate-y-0.5" />
          </a>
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
    <main className="bg-paper font-sans text-night-900 antialiased">
      <Nav />
      <Hero />
      {/* About + Why share one chart-paper band */}
      <div className="bg-paper bg-chart">
        <About />
        <WhyTrainWithMe />
      </div>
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
// This component expects TailwindCSS v4. Design tokens (night/gold/paper palette,
// Space Grotesk / Inter / IBM Plex Mono) live in src/index.css under @theme.
