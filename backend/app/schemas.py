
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

    description: str = Field(default="", max_length=3000)
    image_url: str | None = None


class EventUpdate(EventCreate):
    pass


class BookingCreate(BaseModel):
    tickets: int = Field(ge=1, strict=True)


class UserRegister(BaseModel):
    username: str = Field(min_length=3)
    email: str
    password: str = Field(min_length=8)


class UserLogin(BaseModel):
    email: str
    password: str
