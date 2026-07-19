import os
import json
import hashlib
import sqlite3
from datetime import datetime
from pathlib import Path

from flask import Blueprint, request, jsonify
from PIL import Image
from PIL.ExifTags import TAGS
import pypdf
import docx
import ollama
scan_progress = {'current': 0, 'total': 0, 'filename': '', 'running': False}

ingest_bp = Blueprint('ingest', __name__)


DB_PATH = 'forensic.db'
def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS evidence (
            id              INTEGER PRIMARY KEY AUTOINCREMENT,
            filename        TEXT,
            file_type       TEXT,
            file_size_kb    REAL,
            file_hash       TEXT,
            created_at      TEXT,
            modified_at     TEXT,
            exif_data       TEXT,
            text_preview    TEXT,
            ai_relevance    TEXT,
            ai_category     TEXT,
            ai_summary      TEXT,
            ai_entities     TEXT,
            analyst_status  TEXT DEFAULT 'Unreviewed',
            analyst_notes   TEXT DEFAULT '',
            ingested_at     TEXT,
            scan_session_id INTEGER
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS keywords (
            id       INTEGER PRIMARY KEY,
            words    TEXT DEFAULT ''
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS scan_history (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            folder_path   TEXT,
            scanned_at    TEXT,
            total_files   INTEGER,
            high_count    INTEGER,
            medium_count  INTEGER,
            low_count     INTEGER,
            file_types    TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

def hash_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(8192), b''):
            h.update(chunk)
    return h.hexdigest()

def extract_exif(path):
    try:
        img = Image.open(path)
        raw = img._getexif()
        if not raw:
            return {}
        return {
            TAGS.get(k, k): str(v)
            for k, v in raw.items()
            if TAGS.get(k, k) in (
                'DateTime', 'GPSInfo', 'Make', 'Model',
                'Software', 'ImageWidth', 'ImageLength'
            )
        }
    except Exception:
        return {}

def extract_text(path, file_type):
    try:
        if file_type == 'pdf':
            reader = pypdf.PdfReader(path)
            return ' '.join(p.extract_text() or '' for p in reader.pages[:3])
        elif file_type in ('txt', 'csv', 'log'):
            with open(path, 'r', errors='ignore') as f:
                return f.read(3000)
        elif file_type == 'docx':
            doc = docx.Document(path)
            return ' '.join(p.text for p in doc.paragraphs[:20])
    except Exception:
        pass
    return ''

SYSTEM_PROMPT = """You are a digital forensic analyst assistant.
Analyze the provided file content and metadata, then respond ONLY
with a JSON object (no markdown, no extra text) with these fields:
- relevance: "High", "Medium", or "Low"
- category: one of "Financial", "Communications", "Location", "Identity", "Media", "Other"
- summary: one sentence describing what this file contains
- entities: list of up to 5 notable names, dates, places, or amounts found
"""

def ai_screen(filename, file_type, text_preview, exif_data):
    prompt = f"""File: {filename}
Type: {file_type}
EXIF metadata: {json.dumps(exif_data) if exif_data else 'none'}
Content preview:
{text_preview[:2000] if text_preview else '[no extractable text]'}

Respond ONLY with a JSON object, no markdown, no extra text:
{{
  "relevance": "High" or "Medium" or "Low",
  "category": "Financial" or "Communications" or "Location" or "Identity" or "Media" or "Other",
  "summary": "one sentence describing this file",
  "entities": ["up to 5 notable names, dates, places, or amounts"]
}}"""
    try:
        response = ollama.chat(
            model='llama3.2',
            messages=[{'role': 'user', 'content': prompt}]
        )
        raw = response['message']['content'].strip()

        # Strip markdown code fences if model adds them
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]

        result = json.loads(raw.strip())
        return (
            result.get('relevance', 'Low'),
            result.get('category', 'Other'),
            result.get('summary', ''),
            json.dumps(result.get('entities', []))
        )
    except Exception as e:
        return ('Low', 'Other', f'AI error: {e}', '[]')
    
@ingest_bp.route('/api/ingest', methods=['POST'])
def ingest_folder():
    global scan_progress
    data = request.json
    folder = data.get('folder_path', '')

    if not os.path.isdir(folder):
        return jsonify({'error': 'Folder not found'}), 400
    
    supported = {'pdf', 'txt', 'csv', 'log', 'docx', 'jpg', 'jpeg', 'png'}

    # Count total files first
    all_files = [
        f for f in Path(folder).rglob('*')
        if f.is_file() and f.suffix.lower().lstrip('.') in supported
    ]

    scan_progress = {
        'current': 0,
        'total': len(all_files),
        'filename': '',
        'running': True
    }

    results = []
    file_types = {}
    conn = sqlite3.connect(DB_PATH)

    scanned_at = datetime.now().isoformat()
    cursor = conn.execute('''
        INSERT INTO scan_history (folder_path, scanned_at, total_files, high_count, medium_count, low_count, file_types)
        VALUES (?, ?, 0, 0, 0, 0, '{}')
    ''', (folder, scanned_at))
    session_id = cursor.lastrowid
    conn.commit()

    for filepath in all_files:
        ext = filepath.suffix.lower().lstrip('.')

        scan_progress['current'] += 1
        scan_progress['filename'] = filepath.name

        stat = filepath.stat()
        file_hash  = hash_file(filepath)
        exif_data  = extract_exif(filepath) if ext in ('jpg', 'jpeg', 'png') else {}
        text       = extract_text(filepath, ext)
        created    = datetime.fromtimestamp(stat.st_ctime).isoformat()
        modified   = datetime.fromtimestamp(stat.st_mtime).isoformat()
        size_kb    = round(stat.st_size / 1024, 2)

        relevance, category, summary, entities = ai_screen(
            filepath.name, ext, text, exif_data
        )

        # ── Keyword override ─────────────────────────────────
        conn_kw = sqlite3.connect(DB_PATH)
        kw_row = conn_kw.execute('SELECT words FROM keywords WHERE id=1').fetchone()
        conn_kw.close()
        triggered_keyword = None
        if kw_row and kw_row[0].strip():
            kw_list = [w.strip().lower() for w in kw_row[0].split(',') if w.strip()]
            searchable = (filepath.name + ' ' + text + ' ' + summary).lower()
            for kw in kw_list:
                if kw in searchable:
                    triggered_keyword = kw
                    relevance = 'High'
                    break
        if triggered_keyword:
            summary = f'[KEYWORD: {triggered_keyword}] {summary}'
        # ─────────────────────────────────────────────────────

        conn.execute('''
            INSERT INTO evidence
            (filename, file_type, file_size_kb, file_hash, created_at,
             modified_at, exif_data, text_preview, ai_relevance,
             ai_category, ai_summary, ai_entities, ingested_at, scan_session_id)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ''', (
            filepath.name, ext, size_kb, file_hash, created, modified,
            json.dumps(exif_data), text[:500], relevance, category,
            summary, entities, datetime.now().isoformat(), session_id
        ))

        file_types[ext] = file_types.get(ext, 0) + 1
        results.append({'file': filepath.name, 'relevance': relevance})

    high   = sum(1 for r in results if r['relevance'] == 'High')
    medium = sum(1 for r in results if r['relevance'] == 'Medium')
    low    = sum(1 for r in results if r['relevance'] == 'Low')

    conn.execute('''
        UPDATE scan_history
        SET total_files=?, high_count=?, medium_count=?, low_count=?, file_types=?
        WHERE id=?
    ''', (len(results), high, medium, low, json.dumps(file_types), session_id))
    conn.commit()
    conn.close()

    scan_progress['running'] = False

    return jsonify({'ingested': len(results), 'files': results, 'session_id': session_id})


@ingest_bp.route('/api/ingest/progress', methods=['GET'])
def get_progress():
    return jsonify(scan_progress)

@ingest_bp.route('/api/evidence', methods=['GET'])
def get_evidence():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute(
        'SELECT * FROM evidence ORDER BY ai_relevance DESC, created_at ASC'
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@ingest_bp.route('/api/evidence/<int:item_id>/status', methods=['PATCH'])
def update_status(item_id):
    status = request.json.get('status')
    if status not in ('Relevant', 'Not Relevant', 'Needs Review', 'Unreviewed'):
        return jsonify({'error': 'Invalid status'}), 400
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        'UPDATE evidence SET analyst_status=? WHERE id=?', (status, item_id)
    )
    conn.commit()
    conn.close()
    return jsonify({'ok': True})
@ingest_bp.route('/api/evidence/clear', methods=['DELETE'])
def clear_evidence():
    conn = sqlite3.connect(DB_PATH)
    conn.execute('DELETE FROM evidence')
    conn.commit()
    conn.close()
    return jsonify({'ok': True})

@ingest_bp.route('/api/timeline', methods=['GET'])
def get_timeline():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute('''
        SELECT id, filename, file_type, ai_relevance, ai_category,
               ai_summary, modified_at, created_at, analyst_status
        FROM evidence
        WHERE modified_at IS NOT NULL
        ORDER BY modified_at ASC
    ''').fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@ingest_bp.route('/api/case', methods=['GET'])
def get_case():
    conn = sqlite3.connect(DB_PATH)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS case_info (
            id            INTEGER PRIMARY KEY,
            case_number   TEXT,
            investigator  TEXT,
            unit          TEXT,
            date_opened   TEXT,
            description   TEXT
        )
    ''')
    conn.commit()
    row = conn.execute('SELECT * FROM case_info WHERE id = 1').fetchone()
    conn.close()
    if row:
        return jsonify(dict(row))
    return jsonify({
        'case_number': '', 'investigator': '',
        'unit': '', 'date_opened': '', 'description': ''
    })

@ingest_bp.route('/api/case', methods=['POST'])
def save_case():
    d = request.json
    conn = sqlite3.connect(DB_PATH)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS case_info (
            id            INTEGER PRIMARY KEY,
            case_number   TEXT,
            investigator  TEXT,
            unit          TEXT,
            date_opened   TEXT,
            description   TEXT
        )
    ''')
    conn.execute('DELETE FROM case_info')
    conn.execute('''
        INSERT INTO case_info (id, case_number, investigator, unit, date_opened, description)
        VALUES (1, ?, ?, ?, ?, ?)
    ''', (
        d.get('case_number', ''),
        d.get('investigator', ''),
        d.get('unit', ''),
        d.get('date_opened', ''),
        d.get('description', '')
    ))
    conn.commit()
    conn.close()
    return jsonify({'ok': True})

