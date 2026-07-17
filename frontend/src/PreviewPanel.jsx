import { useState, useEffect } from "react";

const OPP_BLUE = "#003B71";

export default function PreviewPanel({ itemId }) {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setPreview(null);
    fetch(`http://localhost:5000/api/evidence/${itemId}/preview`)
      .then(r => r.json())
      .then(data => { setPreview(data); setLoading(false); })
      .catch(() => { setPreview({ type: 'text', content: '[Could not load preview]' }); setLoading(false); });
  }, [itemId]);

  if (loading) return (
    <div style={{ padding: "1rem", textAlign: "center", color: "#aaa", fontSize: 13 }}>
      Loading preview...
    </div>
  );

  if (!preview) return null;

  // Image preview
  if (preview.type === 'image') return (
    <div style={{ padding: "10px 0" }}>
      <img
        src={preview.content}
        alt="Evidence preview"
        style={{ maxWidth: "100%", maxHeight: 320, borderRadius: 8, border: "1px solid #E0E4EA", objectFit: "contain" }}
      />
    </div>
  );

  // CSV table preview
  if (preview.type === 'csv') {
    const [headers, ...rows] = preview.content;
    return (
      <div style={{ overflowX: "auto", borderRadius: 8, border: "1px solid #E0E4EA" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {(headers || []).map((h, i) => (
                <th key={i} style={{ padding: "7px 12px", textAlign: "left", fontWeight: 600, color: "#444", borderBottom: "1px solid #E0E4EA", whiteSpace: "nowrap" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ borderBottom: "0.5px solid #F4F4F4", background: ri % 2 === 0 ? "white" : "#FAFBFC" }}>
                {row.map((cell, ci) => (
                  <td key={ci} style={{ padding: "6px 12px", color: "#555", whiteSpace: "nowrap" }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: "6px 12px", fontSize: 11, color: "#aaa", borderTop: "0.5px solid #F0F0F0" }}>
          Showing first 20 rows
        </div>
      </div>
    );
  }

  // Text / PDF / DOCX preview
  return (
    <div style={{
      background: "#FAFBFC", border: "1px solid #E0E4EA", borderRadius: 8,
      padding: "14px 16px", maxHeight: 280, overflowY: "auto"
    }}>
      <pre style={{
        margin: 0, fontSize: 12, lineHeight: 1.7,
        fontFamily: "monospace", color: "#333",
        whiteSpace: "pre-wrap", wordBreak: "break-word"
      }}>
        {preview.content}
      </pre>
    </div>
  );
}