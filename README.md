# Event Management Platform

A comprehensive, production-ready event management system built with Next.js 15, TypeScript, and PostgreSQL. This platform enables organizations to create, manage, and promote events with dynamic registration forms, landing page customization, real-time analytics, and automated email confirmations.

## 🎯 Project Overview

This platform provides a complete end-to-end solution for event organizers to:
- Create and manage events with custom branding
- Build dynamic registration forms with 10+ field types
- Design beautiful landing pages with drag-and-drop sections
- Track registrations with real-time analytics and charts
- Export participant data as CSV
- Send automated QR-coded confirmation emails
- Moderate events through a platform admin panel

**Built for scalability:** Supports multiple organizations, role-based access control (Organization/Admin), and handles atomic seat capacity management with PostgreSQL transactions.

## 🛠️ Tech Stack

### Core Framework & Language
- **Next.js 15** (App Router) - Latest React framework with server components, streaming, and optimized performance
- **TypeScript** - Type safety across the entire codebase
- **React 19** - Latest React features including concurrent rendering

### Database & ORM
- **PostgreSQL** (via Neon) - Chosen for:
  - **Relational integrity:** Foreign keys ensure data consistency between Organizations, Events, TicketCategories, and Registrations
  - **Atomic transactions:** Critical for seat capacity management—prevents race conditions when multiple users register simultaneously
  - **Complex queries:** Supports aggregations, joins, and analytical queries for dashboards
  - **ACID compliance:** Guarantees data reliability for financial/registration operations
- **Prisma ORM** - Type-safe database client with migrations, schema management, and excellent TypeScript integration

### Authentication & Security
- **JWT (jose library)** - Stateless authentication with HTTP-only cookies
- **bcryptjs** - Secure password hashing with salt rounds
- **Zod** - Runtime validation for all API inputs

### UI & Styling
- **Tailwind CSS** - Utility-first CSS with custom design system
- **Lucide React** - Consistent, beautiful icon set
- **Recharts** - Interactive charts for analytics

### Email & File Handling
- **Nodemailer** - SMTP email delivery with Ethereal fallback for development
- **QRCode** - Generate QR codes for registration confirmations
- **File Uploads** - Local filesystem in dev, base64 data URIs as Vercel fallback (no paid storage required)

