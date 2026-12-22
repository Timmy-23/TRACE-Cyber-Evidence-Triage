# T.R.A.C.E.
### Triage and Rapid Analysis of Cyber Evidence

> An AI-assisted digital evidence screening, sorting, and timeline analysis system  
> designed for the Ontario Provincial Police (OPP) Digital Forensics Unit

---

## What is T.R.A.C.E.?

T.R.A.C.E. is a fully functional, locally-deployed forensic triage tool that automates the initial screening of digital evidence. It ingests files from any storage device, classifies each file for forensic relevance using a local AI model, reconstructs a chronological evidence timeline, and provides a professional analyst-facing interface for review and export.

All AI processing runs on-premise using Llama 3.2 via Ollama — no evidence data ever leaves the machine.

---

## Key Features

| Feature | Description |
|---|---|
| **Case validation gate** | Scanning is disabled until a case number and investigator name are recorded |
| **AI screening** | Classifies each file as High / Medium / Low relevance with category, summary, and entity extraction |
| **Keyword flagging** | Analyst-defined keywords automatically override files to High severity |
| **File ingestion** | Recursively scans any folder, USB drive, or hard drive |
| **Evidence table** | Sortable, searchable, filterable with expandable detail rows |
| **File preview** | Renders text, PDF, image, and CSV content inline |
| **Timeline view** | Chronological event reconstruction from file timestamps and EXIF data |
| **Duplicate detection** | Groups files sharing the same SHA-256 hash |
| **Scan history** | Logs every scan session as a chain-of-custody audit trail |
| **Analyst review** | Mark files as Relevant / Not Relevant / Needs Review / Unreviewed |
| **Analyst notes** | Per-file text notes, auto-saved to database |
| **Export** | Full case report as JSON or CSV |

---

## Tech Stack

| Component | Technology |
|---|---|
| Backend | Python 3 + Flask |
| AI model | Llama 3.2 via Ollama (local, free, private) |
| Database | SQLite |
| Frontend | React + Vite |
| File parsing | pypdf, Pillow, python-docx |
| Hashing | hashlib SHA-256 |

---

## Prerequisites

- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.com) installed and running

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Timmy-23/TRACE-Cyber-Evidence-Triage.git
cd TRACE-Cyber-Evidence-Triage
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv

# Mac/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

pip install flask flask-cors pillow pypdf python-docx python-dotenv ollama
```

### 3. Pull the AI model

```bash
ollama pull llama3.2
```

### 4. Set up the frontend

```bash
cd ../frontend
npm install
```

---

## Running T.R.A.C.E.

You need three terminal tabs running simultaneously:

**Terminal 1 — Ollama**
```bash
ollama serve
```

**Terminal 2 — Flask backend**
```bash
cd backend
venv\Scripts\activate
python app.py
```

**Terminal 3 — React frontend**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## How to use

1. **Fill in case information** — Enter a case number and investigator name. Scanning is disabled until this is done.
2. **Set keywords** — Add high-severity terms (e.g. weapons, trafficking, ransom). Matching files are automatically flagged High.
3. **Scan a drive** — Enter a path like `E:\` or `D:\Evidence\Case001` and click Scan.
4. **Review evidence** — Click any row to expand it and see the AI summary, file preview, entities, SHA-256 hash, and timestamps.
5. **Mark files** — Set each file as Relevant / Not Relevant / Needs Review.
6. **Add notes** — Type analyst observations in the notes field.
7. **Check Timeline** — See all files plotted chronologically with gap detection.
8. **Check Duplicates** — Files sharing a SHA-256 hash are grouped here.
9. **Export** — Download the full case report as JSON or CSV.

---

## Project structure
TRACE-Cyber-Evidence-Triage/
├── backend/
│   ├── app.py           # Flask entry point
│   ├── ingest.py        # File ingestion, AI screening, keyword flagging, case gate
│   ├── report.py        # Export endpoints and case summary
│   └── forensic.db      # SQLite database (auto-created)
├── frontend/
│   └── src/
│       ├── App.jsx          # Main app shell and evidence table
│       ├── Header.jsx       # Carousel header with all slides
│       ├── Footer.jsx       # Footer with Help, About, Contact
│       ├── CasePanel.jsx    # Case information with validation gate
│       ├── KeywordPanel.jsx # High-severity keyword editor
│       ├── Timeline.jsx     # Timeline reconstruction view
│       ├── History.jsx      # Scan history and audit log
│       ├── Duplicates.jsx   # Duplicate file detection
│       └── PreviewPanel.jsx # Inline file preview
└── sample_data/

---

## Academic context

| Field | Detail |
|---|---|
| Course | CIS 6520 — Digital Forensics and Incident Response |
| Program | Masters of Cybersecurity and Threat Intelligence |
| Institution | University of Guelph, Ontario, Canada |
| Authors | Olaleye Oluwatimilehin David & Hareshkumar Patel |
| Customer | Ontario Provincial Police — Digital Forensics Unit |

---

## Contributors

- **Olaleye Oluwatimilehin** ([@Timmy-23](https://github.com/Timmy-23)): Software development
- **Hareshkumar Patel** ([@Haresh-8](https://github.com/Haresh-8)): Research, Compliance and Evaluation Lead

---

## Security notes

- All AI processing is on-premise — no data leaves the machine
- Academic prototype — not for production law enforcement use without additional hardening

---

## License

Academic project — University of Guelph. Not for production or operational law enforcement use.
