
from datetime import datetime, timezone
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi.security import OAuth2PasswordRequestForm
from app.database import engine, Base, get_db
from app.models import Event, Booking, User
from app.schemas import (
    EventCreate,
    EventUpdate,
    BookingCreate,
    UserRegister,
    UserLogin
)
from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user
)

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AddSeatsRequest(BaseModel):
    seats: int = Field(gt=0, strict=True)


def require_admin(
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )
    return current_user


@app.get("/")
def home():
    return {"message": "Event Ticket Booking API is running!"}


@app.post("/api/events", status_code=201)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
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

    return event


@app.get("/api/events")
def get_events(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    return db.query(Event).filter(
        Event.event_date > now
    ).all()


@app.get("/api/events/search")
def search_events(
    keyword: str = "",
    category: str = "",
    db: Session = Depends(get_db)
):
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    query = db.query(Event).filter(Event.event_date > now)

    if keyword:
        query = query.filter(
            Event.name.ilike(f"%{keyword}%")
        )

    if category:
        query = query.filter(
            Event.category.ilike(f"%{category}%")
        )

    return query.all()


@app.put("/api/events/{event_id}")
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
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

    return event


@app.delete("/api/events/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    existing_bookings = db.query(Booking).filter(
        Booking.event_id == event_id
    ).first()

    if existing_bookings:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete an event with bookings"
        )

    db.delete(event)
    db.commit()

    return {"message": "Event deleted successfully"}


@app.post("/api/events/{event_id}/add-seats")
def add_seats(
    event_id: int,
    data: AddSeatsRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    event.available_seats += data.seats
    db.commit()
    db.refresh(event)

    return {
        "message": "Seats added successfully",
        "event_id": event.id,
        "available_seats": event.available_seats
    }


@app.post("/api/events/{event_id}/book", status_code=201)
def book_event(
    event_id: int,
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).with_for_update().first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    event_date = event.event_date

    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)

    if event_date <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=400,
            detail="Event has already started"
        )

    if booking_data.tickets > event.available_seats:
        raise HTTPException(
            status_code=400,
            detail="Not enough seats available"
        )

    booking = Booking(
        event_id=event.id,
        tickets=booking_data.tickets,
        total_price=event.ticket_price * booking_data.tickets,
        user_id=current_user.id
    )

    event.available_seats -= booking_data.tickets
    db.add(booking)

    try:
        db.commit()
        db.refresh(booking)
    except Exception:
        db.rollback()
        raise

    return {
        "id": booking.id,
        "event_id": booking.event_id,
        "tickets": booking.tickets,
        "total_price": booking.total_price,
        "booking_date": booking.booking_date,
        "status": booking.status
    }


@app.get("/api/bookings/me")
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Booking).filter(
        Booking.user_id == current_user.id
    ).all()


@app.post("/api/bookings/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your booking")

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking already cancelled"
        )

    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).first()

    event_date = event.event_date

    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)

    if event_date <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=400,
            detail="Event has already started"
        )

    booking.status = "cancelled"
    event.available_seats += booking.tickets

    db.commit()

    return {
        "message": "Booking cancelled successfully",
        "booking_id": booking.id,
        "status": booking.status
    }


@app.post("/api/auth/register", status_code=201)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        (User.email == user_data.email) |
        (User.username == user_data.username)
    ).first()

    if existing_user:
        raise HTTPException(status_code=409, detail="User already exists")

    user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hash_password(user_data.password)
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role
    }


@app.post("/api/auth/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    email = form_data.username.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    if not verify_password(
        form_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect password"
        )

    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }

@app.get("/api/auth/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "role": current_user.role
    }