
from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.models import Event
from app.schemas import BookingCreate


def future_date():
    return (
        datetime.now(timezone.utc) + timedelta(days=10)
    ).isoformat()


def event_payload(event_code="EVT001", seats=10):
    return {
        "event_code": event_code,
        "name": "Music Night",
        "venue": "Hyderabad",
        "category": "concert",
        "event_date": future_date(),
        "ticket_price": 500,
        "available_seats": seats
    }


def create_event(client, admin_headers, event_code="EVT001", seats=10):
    return client.post(
        "/api/events",
        json=event_payload(event_code, seats),
        headers=admin_headers
    )


def test_event_code_is_normalized():
    event = Event(event_code=" evt001 ")
    assert event.event_code == "EVT001"


def test_lowercase_event_code_is_converted_to_uppercase():
    event = Event(event_code="evt001")
    assert event.event_code == "EVT001"


def test_duplicate_event_codes_are_rejected(db_session):
    first = Event(
        **{
            **event_payload(),
            "event_date": datetime.now(timezone.utc) + timedelta(days=10)
        }
    )

    second = Event(
        **{
            **event_payload(),
            "event_date": datetime.now(timezone.utc) + timedelta(days=10)
        }
    )

    db_session.add(first)
    db_session.commit()

    db_session.add(second)

    with pytest.raises(Exception):
        db_session.commit()

    db_session.rollback()


def test_create_event_successfully(client, admin_headers):
    response = create_event(client, admin_headers)

    assert response.status_code == 201
    assert response.json()["event_code"] == "EVT001"


def test_create_event_with_duplicate_code(client, admin_headers):
    assert create_event(client, admin_headers).status_code == 201

    response = create_event(client, admin_headers)

    assert response.status_code == 409


def test_update_event_with_duplicate_code(client, admin_headers):
    create_event(client, admin_headers, "EVT001")
    second = create_event(client, admin_headers, "EVT002")

    event_id = second.json()["id"]

    response = client.put(
        f"/api/events/{event_id}",
        json=event_payload("EVT001"),
        headers=admin_headers
    )

    assert response.status_code == 409


def test_update_event_with_same_code(client, admin_headers):
    created = create_event(client, admin_headers)
    event_id = created.json()["id"]

    response = client.put(
        f"/api/events/{event_id}",
        json=event_payload("EVT001", 20),
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["available_seats"] == 20


def test_update_nonexistent_event(client, admin_headers):
    response = client.put(
        "/api/events/999",
        json=event_payload(),
        headers=admin_headers
    )

    assert response.status_code == 404


@pytest.mark.parametrize("tickets", [0, -1, 1.5, "2"])
def test_invalid_ticket_count(tickets):
    with pytest.raises(ValidationError):
        BookingCreate(tickets=tickets)


@pytest.mark.parametrize("tickets", [1, 5, 10])
def test_valid_ticket_count(tickets):
    booking = BookingCreate(tickets=tickets)
    assert booking.tickets == tickets


def test_booking_successfully_reduces_available_seats(
    client, auth_headers, admin_headers
):
    event = create_event(client, admin_headers)
    event_id = event.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 3},
        headers=auth_headers
    )

    assert response.status_code == 201

    events = client.get("/api/events").json()
    assert events[0]["available_seats"] == 7


def test_booking_more_tickets_than_available(
    client, auth_headers, admin_headers
):
    event = create_event(client, admin_headers, seats=2)

    response = client.post(
        f"/api/events/{event.json()['id']}/book",
        json={"tickets": 3},
        headers=auth_headers
    )

    assert response.status_code == 400


def test_booking_zero_tickets(
    client, auth_headers, admin_headers
):
    event = create_event(client, admin_headers)

    response = client.post(
        f"/api/events/{event.json()['id']}/book",
        json={"tickets": 0},
        headers=auth_headers
    )

    assert response.status_code == 422


def test_booking_past_event(
    client, auth_headers, admin_headers
):
    past_event = event_payload()

    past_event["event_date"] = (
        datetime.now(timezone.utc) - timedelta(days=1)
    ).isoformat()

    event = client.post(
        "/api/events",
        json=past_event,
        headers=admin_headers
    )

    assert event.status_code == 201

    event_id = event.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 1},
        headers=auth_headers
    )

    assert response.status_code == 400


def test_successful_cancellation_returns_seats(
    client, auth_headers, admin_headers
):
    event = create_event(client, admin_headers)
    event_id = event.json()["id"]

    booking = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 3},
        headers=auth_headers
    )

    assert booking.status_code == 201

    booking_id = booking.json()["id"]

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"

    events = client.get("/api/events").json()
    assert events[0]["available_seats"] == 10


def test_booking_cannot_be_cancelled_twice(
    client, auth_headers, admin_headers
):
    event = create_event(client, admin_headers)

    booking = client.post(
        f"/api/events/{event.json()['id']}/book",
        json={"tickets": 2},
        headers=auth_headers
    )

    booking_id = booking.json()["id"]

    client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=auth_headers
    )

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=auth_headers
    )

    assert response.status_code == 400


def test_user_cannot_cancel_another_users_booking(
    client, auth_headers, admin_headers
):
    event = create_event(client, admin_headers)

    booking = client.post(
        f"/api/events/{event.json()['id']}/book",
        json={"tickets": 1},
        headers=auth_headers
    )

    booking_id = booking.json()["id"]

    client.post(
        "/api/auth/register",
        json={
            "username": "seconduser",
            "email": "second@example.com",
            "password": "password123"
        }
    )

    login = client.post(
        "/api/auth/login",
        data={
            "username": "second@example.com",
            "password": "password123"
        }
    )

    assert login.status_code == 200

    second_headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=second_headers
    )

    assert response.status_code == 403


def test_my_bookings_requires_authentication(client):
    response = client.get("/api/bookings/me")
    assert response.status_code == 401


def test_my_bookings_returns_current_users_bookings(
    client, auth_headers, admin_headers
):
    event = create_event(client, admin_headers)

    client.post(
        f"/api/events/{event.json()['id']}/book",
        json={"tickets": 2},
        headers=auth_headers
    )

    response = client.get(
        "/api/bookings/me",
        headers=auth_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["tickets"] == 2
