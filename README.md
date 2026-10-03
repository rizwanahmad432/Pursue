# Pursue

**Pursue** is a full-stack web platform for students and academics — combining a smart CV/portfolio builder with professor outreach and scholarship discovery tools.

## Features

- 🔐 **Auth** — Email/password + Google OAuth, JWT sessions
- 👤 **Student Profiles** — CV builder, portfolio, skills, achievements
- 📄 **CV/Portfolio** — PDF generation, Cloudinary media uploads
- 🔍 **Professor Outreach** — Discover professors (Semantic Scholar, OpenAlex, SerpAPI), AI-generated personalised cold emails
- 🎓 **Scholarship Finder** — Google Custom Search-powered scholarship discovery
- 🤖 **AI Features** — Gemini (primary) / Groq / OpenRouter (fallback) for email drafting and CV feedback
- 📬 **Email** — Gmail SMTP OTP verification, transactional emails

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| **Backend** | NestJS 12, TypeScript, Passport.js (JWT + Google OAuth) |
| **Database** | PostgreSQL + Prisma ORM |
| **AI / LLM** | Google Gemini, Groq, OpenRouter, HuggingFace |
| **Storage** | Cloudinary |
| **Package Manager** | pnpm |

## Project Structure

```
Pursue/
├── backend/    # NestJS API server (port 3001)
└── frontend/   # Next.js web app (port 3000)
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm (`npm install -g pnpm`)
- PostgreSQL database running locally (or a remote connection string)

### 1. Clone the repo

```bash
git clone https://github.com/rizwanahmad432/Pursue.git
cd Pursue
```

### 2. Configure environment variables

**Backend** — copy the example and fill in your values:

```bash
cp backend/.env.example backend/.env
```

**Frontend** — copy the example and fill in your values:

```bash
cp frontend/.env.example frontend/.env.local
```

> See [backend/.env.example](./backend/.env.example) and [frontend/.env.example](./frontend/.env.example) for the full list of required variable **names**. Never commit `.env` files with real values.

### 3. Required environment variables

#### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `PORT` | Port for the NestJS server (default: 3001) |
| `DATABASE_URL` | PostgreSQL connection string (Prisma format) |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 client secret |
| `GOOGLE_CALLBACK_URL` | OAuth callback URL |
| `GMAIL_CALLBACK_URL` | Gmail OAuth callback URL |
| `FRONTEND_URL` | Frontend origin (e.g. http://localhost:3000) |
| `APP_URL` | Backend origin (e.g. http://localhost:3001) |
| `GMAIL_USER` / `MAIL_USER` | Gmail address for sending OTP emails |
| `GMAIL_APP_PASSWORD` / `MAIL_PASS` | Gmail App Password |
| `SERPAPI_KEY` | SerpAPI key (Google Scholar search) |
| `SEMANTIC_SCHOLAR_API_KEY` | Semantic Scholar API key |
| `OPENALEX_CONTACT_EMAIL` | Email for OpenAlex polite pool |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GROQ_API_KEY` | Groq API key (LLM fallback) |
| `OPENROUTER_API_KEY` | OpenRouter API key (LLM fallback) |
| `HUGGINGFACE_API_KEY` | HuggingFace API key |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `GOOGLE_SEARCH_API_KEY` | Google Custom Search API key |
| `GOOGLE_SEARCH_ENGINE_ID` | Google Custom Search engine ID |

#### Frontend (`frontend/.env.local`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. http://localhost:3001) |
| `NEXT_PUBLIC_APP_URL` | Frontend base URL (e.g. http://localhost:3000) |

### 4. Install dependencies and run

```bash
# Backend
cd backend
pnpm install
pnpm prisma migrate dev   # run database migrations
pnpm start:dev            # starts on http://localhost:3001

# Frontend (in a new terminal)
cd frontend
pnpm install
pnpm dev                  # starts on http://localhost:3000
```

## Contributing

1. Fork the repo and create a feature branch
2. Never commit `.env` files — real credentials stay local
3. Open a PR with a clear description of your changes

## License

UNLICENSED — private project.