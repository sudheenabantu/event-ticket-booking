# Event Ticket Booking System

A web-based event ticket booking application built using
Python, FastAPI, React, and SQLite.

## Current Features

- Event creation
- Unique event code validation
- Event code normalization
- Duplicate event code prevention
- Event update validation

## Technology Stack

- Backend: Python, FastAPI
- Database: SQLite
- ORM: SQLAlchemy
- Testing: Pytest

## Backend Setup

1. Create and activate a virtual environment.
2. Install dependencies:

   pip install -r backend/requirements.txt

3. Run the application from the project root:

   uvicorn app.main:app --app-dir backend --reload

4. Open http://127.0.0.1:8000/docs

## Running Tests

From the project root:

   python -m pytest -v