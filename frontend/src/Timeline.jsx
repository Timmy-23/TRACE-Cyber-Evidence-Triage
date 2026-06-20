import { useState, useEffect } from "react";

const RELEVANCE_COLOR = {
  High:   { dot: "#c0392b", bg: "#fde8e8", border: "#f5c6c6", text: "#c0392b" },
  Medium: { dot: "#b7770d", bg: "#fef3e2", border: "#fad7a0", text: "#b7770d" },
  Low:    { dot: "#1e8449", bg: "#eafaf1", border: "#a9dfbf", text: "#1e8449" },
};

export default function Timeline() {
  const [events, setEvents]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState("All");
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/timeline")
      .then(r => r.json())
      .then(data => { setEvents(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = filter === "All"
    ? events
    : events.filter(e => e.ai_relevance === filter);

  // Group events by date
  const grouped = filtered.reduce((acc, event) => {
    const date = event.modified_at
      ? new Date(event.modified_at).toLocaleDateString("en-CA", {
          year: "numeric", month: "long", day: "numeric"
        })
      : "Unknown date";
    if (!acc[date]) acc[date] = [];
    acc[date].push(event);
    return acc;
  }, {});

  // Detect gaps > 7 days between dates
  const dateKeys = Object.keys(grouped);
  const hasGap = (i) => {
    if (i === 0) return false;
    const prev = new Date(dateKeys[i - 1]);
    const curr = new Date(dateKeys[i]);
    const diffDays = (curr - prev) / (1000 * 60 * 60 * 24);
    return diffDays > 7;
  };

  if (loading) return (
    <p style={{ color: "#666", fontFamily: "system-ui", padding: "2rem" }}>
      Loading timeline...
    </p>
  );

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 800, margin: "0 auto", padding: "2rem 1rem" }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, margin: "0 0 4px" }}>
          Evidence Timeline
        </h2>
        <p style={{ fontSize: 13, color: "#666", margin: 0 }}>
          {events.length} events reconstructed from file timestamps
        </p>
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        {[
          { label: "Total events", value: events.length,                                          color: "#333" },
          { label: "High",         value: events.filter(e => e.ai_relevance === "High").length,   color: "#c0392b" },
          { label: "Medium",       value: events.filter(e => e.ai_relevance === "Medium").length, color: "#b7770d" },
          { label: "Low",          value: events.filter(e => e.ai_relevance === "Low").length,    color: "#1e8449" },
          { label: "Date range",
            value: events.length >= 2
              ? `${new Date(events[0].modified_at).toLocaleDateString()} — ${new Date(events[events.length-1].modified_at).toLocaleDateString()}`
              : "—",
            color: "#555" },
        ].map(s => (
          <div key={s.label} style={{ background: "#f8f9fa", border: "1px solid #e9ecef", borderRadius: 8, padding: "10px 16px", minWidth: 100 }}>
            <p style={{ fontSize: 11, color: "#888", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</p>
            <p style={{ fontSize: 16, fontWeight: 600, margin: 0, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
        {["All", "High", "Medium", "Low"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "5px 14px", borderRadius: 6, border: "1px solid #ddd",
              background: filter === f ? "#1a1a2e" : "#fff",
              color: filter === f ? "#fff" : "#333",
              cursor: "pointer", fontSize: 13
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Timeline */}
      {filtered.length === 0 ? (
        <p style={{ color: "#666" }}>No events match this filter.</p>
      ) : (
        <div style={{ position: "relative" }}>
          {/* Vertical line */}
          <div style={{
            position: "absolute", left: 119, top: 0, bottom: 0,
            width: 2, background: "#e9ecef", zIndex: 0
          }} />

          {dateKeys.map((date, di) => (
            <div key={date}>

              {/* Gap indicator */}
              {hasGap(di) && (
                <div style={{ display: "flex", alignItems: "center", margin: "8px 0 8px 80px", gap: 10 }}>
                  <div style={{ width: 42, height: 2, background: "#ddd" }} />
                  <span style={{ fontSize: 11, color: "#aaa", background: "#fff", padding: "2px 8px", border: "1px dashed #ddd", borderRadius: 10 }}>
                    gap in activity
                  </span>
                </div>
              )}

              {/* Date label */}
              <div style={{ display: "flex", alignItems: "flex-start", marginBottom: 4 }}>
                <div style={{ width: 110, textAlign: "right", paddingRight: 16, paddingTop: 2, flexShrink: 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {date}
                  </span>
                </div>
                <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ccc", border: "2px solid #fff", flexShrink: 0, marginTop: 2, zIndex: 1, position: "relative" }} />
              </div>

              {/* Events for this date */}
              {grouped[date].map((event) => {
                const c = RELEVANCE_COLOR[event.ai_relevance] || RELEVANCE_COLOR.Low;
                const isOpen = expanded === event.id;
                const time = event.modified_at
                  ? new Date(event.modified_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : "";

                return (
                  <div
                    key={event.id}
                    style={{ display: "flex", alignItems: "flex-start", marginBottom: 10, cursor: "pointer" }}
                    onClick={() => setExpanded(isOpen ? null : event.id)}
                  >
                    {/* Time */}
                    <div style={{ width: 110, textAlign: "right", paddingRight: 16, paddingTop: 10, flexShrink: 0 }}>
                      <span style={{ fontSize: 11, color: "#aaa" }}>{time}</span>
                    </div>

                    {/* Dot */}
                    <div style={{
                      width: 12, height: 12, borderRadius: "50%",
                      background: c.dot, border: "2px solid #fff",
                      flexShrink: 0, marginTop: 12, zIndex: 1,
                      position: "relative", boxShadow: "0 0 0 2px " + c.dot + "33"
                    }} />

                    {/* Card */}
                    <div style={{
                      marginLeft: 16, flex: 1,
                      background: isOpen ? c.bg : "#fff",
                      border: `1px solid ${isOpen ? c.border : "#e9ecef"}`,
                      borderRadius: 8, padding: "10px 14px",
                      transition: "all 0.15s"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 13, fontWeight: 500, color: "#222" }}>
                          {event.filename}
                        </span>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{
                            fontSize: 11, fontWeight: 500, padding: "1px 8px",
                            borderRadius: 10, background: c.bg,
                            border: `1px solid ${c.border}`, color: c.text
                          }}>
                            {event.ai_relevance}
                          </span>
                          <span style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase" }}>
                            {event.file_type}
                          </span>
                        </div>
                      </div>

                      {/* Expanded detail */}
                      {isOpen && (
                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${c.border}` }}>
                          <p style={{ fontSize: 12, color: "#555", margin: "0 0 6px" }}>
                            <strong>Category:</strong> {event.ai_category}
                          </p>
                          <p style={{ fontSize: 12, color: "#555", margin: "0 0 6px" }}>
                            <strong>AI Summary:</strong>{" "}
                            {event.ai_summary?.startsWith("AI error")
                              ? "⚠ Pending API key"
                              : event.ai_summary || "—"}
                          </p>
                          <p style={{ fontSize: 12, color: "#555", margin: "0 0 6px" }}>
                            <strong>Modified:</strong> {new Date(event.modified_at).toLocaleString()}
                          </p>
                          <p style={{ fontSize: 12, margin: 0 }}>
                            <strong>Analyst status:</strong>{" "}
                            <span style={{ color: event.analyst_status === "Relevant" ? "#1e8449" : "#888" }}>
                              {event.analyst_status}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}