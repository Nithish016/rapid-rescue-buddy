# Rapid Rescue

On-demand roadside and emergency vehicle assistance platform built with **React**, **TypeScript**, **Tailwind CSS / shadcn-ui**, and **Vercel Serverless Functions** with **HS256 JWT authentication**.

**Author:** Gubba Nithish  
**Repository:** [https://github.com/Nithish016/rapid-rescue-buddy](https://github.com/Nithish016/rapid-rescue-buddy)

## Key Features

- **Customer Login & Registration (`/login/customer`)**
  - JWT-authenticated Customer Portal (`/customer`)
  - Sign in with demo credentials, register a full profile, or log in directly with any valid email and password
  - Request roadside assistance (`Fuel Delivery`, `Mechanic`, `Towing Service`, `Tire Change`, `Battery Jump`, `First Aid`)
  - One-tap **SOS Emergency Dispatch**
  - Live helper tracking view, request history, and AI breakdown triage assistant
- **Service Provider Login & Registration (`/login/provider`)**
  - Role-enforced JWT-authenticated Provider Portal (`/provider`)
  - Online/Offline availability toggle
  - View incoming customer requests (including SOS priority queue), accept jobs, and progress status (`accepted` → `en_route` → `completed`)
- **24/7 Customer Care (`/customer-care`)**
  - Toll-free SOS helpline (`1800-108-9911`), Hyderabad support desk (`+91 40 4890 2200`), and email support (`care@rapidrescue.in`)
  - Interactive support ticket creation, follow-up replies, and ticket resolution (`/api/support`)
  - Searchable FAQ accordion and Live AI Care assistant
- **Vercel-Ready Serverless Architecture**
  - Zero-dependency Node `crypto` HS256 JWT signing/verification + `scrypt` password hashing
  - Works identically in local Vite development (`npm run dev`) and deployed on Vercel (`/api/*` + SPA fallback in `vercel.json`)
  - Newly registered accounts, rescue requests, and support tickets persist across stateless Vercel invocations via HMAC-SHA256 signed `HttpOnly` cookies (with pre-seeded demo accounts always available)

## Demo Credentials

| Portal | Route | Email | Password |
| --- | --- | --- | --- |
| **Customer Portal** | `/login/customer` | `customer@rapidrescue.in` | `Customer@123` |
| **Service Provider Portal** | `/login/provider` | `provider@rapidrescue.in` | `Provider@123` |

Both login pages also include a **Fill Demo** button for quick testing, and signing in with any new email/password automatically creates a JWT-authenticated session for that portal.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router DOM, Tailwind CSS, shadcn/ui, Lucide Icons
- **Backend (Vercel Serverless Functions):** Node.js TypeScript handlers under `api/`
- **Authentication:** HS256 JSON Web Tokens (`Authorization: Bearer <token>`) + `scrypt` salted password hashes

## Local Development

### Prerequisites

- Node.js 18+
- npm 9+

### Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/Nithish016/rapid-rescue-buddy.git
cd rapid-rescue-buddy

# 2. Install dependencies
npm install

# 3. (Optional) Create your local environment file
cp .env.example .env

# 4. Start the Vite app + local /api/* dev middleware
npm run dev
```

Open **http://localhost:8080** in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Vite dev server on port `8080` with `/api/*` serverless middleware |
| `npm run build` | Builds the production SPA bundle into `dist/` |
| `npm run lint` | Runs ESLint across the repository |
| `npm run preview` | Serves the static `dist/` build locally |

## API Reference

All endpoints live under `api/` and are automatically deployed as Vercel Serverless Functions:

| Method & Path | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Health check and JWT configuration status |
| `POST /api/auth/register` | Public | Register a `customer` or `provider` and issue a JWT |
| `POST /api/auth/login` | Public | Authenticate credentials (or auto-provision new accounts), enforce portal role, and issue a JWT |
| `GET /api/auth/me` | `Bearer <jwt>` | Verify JWT signature/expiry and return current user profile |
| `GET /api/requests` | `Bearer <jwt>` | List rescue requests (customer sees own; provider sees dispatch queue) |
| `POST /api/requests` | `Bearer <jwt>` (`customer`) | Create a standard or SOS rescue request |
| `PATCH /api/requests` | `Bearer <jwt>` (`provider`) | Accept a job or update status (`accepted`, `en_route`, `completed`) |
| `GET /api/support` | Optional `Bearer <jwt>` | Fetch Customer Care tickets for the signed-in user |
| `POST /api/support` | Optional `Bearer <jwt>` | Create a Customer Care support ticket (authenticated or guest) |
| `PATCH /api/support` | Optional `Bearer <jwt>` | Add a follow-up reply or resolve a support ticket |

## Deploying to Vercel

This repository is pre-configured for Vercel via [`vercel.json`](./vercel.json):
- Builds with `npm run build` and serves `dist/`
- Rewrites all non-`/api/*` client routes to `/index.html` so direct links and page refreshes on `/login/customer`, `/login/provider`, `/customer`, `/provider`, and `/customer-care` work cleanly
- Automatically deploys all serverless handlers in `api/`

### Option 1: Deploy via Vercel Dashboard (Git Integration)

1. Push this repository to GitHub (`https://github.com/Nithish016/rapid-rescue-buddy`).
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Keep the default settings (auto-detected from `vercel.json`):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable in **Project Settings → Environment Variables**:
   - `JWT_SECRET` = a strong random secret (e.g., output of `openssl rand -hex 32`)
5. Click **Deploy**.

### Option 2: Deploy via Vercel CLI

```bash
npm i -g vercel
vercel
# Set JWT_SECRET when prompted or via:
vercel env add JWT_SECRET production
vercel --prod
```

## Project Structure

```text
├── api/
│   ├── _lib/
│   │   ├── http.ts          # Request/response, CORS, cookie & Bearer JWT helpers
│   │   ├── jwt.ts           # HS256 JWT sign/verify & scrypt password hashing
│   │   ├── store.ts         # Seeded accounts/jobs/tickets + signed cookie persistence
│   │   └── types.ts         # Shared API TypeScript models
│   ├── auth/
│   │   ├── login.ts         # POST /api/auth/login
│   │   ├── me.ts            # GET /api/auth/me
│   │   └── register.ts      # POST /api/auth/register
│   ├── requests/
│   │   └── index.ts         # GET/POST/PATCH /api/requests
│   ├── support/
│   │   └── index.ts         # GET/POST/PATCH /api/support
│   └── health.ts            # GET /api/health
├── src/
│   ├── components/
│   │   ├── ChatAssistant.tsx
│   │   ├── MapView.tsx
│   │   ├── Navbar.tsx
│   │   ├── PortalAuthCard.tsx
│   │   └── ProtectedRoute.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── lib/
│   │   └── api.ts
│   └── pages/
│       ├── Auth.tsx
│       ├── CustomerCare.tsx
│       ├── CustomerDashboard.tsx
│       ├── CustomerLogin.tsx
│       ├── Index.tsx
│       ├── ProviderDashboard.tsx
│       └── ProviderLogin.tsx
├── .env.example
├── vercel.json
└── vite.config.ts
```

## Author

- **Gubba Nithish** — [GitHub (@Nithish016)](https://github.com/Nithish016)
