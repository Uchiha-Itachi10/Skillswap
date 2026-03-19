# SkillSwap: Peer Skill Exchange Platform

A full-stack web application enabling users to exchange skills with each other. Built with **Next.js**, **Tailwind CSS**, **Node.js/Express**, **MongoDB**, and **Stripe**.

## Architecture

```
skillswap/
├── frontend/          # Next.js 14 (App Router) + Tailwind CSS
│   ├── app/           # Pages & layouts
│   ├── components/    # Reusable UI components
│   └── lib/           # API client, utils, types
├── backend/           # Node.js + Express REST API
│   ├── routes/        # API route definitions
│   ├── models/        # Mongoose schemas
│   ├── controllers/   # Business logic
│   ├── middleware/     # Auth, error handling
│   ├── config/        # DB, Stripe config
│   ├── seed/          # 100+ mock data records
│   └── tests/         # End-to-end tests
```

## Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Frontend   | Next.js 14, Tailwind CSS    |
| Backend    | Node.js, Express.js         |
| Database   | MongoDB + Mongoose          |
| Payments   | Stripe API                  |
| Auth       | JWT + bcrypt                |
| Testing    | Jest + Supertest            |

## REST API Endpoints

### Auth
- `POST /api/auth/register` – Register new user
- `POST /api/auth/login` – Login, returns JWT

### Users
- `GET    /api/users` – List all users
- `GET    /api/users/:id` – Get user profile
- `PUT    /api/users/:id` – Update profile
- `DELETE /api/users/:id` – Delete account

### Skills
- `GET    /api/skills` – List/search skills
- `GET    /api/skills/:id` – Get skill details
- `POST   /api/skills` – Create skill listing
- `PUT    /api/skills/:id` – Update skill
- `DELETE /api/skills/:id` – Delete skill

### Transactions
- `GET    /api/transactions` – List transactions
- `GET    /api/transactions/:id` – Get transaction details
- `POST   /api/transactions` – Initiate skill exchange
- `PUT    /api/transactions/:id` – Update status (accept/reject/complete)

### Payments
- `POST   /api/payments/create-intent` – Create Stripe PaymentIntent
- `POST   /api/payments/webhook` – Stripe webhook handler

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Stripe account (test keys)

### Backend
```bash
cd backend
npm install
cp .env.example .env    # Add your keys
npm run seed             # Seed 100+ mock records
npm start                # Runs on :5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev              # Runs on :3000
```

### Testing
```bash
cd backend
npm test                 # Runs Jest + Supertest suite
```
