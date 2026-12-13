# Doorlist - Event Ticket Booking System

A full-stack ticket booking app: browse and search upcoming events, book a chosen number of
tickets, cancel bookings, and (for admins) manage events and seats.

| Layer | Technology |
|---|---|
| Backend | Python, **Django 5.2**, Django REST Framework, SimpleJWT |
| Database | **MongoDB** via the official `django-mongodb-backend` |
| Frontend | React 19 (Vite), Tailwind CSS v4, React Router, Axios |
| Tests | pytest + pytest-django + pytest-cov (backend), Vitest + Testing Library (frontend) |

```
ticketing/
├── docker-compose.yml     # local MongoDB
├── backend/
│   ├── config/            # settings, urls
│   ├── accounts/          # register + login (JWT)
│   ├── events/            # Event model, CRUD, search (selectors.py), seed command
│   ├── bookings/          # Booking model, services.py (ALL business rules), views
│   └── mongo_migrations/  # migrations for Django's built-in apps on MongoDB
└── frontend/              # React SPA
```

## Run it locally

You need Python 3.10+, Node 20+, and Docker (or any MongoDB 6.0+ server).

### 1. Database
```bash
docker compose up -d          # MongoDB on localhost:27017
```
Use a different server by setting `MONGODB_URI` (and optionally `MONGODB_NAME`) in the environment.

### 2. Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate                               # creates collections + the unique event-code index
python manage.py seed_demo                             # optional: admin/admin12345, demo/demo12345 + sample events
python manage.py runserver                             # http://localhost:8000
```
Make your own admin instead with `python manage.py createsuperuser` (admin = `is_staff`).

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:8000
npm run dev                   # http://localhost:5173
```

## API

All endpoints except register/login need `Authorization: Bearer <access token>`.

| Method & path | Who | Purpose |
|---|---|---|
| `POST /api/auth/register` | anyone | `{username, email?, password}` |
| `POST /api/auth/login` | anyone | returns `access`, `refresh`, `username`, `is_admin` |
| `GET /api/events` | user | upcoming events, soonest first |
| `GET /api/events/search` | user | `name, venue, category, date_from, date_to, min_price, max_price` |
| `POST /api/events` | admin | create event |
| `PUT/PATCH /api/events/:id` | admin | update event |
| `DELETE /api/events/:id` | admin | delete (refused if it has bookings) |
| `POST /api/events/:id/book` | user | `{ "tickets": 2 }` |
| `POST /api/events/:id/add-seats` | admin | `{ "seats": 50 }` |
| `GET /api/bookings/me` | user | my bookings (`can_cancel` tells the UI whether to show Cancel) |
| `POST /api/bookings/:id/cancel` | owner | cancel before the event starts |

Business rules (unique event code, ticket-count validation, no past events, price snapshot,
cancel rules) live in `bookings/services.py`, and every rule has a test.

## Design decisions worth knowing (interview notes)

- **MongoDB + Django**: `django-mongodb-backend` is MongoDB's official Django integration, so we keep the
  Django ORM, admin and DRF. Primary keys are `ObjectId`s, so serializers expose ids as strings and URLs use `<str:pk>`.
- **No overselling without transactions**: multi-document transactions need a replica set, so seat changes are
  *single-document atomic updates with a guard* (`UPDATE ... WHERE seats_available >= n`). Two people racing for the
  last seat cannot both win. Cancellation flips `status` the same way, so seats are returned exactly once.
- **Thin views, service layer**: views parse HTTP; `services.py` holds the rules (single responsibility, easy to unit test).
- **Price snapshot**: `total_price` is stored at booking time, so later price edits never change old bookings.

## Tests and test report

```bash
# Backend (needs MongoDB running; tests use a throw-away `test_ticketing` database)
cd backend
pytest -v
pytest --cov=. --cov-report=term-missing --cov-report=html --junitxml=test-report.xml

# Frontend
cd frontend
npm test
```

**Test report:** paste your real output here after running the commands above.

```
(paste the pytest summary + coverage table here)
(paste the vitest summary here)
```

## Screenshots

Add screenshots of: login, events dashboard with filters, booking modal, My bookings, admin page.

## Git workflow (TDD)

Work in small Red -> Green -> Refactor cycles and let the history show it:

```bash
git config commit.template .gitmessage
git commit -m "test: booking more tickets than available is rejected (red)"
git commit -m "feat: reject bookings that exceed seats available (green)"
git commit -m "refactor: extract ticket validation helper"
```
Add the `Co-authored-by:` trailer to every commit where an AI helped.

## My AI Usage

> **Write this section yourself, honestly.** The assessment requires it, and it must match what you really did.
> Replace everything below with your own account.

- **Tools used:** (e.g. Claude, Copilot, ChatGPT)
- **How I used them:** (e.g. "I asked Claude to scaffold the Django + MongoDB project, draft the service layer,
  the pytest suite and the React UI. I then read every file, ran the tests, and changed ...")
- **What I wrote or changed myself:** (be specific: bugs you found, rules you adjusted, tests you added)
- **Reflection:** (what AI made faster, what it got wrong, what you verified, what you would do differently)
