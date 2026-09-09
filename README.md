## Travel Booking Platform
A web-based travel booking application focused on hotels in Lagos and surrounding areas. Users can browse hotels, view availability, make bookings, manage wishlists, and handle account-related flows.

*Tech stack: MERN / Node.js + TypeScript

## My Contributions
I owned the backend for the User Authentication & Registration System and the Wishlist module.

1. User Authentication & Registration System
End-to-end auth flow covering:

Registration — input validation, duplicate handling, error responses
Login — credential verification and session/JWT management
Forgot Password — token generation, expiry logic, and secure reset endpoint
Email Service Integration — transactional emails for account verification, password reset, and notifications
Google Sign-In (OAuth 2.0) — setup, handler, and token management
2. Wishlist Backend
CRUD endpoints for saving and managing preferred hotels
User-scoped queries (users only access their own data)
Linked to hotel listing data model for full detail retrieval
Project Structure
src/
├── auth/                 # registration, login, forgot-password, oauth routes & controllers
│   └── email/            # email service setup and templates
├── wishlist/             # wishlist routes, controller, and data layer
└── ...
## Setup (Backend)
Bash
Copy
cp .env.example .env
npm install
npm run dev
Required environment variables:

## Variable	Description
JWT_SECRET	Secret key for signing tokens
GOOGLE_CLIENT_ID	Google OAuth client ID
GOOGLE_CLIENT_SECRET	Google OAuth client secret
EMAIL_*	Email provider credentials
## Notes
This was a group academic project. The frontend and other backend modules (hotels, bookings, payments) were handled by other team members.
