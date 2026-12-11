from datetime import datetime
from pydantic import BaseModel, Field


class EventCreate(BaseModel):
    event_code: str = Field(min_length=1)
    name: str = Field(min_length=1)
    venue: str = Field(min_length=1)
    category: str
    event_date: datetime
    ticket_price: float = Field(gt=0)
    available_seats: int = Field(ge=0)

class EventUpdate(EventCreate):
    pass