@ingest_bp.route('/api/history', methods=['GET'])
def get_history():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    sessions = conn.execute(
        'SELECT * FROM scan_history ORDER BY scanned_at DESC'
    ).fetchall()
    conn.close()
    return jsonify([dict(s) for s in sessions])

@ingest_bp.route('/api/history/<int:session_id>/files', methods=['GET'])
def get_session_files(session_id):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute(
        'SELECT * FROM evidence WHERE scan_session_id=? ORDER BY ai_relevance DESC',
        (session_id,)
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@ingest_bp.route('/api/history/<int:session_id>', methods=['DELETE'])
def delete_session(session_id):
    conn = sqlite3.connect(DB_PATH)
    conn.execute('DELETE FROM evidence WHERE scan_session_id=?', (session_id,))
    conn.execute('DELETE FROM scan_history WHERE id=?', (session_id,))
    conn.commit()
    conn.close()
    return jsonify({'ok': True})
@ingest_bp.route('/api/evidence/<int:item_id>/notes', methods=['PATCH'])
def update_notes(item_id):
    notes = request.json.get('notes', '')
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        'UPDATE evidence SET analyst_notes=? WHERE id=?', (notes, item_id)
    )
    conn.commit()
    conn.close()
    return jsonify({'ok': True})

@ingest_bp.route('/api/duplicates', methods=['GET'])
def get_duplicates():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute('''
        SELECT *, COUNT(*) as dupe_count
        FROM evidence
        GROUP BY file_hash
        HAVING COUNT(*) > 1
        ORDER BY dupe_count DESC
    ''').fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])
