from datetime import datetime

import pytest
from sqlalchemy.exc import IntegrityError

from app.models import Event


def test_event_code_is_normalized():
    event = Event(event_code=" evt001 ")
    assert event.event_code == "EVT001"


def test_lowercase_event_code_is_converted_to_uppercase():
    event = Event(event_code="evt002")
    assert event.event_code == "EVT002"


def test_duplicate_event_codes_are_rejected(db_session):
    event1 = Event(
        event_code="EVT001",
        name="Music Night",
        venue="Hyderabad",
        category="concert",
        event_date=datetime(2027, 1, 1),
        ticket_price=500,
        available_seats=100
    )

    event2 = Event(
        event_code="evt001",
        name="Dance Festival",
        venue="Hyderabad",
        category="concert",
        event_date=datetime(2027, 2, 1),
        ticket_price=400,
        available_seats=80
    )

    db_session.add(event1)
    db_session.commit()

    db_session.add(event2)

    with pytest.raises(IntegrityError):
        db_session.commit()

    db_session.rollback()


def test_duplicate_code_does_not_modify_existing_event(db_session):
    first = Event(
        event_code="EVT001",
        name="Music Night",
        venue="Hyderabad",
        category="concert",
        event_date=datetime(2027, 1, 1),
        ticket_price=500,
        available_seats=100
    )

    second = Event(
        event_code="EVT001",
        name="Dance Festival",
        venue="Delhi",
        category="concert",
        event_date=datetime(2027, 2, 1),
        ticket_price=400,
        available_seats=80
    )

    db_session.add(first)
    db_session.commit()

    db_session.add(second)

    with pytest.raises(IntegrityError):
        db_session.commit()

    db_session.rollback()

    saved_event = db_session.query(Event).filter_by(
        event_code="EVT001"
    ).first()

    assert saved_event.name == "Music Night"
    assert saved_event.venue == "Hyderabad"

def test_event_code_is_normalized_when_updated(db_session):
    event = Event(
        event_code="EVT001",
        name="Music Night",
        venue="Hyderabad",
        category="concert",
        event_date=datetime(2027, 1, 1),
        ticket_price=500,
        available_seats=100
    )

    db_session.add(event)
    db_session.commit()

    event.event_code = " evt002 "

    assert event.event_code == "EVT002"






def test_create_event_successfully(client):
    response = client.post(
        "/api/events",
        json={
            "event_code": "evt100",
            "name": "Music Night",
            "venue": "Hyderabad",
            "category": "concert",
            "event_date": "2027-01-01T18:00:00",
            "ticket_price": 500,
            "available_seats": 100
        }
    )

    assert response.status_code == 201
    assert response.json()["event_code"] == "EVT100"

def test_create_event_with_duplicate_code(client):
    event_data = {
        "event_code": "EVT200",
        "name": "Music Night",
        "venue": "Hyderabad",
        "category": "concert",
        "event_date": "2027-01-01T18:00:00",
        "ticket_price": 500,
        "available_seats": 100
    }

    first_response = client.post("/api/events", json=event_data)
    second_response = client.post("/api/events", json=event_data)

    assert first_response.status_code == 201
    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Event code already exists"

def test_update_event_with_duplicate_code_is_rejected(client):
    first_event = {
        "event_code": "EVT301",
        "name": "Music Night",
        "venue": "Hyderabad",
        "category": "concert",
        "event_date": "2027-01-01T18:00:00",
        "ticket_price": 500,
        "available_seats": 100
    }

    second_event = {
        **first_event,
        "event_code": "EVT302",
        "name": "Dance Festival"
    }

    first_response = client.post("/api/events", json=first_event)
    second_response = client.post("/api/events", json=second_event)

    assert first_response.status_code == 201
    assert second_response.status_code == 201

    event_id = first_response.json()["id"]

    update_response = client.put(
        f"/api/events/{event_id}",
        json={**first_event, "event_code": "EVT302"}
    )

    assert update_response.status_code == 409
    assert update_response.json()["detail"] == "Event code already exists"

def test_update_event_with_same_code_succeeds(client):
    event_data = {
        "event_code": "EVT401",
        "name": "Music Night",
        "venue": "Hyderabad",
        "category": "concert",
        "event_date": "2027-01-01T18:00:00",
        "ticket_price": 500,
        "available_seats": 100
    }

    create_response = client.post("/api/events", json=event_data)
    event_id = create_response.json()["id"]

    update_response = client.put(
        f"/api/events/{event_id}",
        json={**event_data, "name": "Updated Music Night"}
    )

    assert update_response.status_code == 200
    assert update_response.json()["event_code"] == "EVT401"
    assert update_response.json()["name"] == "Updated Music Night"

def test_duplicate_code_update_does_not_modify_event(client, db_session):
    first_event = {
        "event_code": "EVT501",
        "name": "Music Night",
        "venue": "Hyderabad",
        "category": "concert",
        "event_date": "2027-01-01T18:00:00",
        "ticket_price": 500,
        "available_seats": 100
    }

    second_event = {
        **first_event,
        "event_code": "EVT502",
        "name": "Dance Festival"
    }

    first = client.post("/api/events", json=first_event)
    second = client.post("/api/events", json=second_event)

    event_id = first.json()["id"]

    update_response = client.put(
        f"/api/events/{event_id}",
        json={
            **first_event,
            "event_code": "EVT502",
            "name": "Changed Music Night"
        }
    )

    assert update_response.status_code == 409

    saved_event = db_session.query(Event).filter_by(id=event_id).first()

    assert saved_event.event_code == "EVT501"
    assert saved_event.name == "Music Night"
    assert saved_event.venue == "Hyderabad"

def test_update_nonexistent_event_returns_404(client):
    response = client.put(
        "/api/events/9999",
        json={
            "event_code": "EVT999",
            "name": "Test Event",
            "venue": "Hyderabad",
            "category": "concert",
            "event_date": "2027-01-01T18:00:00",
            "ticket_price": 500,
            "available_seats": 100
        }
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"