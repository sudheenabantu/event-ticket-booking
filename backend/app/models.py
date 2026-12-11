from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import validates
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
    @validates("event_code")
    def normalize_event_code(self, key, value):
        normalized = value.strip().upper()
        if not normalized:
            raise ValueError("Event code cannot be empty")
        return normalized