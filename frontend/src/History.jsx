import { useState, useEffect } from "react";

const OPP_BLUE = "#003B71";

const RELEVANCE = {
  High:   { color: "#7B1C1C", bg: "#FDE8E8", border: "#F5C6C6" },
  Medium: { color: "#7A4F00", bg: "#FEF3E2", border: "#FAD7A0" },
  Low:    { color: "#1A5C36", bg: "#EAFAF1", border: "#A9DFBF" },
};

function Badge({ value }) {
  const s = RELEVANCE[value] || RELEVANCE.Low;
  return (
    <span style={{ ...s, padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 500, border: `1px solid ${s.border}` }}>
      {value}
    </span>
  );
}

export default function History() {
  const [sessions, setSessions]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [expanded, setExpanded]     = useState(null);
  const [sessionFiles, setSessionFiles] = useState({});
  const [loadingFiles, setLoadingFiles] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/history")
      .then(r => r.json())
      .then(data => { setSessions(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const toggleSession = (id) => {
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpanded(id);
    if (!sessionFiles[id]) {
      setLoadingFiles(id);
      fetch(`http://localhost:5000/api/history/${id}/files`)
        .then(r => r.json())
        .then(files => {
          setSessionFiles(prev => ({ ...prev, [id]: files }));
          setLoadingFiles(null);
        });
    }
  };

  const deleteSession = (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Delete this scan session and its files?")) return;
    fetch(`http://localhost:5000/api/history/${id}`, { method: "DELETE" })
      .then(() => {
        setSessions(prev => prev.filter(s => s.id !== id));
        setSessionFiles(prev => { const n = { ...prev }; delete n[id]; return n; });
        if (expanded === id) setExpanded(null);
      });
  };

  if (loading) return (
    <div style={{ padding: "3rem", textAlign: "center", color: "#888", fontSize: 14 }}>
      Loading history...
    </div>
  );

  if (sessions.length === 0) return (
    <div style={{ padding: "3rem", textAlign: "center", color: "#888", fontSize: 14 }}>
      No scan sessions yet. Scan a drive or folder to get started.
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "#666" }}>{sessions.length} scan session{sessions.length !== 1 ? "s" : ""} recorded</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sessions.map(session => {
          const isOpen = expanded === session.id;
          const files  = sessionFiles[session.id] || [];
          const types  = (() => { try { return JSON.parse(session.file_types || "{}"); } catch { return {}; } })();
          const date   = new Date(session.scanned_at);

          return (
            <div key={session.id} style={{ background: "white", border: "0.5px solid #E0E4EA", borderRadius: 10, overflow: "hidden" }}>

              {/* Session header */}
              <div
                style={{ padding: "14px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 16, borderBottom: isOpen ? "0.5px solid #E0E4EA" : "none" }}
                onClick={() => toggleSession(session.id)}
              >
                {/* Icon */}
                <div style={{ width: 40, height: 40, borderRadius: 8, background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: 18 }}>💾</span>
                </div>

                {/* Main info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: OPP_BLUE, marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {session.folder_path}
                  </div>
                  <div style={{ fontSize: 12, color: "#888" }}>
                    {date.toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" })} at {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>

                {/* Stats */}
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>
                    {session.total_files} files
                  </span>
                  {session.high_count > 0 && (
                    <span style={{ background: "#FDE8E8", color: "#7B1C1C", border: "1px solid #F5C6C6", padding: "2px 8px", borderRadius: 10, fontSize: 11, fontWeight: 500 }}>
                      {session.high_count} high
                    </span>
                  )}
                  {session.medium_count > 0 && (
                    <span style={{ background: "#FEF3E2", color: "#7A4F00", border: "1px solid #FAD7A0", padding: "2px 8px", borderRadius: 10, fontSize: 11, fontWeight: 500 }}>
                      {session.medium_count} med
                    </span>
                  )}
                </div>

                {/* File type pills */}
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  {Object.entries(types).map(([ext, count]) => (
                    <span key={ext} style={{ background: "#F4F6F9", color: "#555", border: "1px solid #E0E4EA", padding: "2px 8px", borderRadius: 10, fontSize: 11, textTransform: "uppercase", fontWeight: 600 }}>
                      {ext} {count}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button
                    onClick={e => deleteSession(e, session.id)}
                    style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #F5C6C6", background: "#FDE8E8", color: "#7B1C1C", cursor: "pointer", fontSize: 12 }}
                  >
                    Delete
                  </button>
                  <span style={{ fontSize: 12, color: "#aaa", padding: "5px 0" }}>
                    {isOpen ? "▲" : "▼"}
                  </span>
                </div>
              </div>

              {/* Expanded file list */}
              {isOpen && (
                <div>
                  {loadingFiles === session.id ? (
                    <div style={{ padding: "1.5rem", textAlign: "center", color: "#888", fontSize: 13 }}>
                      Loading files...
                    </div>
                  ) : files.length === 0 ? (
                    <div style={{ padding: "1.5rem", textAlign: "center", color: "#888", fontSize: 13 }}>
                      No files in this session.
                    </div>
                  ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                      <thead>
                        <tr style={{ background: "#F8FAFC" }}>
                          {["File", "Type", "Size", "Relevance", "Category", "AI Summary", "Status"].map(h => (
                            <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontWeight: 600, color: "#666", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: "0.5px solid #E0E4EA" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {files.map((file, i) => (
                          <tr key={file.id} style={{ background: i % 2 === 0 ? "white" : "#FAFBFC", borderBottom: "0.5px solid #F4F4F4" }}>
                            <td style={{ padding: "9px 12px", fontWeight: 500, color: OPP_BLUE, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {file.filename}
                            </td>
                            <td style={{ padding: "9px 12px", color: "#888", textTransform: "uppercase", fontSize: 11, fontWeight: 600 }}>
                              {file.file_type}
                            </td>
                            <td style={{ padding: "9px 12px", color: "#666", whiteSpace: "nowrap" }}>
                              {file.file_size_kb < 1024 ? `${file.file_size_kb} KB` : `${(file.file_size_kb / 1024).toFixed(1)} MB`}
                            </td>
                            <td style={{ padding: "9px 12px" }}>
                              <Badge value={file.ai_relevance} />
                            </td>
                            <td style={{ padding: "9px 12px", color: "#555" }}>{file.ai_category}</td>
                            <td style={{ padding: "9px 12px", color: "#555", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {file.ai_summary?.startsWith("AI error") ? <span style={{ color: "#aaa" }}>⚠ Pending AI</span> : file.ai_summary}
                            </td>
                            <td style={{ padding: "9px 12px" }}>
                              <span style={{
                                fontSize: 11, fontWeight: 500,
                                color: { Relevant: "#1A5C36", "Not Relevant": "#7B1C1C", "Needs Review": "#7A4F00" }[file.analyst_status] || "#888"
                              }}>
                                {file.analyst_status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}