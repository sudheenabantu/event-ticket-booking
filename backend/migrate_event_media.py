
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
DATABASE_PATH = BASE_DIR / "event_booking.db"

connection = sqlite3.connect(DATABASE_PATH)

try:
    cursor = connection.cursor()

    cursor.execute("PRAGMA table_info(events)")
    existing_columns = {
        row[1] for row in cursor.fetchall()
    }

    if "description" not in existing_columns:
        cursor.execute(
            "ALTER TABLE events ADD COLUMN description TEXT NOT NULL DEFAULT ''"
        )
        print("Added description column.")

    if "image_url" not in existing_columns:
        cursor.execute(
            "ALTER TABLE events ADD COLUMN image_url VARCHAR"
        )
        print("Added image_url column.")

    connection.commit()
    print("Database migration completed successfully.")

finally:
    connection.close()
