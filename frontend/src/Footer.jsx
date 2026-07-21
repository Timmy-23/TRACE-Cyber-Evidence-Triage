const OPP_BLUE = "#003B71";
const OPP_GOLD = "#C8A84B";

export default function Footer() {
  return (
    <footer style={{
      background: `linear-gradient(135deg, #001428 0%, ${OPP_BLUE} 100%)`,
      marginTop: 40,
      borderTop: `3px solid ${OPP_GOLD}`
    }}>

      {/* Main footer content */}
      <div style={{
        maxWidth: 1200, margin: "0 auto",
        padding: "3rem 2rem 2rem",
        display: "grid",
        gridTemplateColumns: "2fr 1fr 1fr 1fr",
        gap: 40
      }}>

        {/* Brand column */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <svg width="40" height="40" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="23" fill={OPP_BLUE} stroke={OPP_GOLD} strokeWidth="2"/>
              <circle cx="24" cy="24" r="18" fill="none" stroke={OPP_GOLD} strokeWidth="1"/>
              <text x="24" y="20" textAnchor="middle" fill={OPP_GOLD} fontSize="7" fontWeight="bold" fontFamily="Arial">ONTARIO</text>
              <text x="24" y="29" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold" fontFamily="Arial">OPP</text>
              <text x="24" y="37" textAnchor="middle" fill={OPP_GOLD} fontSize="5.5" fontFamily="Arial">POLICE</text>
            </svg>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "white" }}>T.R.A.C.E.</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "white" }}>Triage and Rapid Analysis of Cyber Evidence</div>
              <div style={{ fontSize: 10, color: OPP_GOLD, letterSpacing: "0.08em", textTransform: "uppercase" }}>Digital Evidence Analysis System</div>
            </div>
          </div>
           {/* Info column */}
        <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: OPP_GOLD, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid rgba(200,168,75,0.2)" }}>
            Info
        </div> 
        </div>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", lineHeight: 1.8, margin: "0 50px 16px", maxWidth: 280 }}>
            A fully functional, locally-deployed AI-assisted system for digital evidence screening, sorting, and timeline analysis built for the Ontario Provincial Police Digital Forensics Unit.
          </p>
          <div style={{
            display: "inline-block", fontSize: 11,
            color: OPP_GOLD, border: `1px solid rgba(200,168,75,0.4)`,
            padding: "4px 12px", borderRadius: 20,
            letterSpacing: "0.05em"
          }}>
            🔒 Restricted — Authorized Use Only
          </div>
        </div>
        

        {/* Help column */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: OPP_GOLD, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid rgba(200,168,75,0.2)" }}>
            Help
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { icon: "📋", text: "Fill in case details first" },
              { icon: "🚨", text: "Set high-severity keywords" },
              { icon: "💾", text: "Scan a drive or folder" },
              { icon: "🔍", text: "Review & expand evidence" },
              { icon: "✅", text: "Mark files & export report" },
            ].map(({ icon, text }) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 14 }}>{icon}</span>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", lineHeight: 1.4 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* About column */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: OPP_GOLD, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid rgba(200,168,75,0.2)" }}>
            About
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {[
              //{ label: "Course",      value: "CIS 6520" },
              //{ label: "Program",     value: "MCTI — Guelph" },
              { label: "AI Model",    value: "Llama 3.2 (local)" },
              { label: "Backend",     value: "Python + Flask" },
              { label: "Frontend",    value: "React + Vite" },
              { label: "Database",    value: "SQLite" },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Contact column */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: OPP_GOLD, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid rgba(200,168,75,0.2)" }}>
            Contact
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { icon: "🏫", label: "Institution", value: "University of Guelph" },
              { icon: "📚", label: "Program",     value: "Masters of Cybersecurity & Threat Intelligence" },
              { icon: "🎓", label: "Course",      value: "CIS 6520 — Digital Forensics & IR" },
              //{ icon: "💻", label: "GitHub",      value: "Timmy-23/opp-forensic-triage-tool" },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{icon}</span>
                <div>
                  <div style={{ fontSize: 10, color: OPP_GOLD, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 1 }}>{label}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", lineHeight: 1.4 }}>{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Authors strip */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.08)",
        padding: "16px 2rem",
        maxWidth: 1200, margin: "0 auto",
        display: "flex", justifyContent: "space-between",
        alignItems: "center", flexWrap: "wrap", gap: 12
      }}>
        <div style={{ display: "flex", gap: 20 }}>
          {[
            { name: "Olaleye Oluwatimilehin David", role: "Technical & AI/ML Lead" },
            { name: "Hareshkumar Patel", role: "Research & Compliance Lead" },
          ].map(({ name, role }) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 30, height: 30, borderRadius: "50%",
                background: `linear-gradient(135deg, ${OPP_GOLD}, #e8c96a)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: OPP_BLUE, fontSize: 12, fontWeight: 800, flexShrink: 0
              }}>
                {name.charAt(0)}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "white" }}>{name}</div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)" }}>{role}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11, color: "rgba(209, 207, 207, 0.76)", textAlign: "center" }}>
          <div>T.R.A.CE.</div>
          <div>Triage and Rapid Analysis of Cyber Evidence</div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{
        background: "rgba(0, 0, 0, 0.24)",
        padding: "10px 2rem",
        textAlign: "center",
        fontSize: 11,
        color: "rgba(255, 255, 255, 0.43)"
      }}>
        Not for production or official law enforcement use · Academic project only · All evidence processing occurs on-premise
      </div>
    </footer>
  );
}