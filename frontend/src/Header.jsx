import { useState, useEffect, useRef } from "react";

const OPP_BLUE = "#003B71";
const OPP_GOLD = "#C8A84B";

const SLIDES = [
  {
    type: "hero",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(0,59,113,0.88) 0%, rgba(0,59,113,0.65) 100%)",
    headline: "Rapid Trace",
    sub: "AI-Assisted Digital Evidence Screening, Sorting & Timeline Analysis",
  },
  {
    type: "hero",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(0,20,50,0.9) 0%, rgba(0,59,113,0.7) 100%)",
    headline: "Scan Any Storage Device",
    sub: "USB drives, hard drives, or any folder — recursively scanned and hashed",
  },
  {
    type: "hero",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(0,30,70,0.92) 0%, rgba(0,59,113,0.72) 100%)",
    headline: "AI-Powered Relevance Scoring",
    sub: "Every file classified locally — High, Medium, or Low — no cloud dependency",
  },
  {
    type: "hero",
    image: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(6, 32, 73, 0.9) 0%, rgba(0,59,113,0.78) 100%)",
    headline: "Keyword-Based Threat Detection",
    sub: "Automatically flag files containing high-severity terms like weapons, terror, or trafficking",
  },
  {
    type: "hero",
    image: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(0,59,113,0.9) 0%, rgba(10,60,20,0.75) 100%)",
    headline: "Built for the Ontario Provincial Police",
    sub: "Chain-of-custody ready — every scan attributed to a case and investigator",
  },
  {
    type: "help",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(0,40,90,0.93) 0%, rgba(0,59,113,0.85) 100%)",
    headline: "How to Use This Tool",
    sub: "Follow these five steps to complete a forensic evidence scan",
    steps: [
      { icon: "📋", step: "01", title: "Fill in case details", text: "Enter a case number and investigator name. Scanning is disabled until this is complete." },
      { icon: "🚨", step: "02", title: "Set keywords", text: "Add high-severity terms like weapons or trafficking. Matching files are auto-flagged High." },
      { icon: "💾", step: "03", title: "Scan a drive", text: "Enter any path — E:\\ for USB or D:\\Evidence\\Case001 for a folder." },
      { icon: "🔍", step: "04", title: "Review evidence", text: "Click any row to expand — view AI summary, preview, hash, timestamps, and notes." },
      { icon: "✅", step: "05", title: "Mark & export", text: "Set each file as Relevant or Not Relevant, then export as JSON or CSV." },
    ],
  },
  {
    type: "about",
    image: "https://images.unsplash.com/photo-1541746972996-4e0b0f43e02a?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(0,20,50,0.93) 0%, rgba(0,59,113,0.88) 100%)",
    headline: "About This Tool",
    details: [
      { label: "Course",       value: "CIS 6520 — Digital Forensics and Incident Response" },
      { label: "Program",      value: "Masters of Cybersecurity and Threat Intelligence" },
      { label: "Institution",  value: "University of Guelph, Ontario, Canada" },
      { label: "Customer",     value: "Ontario Provincial Police — Digital Forensics Unit" },
      { label: "AI Model",     value: "Llama 3.2 via Ollama — fully on-premise, no cloud" },
      { label: "Authors",      value: "Olaleye Oluwatimilehin David & Hareshkumar Patel" },
    ],
  },
  {
    type: "contact",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1400&q=80",
    overlay: "linear-gradient(135deg, rgba(0,30,60,0.93) 0%, rgba(0,59,113,0.88) 100%)",
    headline: "Contact & Resources",
    cards: [
      { icon: "🏫", title: "Institution",  lines: ["University of Guelph", "Guelph, Ontario, Canada"] },
      { icon: "📚", title: "Program",      lines: ["Masters of Cybersecurity", "and Threat Intelligence"] },
      { icon: "🎓", title: "Course",       lines: ["CIS 6520", "Digital Forensics & Incident Response"] },
      { icon: "💻", title: "GitHub",       lines: ["github.com/Timmy-23/", "opp-forensic-triage-tool"] },
    ],
  },
];

