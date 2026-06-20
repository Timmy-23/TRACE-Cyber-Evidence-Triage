import csv
import json
import io
from datetime import datetime
from flask import Blueprint, jsonify, send_file
import sqlite3

report_bp = Blueprint('report', __name__)

DB_PATH = 'forensic.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def fetch_all_findings():
    db = get_db()
    rows = db.execute('''
        SELECT filename, file_type, file_size_kb, created_at, modified_at,
               ai_relevance, ai_category, ai_summary, analyst_status
        FROM evidence
        ORDER BY ai_relevance DESC, created_at ASC
    ''').fetchall()
    db.close()
    return [dict(r) for r in rows]

def build_stats(findings):
    total  = len(findings)
    high   = sum(1 for f in findings if f['ai_relevance'] == 'High')
    medium = sum(1 for f in findings if f['ai_relevance'] == 'Medium')
    low    = sum(1 for f in findings if f['ai_relevance'] == 'Low')
    flagged = sum(1 for f in findings if f['analyst_status'] == 'Relevant')
    return {
        'total_files': total,
        'high_relevance': high,
        'medium_relevance': medium,
        'low_relevance': low,
        'analyst_flagged': flagged,
        'generated_at': datetime.now().isoformat()
    }

@report_bp.route('/api/export/json')
def export_json():
    findings = fetch_all_findings()
    report = {
        'case_summary': build_stats(findings),
        'findings': findings
    }
    buf = io.BytesIO(json.dumps(report, indent=2).encode())
    buf.seek(0)
    return send_file(
        buf,
        mimetype='application/json',
        as_attachment=True,
        download_name=f'case_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
    )

@report_bp.route('/api/export/csv')
def export_csv():
    findings = fetch_all_findings()
    buf = io.StringIO()
    if findings:
        writer = csv.DictWriter(buf, fieldnames=findings[0].keys())
        writer.writeheader()
        writer.writerows(findings)
    out = io.BytesIO(buf.getvalue().encode())
    out.seek(0)
    return send_file(
        out,
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'case_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
    )

@report_bp.route('/api/report/stats')
def report_stats():
    findings = fetch_all_findings()
    return jsonify(build_stats(findings))