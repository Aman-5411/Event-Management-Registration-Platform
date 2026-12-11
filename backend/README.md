# EventCraft Backend - Spring Boot

Production-ready Spring Boot backend for the EventCraft event management platform.

## Tech Stack

- **Java 17**
- **Spring Boot 3.5.1**
- **PostgreSQL** (Neon database)
- **JWT Authentication** (HS256)
- **Maven**

## Prerequisites

- Java 17 or higher
- Maven 3.9+
- PostgreSQL database (Neon recommended)

## Setup

1. **Install dependencies:**
   ```bash
   mvn clean install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database credentials and secrets.

3. **Run locally:**
   ```bash
   mvn spring-boot:run
   ```
   
   Backend will start on `http://localhost:8080`

4. **Build JAR:**
   ```bash
   mvn clean package -DskipTests
   ```

## Environment Variables

Required environment variables:

- `SPRING_DATASOURCE_URL` - PostgreSQL connection string
- `SPRING_DATASOURCE_USERNAME` - Database username
- `SPRING_DATASOURCE_PASSWORD` - Database password
- `JWT_SECRET` - Secret key for JWT tokens (256-bit)
- `APP_URL` - Frontend URL for CORS
- `CORS_ALLOWED_ORIGINS` - Comma-separated list of allowed origins
- `MAIL_*` - SMTP configuration for email notifications

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Dashboard
- `GET /api/dashboard` - Organization dashboard

### Events
- `GET /api/events` - List events
- `POST /api/events` - Create event
- `GET /api/events/{id}` - Get event details
- `PATCH /api/events/{id}` - Update event
- `DELETE /api/events/{id}` - Delete event
- `GET /api/events/{id}/registrations` - List registrations
- `GET /api/events/{id}/export` - Export CSV

### Public
- `GET /api/public/events/{slug}` - Public event page
- `POST /api/public/events/{slug}/register` - Register for event
- `GET /api/public/registrations/{code}` - Get registration details
- `POST /api/public/upload` - Upload file (public)

### Admin
- `GET /api/admin/dashboard` - Admin dashboard
- `PATCH /api/admin/organizations/{id}` - Update organization status
- `PATCH /api/admin/events/{id}` - Take down/restore event

### Uploads
- `POST /api/upload` - Upload file (authenticated)

### Health
- `GET /api/health` - Health check

## Default Accounts

After seeding, two accounts are available:

**Demo Organization:**
- Email: `demo@novatech.org`
- Password: `Demo@1234`

**Admin:**
- Email: `admin@eventcraft.io`
- Password: `Admin@1234`

## Docker Deployment

Build Docker image:
```bash
docker build -t eventcraft-backend .
```

Run container:
```bash
docker run -p 8080:8080 --env-file .env eventcraft-backend
```

## Render Deployment

1. Create new Web Service on Render
2. Connect your repository
3. Set build command: `mvn clean package -DskipTests`
4. Set start command: `java -jar target/event-backend-1.0.0.jar`
5. Add environment variables from `.env.example`

## Database Schema

Tables created automatically via Hibernate:
- `organizations` - User accounts
- `events` - Event records
- `ticket_categories` - Ticket tiers
- `registrations` - Participant registrations

## Features

- JWT cookie-based authentication
- Atomic seat reservation for registrations
- CSV export with UTF-8 BOM
- Base64 file uploads (stateless)
- Async email notifications
- Admin dashboard
- Multi-tenant event isolation
- Idempotent data seeding

## License

MIT
