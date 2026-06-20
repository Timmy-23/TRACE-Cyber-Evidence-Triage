import { useState, useEffect } from "react";

const OPP_BLUE = "#003B71";

export default function Duplicates() {
  const [groups, setGroups]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/duplicates")
      .then(r => r.json())
      .then(data => {
        // Group by hash
        const byHash = {};
        data.forEach(f => {
          if (!byHash[f.file_hash]) byHash[f.file_hash] = [];
          byHash[f.file_hash].push(f);
        });

        // Fetch all evidence to find all copies
        return fetch("http://localhost:5000/api/evidence")
          .then(r => r.json())
          .then(all => {
            const hashGroups = {};
            all.forEach(f => {
              if (!hashGroups[f.file_hash]) hashGroups[f.file_hash] = [];
              hashGroups[f.file_hash].push(f);
            });
            // Only keep groups with more than 1 file
            const dupes = Object.values(hashGroups).filter(g => g.length > 1);
            setGroups(dupes);
            setLoading(false);
          });
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ padding: "3rem", textAlign: "center", color: "#888", fontSize: 14 }}>
      Checking for duplicates...
    </div>
  );

  if (groups.length === 0) return (
    <div style={{ background: "white", border: "0.5px solid #E0E4EA", borderRadius: 10, padding: "3rem", textAlign: "center" }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
      <div style={{ fontSize: 15, fontWeight: 600, color: "#333", marginBottom: 6 }}>No duplicate files found</div>
      <div style={{ fontSize: 13, color: "#888" }}>Every file in the evidence set has a unique SHA-256 hash.</div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ background: "#FDE8E8", color: "#7B1C1C", border: "1px solid #F5C6C6", padding: "4px 14px", borderRadius: 10, fontSize: 13, fontWeight: 500 }}>
          {groups.length} duplicate group{groups.length !== 1 ? "s" : ""} found
        </span>
        <span style={{ fontSize: 13, color: "#888" }}>
          Files sharing the same SHA-256 hash are exact copies.
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {groups.map((group, gi) => (
          <div key={gi} style={{ background: "white", border: "1px solid #F5C6C6", borderRadius: 10, overflow: "hidden" }}>

            {/* Group header */}
            <div style={{ background: "#FDE8E8", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#7B1C1C" }}>
                  {group.length} identical files
                </span>
                <span style={{ fontSize: 11, fontFamily: "monospace", color: "#888", background: "white", padding: "2px 8px", borderRadius: 6, border: "1px solid #F5C6C6" }}>
                  SHA-256: {group[0].file_hash?.slice(0, 16)}...
                </span>
              </div>
              <span style={{ fontSize: 12, color: "#888" }}>
                {group[0].file_size_kb < 1024
                  ? `${group[0].file_size_kb} KB each`
                  : `${(group[0].file_size_kb / 1024).toFixed(1)} MB each`}
              </span>
            </div>

            {/* Files in group */}
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#FAFBFC" }}>
                  {["Filename", "Type", "Modified", "Relevance", "AI Summary"].map(h => (
                    <th key={h} style={{ padding: "8px 14px", textAlign: "left", fontWeight: 600, color: "#666", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: "0.5px solid #F0F0F0" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {group.map((file, fi) => (
                  <tr key={file.id} style={{ borderBottom: "0.5px solid #F4F4F4", background: fi === 0 ? "#FFFBF0" : "white" }}>
                    <td style={{ padding: "9px 14px", fontWeight: fi === 0 ? 600 : 400, color: OPP_BLUE }}>
                      {file.filename}
                      {fi === 0 && (
                        <span style={{ marginLeft: 8, fontSize: 10, background: "#FEF3E2", color: "#7A4F00", border: "1px solid #FAD7A0", padding: "1px 6px", borderRadius: 6 }}>
                          original
                        </span>
                      )}
                    </td>
                    <td style={{ padding: "9px 14px", color: "#888", textTransform: "uppercase", fontSize: 11, fontWeight: 600 }}>
                      {file.file_type}
                    </td>
                    <td style={{ padding: "9px 14px", color: "#666", fontSize: 12, whiteSpace: "nowrap" }}>
                      {file.modified_at ? new Date(file.modified_at).toLocaleString() : "—"}
                    </td>
                    <td style={{ padding: "9px 14px" }}>
                      <span style={{
                        padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 500,
                        background: { High: "#FDE8E8", Medium: "#FEF3E2", Low: "#EAFAF1" }[file.ai_relevance],
                        color: { High: "#7B1C1C", Medium: "#7A4F00", Low: "#1A5C36" }[file.ai_relevance],
                        border: `1px solid ${{ High: "#F5C6C6", Medium: "#FAD7A0", Low: "#A9DFBF" }[file.ai_relevance]}`
                      }}>
                        {file.ai_relevance}
                      </span>
                    </td>
                    <td style={{ padding: "9px 14px", color: "#555", maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {file.ai_summary?.startsWith("AI error") ? <span style={{ color: "#aaa" }}>⚠ Pending AI</span> : file.ai_summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}