# Event Management Platform - Frontend (Next.js)

A modern, production-ready event management frontend built with Next.js 15, TypeScript, and Tailwind CSS. This frontend communicates with a Spring Boot backend via REST API for all data operations, authentication, and business logic.

## 🏗️ Architecture Overview

### **Frontend (This Repository)**
- **Next.js 15** (App Router) - React framework with Server Components and streaming SSR
- **TypeScript** - Full type safety
- **Tailwind CSS** - Utility-first styling with custom design system
- **Lucide React** - Icon library
- **Recharts** - Charts for analytics
- **QRCode** - Client-side QR code generation for tickets

### **Backend (Spring Boot)**
- **Spring Boot** - REST API backend (separate repository)
- **PostgreSQL** - Database with JPA/Hibernate
- **JWT Authentication** - Stateless auth with HTTP-only cookies
- **Email Service** - Nodemailer/JavaMailSender for confirmations
- **File Upload** - Multipart file handling

### **API Communication Flow**

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Browser       │         │   Next.js        │         │  Spring Boot    │
│   (Client)      │────────▶│   Frontend       │────────▶│   Backend       │
│                 │         │   (Port 3000)    │         │  (Port 8080)    │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                      │                            │
                                      │   /api/* proxy             │
                                      │   rewrites to              │
                                      │   backend                  │
                                      │                            │
                                      ▼                            ▼
                            fetch('/api/events')       Spring @RestController
                                      │                   /api/events
                                      │                            │
                                      └────────────────────────────┘
```

**Key Design Decisions:**

1. **API Proxy via Next.js `rewrites()`:**
   - All client-side `fetch('/api/...')` calls are proxied to the Spring Boot backend
   - Configured in `next.config.ts` using `BACKEND_URL` environment variable
   - Enables same-origin requests with automatic cookie forwarding
   - No CORS configuration needed for auth cookies

2. **Server Components Call Backend Directly:**
   - Next.js Server Components fetch from backend using `backendFetch()` helper
   - Forwards `auth-token` cookie from incoming request to backend
   - Enables server-side rendering with authenticated data

3. **Stateless Architecture:**
   - No database in frontend (all data in Spring Boot backend)
   - Frontend is purely presentational + API proxy
   - Easy to scale horizontally (Vercel Edge Network)

## 🎯 Features

### For Organizations
- ✅ Create and manage events with custom branding
- ✅ Dynamic registration form builder (10+ field types)
- ✅ Landing page builder with drag-and-drop sections
- ✅ Real-time analytics and registration tracking
- ✅ CSV export of participant data
- ✅ QR code ticket generation

### For Platform Admins
- ✅ Monitor all organizations and events
- ✅ Activate/deactivate organizations
- ✅ Take down/restore events
- ✅ Platform-wide KPI dashboard

### For Participants
- ✅ Browse public event pages
- ✅ Register with custom forms
- ✅ Receive email confirmations with QR tickets
- ✅ Download printable tickets

## 📋 Prerequisites

- **Node.js 18+** and npm
- **Spring Boot backend** running (see backend README for setup)

## 🚀 Local Development Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd EVENT
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

**Edit `.env` with your values:**

```env
# Backend API URL (Spring Boot)
# Local: http://localhost:8080
# Production: https://your-backend.onrender.com
BACKEND_URL="http://localhost:8080"

# Frontend URL (for QR codes and links)
# Local: http://localhost:3000
# Production: https://your-frontend.vercel.app
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Start the Backend

**Before starting the frontend, ensure your Spring Boot backend is running on port 8080.**

Refer to the backend README for setup instructions.

### 5. Start the Frontend Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 6. Test the Application

**Organization Dashboard:**
1. Navigate to `/login`
2. Sign in with credentials from your backend seed data
3. Create events, manage registrations

**Platform Admin:**
1. Navigate to `/admin/login`
2. Sign in with admin credentials
3. View platform KPIs, moderate content

**Public Registration:**
1. Navigate to any published event at `/event/[slug]`
2. Fill out registration form
3. Receive confirmation with QR ticket

## 🗂️ Project Structure

```
EVENT/
├── app/                      # Next.js App Router pages
│   ├── dashboard/           # Organization dashboard
│   │   └── events/         # Event management pages
│   ├── admin/              # Admin panel pages
│   ├── event/              # Public event pages
│   │   └── [slug]/        # Dynamic event routes
│   └── login/              # Auth pages
├── components/              # React components
│   ├── dashboard/          # Dashboard components
│   ├── admin/              # Admin components
│   ├── event/              # Event display components
│   └── events/             # Event management components
├── lib/                     # Utility libraries
│   ├── auth.ts             # Auth helpers (calls backend)
│   ├── backend-client.ts   # Backend API client
│   ├── builder-types.ts    # TypeScript types
│   ├── qr-code.ts          # QR code generation
│   └── utils.ts            # Utility functions
├── public/                  # Static assets
├── .env                     # Environment variables (not committed)
├── .env.example            # Environment template
├── next.config.ts          # Next.js configuration (API proxy)
├── package.json            # Dependencies
└── tailwind.config.ts      # Tailwind CSS config
```

## 🔄 API Endpoints (Backend Contract)

The frontend expects the following REST API endpoints from the Spring Boot backend:

### **Authentication**
- `POST /api/auth/signup` - Create organization account
- `POST /api/auth/login` - Login (sets `auth-token` cookie)
- `POST /api/auth/logout` - Logout (clears cookie)
- `GET /api/auth/me` - Get current user

### **Dashboard**
- `GET /api/dashboard` - Get organization dashboard data (KPIs, events, registrations)

### **Events**
- `GET /api/events` - List organization's events
- `POST /api/events` - Create new event
- `GET /api/events/:id` - Get event details
- `PATCH /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `GET /api/events/:id/registrations` - List event registrations
- `GET /api/events/:id/export` - Export registrations as CSV

### **Public Endpoints**
- `GET /api/public/events/:slug` - Get public event details
- `POST /api/public/events/:slug/register` - Submit registration
- `GET /api/public/registrations/:code` - Get registration confirmation
- `POST /api/public/upload` - Upload file (returns URL)

### **Admin**
- `GET /api/admin/dashboard` - Platform admin dashboard
- `PATCH /api/admin/organizations/:id` - Activate/deactivate org
- `PATCH /api/admin/events/:id` - Take down/restore event

## 🎨 Design System

### **Color Palette**
- **Warm Alabaster** (#FAF9F6) - Canvas background
- **Deep Forest Emerald** (#0F5132) - Primary brand color
- **Warm Terracotta** (#C8553D) - Accent color

### **Typography**
- **Headings:** Plus Jakarta Sans
- **Body:** Inter
- **Monospace:** JetBrains Mono (for registration codes)

### **Components**
All components use Tailwind CSS utility classes with custom design tokens defined in `tailwind.config.ts`.

## 🧪 Testing

### Type Checking

```bash
npx tsc --noEmit
```

Verifies TypeScript types across the entire codebase.

### Build Test

```bash
npm run build
```

Runs production build to catch any build-time errors.

### Linting

```bash
npm run lint
```

Runs ESLint for code quality checks.

## 📦 Build & Deploy

### Production Build

```bash
npm run build
```

Creates an optimized production build in `.next/` directory.

### Deployment to Vercel

**Prerequisites:**
- Spring Boot backend deployed to Render (or similar)
- Backend URL accessible via HTTPS

**Steps:**

1. **Push code to GitHub**

2. **Connect to Vercel:**
   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Configure project

3. **Set Environment Variables in Vercel:**
   ```env
   BACKEND_URL=https://your-backend.onrender.com
   NEXT_PUBLIC_APP_URL=https://your-frontend.vercel.app
   ```

4. **Deploy:**
   - Vercel auto-deploys on push to `main` branch
   - View deployment logs for any errors

5. **Verify:**
   - Visit your Vercel URL
   - Test login, event creation, registration

### Deployment to Other Platforms

The frontend can be deployed to any Node.js hosting platform:

- **Netlify:** Similar to Vercel, supports Next.js
- **Railway:** Node.js container deployment
- **AWS Amplify:** Full-stack deployment platform
- **Self-hosted:** Use `npm run build` + `npm run start`

**Key requirement:** Set `BACKEND_URL` environment variable to point to your Spring Boot backend.

## 🔐 Security Considerations

- **HTTP-only cookies:** Auth tokens stored in HTTP-only cookies (XSS protection)
- **CSRF protection:** sameSite cookie attribute prevents cross-origin attacks
- **Input validation:** Zod schemas validate all form inputs on client and backend
- **No sensitive data in frontend:** All secrets managed in backend
- **API proxy:** All API calls go through Next.js proxy (no direct CORS)

## 🚧 Development Notes

### Hot Reload Issues

If hot reload stops working:

```bash
# Kill Next.js process and restart
Ctrl+C
npm run dev
```

### Backend Connection Issues

If you see "Failed to connect to backend":

1. Verify backend is running on port 8080
2. Check `BACKEND_URL` in `.env`
3. Verify backend accepts requests from `http://localhost:3000`
4. Check backend logs for errors

### Type Errors

If you see TypeScript errors:

```bash
# Regenerate type definitions
npx tsc --noEmit

# Delete type cache and rebuild
rm -rf .next
npm run dev
```

## 📄 API Response Format

All backend endpoints must return JSON in this format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "details": { "field": "Validation error" }
}
```

This format is handled by `lib/backend-client.ts` helpers.

## 🤝 Contributing

This is a full-stack project. When contributing:

1. **Frontend changes:** Update this repository
2. **Backend changes:** Update the Spring Boot backend repository
3. **API contract changes:** Update both repositories and document in README

## 📧 Support

For issues related to:
- **Frontend UI/UX:** Open issue in this repository
- **Backend API/Database:** Open issue in backend repository
- **Deployment:** Check Vercel/Render logs and documentation

## 📝 License

MIT License - feel free to use this project for learning, portfolio, or commercial purposes.

---

**Built with ❤️ using Next.js, TypeScript, and Spring Boot**