function OPPLogo() {
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="23" fill={OPP_BLUE} stroke={OPP_GOLD} strokeWidth="2"/>
      <circle cx="24" cy="24" r="18" fill="none" stroke={OPP_GOLD} strokeWidth="1"/>
      <text x="24" y="20" textAnchor="middle" fill={OPP_GOLD} fontSize="7" fontWeight="bold" fontFamily="Arial">ONTARIO</text>
      <text x="24" y="29" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold" fontFamily="Arial">OPP</text>
      <text x="24" y="37" textAnchor="middle" fill={OPP_GOLD} fontSize="5.5" fontFamily="Arial">POLICE</text>
    </svg>
  );
}

function HeroContent({ slide }) {
  return (
    <div style={{ textAlign: "center", padding: "3rem 2rem 1rem" }}>
      <div style={{
        display: "inline-block", marginBottom: 14,
        fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase",
        color: OPP_GOLD, fontWeight: 600,
        padding: "3px 14px", border: "1px solid rgba(200,168,75,0.5)",
        borderRadius: 20, background: "rgba(0,0,0,0.2)"
      }}>
        Ontario Provincial Police
      </div>
      <h1 style={{ fontSize: 32, fontWeight: 800, color: "white", margin: "0 0 12px", letterSpacing: "-0.01em", textShadow: "0 2px 20px rgba(0,0,0,0.4)" }}>
        {slide.headline}
      </h1>
      <p style={{ fontSize: 15, color: "rgba(255,255,255,0.82)", margin: "0 auto", maxWidth: 600, lineHeight: 1.6 }}>
        {slide.sub}
      </p>
    </div>
  );
}

