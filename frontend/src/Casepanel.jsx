import { useState, useEffect } from "react";

const OPP_BLUE = "#003B71";

export default function CasePanel() {
  const [form, setForm] = useState({
    case_number: '', investigator: '', unit: '', date_opened: '', description: ''
  });
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/api/case")
      .then(r => r.json())
      .then(data => {
        setForm(data);
        if (data.case_number) setOpen(false);
        else setOpen(true);
      });
  }, []);

  const save = () => {
    fetch("http://localhost:5000/api/case", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    }).then(() => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      setOpen(false);
    });
  };

  const field = (label, key, type = "text", placeholder = "") => (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder}
        style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #D0D5DD", fontSize: 13, outline: "none", background: "white" }}
      />
    </div>
  );

  return (
    <div style={{ background: "white", border: "0.5px solid #E0E4EA", borderRadius: 10, marginBottom: 20, overflow: "hidden" }}>

      {/* Header row — always visible */}
      <div
        style={{ padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", borderBottom: open ? "0.5px solid #E0E4EA" : "none" }}
        onClick={() => setOpen(o => !o)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: OPP_BLUE }}>
            Case Information
          </span>
          {form.case_number && (
            <span style={{ fontSize: 12, color: "#666" }}>
              #{form.case_number}
              {form.investigator && <> &mdash; {form.investigator}</>}
              {form.date_opened && <> &mdash; {form.date_opened}</>}
            </span>
          )}
          {saved && (
            <span style={{ fontSize: 12, color: "#1A5C36", background: "#EAFAF1", padding: "2px 10px", borderRadius: 10 }}>
              ✓ Saved
            </span>
          )}
        </div>
        <span style={{ fontSize: 12, color: "#aaa" }}>{open ? "▲ collapse" : "▼ expand"}</span>
      </div>

      {/* Expandable form */}
      {open && (
        <div style={{ padding: "1.25rem 1.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 14 }}>
            {field("Case number",   "case_number",  "text", "e.g. OPP-2026-00142")}
            {field("Investigator",  "investigator", "text", "Full name")}
            {field("Unit / detachment", "unit",     "text", "e.g. Digital Forensics")}
            {field("Date opened",   "date_opened",  "date")}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 14 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Case description
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of the investigation..."
              rows={2}
              style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #D0D5DD", fontSize: 13, outline: "none", resize: "vertical", fontFamily: "system-ui" }}
            />
          </div>
          <button
            onClick={save}
            style={{ padding: "9px 24px", background: OPP_BLUE, color: "white", border: "none", borderRadius: 7, fontSize: 13, fontWeight: 500, cursor: "pointer" }}
          >
            Save case info
          </button>
        </div>
      )}
    </div>
  );
}