import { useState, useEffect } from "react";
import Timeline from "./Timeline";
import CasePanel from "./CasePanel";
import History from "./History";
import KeywordPanel from "./KeywordPanel";
import Duplicates from "./Duplicates";
import PreviewPanel from "./PreviewPanel";

const OPP_BLUE = "#003B71";
const OPP_GOLD = "#C8A84B";

function OPPLogo() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="23" fill={OPP_BLUE} stroke={OPP_GOLD} strokeWidth="2"/>
      <circle cx="24" cy="24" r="18" fill="none" stroke={OPP_GOLD} strokeWidth="1"/>
      <text x="24" y="20" textAnchor="middle" fill={OPP_GOLD} fontSize="7" fontWeight="bold" fontFamily="system-ui">ONTARIO</text>
      <text x="24" y="28" textAnchor="middle" fill="white" fontSize="8.5" fontWeight="bold" fontFamily="system-ui">OPP</text>
      <text x="24" y="36" textAnchor="middle" fill={OPP_GOLD} fontSize="5.5" fontFamily="system-ui">POLICE</text>
    </svg>
  );
}

function Badge({ value, color, bg, border }) {
  return (
    <span style={{
      background: bg, color, border: `1px solid ${border}`,
      padding: "2px 10px", borderRadius: 12, fontSize: 12, fontWeight: 500
    }}>{value}</span>
  );
}

const RELEVANCE = {
  High:   { color: "#7B1C1C", bg: "#FDE8E8", border: "#F5C6C6" },
  Medium: { color: "#7A4F00", bg: "#FEF3E2", border: "#FAD7A0" },
  Low:    { color: "#1A5C36", bg: "#EAFAF1", border: "#A9DFBF" },
};

const STATUS_COLOR = {
  "Relevant":     "#1A5C36",
  "Not Relevant": "#7B1C1C",
  "Needs Review": "#7A4F00",
  "Unreviewed":   "#666",
};