@ingest_bp.route('/api/evidence/<int:item_id>/preview', methods=['GET'])
def preview_file(item_id):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    row = conn.execute('SELECT * FROM evidence WHERE id=?', (item_id,)).fetchone()
    conn.close()

    if not row:
        return jsonify({'error': 'File not found'}), 404

    row = dict(row)
    file_type = row['file_type']
    filename  = row['filename']

    # Search for the file across common locations
    search_dirs = [
        Path('../sample_data'),
        Path('.'),
    ]

    # Also check if we can find it from scan history
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    session = conn.execute(
        'SELECT folder_path FROM scan_history WHERE id=?',
        (row.get('scan_session_id', 0),)
    ).fetchone()
    conn.close()

    if session:
        search_dirs.insert(0, Path(session['folder_path']))

    filepath = None
    for d in search_dirs:
        candidate = d / filename
        if candidate.exists():
            filepath = candidate
            break

    if not filepath:
        return jsonify({'type': 'text', 'content': row.get('text_preview', '[File not found on disk]')})

    try:
        if file_type in ('jpg', 'jpeg', 'png'):
            import base64
            with open(filepath, 'rb') as f:
                encoded = base64.b64encode(f.read()).decode()
            mime = 'image/jpeg' if file_type in ('jpg', 'jpeg') else 'image/png'
            return jsonify({'type': 'image', 'content': f'data:{mime};base64,{encoded}'})

        elif file_type == 'pdf':
            reader = pypdf.PdfReader(str(filepath))
            text = '\n\n'.join(
                f'--- Page {i+1} ---\n{page.extract_text() or ""}'
                for i, page in enumerate(reader.pages[:5])
            )
            return jsonify({'type': 'text', 'content': text or '[No text extractable from PDF]'})

        elif file_type == 'csv':
            import csv as csv_module
            with open(filepath, 'r', errors='ignore') as f:
                reader = csv_module.reader(f)
                rows = [row for row, _ in zip(reader, range(20))]
            return jsonify({'type': 'csv', 'content': rows})

        elif file_type in ('txt', 'log'):
            with open(filepath, 'r', errors='ignore') as f:
                content = f.read(4000)
            return jsonify({'type': 'text', 'content': content})

        elif file_type == 'docx':
            doc = docx.Document(str(filepath))
            content = '\n\n'.join(p.text for p in doc.paragraphs if p.text.strip())
            return jsonify({'type': 'text', 'content': content[:4000] or '[No text found]'})

        else:
            return jsonify({'type': 'text', 'content': row.get('text_preview', '[Preview not available]')})

    except Exception as e:
        return jsonify({'type': 'text', 'content': f'[Preview error: {e}]'})
@ingest_bp.route('/api/keywords', methods=['GET'])
def get_keywords():
    conn = sqlite3.connect(DB_PATH)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS keywords (
            id INTEGER PRIMARY KEY, words TEXT DEFAULT ''
        )
    ''')
    row = conn.execute('SELECT words FROM keywords WHERE id = 1').fetchone()
    conn.close()
    words = row[0] if row else ''
    return jsonify({ 'words': words })

@ingest_bp.route('/api/keywords', methods=['POST'])
def save_keywords():
    words = request.json.get('words', '')
    conn = sqlite3.connect(DB_PATH)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS keywords (
            id INTEGER PRIMARY KEY, words TEXT DEFAULT ''
        )
    ''')
    conn.execute('DELETE FROM keywords')
    conn.execute('INSERT INTO keywords (id, words) VALUES (1, ?)', (words,))
    conn.commit()
    conn.close()
    return jsonify({ 'ok': True })