function HelpContent({ slide }) {
  return (
    <div style={{ padding: "2rem 2rem 1rem" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "white", margin: "0 0 8px" }}>{slide.headline}</h2>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: 0 }}>{slide.sub}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
        {slide.steps.map(({ icon, step, title, text }) => (
          <div key={step} style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(200,168,75,0.2)",
            borderRadius: 10, padding: "1rem", position: "relative", overflow: "hidden"
          }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontSize: 9, fontWeight: 700, color: OPP_GOLD, letterSpacing: "0.15em", marginBottom: 4 }}>STEP {step}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "white", marginBottom: 6 }}>{title}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", lineHeight: 1.5 }}>{text}</div>
            <div style={{ position: "absolute", bottom: -8, right: 8, fontSize: 36, fontWeight: 900, color: "rgba(255,255,255,0.04)" }}>{step}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AboutContent({ slide }) {
  return (
    <div style={{ padding: "2rem 2rem 1rem" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "white", margin: "0 0 8px" }}>{slide.headline}</h2>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: 0 }}>{slide.sub}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, maxWidth: 800, margin: "0 auto" }}>
        {slide.details.map(({ label, value }) => (
          <div key={label} style={{
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(200,168,75,0.2)",
            borderRadius: 8, padding: "10px 14px",
            display: "flex", gap: 12, alignItems: "flex-start"
          }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: OPP_GOLD, textTransform: "uppercase", letterSpacing: "0.06em", minWidth: 80, paddingTop: 1 }}>{label}</span>
            <span style={{ fontSize: 12, color: "rgba(255,255,255,0.85)", lineHeight: 1.5 }}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactContent({ slide }) {
  return (
    <div style={{ padding: "2rem 2rem 1rem" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "white", margin: "0 0 8px" }}>{slide.headline}</h2>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: 0 }}>{slide.sub}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, maxWidth: 800, margin: "0 auto" }}>
        {slide.cards.map(({ icon, title, lines }) => (
          <div key={title} style={{
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(200,168,75,0.25)",
            borderRadius: 10, padding: "1.25rem",
            textAlign: "center"
          }}>
            <div style={{ fontSize: 26, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: OPP_GOLD, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>{title}</div>
            {lines.map((l, i) => (
              <div key={i} style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", lineHeight: 1.6 }}>{l}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Header() {
  const [current, setCurrent] = useState(0);
  const [fading, setFading]   = useState(false);
  const intervalRef           = useRef(null);

  const startTimer = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrent(c => (c + 1) % SLIDES.length);
        setFading(false);
      }, 500);
    }, 5000);
  };

  useEffect(() => {
    startTimer();
    return () => clearInterval(intervalRef.current);
  }, []);

  const goTo = (i) => {
    setFading(true);
    setTimeout(() => { setCurrent(i); setFading(false); }, 300);
    startTimer();
  };

  const slide = SLIDES[current];

  const renderContent = () => {
    if (slide.type === "help")    return <HelpContent    slide={slide} />;
    if (slide.type === "about")   return <AboutContent   slide={slide} />;
    if (slide.type === "contact") return <ContactContent slide={slide} />;
    return <HeroContent slide={slide} />;
  };

  // Dot labels
  const DOT_LABELS = ["01", "02", "03", "04", "05", "Help", "About", "Contact"];

  return (
    <div style={{ position: "relative", overflow: "hidden", minHeight: 380 }}>

      {/* Background image */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url(${slide.image})`,
        backgroundSize: "cover", backgroundPosition: "center",
        opacity: fading ? 0 : 1,
        transition: "opacity 0.5s ease",
        filter: "brightness(0.85)"
      }} />

      {/* Gradient overlay */}
      <div style={{
        position: "absolute", inset: 0,
        background: slide.overlay,
        opacity: fading ? 0 : 1,
        transition: "opacity 0.5s ease"
      }} />

      {/* Gold top bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${OPP_GOLD}, #e8c96a, ${OPP_GOLD})`
      }} />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 2 }}>

        {/* Nav bar — logo only, no section buttons */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 2rem",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(0,0,0,0.15)",
          backdropFilter: "blur(4px)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <OPPLogo />
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "white", letterSpacing: "0.02em" }}>
                T.R.A.C.E.
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "white", letterSpacing: "0.02em" }}>
               Triage and Rapid Analysis of Cyber Evidence
              </div>
              <div style={{ fontSize: 10, color: OPP_GOLD, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Digital Evidence Analysis System
              </div>
            </div>
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", textAlign: "right" }}>
            <div>{new Date().toLocaleDateString("en-CA", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</div>
            <div style={{ color: OPP_GOLD, fontWeight: 500 }}>Restricted — Authorized Use Only</div>
          </div>
        </div>

        {/* Slide content */}
        <div style={{
          opacity: fading ? 0 : 1,
          transform: fading ? "translateY(8px)" : "translateY(0)",
          transition: "opacity 0.5s ease, transform 0.5s ease",
          minHeight: 280,
        }}>
          {renderContent()}
        </div>

        {/* Controls */}
        <div style={{
          display: "flex", justifyContent: "center",
          alignItems: "center", gap: 10, padding: "1rem 0 1.25rem"
        }}>
          <button
            onClick={() => goTo((current - 1 + SLIDES.length) % SLIDES.length)}
            style={{
              width: 30, height: 30, borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.3)",
              background: "rgba(255,255,255,0.1)",
              color: "white", cursor: "pointer", fontSize: 16,
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
          >‹</button>

          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              title={DOT_LABELS[i]}
              style={{
                width: i === current ? 28 : 8, height: 8,
                borderRadius: 4, border: "none",
                background: i === current ? OPP_GOLD : "rgba(255,255,255,0.3)",
                cursor: "pointer", padding: 0,
                transition: "all 0.35s ease"
              }}
            />
          ))}

          <button
            onClick={() => goTo((current + 1) % SLIDES.length)}
            style={{
              width: 30, height: 30, borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.3)",
              background: "rgba(255,255,255,0.1)",
              color: "white", cursor: "pointer", fontSize: 16,
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
          >›</button>
        </div>
      </div>
    </div>
  );
}