import csv
import hashlib
import io
import logging

logger = logging.getLogger(__name__)

_COMMENT_PREFIX = "# "


def parse_csv(csv_bytes: bytes) -> tuple[str, str, str, str]:
    """Parse CSV bytes into text, metadata title, metadata subtitle, and SHA-256 hash.

    Supports special comment lines at the top of the CSV:
        # Title: Rio Tinto — alumina export monitor
        # Subtitle: Historical: Q1 2022 – Q1 2026 · Queensland operations
    """
    text = csv_bytes.decode("utf-8")
    sha = hashlib.sha256(csv_bytes).hexdigest()

    title = ""
    subtitle = ""

    lines = text.splitlines()
    data_start = 0
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith("# Title:"):
            title = stripped[len("# Title:"):].strip()
        elif stripped.startswith("# Subtitle:"):
            subtitle = stripped[len("# Subtitle:"):].strip()
        elif stripped.startswith(_COMMENT_PREFIX) or stripped == "":
            pass  # skip other comments and blank lines
        else:
            data_start = i
            break

    if title or subtitle:
        csv_text = "\n".join(lines[data_start:])
    else:
        csv_text = text

    reader = csv.reader(io.StringIO(csv_text))
    rows = list(reader)
    if not rows:
        raise ValueError("CSV file is empty")
    if len(rows) < 2:
        raise ValueError("CSV must have a header row and at least one data row")

    return csv_text, title, subtitle, sha
