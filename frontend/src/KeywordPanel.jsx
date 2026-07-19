import { useState, useEffect } from "react";

const OPP_BLUE = "#003B71";

const DEFAULT_KEYWORDS = "weapons, terror, explosive, shipment, trafficking, ransom, narcotics, assassination, smuggling, threat";

export default function KeywordPanel() {
  const [words, setWords]   = useState('');
  const [saved, setSaved]   = useState(false);
  const [open, setOpen]     = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/api/keywords")
      .then(r => r.json())
      .then(data => {
        setWords(data.words || DEFAULT_KEYWORDS);
      });
  }, []);

  const save = () => {
    fetch("http://localhost:5000/api/keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ words })
    }).then(() => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      setOpen(false);
    });
  };

  const keywordList = words.split(',').map(w => w.trim()).filter(Boolean);

  return (
    <div style={{ background: "white", border: "0.5px solid #E0E4EA", borderRadius: 10, marginBottom: 20, overflow: "hidden" }}>

      {/* Header */}
      <div
        style={{ padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", borderBottom: open ? "0.5px solid #E0E4EA" : "none" }}
        onClick={() => setOpen(o => !o)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: OPP_BLUE }}>
            🚨 High Severity Keywords
          </span>
          <span style={{ fontSize: 12, color: "#666" }}>
            {keywordList.length} keyword{keywordList.length !== 1 ? 's' : ''} active — files containing these words are automatically flagged High
          </span>
          {saved && (
            <span style={{ fontSize: 12, color: "#1A5C36", background: "#EAFAF1", padding: "2px 10px", borderRadius: 10 }}>
              ✓ Saved
            </span>
          )}
        </div>
        <span style={{ fontSize: 12, color: "#aaa" }}>{open ? "▲ collapse" : "▼ expand"}</span>
      </div>

      {/* Keyword pills preview — always visible */}
      {!open && keywordList.length > 0 && (
        <div style={{ padding: "10px 20px", display: "flex", flexWrap: "wrap", gap: 6, borderTop: "0.5px solid #F4F4F4" }}>
          {keywordList.map((kw, i) => (
            <span key={i} style={{ background: "#FDE8E8", color: "#7B1C1C", border: "1px solid #F5C6C6", padding: "2px 10px", borderRadius: 12, fontSize: 12, fontWeight: 500 }}>
              {kw}
            </span>
          ))}
        </div>
      )}

      {/* Editor */}
      {open && (
        <div style={{ padding: "1.25rem 1.5rem" }}>
          <p style={{ fontSize: 13, color: "#555", margin: "0 0 12px" }}>
            Enter keywords separated by commas. Any file whose filename, content, or AI summary contains one of these words will be automatically upgraded to <strong>High</strong> relevance and tagged with the triggering keyword.
          </p>

          <textarea
            value={words}
            onChange={e => setWords(e.target.value)}
            rows={3}
            placeholder="weapons, terror, explosive, shipment..."
            style={{ width: "100%", padding: "9px 12px", borderRadius: 7, border: "1px solid #D0D5DD", fontSize: 13, fontFamily: "monospace", resize: "vertical", outline: "none", boxSizing: "border-box" }}
          />

          {/* Live preview */}
          <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
            {words.split(',').map(w => w.trim()).filter(Boolean).map((kw, i) => (
              <span key={i} style={{ background: "#FDE8E8", color: "#7B1C1C", border: "1px solid #F5C6C6", padding: "2px 10px", borderRadius: 12, fontSize: 12, fontWeight: 500 }}>
                {kw}
              </span>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              onClick={save}
              style={{ padding: "9px 24px", background: OPP_BLUE, color: "white", border: "none", borderRadius: 7, fontSize: 13, fontWeight: 500, cursor: "pointer" }}
            >
              Save keywords
            </button>
            <button
              onClick={() => setWords(DEFAULT_KEYWORDS)}
              style={{ padding: "9px 16px", background: "white", color: "#555", border: "1px solid #D0D5DD", borderRadius: 7, fontSize: 13, cursor: "pointer" }}
            >
              Reset to defaults
            </button>
            <span style={{ fontSize: 12, color: "#aaa" }}>
              Changes apply to the next scan
            </span>
          </div>
        </div>
      )}
    </div>
  );
}