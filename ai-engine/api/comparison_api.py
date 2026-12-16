import os
import uuid
from flask import Blueprint, jsonify, request
from werkzeug.utils import secure_filename
from config import Config
from services.rag_comparison import compare_documents

comparison_blueprint = Blueprint("comparison_api", __name__)

ALLOWED_EXTENSIONS = {"pdf", "docx", "csv", "xlsx", "xls", "txt"}


def _allowed(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@comparison_blueprint.route("/compare", methods=["POST"])
def compare():
    file_a = request.files.get("file_a")
    file_b = request.files.get("file_b")
    name_a = request.form.get("name_a")
    name_b = request.form.get("name_b")

    if not file_a or not file_b:
        return jsonify({"status": "error", "message": "Both documents are required."}), 400
    if not file_a.filename or not file_b.filename:
        return jsonify({"status": "error", "message": "Both document filenames are required."}), 400
    if not _allowed(file_a.filename) or not _allowed(file_b.filename):
        return jsonify({"status": "error", "message": "Unsupported file type. Supported types: pdf, docx, csv, xlsx, xls, txt"}), 400

    os.makedirs(Config.UPLOADS_FOLDER, exist_ok=True)
    paths = []
    try:
        filenames = []
        for file in (file_a, file_b):
            safe_name = secure_filename(file.filename)
            unique_name = f"{uuid.uuid4()}_{safe_name}"
            path = os.path.join(Config.UPLOADS_FOLDER, unique_name)
            file.save(path)
            paths.append(path)
            filenames.append(safe_name)

        report = compare_documents(
            paths[0], name_a or filenames[0],
            paths[1], name_b or filenames[1]
        )
        return jsonify({"status": "success", "report": report}), 200
    except ValueError as exc:
        return jsonify({"status": "error", "message": str(exc)}), 400
    except Exception as exc:
        return jsonify({"status": "error", "message": f"Document comparison failed: {str(exc)}"}), 500
    finally:
        for path in paths:
            try:
                if os.path.exists(path):
                    os.remove(path)
            except OSError:
                pass
