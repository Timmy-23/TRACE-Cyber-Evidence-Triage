from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from ingest import ingest_bp
from report import report_bp

load_dotenv()

app = Flask(__name__)
CORS(app)

app.register_blueprint(ingest_bp)
app.register_blueprint(report_bp)

if __name__ == '__main__':
    app.run(debug=False, port=5000)