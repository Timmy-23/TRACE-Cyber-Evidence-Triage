import { useState, useEffect } from "react";

const OPP_BLUE = "#003B71";

export default function CasePanel({ onValidityChange }) {
  const [form, setForm] = useState({
    case_number: '', investigator: '', unit: '', date_opened: '', description: ''
  });
  const [saved, setSaved] = useState(false);
  const [open, setOpen]   = useState(false);

  const isValid = form.case_number.trim() !== '' && form.investigator.trim() !== '';

  useEffect(() => {
    fetch("http://localhost:5000/api/case")
      .then(r => r.json())
      .then(data => {
        setForm(data);
        const valid = data.case_number?.trim() !== '' && data.investigator?.trim() !== '';
        if (!valid) setOpen(true);
        onValidityChange(valid);
      });
  }, []);

  useEffect(() => {
    onValidityChange(isValid);
  }, [form]);

  const save = () => {
    fetch("http://localhost:5000/api/case", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    }).then(() => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      if (isValid) setOpen(false);
    });
  };

  const field = (label, key, type = "text", placeholder = "", required = false) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 11, fontWeight: 600, color: required && !form[key].trim() ? "#c0392b" : "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}{required && <span style={{ color: "#c0392b" }}> *</span>}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder}
        style={{
          padding: "8px 10px", borderRadius: 6,
          border: `1px solid ${required && !form[key].trim() ? "#F5C6C6" : "#D0D5DD"}`,
          fontSize: 13, outline: "none", background: "white"
        }}
      />
    </div>
  );

  return (
    <div style={{ background: "white", border: `1px solid ${!isValid ? "#F5C6C6" : "#E0E4EA"}`, borderRadius: 10, marginBottom: 20, overflow: "hidden" }}>

      {/* Header */}
      <div
        style={{
          padding: "12px 20px", display: "flex", alignItems: "center",
          justifyContent: "space-between", cursor: "pointer",
          borderBottom: open ? "0.5px solid #E0E4EA" : "none",
          background: !isValid ? "#FDE8E8" : "white"
        }}
        onClick={() => setOpen(o => !o)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: !isValid ? "#c0392b" : OPP_BLUE }}>
            {!isValid ? "⚠ Case Information Required" : "Case Information"}
          </span>
          {isValid && form.case_number && (
            <span style={{ fontSize: 12, color: "#666" }}>
              #{form.case_number}
              {form.investigator && <> — {form.investigator}</>}
            </span>
          )}
          {!isValid && (
            <span style={{ fontSize: 12, color: "#c0392b" }}>
              Fill in Case Number and Investigator Name to enable scanning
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

      {/* Form */}
      {open && (
        <div style={{ padding: "1.25rem 1.5rem" }}>
          {!isValid && (
            <div style={{ background: "#FEF3E2", border: "1px solid #FAD7A0", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#7A4F00" }}>
              <strong>Scanning is disabled</strong> until a Case Number and Investigator Name are provided. This ensures all evidence scans are properly attributed for chain-of-custody purposes.
            </div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 14 }}>
            {field("Case number",        "case_number",  "text", "e.g. OPP-2026-00142", true)}
            {field("Investigator",       "investigator", "text", "Full name",            true)}
            {field("Unit / detachment",  "unit",         "text", "e.g. Digital Forensics")}
            {field("Date opened",        "date_opened",  "date")}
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