
from datetime import datetime

from app.database import SessionLocal
from app.models import Event


sample_events = [
    {
        "event_code": "EVT101",
        "name": "Music Night Live",
        "venue": "Hyderabad Convention Centre",
        "category": "Concert",
        "event_date": datetime(2027, 1, 16, 18, 0),
        "ticket_price": 799,
        "available_seats": 150,
    },
    {
        "event_code": "EVT102",
        "name": "Tech Innovation Summit",
        "venue": "Technology Conference Hall",
        "category": "Technology",
        "event_date": datetime(2027, 1, 23, 10, 0),
        "ticket_price": 499,
        "available_seats": 200,
    },
    {
        "event_code": "EVT103",
        "name": "Hyderabad Comedy Night",
        "venue": "City Auditorium",
        "category": "Comedy",
        "event_date": datetime(2027, 2, 6, 19, 0),
        "ticket_price": 299,
        "available_seats": 100,
    },
    {
        "event_code": "EVT104",
        "name": "Fitness and Wellness Fest",
        "venue": "Community Events Centre",
        "category": "Workshop",
        "event_date": datetime(2027, 2, 13, 9, 0),
        "ticket_price": 399,
        "available_seats": 80,
    },
    {
        "event_code": "EVT105",
        "name": "Art and Photography Expo",
        "venue": "Creative Arts Gallery",
        "category": "Art",
        "event_date": datetime(2027, 2, 20, 11, 0),
        "ticket_price": 249,
        "available_seats": 120,
    },
    {
        "event_code": "EVT106",
        "name": "Sports Championship",
        "venue": "Indoor Sports Arena",
        "category": "Sports",
        "event_date": datetime(2027, 2, 27, 16, 0),
        "ticket_price": 599,
        "available_seats": 250,
    },
]


db = SessionLocal()

try:
    added = 0

    for event_data in sample_events:
        existing = db.query(Event).filter(
            Event.event_code == event_data["event_code"]
        ).first()

        if existing:
            print(f"Skipped: {event_data['event_code']}")
            continue

        db.add(Event(**event_data))
        added += 1

    db.commit()
    print(f"Successfully added {added} events.")

except Exception:
    db.rollback()
    raise

finally:
    db.close()
