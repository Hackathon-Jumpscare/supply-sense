import csv
import hashlib
import io


def parse_csv(csv_bytes: bytes) -> tuple[str, str]:
    """Parse CSV bytes into text and compute SHA-256 content hash."""
    text = csv_bytes.decode("utf-8")
    sha = hashlib.sha256(csv_bytes).hexdigest()

    # Basic validation — ensure it looks like CSV
    reader = csv.reader(io.StringIO(text))
    rows = list(reader)
    if not rows:
        raise ValueError("CSV file is empty")
    if len(rows) < 2:
        raise ValueError("CSV must have a header row and at least one data row")

    return text, sha