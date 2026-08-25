def create_event_type(client, duration=30):
    resp = client.post(
        "/api/event-types",
        json={"title": "Звонок", "description": "", "durationMinutes": duration},
    )
    assert resp.status_code == 201
    return resp.json()


def book(client, event_type_id, start, guest="Гость"):
    return client.post(
        "/api/bookings",
        json={
            "eventTypeId": event_type_id,
            "start": start,
            "guestName": guest,
            "guestEmail": "guest@example.com",
        },
    )


def test_double_booking_same_slot_returns_409(client):
    event_type = create_event_type(client)
    slot = client.get(f"/api/event-types/{event_type['id']}/slots").json()[0]

    assert book(client, event_type["id"], slot["start"]).status_code == 201

    conflict = book(client, event_type["id"], slot["start"])
    assert conflict.status_code == 409
    assert conflict.json()["code"] == "slot_unavailable"


def test_booked_slot_disappears_from_available_slots(client):
    event_type = create_event_type(client)
    slot = client.get(f"/api/event-types/{event_type['id']}/slots").json()[0]

    book(client, event_type["id"], slot["start"])

    slots_after = client.get(f"/api/event-types/{event_type['id']}/slots").json()
    assert slot["start"] not in [s["start"] for s in slots_after]


def test_different_event_types_cannot_double_book_same_time(client):
    event_type_a = create_event_type(client, duration=30)
    event_type_b = create_event_type(client, duration=60)

    slot = client.get(f"/api/event-types/{event_type_a['id']}/slots").json()[0]

    assert book(client, event_type_a["id"], slot["start"]).status_code == 201
    conflict = book(client, event_type_b["id"], slot["start"])
    assert conflict.status_code == 409


def test_unknown_event_type_returns_404(client):
    resp = book(client, "missing", "2099-01-01T10:00:00Z")
    assert resp.status_code == 404
    assert resp.json()["code"] == "not_found"


def test_booking_in_the_past_returns_400(client):
    event_type = create_event_type(client)
    resp = book(client, event_type["id"], "2020-01-01T10:00:00Z")
    assert resp.status_code == 400
    assert resp.json()["code"] == "validation_error"
