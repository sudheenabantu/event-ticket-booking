from fastapi import FastAPI
from app.database import engine, Base
from app import models
from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models import Event
from app.schemas import EventCreate
from app.schemas import EventCreate, EventUpdate
Base.metadata.create_all(bind=engine)
app = FastAPI()


@app.get("/")
def home():
    return {"message": "Event Ticket Booking API is running!"}
@app.post("/api/events", status_code=201)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db)
):
    event = Event(**event_data.model_dump())

    db.add(event)

    try:
        db.commit()
        db.refresh(event)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Event code already exists"
        )

    return {
        "id": event.id,
        "event_code": event.event_code,
        "name": event.name,
        "venue": event.venue,
        "category": event.category,
        "event_date": event.event_date,
        "ticket_price": event.ticket_price,
        "available_seats": event.available_seats
    }

@app.put("/api/events/{event_id}")
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    for key, value in event_data.model_dump().items():
        setattr(event, key, value)

    try:
        db.commit()
        db.refresh(event)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Event code already exists"
        )

    return {
        "id": event.id,
        "event_code": event.event_code,
        "name": event.name,
        "venue": event.venue,
        "category": event.category,
        "event_date": event.event_date,
        "ticket_price": event.ticket_price,
        "available_seats": event.available_seats
    }