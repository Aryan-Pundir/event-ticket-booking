TDD Kata: Event Ticket Booking System
chat histroy link 
[https://claude.ai/share/1e6a5918-9439-40ec-9f8e-b812d250d77e](https://claude.ai/share/1e6a5918-9439-40ec-9f8e-b812d250d77e)
Objective
The goal of this kata is to design, build, and test a full-stack Event Ticket Booking System. This project
will test your skills in API development, database management, frontend implementation, testing, and
modern development workflows, including the use of AI tools.

Core Requirements
1. Backend API (RESTful)
You are to build a robust backend API that will serve as the brain of the application.
• Technology: Choose one of the following: Node.js/TypeScript (with Express/NestJS), Python (with
Django/FastAPI), or Ruby (with Rails).

• Database: The application must connect to a database (e.g., PostgreSQL, MongoDB, SQLite). An in-
memory database is not sufficient.

• User Authentication:
• Users must be able to register and log in.
• Implement token-based authentication (e.g., JWT) to secure certain API endpoints.
• API Endpoints:
• Auth: POST /api/auth/register, POST /api/auth/login
• Events (Protected):
• POST /api/events: Add a new event (Admin only).
• GET /api/events: View a list of all upcoming events.
• GET /api/events/search: Search for events by name, venue, category, date range, or
price range.
• PUT /api/events/:id: Update an event's details (Admin only).
• DELETE /api/events/:id: Delete an event (Admin only).
• Bookings (Protected):
• POST /api/events/:id/book: Book tickets for an event. The request body carries the
number of tickets, e.g. { "tickets": 2 }, and seats available decrease by that amount.
• POST /api/events/:id/add-seats: Add seats to an event, e.g. { "seats": 50 } (Admin
only).
• GET /api/bookings/me: View the logged-in user's bookings.
• POST /api/bookings/:id/cancel: Cancel a booking (only the user who made it).
Each event must have a unique ID, event code, name, venue, category (e.g., concert, conference, sports,
theatre), date and time, ticket price, and number of seats available.

Business rules:
• Unique event code: No two events may share an event code. Adding or updating an event with a
code that already exists must be rejected with a clear error.
• Ticket count: The number of tickets must be a whole number of at least 1 and must not exceed the
seats available. Invalid requests must be rejected with a clear error, and seats available must not
change.
• No past events: An event whose date and time have already passed cannot be booked.
• Booking record: Every successful booking must be stored with the user, the event, the number of
tickets, the total price (ticket price at the time of booking multiplied by the number of tickets), the
date and time of booking, and a status (confirmed or cancelled).
• Cancellation: Only the user who made a booking can cancel it, and only before the event starts.
Cancelling marks the booking as cancelled and returns its tickets to the seats available. A booking
cannot be cancelled twice.
2. Frontend Application
You must build a modern, single-page application (SPA) to interact with your backend API.
• Technology: You must use HTML5, CSS3, Tailwind, and React.
• Functionality:
• User registration and login forms.
• A dashboard or homepage to display all upcoming events.
• Functionality to search and filter events.
• A "Book" button on each event that lets the user choose how many tickets to book. The button
should be disabled if the event is sold out or has already started.
• A "My Bookings" page listing the logged-in user's bookings, with a "Cancel" button on bookings
that can still be cancelled.
• (For Admin Users) Forms/UI to add, update, and delete events, and to add seats.
• Design: This is a chance to show your creativity. The application should be visually appealing,
responsive, and provide a great user experience.

Process & Technical Guidelines
1. Test-Driven Development (TDD)
Write tests before implementing functionality. We expect to see a clear "Red-Green-Refactor" pattern in
your commit history, especially for the backend logic. Aim for high test coverage with meaningful test
cases.
2. Clean Coding Practices
Write clean, readable, and maintainable code. Follow SOLID principles and other best practices in
software design. Your code should be well-documented with meaningful comments and clear naming
conventions.

3. Git & Version Control
Use Git for version control. Commit your changes frequently with clear, descriptive messages that
narrate your development journey.
4. AI Usage Policy (Important)
"you are a python fullstack developer and you have to full fill which is i give upper side and you have to tell me how to test it and make it with django and use mongodb database" and this the prompt after this
Tools Require this project and through it can run efficiently
backend running cmd
cd C:\Users\Aryan Pundir\Downloads\ticketing\ticketing\backend
.venv\Scripts\Activate.ps1
python manage.py runserver
frontend running cmd
cd C:\Users\Aryan Pundir\Downloads\ticketing\ticketing\frontend
npm run dev
for frontend testing cmd
cd frontend
npm test
for backend testing cmd
cd backend
pytest --cov=. --cov-report=term-missing --cov-report=html --junitxml=test-report.xml
cd ..
