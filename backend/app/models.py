
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    Text,
)
from sqlalchemy.orm import validates, relationship

from app.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    event_code = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)
    venue = Column(String, nullable=False)
    category = Column(String, nullable=False)
    event_date = Column(DateTime, nullable=False)
    ticket_price = Column(Float, nullable=False)
    available_seats = Column(Integer, nullable=False)

    description = Column(Text, nullable=False, default="")
    image_url = Column(String, nullable=True)

    @validates("event_code")
    def normalize_event_code(self, key, value):
        normalized = value.strip().upper()

        if not normalized:
            raise ValueError("Event code cannot be empty")

        return normalized


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    tickets = Column(Integer, nullable=False)
    total_price = Column(Float, nullable=False)

    booking_date = Column(
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    status = Column(String, nullable=False, default="confirmed")
    user_id = Column(Integer, nullable=False)

    event = relationship("Event")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False, default="customer")