### Design System
- **Warm Alabaster** (#FAF9F6) - Clean canvas background
- **Deep Forest Emerald** (#0F5132) - Primary brand color, trust and stability
- **Warm Terracotta** (#C8553D) - Accent color for actions and highlights

## 📋 Prerequisites

- **Node.js 18+** and npm
- **PostgreSQL database** (recommended: [Neon](https://neon.tech) for serverless PostgreSQL with generous free tier)
- **Git** for version control

## 🚀 Local Setup Instructions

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

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

**Required variables in `.env`:**

```env
# Database (Get from Neon, Supabase, or Railway)
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
DATABASE_URL_UNPOOLED="postgresql://user:password@host:5432/dbname?sslmode=require"

# JWT Secret (Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET="your-generated-secret-here"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# SMTP (Optional - Ethereal fallback used if empty)
SMTP_HOST=""
SMTP_PORT=""
SMTP_USER=""
SMTP_PASS=""
SMTP_FROM="noreply@eventcraft.io"
```

**To get a free PostgreSQL database:**
1. Visit [Neon.tech](https://neon.tech) and sign up
2. Create a new project
3. Copy the connection string (both pooled and unpooled)
4. Paste into `DATABASE_URL` and `DATABASE_URL_UNPOOLED`

**To generate JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Set Up Database

Run Prisma migrations to create all tables:

```bash
npx prisma migrate deploy
```

Seed the database with demo accounts and sample data:

```bash
npm run db:seed
```

This creates:
- **Demo Organization:** `demo@novatech.org` / `Demo@1234`
- **Platform Admin:** `admin@eventcraft.io` / `Admin@1234`
- Sample events with ticket categories

### 5. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 6. Test the Application

**Organization Dashboard:**
1. Navigate to `/login`
2. Sign in with: `demo@novatech.org` / `Demo@1234`
3. Create events, manage registrations, export data

**Platform Admin Panel:**
1. Navigate to `/admin/login`
2. Sign in with: `admin@eventcraft.io` / `Admin@1234`
3. View platform KPIs, activate/deactivate organizations, moderate events

**Public Event Registration:**
1. Navigate to any published event at `/event/[slug]`
2. Fill out registration form
3. Check console for Ethereal email link (if no SMTP configured)

## 📊 Database Schema

```mermaid
erDiagram
    Organization ||--o{ Event : creates
    Event ||--o{ TicketCategory : has
    Event ||--o{ Registration : receives
    TicketCategory ||--o{ Registration : categorizes

    Organization {
        string id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logoUrl
        string description
        enum role "ORG or ADMIN"
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Event {
        string id PK
        string slug UK
        string name
        text description
        string category
        datetime eventDate
        string startTime
        string endTime
        enum mode "ONLINE or OFFLINE"
        text venue
        string organizerName
        string contactEmail
        string contactPhone
        string bannerUrl
        string logoUrl
        string promoVideoUrl
        json galleryUrls
        int maxCapacity
        datetime regStartDate
        datetime regEndDate
        enum status "DRAFT, PUBLISHED, CLOSED, CANCELLED, TAKEN_DOWN"
        json landingConfig
        json formSchema
        string organizationId FK
        datetime createdAt
        datetime updatedAt
    }

    TicketCategory {
        string id PK
        string eventId FK
        string name
        string description
        int quantity
        int registeredCount
        int sortOrder
        datetime createdAt
        datetime updatedAt
    }

    Registration {
        string id PK
        string registrationCode UK "EVT-2026-XXXXXX"
        string participantName
        string participantEmail
        string participantPhone
        json responses
        string eventId FK
        string ticketCategoryId FK
        datetime createdAt
    }
```

**Key Relationships:**
- One Organization creates many Events
- One Event has many TicketCategories and Registrations
- Each Registration belongs to one Event and one TicketCategory
- Atomic `registeredCount` increment prevents overbooking

## ✅ Features Completed

### Module 1: Authentication & Organization Management
- ✅ Organization signup with validation (name, email, phone, password)
- ✅ Secure login with JWT tokens (HTTP-only cookies)
- ✅ Role-based access control (ORG vs ADMIN roles)
- ✅ Protected routes with server-side authentication guards

### Module 2: Event Creation & Management
- ✅ Create events with comprehensive details (name, description, category, date/time)
- ✅ Event modes: Online (virtual meeting link) or Offline (physical venue)
- ✅ Media uploads: Banner, logo, promo video URL, photo gallery
- ✅ Ticket categories with individual capacity limits
- ✅ Draft/Published/Closed/Cancelled status workflow

### Module 3: Dynamic Registration Form Builder
- ✅ Drag-and-drop form builder with 10+ field types
- ✅ Field types: Short Text, Long Text, Email, Phone, Number, Date, Dropdown, Radio, Checkbox, File Upload
- ✅ Validation rules: Required, min/max length, min/max value, custom regex patterns
- ✅ Conditional logic and helper text
- ✅ Real-time preview

### Module 4: Landing Page Builder
- ✅ Template-based design system with customization
- ✅ Drag-and-drop section reordering
- ✅ Sections: Hero, About, Schedule, Speakers, Gallery, FAQ, Contact, Custom HTML
- ✅ Color scheme and typography customization
- ✅ Live preview with mobile responsiveness

### Module 5: Registration & Capacity Management
- ✅ Atomic transaction-based registration (prevents race conditions)
- ✅ Real-time seat availability checks
- ✅ Unique registration codes (EVT-YYYY-XXXXXX format)
- ✅ Ticket category selection with remaining seat display
- ✅ Registration window validation (start/end dates)
- ✅ **End-date fix:** Dates with 00:00:00 treated as valid through 23:59:59

### Module 6: Email Confirmations
- ✅ Automated confirmation emails with event details
- ✅ QR code generation for check-in
- ✅ Nodemailer with SMTP support
- ✅ Ethereal fallback for development (no SMTP config needed)

### Module 7: Dashboard & Analytics
- ✅ Organization dashboard with KPI cards
- ✅ Event-specific analytics with Recharts visualizations
- ✅ Registrations over time graph
- ✅ Ticket category utilization tracking
- ✅ Participant filtering and search

### Module 8: Participant Management
- ✅ View all registrations with filters (search, date range, ticket category)
- ✅ Export registrations to CSV with all custom field data
- ✅ Participant detail modal with dynamic form responses
- ✅ Registration timeline visualization

### Module 9: Public Event Pages
- ✅ SEO-friendly public event pages with custom slugs
- ✅ Rendered landing pages with organization branding
- ✅ Dynamic registration forms with file upload support
- ✅ Real-time seat availability display
- ✅ Registration status banners (open/closed/full)
- ✅ Responsive mobile design

### Module 10: Platform Admin Panel (Bonus)
- ✅ Separate admin login at `/admin/login` with role verification
- ✅ Platform-wide KPIs (organizations, events, registrations)
- ✅ **Organizations management:** Activate/deactivate accounts
- ✅ **Event moderation:** Take down/restore events globally
- ✅ Deactivated orgs blocked from login
- ✅ Taken-down events blocked on public pages
- ✅ Clean "Platform Admin" link on login page

### Module 11: Infrastructure & Production Readiness
- ✅ **Neon cold-start resilience:** `withDbRetry` helper for P1001 connection errors
- ✅ **Vercel-safe uploads:** Filesystem in dev, base64 data URI fallback for serverless
- ✅ Error boundary handling on all pages
- ✅ API response standardization with error details
- ✅ Security: Input validation, SQL injection prevention, XSS protection
- ✅ Performance: Server components, streaming, optimized queries

## 🎁 Bonus Features

- ✅ Advanced filtering and search across all tables
- ✅ Real-time chart visualizations with Recharts
- ✅ CSV export with comprehensive data
- ✅ Photo gallery support with multiple images
- ✅ Custom HTML sections in landing pages
- ✅ Mobile-responsive design throughout
- ✅ Toast notifications for user actions
- ✅ Keyboard shortcuts and accessibility (ARIA labels)

## 📝 Explicit Assumptions

### Ticketing Model
- **Free tickets only:** No payment processing implemented. All tickets are free admission.
- Future enhancement: Integrate Stripe/Razorpay for paid ticketing.

### Email Delivery
- **Ethereal fallback:** If `SMTP_*` env variables are empty, the system automatically uses Ethereal (fake SMTP) for development.
- In production, configure real SMTP (Gmail, SendGrid, Resend, etc.) for actual email delivery.

### File Uploads
- **Local storage in dev:** Files saved to `public/uploads/` during local development.
- **Vercel fallback:** On serverless platforms (Vercel), files are base64-encoded as data URIs (no external storage needed).
- **2MB limit:** Files restricted to 2MB for Vercel compatibility.
- Future enhancement: Use AWS S3, Cloudinary, or Vercel Blob for production file storage.

### Database Cold Start
- **Neon scale-to-zero:** Free Neon databases pause after inactivity. First request may be slow (~2-5 seconds).
- **Automatic retry:** `withDbRetry` helper retries P1001 connection errors once after 1.5s.
- For high-traffic production: Use Neon Pro or dedicated PostgreSQL instance.

### Capacity Management
- **Optimistic UI:** Dashboard shows real-time capacity, but final validation happens server-side in transaction.
- **Race condition prevention:** Prisma transactions with atomic increments ensure no overbooking.

### Registration Dates
- **Midnight handling:** If `regEndDate` is set to `YYYY-MM-DD 00:00:00`, it's treated as valid through `23:59:59` of that day.
- Allows same-day event registrations without timezone confusion.

## 🐛 Known Issues

### Minor Issues
- **Email delay:** Confirmation emails sent asynchronously (non-blocking). Extreme failures won't prevent registration success.
- **File size limit:** 2MB upload limit for Vercel compatibility. Larger files rejected.
- **No image optimization:** Uploaded images not automatically resized. Use pre-optimized images.

### Future Enhancements
- WebSocket real-time updates for dashboard
- Multi-language support (i18n)
- Event cloning/templates
- Bulk participant import via CSV
- Check-in app with QR scanner
- Payment gateway integration
- Email template customization
- Advanced reporting and insights

## 🧪 Testing

### Manual Testing Checklist

**Organization Flow:**
- [ ] Sign up new organization
- [ ] Login and logout
- [ ] Create draft event
- [ ] Add ticket categories
- [ ] Build registration form
- [ ] Customize landing page
- [ ] Publish event
- [ ] View public event page
- [ ] Submit registration
- [ ] Check email confirmation
- [ ] View dashboard analytics
- [ ] Export CSV
- [ ] Close registrations
- [ ] Cancel event

**Admin Flow:**
- [ ] Login as admin
- [ ] View platform KPIs
- [ ] Deactivate an organization
- [ ] Verify org cannot login
- [ ] Reactivate organization
- [ ] Take down an event
- [ ] Verify event blocked on public page
- [ ] Restore event

### Test Credentials

**Organization Account:**
```
Email: demo@novatech.org
Password: Demo@1234
```

**Platform Admin:**
```
Email: admin@eventcraft.io
Password: Admin@1234
```

## 📦 Build & Deploy

### Production Build

```bash
npm run build
```

Runs TypeScript compilation and Next.js optimized build.

### Type Check

```bash
npx tsc --noEmit
```

Verifies TypeScript types across the entire codebase.

### Deployment (Vercel)

1. Push code to GitHub
2. Connect repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

**Important:** Set `DATABASE_URL` and `DATABASE_URL_UNPOOLED` in Vercel environment variables.

## 🔒 Security Considerations

- **Passwords:** Hashed with bcrypt (10 salt rounds)
- **JWT tokens:** HTTP-only cookies prevent XSS attacks
- **Input validation:** Zod schemas on all API endpoints
- **SQL injection:** Prisma parameterized queries
- **File uploads:** Type and size validation, sanitized filenames
- **Rate limiting:** Add rate limiting middleware for production (not included in starter)
- **CORS:** Configured for same-origin requests

## 📄 License

MIT License - feel free to use this project for learning, portfolio, or commercial purposes.

## 🤝 Contributing

This is an assessment project, but feedback and suggestions are welcome! Open an issue or submit a pull request.

## 📧 Support

For questions or issues:
- Check the seed data for test credentials
- Review `.env.example` for required variables
- Inspect browser console and server logs for errors
- Verify database connection with `npx prisma studio`

---

**Built with ❤️ using Next.js, TypeScript, and PostgreSQL**
