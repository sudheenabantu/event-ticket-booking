# Event Ticket Booking System

A full-stack web application that allows users to explore upcoming events, book tickets, and manage their bookings. Administrators can create, update, and manage events.

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Password hashing.
- Role-based access control for customers and administrators.

### Event Management
- View upcoming events.
- Search and browse events.
- View detailed event descriptions and images.
- Create, update, and delete events (Admin only).
- Add seats to existing events (Admin only).
- Unique event code validation and normalization.
- Prevent duplicate event codes.

### Ticket Booking
- Book one or more tickets for an event.
- Validate ticket quantities and available seats.
- Prevent bookings for past events.
- Calculate and store the total booking price.
- View personal bookings.
- Cancel eligible bookings.
- Automatically restore seats after cancellation.
- Prevent duplicate cancellations and unauthorized cancellations.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT, password hashing |
| Testing | Pytest, FastAPI TestClient |
| Version Control | Git |

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── app/
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests/
│   │   ├── conftest.py
│   │   └── test_events.py
│   ├── requirements.txt
│   ├── seed_events.py
│   └── migrate_event_media.py
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── prompts/
├── .gitignore
└── README.md
```

## Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

## Setup and Installation

### 1. Clone the repository

```bash
git clone <https://github.com/sudheenabantu/event-ticket-booking.git>
cd event-ticket-booking
```

### 2. Set up the backend

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Start the backend from the project root:

```bash
uvicorn app.main:app --app-dir backend --reload
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local frontend URL displayed in the terminal, usually:

`http://localhost:5173`

## Database

The application uses SQLite with SQLAlchemy for database operations. The database is stored locally and is created when the application initializes.

## Running Tests

From the project root, activate the virtual environment and run:

```bash
python -m pytest -v
```

The tests use an isolated in-memory SQLite database so that test data does not affect the application's local database.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/events` | List upcoming events |
| GET | `/api/events/search` | Search events |
| POST | `/api/events` | Create an event (Admin) |
| PUT | `/api/events/{id}` | Update an event (Admin) |
| DELETE | `/api/events/{id}` | Delete an event (Admin) |
| POST | `/api/events/{id}/book` | Book tickets |
| POST | `/api/events/{id}/add-seats` | Add seats (Admin) |
| GET | `/api/bookings/me` | View personal bookings |
| POST | `/api/bookings/{id}/cancel` | Cancel a booking |

## My AI Usage

OpenAI ChatGPT was used as an AI assistance tool during development.

It helped with:
- Understanding project requirements and breaking the work into manageable tasks.
- Discussing backend and frontend implementation approaches.
- Debugging errors and understanding their causes.
- Designing and reviewing test cases.
- Reviewing code structure and improving readability.

I used the guidance to implement, run, test, and debug the application. I reviewed the code and worked through the implementation to understand how the different components function together.

**Reflection**: AI assistance helped me learn unfamiliar concepts and solve development problems more effectively. It also reinforced the importance of writing tests, validating requirements, and understanding the code rather than simply copying solutions.

## Future Improvements

- Online payment gateway integration.
- Automated deployment and CI/CD.
- More comprehensive test coverage.
- Email notifications for booking confirmations.

## Application Screenshots

### Events Homepage
![Events Homepage](screenshots/event.png)

### Event Details
![Event Details](screenshots/event_details.png)

### Login and Registration
![Login and Registration](screenshots/login(or)registration.png)

### My Bookings
![My Bookings](screenshots/my_bookings.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin_dashboard.png)