function NoteField({ itemId, initialValue, onChange }) {
  const [value, setValue]   = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  const save = () => {
    setSaving(true);
    fetch(`http://localhost:5000/api/evidence/${itemId}/notes`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: value })
    }).then(() => {
      setSaving(false);
      setSaved(true);
      onChange(value);
      setTimeout(() => setSaved(false), 2000);
    });
  };

  return (
    <div>
      <textarea
        value={value}
        onChange={e => { setValue(e.target.value); setSaved(false); }}
        onBlur={save}
        placeholder="Type analyst observations here... (auto-saves when you click away)"
        rows={3}
        style={{
          width: "100%", padding: "9px 12px", borderRadius: 7,
          border: "1px solid #D0D5DD", fontSize: 13,
          fontFamily: "system-ui", resize: "vertical",
          outline: "none", boxSizing: "border-box",
          background: "white", lineHeight: 1.6
        }}
      />
      <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 10 }}>
        <button
          onClick={save}
          disabled={saving}
          style={{
            padding: "5px 16px", borderRadius: 6, border: "none",
            background: OPP_BLUE, color: "white",
            cursor: saving ? "not-allowed" : "pointer",
            fontSize: 12, fontWeight: 500
          }}
        >
          {saving ? "Saving..." : "Save note"}
        </button>
        {saved && (
          <span style={{ fontSize: 12, color: "#1A5C36" }}>✓ Note saved</span>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [evidence, setEvidence]       = useState([]);
  const [filter, setFilter]           = useState("All");
  const [search, setSearch]           = useState("");
  const [loading, setLoading]         = useState(true);
  const [folderPath, setFolderPath]   = useState("");
  const [ingesting, setIngesting]     = useState(false);
  const [ingestResult, setIngestResult] = useState(null);
  const [activeTab, setActiveTab]     = useState("Evidence");
  const [caseValid, setCaseValid] = useState(false);
  const [expanded, setExpanded]       = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/evidence")
      .then(r => r.json())
      .then(data => { setEvidence(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const [progress, setProgress] = useState({ current: 0, total: 0, filename: '', running: false });

const runIngest = () => {
  if (!folderPath.trim()) return;
  setIngesting(true);
  setIngestResult(null);
  setProgress({ current: 0, total: 0, filename: '', running: true });

  // Start polling progress every 800ms
  const poll = setInterval(() => {
    fetch("http://localhost:5000/api/ingest/progress")
      .then(r => r.json())
      .then(p => setProgress(p));
  }, 800);

  fetch("http://localhost:5000/api/ingest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder_path: folderPath.trim() })
  })
    .then(r => r.json())
    .then(data => {
      clearInterval(poll);
      setIngestResult(data);
      setIngesting(false);
      setProgress(p => ({ ...p, running: false }));
      return fetch("http://localhost:5000/api/evidence");
    })
    .then(r => r.json())
    .then(data => setEvidence(data))
    .catch(() => { clearInterval(poll); setIngesting(false); });
};

  const updateStatus = (id, status) => {
    fetch(`http://localhost:5000/api/evidence/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    }).then(() => {
      setEvidence(prev =>
        prev.map(e => e.id === id ? { ...e, analyst_status: status } : e)
      );
    });
  };

  const clearEvidence = () => {
    fetch("http://localhost:5000/api/evidence/clear", { method: "DELETE" })
      .then(() => { setEvidence([]); setIngestResult(null); });
  };

  const filtered = evidence.filter(e => {
    const matchFilter = filter === "All" || e.ai_relevance === filter;
    const matchSearch = search.trim() === "" ||
      e.filename?.toLowerCase().includes(search.toLowerCase()) ||
      e.ai_summary?.toLowerCase().includes(search.toLowerCase()) ||
      e.ai_category?.toLowerCase().includes(search.toLowerCase()) ||
      e.file_type?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const stats = [
    { label: "Total files",     value: evidence.length },
    { label: "High relevance",  value: evidence.filter(e => e.ai_relevance === "High").length },
    { label: "Medium",          value: evidence.filter(e => e.ai_relevance === "Medium").length },
    { label: "Analyst flagged", value: evidence.filter(e => e.analyst_status === "Relevant").length },
  ];

  const TABS = ["Evidence", "Timeline", "History", "Duplicates"];

  return (
    <div style={{ minHeight: "100vh", background: "#F4F6F9", fontFamily: "system-ui, sans-serif" }}>

      {/* Top navbar */}
      <div style={{ background: OPP_BLUE, color: "white", padding: "0 2rem", display: "flex", alignItems: "center", gap: 16, height: 64, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
        <OPPLogo />
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "0.02em" }}>OPP Forensic Triage Tool</div>
          <div style={{ fontSize: 11, color: OPP_GOLD, letterSpacing: "0.05em", textTransform: "uppercase" }}>Digital Evidence Analysis System</div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 12, color: "rgba(255,255,255,0.5)", textAlign: "right" }}>
          <div>{new Date().toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
          <div style={{ color: OPP_GOLD }}>Restricted — Authorized Use Only</div>
        </div>
      </div>

      {/* Gold accent bar */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${OPP_GOLD}, #e8c96a, ${OPP_GOLD})` }} />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "1.5rem 1.5rem" }}>

        <CasePanel onValidityChange={setCaseValid} />
        <KeywordPanel />

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 20 }}>
          {stats.map(s => (
            <div key={s.label} style={{ background: "white", border: "0.5px solid #E0E4EA", borderRadius: 10, padding: "1rem 1.25rem", borderTop: `3px solid ${OPP_BLUE}` }}>
              <div style={{ fontSize: 12, color: "#888", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 600, color: OPP_BLUE }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Scan panel */}
        <div style={{ background: "white", border: "0.5px solid #E0E4EA", borderRadius: 10, padding: "1.25rem 1.5rem", marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: OPP_BLUE, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16 }}>🔍</span> Scan drive or folder
          </div>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 10 }}>
            Enter a full path — e.g.&nbsp;
            <code style={{ background: "#F4F6F9", padding: "1px 6px", borderRadius: 4, fontSize: 11 }}>E:\</code>&nbsp;
            <code style={{ background: "#F4F6F9", padding: "1px 6px", borderRadius: 4, fontSize: 11 }}>D:\Evidence\Case001</code>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              value={folderPath}
              onChange={e => setFolderPath(e.target.value)}
              onKeyDown={e => e.key === "Enter" && runIngest()}
              placeholder="Enter drive or folder path..."
              style={{ flex: 1, padding: "9px 12px", borderRadius: 7, border: "1px solid #D0D5DD", fontSize: 13, fontFamily: "monospace", outline: "none" }}
            />
            <button
              onClick={runIngest}
              disabled={ingesting || !folderPath.trim() || !caseValid}
              title={!caseValid ? "Fill in Case Number and Investigator Name first" : ""}
              style={{
                padding: "9px 22px", borderRadius: 7, border: "none",
                background: ingesting || !caseValid ? "#aaa" : OPP_BLUE,
                color: "white", cursor: ingesting || !caseValid ? "not-allowed" : "pointer",
                fontSize: 13, fontWeight: 500, whiteSpace: "nowrap"
              }}
            >
              {ingesting ? "Scanning..." : "Scan"}
            </button>
            <button
              onClick={clearEvidence}
              style={{ padding: "9px 16px", borderRadius: 7, border: "1px solid #F5C6C6", background: "#FDE8E8", color: "#7B1C1C", cursor: "pointer", fontSize: 13 }}
            >
              Clear all
            </button>
          </div>
         {/* Live progress bar */}
{ingesting && progress.total > 0 && (
  <div style={{ marginTop: 12 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
      <span style={{ fontSize: 12, color: "#555", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>
        Analysing: <span style={{ fontFamily: "monospace", color: OPP_BLUE }}>{progress.filename}</span>
      </span>
      <span style={{ fontSize: 12, fontWeight: 600, color: OPP_BLUE, flexShrink: 0 }}>
        {progress.current} / {progress.total}
      </span>
    </div>

    {/* Progress bar track */}
    <div style={{ height: 8, background: "#E0E4EA", borderRadius: 8, overflow: "hidden" }}>
      <div style={{
        height: "100%",
        width: `${progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0}%`,
        background: OPP_BLUE,
        borderRadius: 8,
        transition: "width 0.4s ease"
      }} />
    </div>

    <div style={{ fontSize: 11, color: "#aaa", marginTop: 4, textAlign: "right" }}>
      {progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0}% complete
    </div>
  </div>
)}

{/* Completion message */}
{ingestResult && !ingesting && (
  <div style={{ marginTop: 10, fontSize: 13, color: ingestResult.error ? "#7B1C1C" : "#1A5C36", background: ingestResult.error ? "#FDE8E8" : "#EAFAF1", padding: "8px 12px", borderRadius: 6 }}>
    {ingestResult.error
      ? `Error: ${ingestResult.error}`
      : `✓ Scanned ${ingestResult.ingested} files successfully`}
  </div>
)}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, borderBottom: `2px solid #E0E4EA`, marginBottom: 20 }}>
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: "10px 24px", border: "none", background: "none",
                cursor: "pointer", fontSize: 14, fontWeight: 500,
                color: activeTab === tab ? OPP_BLUE : "#888",
                borderBottom: activeTab === tab ? `2px solid ${OPP_BLUE}` : "2px solid transparent",
                marginBottom: -2, transition: "color 0.15s"
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Timeline" ? <Timeline /> : activeTab === "History" ? <History /> : activeTab === "Duplicates" ? <Duplicates /> : (
          <>
            {/* Search + filters */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search files, summaries, categories..."
                style={{ flex: 1, minWidth: 220, padding: "8px 12px", borderRadius: 7, border: "1px solid #D0D5DD", fontSize: 13, outline: "none" }}
              />
              <div style={{ display: "flex", gap: 6 }}>
                {["All", "High", "Medium", "Low"].map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    style={{
                      padding: "7px 16px", borderRadius: 7,
                      border: `1px solid ${filter === f ? OPP_BLUE : "#D0D5DD"}`,
                      background: filter === f ? OPP_BLUE : "white",
                      color: filter === f ? "white" : "#555",
                      cursor: "pointer", fontSize: 13, fontWeight: 500
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div style={{ background: "white", border: "0.5px solid #E0E4EA", borderRadius: 10, overflow: "hidden" }}>
              {loading ? (
                <div style={{ padding: "3rem", textAlign: "center", color: "#888", fontSize: 14 }}>Loading evidence...</div>
              ) : filtered.length === 0 ? (
                <div style={{ padding: "3rem", textAlign: "center", color: "#888", fontSize: 14 }}>No files found. Scan a drive or folder above.</div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC", borderBottom: "1.5px solid #E0E4EA" }}>
                      {["", "File", "Type", "Size", "Relevance", "Category", "AI Summary", "Modified", "Status", "Action"].map(h => (
                        <th key={h} style={{ padding: "11px 12px", textAlign: "left", fontWeight: 600, color: "#444", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item, i) => {
                      const rel = RELEVANCE[item.ai_relevance] || RELEVANCE.Low;
                      const isOpen = expanded === item.id;
                      const entities = (() => { try { return JSON.parse(item.ai_entities || "[]"); } catch { return []; } })();
                      return (
                        <>
                          <tr
                            key={item.id}
                            style={{ background: isOpen ? "#F8FAFC" : i % 2 === 0 ? "white" : "#FAFBFC", borderBottom: "0.5px solid #F0F0F0", cursor: "pointer" }}
                            onClick={() => setExpanded(isOpen ? null : item.id)}
                          >
                            <td style={{ padding: "10px 8px 10px 14px", color: "#aaa", fontSize: 11 }}>
                              {isOpen ? "▲" : "▼"}
                            </td>
                            <td style={{ padding: "10px 12px", fontWeight: 500, color: OPP_BLUE, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {item.filename}
                            </td>
                            <td style={{ padding: "10px 12px", color: "#888", textTransform: "uppercase", fontSize: 11, fontWeight: 600 }}>
                              {item.file_type}
                            </td>
                            <td style={{ padding: "10px 12px", color: "#666", whiteSpace: "nowrap" }}>
                              {item.file_size_kb < 1024 ? `${item.file_size_kb} KB` : `${(item.file_size_kb / 1024).toFixed(1)} MB`}
                            </td>
                            <td style={{ padding: "10px 12px" }}>
                              <Badge value={item.ai_relevance} {...rel} />
                            </td>
                            <td style={{ padding: "10px 12px", color: "#555" }}>{item.ai_category}</td>
                            <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", color: "#555", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {(() => {
                                const summary = item.ai_summary || '';
                                const kwMatch = summary.match(/^\[KEYWORD: ([^\]]+)\]/);
                                const cleanSummary = summary.replace(/^\[KEYWORD: [^\]]+\]\s*/, '');
                                return (
                                  <>
                                    {kwMatch && (
                                      <span style={{ background: "#FDE8E8", color: "#7B1C1C", border: "1px solid #F5C6C6", padding: "1px 7px", borderRadius: 10, fontSize: 11, fontWeight: 600, marginRight: 6, whiteSpace: "nowrap" }}>
                                        🚨 {kwMatch[1]}
                                      </span>
                                    )}
                                    {summary.startsWith("AI error") ? <span style={{ color: "#aaa" }}>⚠ Pending AI</span> : cleanSummary}
                                  </>
                                );
                              })()}
                            </td>
                            <td style={{ padding: "10px 12px", color: "#888", whiteSpace: "nowrap", fontSize: 12 }}>
                              {item.modified_at ? new Date(item.modified_at).toLocaleDateString() : "—"}
                            </td>
                            <td style={{ padding: "10px 12px", fontWeight: 500, fontSize: 12, color: STATUS_COLOR[item.analyst_status] || "#888" }}>
                              {item.analyst_status}
                            </td>
                            <td style={{ padding: "10px 12px" }} onClick={e => e.stopPropagation()}>
                              <select
                                value={item.analyst_status}
                                onChange={e => updateStatus(item.id, e.target.value)}
                                style={{ fontSize: 12, padding: "5px 8px", borderRadius: 6, border: "1px solid #D0D5DD", cursor: "pointer", background: "white" }}
                              >
                                <option>Unreviewed</option>
                                <option>Relevant</option>
                                <option>Not Relevant</option>
                                <option>Needs Review</option>
                              </select>
                            </td>
                          </tr>

                          {/* Expanded row */}
{isOpen && (
  <tr key={`${item.id}-exp`} style={{ background: "#F8FAFC" }}>
    <td colSpan={10} style={{ padding: "0 14px 14px 40px", borderBottom: "0.5px solid #E0E4EA" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, paddingTop: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>AI Summary</div>
          <div style={{ fontSize: 13, color: "#333", lineHeight: 1.6 }}>
            {(() => {
              const summary = item.ai_summary || '';
              const kwMatch = summary.match(/^\[KEYWORD: ([^\]]+)\]/);
              const cleanSummary = summary.replace(/^\[KEYWORD: [^\]]+\]\s*/, '');
              return (
                <>
                  {kwMatch && (
                    <span style={{ display: "inline-block", background: "#FDE8E8", color: "#7B1C1C", border: "1px solid #F5C6C6", padding: "2px 10px", borderRadius: 10, fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                      🚨 Keyword triggered: {kwMatch[1]}
                    </span>
                  )}
                  <br />
                  {summary.startsWith("AI error") ? "Pending AI" : cleanSummary || "—"}
                </>
              );
            })()}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Entities detected</div>
          {entities.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {entities.map((ent, ei) => (
                <span key={ei} style={{ background: "#EEF2FF", color: "#3730A3", border: "1px solid #C7D2FE", padding: "2px 10px", borderRadius: 12, fontSize: 12 }}>
                  {ent}
                </span>
              ))}
            </div>
          ) : (
            <span style={{ fontSize: 13, color: "#aaa" }}>None detected</span>
          )}
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>File hash (SHA-256)</div>
          <div style={{ fontSize: 11, fontFamily: "monospace", color: "#555", wordBreak: "break-all" }}>{item.file_hash || "—"}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Timestamps</div>
          <div style={{ fontSize: 12, color: "#555" }}>
            <div>Created: {item.created_at ? new Date(item.created_at).toLocaleString() : "—"}</div>
            <div>Modified: {item.modified_at ? new Date(item.modified_at).toLocaleString() : "—"}</div>
          </div>
        </div>

        {/* File preview — full width */}
<div style={{ gridColumn: "1 / -1" }}>
  <div style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
    File preview
  </div>
  <PreviewPanel itemId={item.id} />
</div>

{/* Notes field — full width */}
<div style={{ gridColumn: "1 / -1" }}></div>

        {/* Notes field — full width */}
        <div style={{ gridColumn: "1 / -1" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
            Analyst notes
          </div>
          <NoteField
            itemId={item.id}
            initialValue={item.analyst_notes || ""}
            onChange={notes =>
              setEvidence(prev =>
                prev.map(e => e.id === item.id ? { ...e, analyst_notes: notes } : e)
              )
            }
          />
        </div>
      </div>
    </td>
  </tr>
)}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer actions */}
            <div style={{ marginTop: 16, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <a href="http://localhost:5000/api/export/json"
                style={{ padding: "9px 20px", background: OPP_BLUE, color: "white", borderRadius: 7, textDecoration: "none", fontSize: 13, fontWeight: 500 }}>
                Export JSON
              </a>
              <a href="http://localhost:5000/api/export/csv"
                style={{ padding: "9px 20px", background: "white", color: "#333", border: "1px solid #D0D5DD", borderRadius: 7, textDecoration: "none", fontSize: 13 }}>
                Export CSV
              </a>
            </div>

            {/* Footer bar */}
            <div style={{ marginTop: 24, padding: "12px 0", borderTop: "0.5px solid #E0E4EA", display: "flex", justifyContent: "space-between", fontSize: 11, color: "#aaa" }}>
              <span>Ontario Provincial Police — Digital Forensics Unit</span>
              <span>Restricted — For Authorized Use Only</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}