# Quick Start Guide

## For Frontend Developers

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
BACKEND_URL="http://localhost:8080"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Start Development Server
```bash
npm run dev
```

Frontend runs on: http://localhost:3000

**Important:** Backend must be running on port 8080 first!

---

## For Backend Developers

### What You Need to Implement

See `BACKEND_API_SPEC.md` for complete specification.

**Quick checklist:**
- [ ] 4 auth endpoints (signup, login, logout, /me)
- [ ] 1 dashboard endpoint
- [ ] 7 events management endpoints
- [ ] 4 public endpoints (event page, registration, confirmation, upload)
- [ ] 3 admin endpoints

### Testing Your Endpoints

**1. Test auth:**
```bash
# Signup
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Org","email":"test@example.com","phone":"1234567890","password":"Test@1234"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test@1234"}' \
  -c cookies.txt

# Get current user
curl http://localhost:8080/api/auth/me -b cookies.txt
```

**2. Test with frontend:**
```bash
# Start backend on :8080
# Start frontend on :3000
# Visit http://localhost:3000/signup
# Try creating account
```

---

## Common Issues

**"Failed to connect to backend"**
- Check backend is running: `curl http://localhost:8080/api/auth/me`
- Verify `BACKEND_URL` in `.env`

**CORS errors**
- Backend must allow `http://localhost:3000` origin
- Configure in Spring Boot `@CrossOrigin` annotation

**Build fails**
```bash
rm -rf .next
npm run build
```

---

## Deployment

**Frontend (Vercel):**
1. Push to GitHub
2. Connect to Vercel
3. Set `BACKEND_URL` environment variable

**Backend (Render):**
1. Deploy Spring Boot JAR
2. Set environment variables
3. Update `cors.allowed-origins`

---

**Need Help?** See `README.md` for full documentation.
