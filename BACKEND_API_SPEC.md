# Backend API Specification for Spring Boot

This document lists all API endpoints that the Spring Boot backend must implement for the Next.js frontend to work correctly.

## Authentication & Cookies

**Cookie Name:** `auth-token`  
**Cookie Configuration:**
- `httpOnly: true`
- `secure: true` (in production)
- `sameSite: Lax`
- `maxAge: 7 days`
- `path: /`

**JWT Payload:**
```json
{
  "userId": "string (cuid)",
  "email": "string",
  "role": "ORG | ADMIN"
}
```

---

## 📋 API Endpoints

### **1. Authentication**

#### **POST /api/auth/signup**
Create new organization account.

**Request Body:**
```json
{
  "name": "string (min 2 chars)",
  "email": "string (email format)",
  "phone": "string (min 10 chars)",
  "password": "string (min 6 chars)",
  "description": "string (optional)",
  "logoUrl": "string (optional, data URI or URL)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "cm123abc",
      "name": "NovaTech Solutions",
      "email": "demo@novatech.org",
      "phone": "+1-555-0123",
      "logoUrl": null,
      "description": "Tech events organizer",
      "role": "ORG",
      "isActive": true,
      "createdAt": "2026-12-10T10:00:00Z"
    }
  },
  "message": "Account created successfully"
}
```

**Set Cookie:** `auth-token=<JWT>`

**Error Response (400):**
```json
{
  "success": false,
  "error": "Email already registered",
  "details": {
    "email": ["Email already in use"]
  }
}
```

---

#### **POST /api/auth/login**
Login to existing account.

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "cm123abc",
      "name": "NovaTech Solutions",
      "email": "demo@novatech.org",
      "phone": "+1-555-0123",
      "logoUrl": null,
      "description": "Tech events",
      "role": "ORG",
      "isActive": true,
      "createdAt": "2026-12-10T10:00:00Z"
    }
  },
  "message": "Login successful"
}
```

**Set Cookie:** `auth-token=<JWT>`

**Error Response (401):**
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

**Error Response (403) - Deactivated Account:**
```json
{
  "success": false,
  "error": "Account is deactivated"
}
```

---

#### **POST /api/auth/logout**
Logout current user.

**Headers:** `Cookie: auth-token=<JWT>`

**Success Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Logged out successfully"
}
```

**Clear Cookie:** `auth-token`

---

#### **GET /api/auth/me**
Get current authenticated user.

**Headers:** `Cookie: auth-token=<JWT>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "cm123abc",
      "name": "NovaTech Solutions",
      "email": "demo@novatech.org",
      "phone": "+1-555-0123",
      "logoUrl": null,
      "description": "Tech events",
      "role": "ORG",
      "isActive": true,
      "createdAt": "2026-12-10T10:00:00Z",
      "updatedAt": "2026-12-10T12:00:00Z"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "error": "Not authenticated"
}
```

**Error Response (403) - Deactivated:**
```json
{
  "success": false,
  "error": "Account is deactivated"
}
```

---

### **2. Dashboard**

#### **GET /api/dashboard**
Get organization dashboard data (KPIs, events, recent registrations).

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires `ORG` or `ADMIN` role

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "organization": {
      "id": "cm123abc",
      "name": "NovaTech Solutions",
      "email": "demo@novatech.org",
      "phone": "+1-555-0123",
      "logoUrl": null,
      "role": "ORG"
    },
    "kpis": {
      "totalEvents": 5,
      "activeEvents": 2,
      "totalRegistrations": 123,
      "avgRegistrationsPerEvent": 25
    },
    "upcomingEvents": [
      {
        "id": "ev123",
        "name": "NovaTech Summit 2026",
        "slug": "novatech-summit-2026",
        "status": "PUBLISHED",
        "eventDate": "2026-03-15T00:00:00Z",
        "maxCapacity": 500,
        "createdAt": "2026-01-01T00:00:00Z",
        "_count": {
          "registrations": 123
        }
      }
    ],
    "pastEvents": [
      {
        "id": "ev124",
        "name": "Winter Code Jam 2025",
        "slug": "winter-code-jam-2025",
        "status": "CLOSED",
        "eventDate": "2025-12-15T00:00:00Z",
        "maxCapacity": 100,
        "createdAt": "2025-11-01T00:00:00Z",
        "_count": {
          "registrations": 95
        }
      }
    ],
    "recentRegistrations": [
      {
        "id": "reg123",
        "registrationCode": "EVT-2026-A7K9P2",
        "participantName": "Alice Johnson",
        "participantEmail": "alice@example.com",
        "participantPhone": "+1-555-1001",
        "createdAt": "2026-12-10T10:30:00Z",
        "event": {
          "name": "NovaTech Summit 2026",
          "slug": "novatech-summit-2026"
        },
        "ticketCategory": {
          "name": "General Admission"
        }
      }
    ]
  }
}
```

---

### **3. Events Management**

#### **GET /api/events**
List all events for the authenticated organization.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires `ORG` or `ADMIN` role

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "ev123",
        "slug": "novatech-summit-2026",
        "name": "NovaTech Summit 2026",
        "description": "Annual tech conference",
        "category": "Technology Conference",
        "eventDate": "2026-03-15T00:00:00Z",
        "startTime": "09:00",
        "endTime": "18:00",
        "mode": "OFFLINE",
        "venue": "Grand Convention Center, San Francisco",
        "organizerName": "NovaTech Solutions",
        "contactEmail": "events@novatech.org",
        "contactPhone": "+1-555-0123",
        "bannerUrl": "/uploads/banner.jpg",
        "logoUrl": "/uploads/logo.png",
        "promoVideoUrl": "https://youtube.com/...",
        "galleryUrls": ["/uploads/g1.jpg", "/uploads/g2.jpg"],
        "maxCapacity": 500,
        "regStartDate": "2026-01-01T00:00:00Z",
        "regEndDate": "2026-03-10T23:59:59Z",
        "status": "PUBLISHED",
        "landingConfig": { ... },
        "formSchema": [ ... ],
        "createdAt": "2026-01-01T00:00:00Z",
        "updatedAt": "2026-01-05T12:00:00Z",
        "ticketCategories": [
          {
            "id": "tc123",
            "name": "General Admission",
            "description": "Standard access",
            "quantity": 300,
            "registeredCount": 123,
            "sortOrder": 0
          }
        ],
        "_count": {
          "registrations": 123
        }
      }
    ]
  }
}
```

---

#### **POST /api/events**
Create new event.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires `ORG` or `ADMIN` role

**Request Body:**
```json
{
  "name": "NovaTech Summit 2026",
  "description": "Annual technology conference...",
  "category": "Technology Conference",
  "eventDate": "2026-03-15",
  "startTime": "09:00",
  "endTime": "18:00",
  "mode": "OFFLINE",
  "venue": "Grand Convention Center, San Francisco",
  "organizerName": "NovaTech Solutions",
  "contactEmail": "events@novatech.org",
  "contactPhone": "+1-555-0123",
  "maxCapacity": 500,
  "regStartDate": "2026-01-01",
  "regEndDate": "2026-03-10",
  "bannerUrl": "/uploads/banner.jpg",
  "logoUrl": "/uploads/logo.png",
  "promoVideoUrl": "https://youtube.com/...",
  "galleryUrls": ["/uploads/g1.jpg"],
  "ticketCategories": [
    {
      "name": "General Admission",
      "description": "Standard access",
      "quantity": 300
    },
    {
      "name": "VIP",
      "description": "Premium access",
      "quantity": 50
    }
  ],
  "status": "DRAFT"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "event": {
      "id": "ev123",
      "slug": "novatech-summit-2026",
      "name": "NovaTech Summit 2026",
      ... (full event object with ticketCategories),
      "landingConfig": { ... },  // Auto-generated default
      "formSchema": [ ... ]       // Auto-generated default
    }
  },
  "message": "Event saved as draft successfully"
}
```

**Validation Rules:**
- `name`: min 3 chars
- `description`: min 10 chars
- `maxCapacity`: must be >= sum of all ticket quantities
- `bannerUrl`, `logoUrl`: must be empty, relative path (`/uploads/...`), `http://`, `https://`, or `data:image/`
- `ticketCategories`: at least 1 required

**Auto-Generate Defaults:**
- `landingConfig`: 3 sections (About, Venue, Contact)
- `formSchema`: 3 fields (Name, Email, Phone)

---

#### **GET /api/events/:id**
Get event details by ID.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires ownership (organizationId === userId) or ADMIN role

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "event": {
      "id": "ev123",
      ... (full event object),
      "organization": {
        "id": "cm123abc",
        "name": "NovaTech Solutions",
        "email": "demo@novatech.org"
      },
      "ticketCategories": [ ... ],
      "_count": {
        "registrations": 123
      }
    }
  }
}
```

**Error Response (403):**
```json
{
  "success": false,
  "error": "Access denied"
}
```

---

#### **PATCH /api/events/:id**
Update event.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires ownership or ADMIN role

**Request Body** (all fields optional):
```json
{
  "name": "Updated Event Name",
  "status": "PUBLISHED",
  "landingConfig": { ... },
  "formSchema": [ ... ],
  "ticketCategories": [
    {
      "name": "General",
      "description": "Updated description",
      "quantity": 350,
      "sortOrder": 0
    }
  ]
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "event": { ... }
  },
  "message": "Event updated successfully"
}
```

---

#### **DELETE /api/events/:id**
Delete event (cascade deletes ticket categories and registrations).

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires ownership or ADMIN role

**Success Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Event deleted successfully"
}
```

---

#### **GET /api/events/:id/registrations**
Get all registrations for an event.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires ownership or ADMIN role

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "registrations": [
      {
        "id": "reg123",
        "registrationCode": "EVT-2026-A7K9P2",
        "participantName": "Alice Johnson",
        "participantEmail": "alice@example.com",
        "participantPhone": "+1-555-1001",
        "responses": {
          "name": "Alice Johnson",
          "email": "alice@example.com",
          "phone": "+1-555-1001",
          "organization": "Tech Corp",
          "interests": ["AI & Machine Learning"]
        },
        "eventId": "ev123",
        "ticketCategoryId": "tc123",
        "createdAt": "2026-12-10T10:30:00Z",
        "ticketCategory": {
          "id": "tc123",
          "name": "General Admission",
          "description": "Standard access"
        }
      }
    ]
  }
}
```

---

#### **GET /api/events/:id/export**
Export registrations as CSV.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires ownership or ADMIN role

**Success Response (200):**
- `Content-Type: text/csv; charset=utf-8`
- `Content-Disposition: attachment; filename="registrations-novatech-summit-2026-2026-12-10.csv"`
- Body: UTF-8 BOM + CSV content

**CSV Format:**
```csv
Registration ID,Registration Code,Participant Name,Participant Email,Participant Phone,Ticket Category,Registered At,Organization,Interests
reg123,EVT-2026-A7K9P2,Alice Johnson,alice@example.com,+1-555-1001,General Admission,"Dec 10, 2026, 10:30 AM",Tech Corp,"AI & Machine Learning; Cloud Computing"
```

**CSV Escaping Rules:**
- Wrap values containing `,`, `"`, or `\n` in quotes
- Escape quotes as `""`
- Arrays: join with `; ` separator
- Include UTF-8 BOM (`\uFEFF`) for Excel compatibility

---

### **4. Public Endpoints (Unauthenticated)**

#### **GET /api/public/events/:slug**
Get public event details by slug.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "event": {
      "id": "ev123",
      "slug": "novatech-summit-2026",
      "name": "NovaTech Summit 2026",
      ... (all event fields),
      "organization": {
        "id": "cm123abc",
        "name": "NovaTech Solutions",
        "email": "demo@novatech.org",
        "isActive": true
      },
      "ticketCategories": [
        {
          "id": "tc123",
          "name": "General Admission",
          "description": "Standard access",
          "quantity": 300,
          "registeredCount": 123,
          "sortOrder": 0,
          "remainingSeats": 177
        }
      ],
      "remainingCapacity": 227,
      "totalRegistrations": 273,
      "registrationOpen": true,
      "landingConfig": { ... },  // Auto-generated if null
      "formSchema": [ ... ],      // Auto-generated if null
      "_count": {
        "registrations": 273
      }
    }
  }
}
```

**Blocking Rules:**
- Block if `organization.isActive === false` (403)
- Block if `status` is `DRAFT`, `CANCELLED`, or `TAKEN_DOWN` (403)

**Registration Open Logic:**
```javascript
const now = new Date();
const regEndDate = new Date(event.regEndDate);

// If regEndDate is at midnight, treat as valid through 23:59:59 of that day
if (regEndDate.getHours() === 0 && regEndDate.getMinutes() === 0 && regEndDate.getSeconds() === 0) {
  regEndDate.setHours(23, 59, 59, 999);
}

const regOpen = now >= new Date(event.regStartDate) && now <= regEndDate;
const hasSeats = remainingCapacity > 0 && ticketCategories.some(cat => cat.remainingSeats > 0);
const registrationOpen = event.status === 'PUBLISHED' && regOpen && hasSeats;
```

---

#### **POST /api/public/events/:slug/register**
Submit registration (atomic transaction).

**Request Body:**
```json
{
  "ticketCategoryId": "tc123",
  "participantName": "Alice Johnson",
  "participantEmail": "alice@example.com",
  "participantPhone": "+1-555-1001",
  "responses": {
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phone": "+1-555-1001",
    "organization": "Tech Corp",
    "interests": ["AI & Machine Learning"]
  }
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "registrationId": "reg123",
    "registrationCode": "EVT-2026-A7K9P2",
    "confirmationUrl": "/event/novatech-summit-2026/confirmation/EVT-2026-A7K9P2"
  },
  "message": "Registration successful! Check your email for confirmation."
}
```

**Error Response (400) - Sold Out:**
```json
{
  "success": false,
  "error": "Selected ticket category just sold out. Please try another category."
}
```

**Validation:**
- Verify event status === 'PUBLISHED'
- Verify organization.isActive === true
- Verify registration window (with midnight fix)
- Verify event capacity available
- Verify ticket category capacity available
- Validate all form fields per `formSchema`

**Atomic Seat Reservation:**
```sql
-- Step 1: Reserve seat atomically
UPDATE ticket_categories
SET registered_count = registered_count + 1
WHERE id = :ticketCategoryId
  AND registered_count < quantity;

-- Check if update succeeded (rowCount === 1)
-- If rowCount === 0, seat was taken by another request

-- Step 2: Create registration
INSERT INTO registrations (...) VALUES (...);

-- Step 3: Send confirmation email asynchronously (non-blocking)
```

**Registration Code Format:**
- `EVT-{YEAR}-{6-CHAR-ALPHANUMERIC}`
- Use chars: `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (exclude similar chars: I, O, 0, 1, L)
- Retry up to 10 times if collision

**Email Confirmation:**
- Send email asynchronously (don't block registration)
- Include: Event details, QR code, registration code
- QR code payload: `{FRONTEND_URL}/event/{slug}/confirmation/{code}`

---

#### **GET /api/public/registrations/:code**
Get registration confirmation details.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "registration": {
      "id": "reg123",
      "registrationCode": "EVT-2026-A7K9P2",
      "participantName": "Alice Johnson",
      "participantEmail": "alice@example.com",
      "participantPhone": "+1-555-1001",
      "responses": { ... },
      "createdAt": "2026-12-10T10:30:00Z",
      "event": {
        "id": "ev123",
        "slug": "novatech-summit-2026",
        "name": "NovaTech Summit 2026",
        "description": "Annual tech conference",
        "eventDate": "2026-03-15T00:00:00Z",
        "startTime": "09:00",
        "endTime": "18:00",
        "mode": "OFFLINE",
        "venue": "Grand Convention Center",
        "bannerUrl": "/uploads/banner.jpg",
        "logoUrl": "/uploads/logo.png",
        "organizerName": "NovaTech Solutions",
        "contactEmail": "events@novatech.org",
        "contactPhone": "+1-555-0123",
        "formSchema": [ ... ]
      },
      "ticketCategory": {
        "id": "tc123",
        "name": "General Admission",
        "description": "Standard access"
      }
    }
  }
}
```

---

#### **POST /api/public/upload**
Upload file (image or PDF).

**Request:** `multipart/form-data`
- Field name: `file`
- Max size: 2MB
- Allowed types: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "url": "/uploads/1733821234-a7k9p2.jpg",
    "filename": "1733821234-a7k9p2.jpg",
    "size": 1234567,
    "type": "image/jpeg"
  },
  "message": "File uploaded successfully"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "File size exceeds 2MB limit"
}
```

**Filename Format:** `{timestamp}-{random}.{extension}`

---

### **5. Admin Endpoints**

#### **GET /api/admin/dashboard**
Get platform-wide admin dashboard.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires `ADMIN` role

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "kpis": {
      "totalOrganizations": 25,
      "activeOrganizations": 23,
      "totalEvents": 150,
      "totalRegistrations": 5000
    },
    "organizations": [
      {
        "id": "cm123abc",
        "name": "NovaTech Solutions",
        "email": "demo@novatech.org",
        "phone": "+1-555-0123",
        "isActive": true,
        "createdAt": "2026-01-01T00:00:00Z",
        "_count": {
          "events": 5
        }
      }
    ],
    "events": [
      {
        "id": "ev123",
        "name": "NovaTech Summit 2026",
        "slug": "novatech-summit-2026",
        "status": "PUBLISHED",
        "eventDate": "2026-03-15T00:00:00Z",
        "createdAt": "2026-01-01T00:00:00Z",
        "organization": {
          "name": "NovaTech Solutions",
          "email": "demo@novatech.org"
        },
        "_count": {
          "registrations": 123
        }
      }
    ]
  }
}
```

---

#### **PATCH /api/admin/organizations/:id**
Activate or deactivate organization.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires `ADMIN` role

**Request Body:**
```json
{
  "isActive": false
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "organization": {
      "id": "cm123abc",
      "name": "NovaTech Solutions",
      "email": "demo@novatech.org",
      "isActive": false,
      "_count": {
        "events": 5
      }
    }
  },
  "message": "Organization deactivated successfully"
}
```

**Effect:**
- Deactivated orgs blocked from login (401)
- Deactivated orgs blocked from `/api/auth/me` (403)
- Public event pages blocked if org inactive (403)

---

#### **PATCH /api/admin/events/:id**
Take down or restore event.

**Headers:** `Cookie: auth-token=<JWT>`  
**Auth:** Requires `ADMIN` role

**Request Body:**
```json
{
  "status": "TAKEN_DOWN"
}
```

**Allowed values:** `TAKEN_DOWN`, `PUBLISHED`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "event": {
      "id": "ev123",
      "name": "NovaTech Summit 2026",
      "slug": "novatech-summit-2026",
      "status": "TAKEN_DOWN"
    }
  },
  "message": "Event taken down successfully"
}
```

**Effect:**
- Public event page blocked if status is `TAKEN_DOWN` (403)

---

## 🔐 Security Notes

1. **Password Hashing:** Use BCrypt with 10 salt rounds
2. **JWT Secret:** Use strong random secret (32+ bytes)
3. **CORS:** Configure to allow `http://localhost:3000` (dev) and `https://your-frontend.vercel.app` (prod)
4. **Cookie Security:** 
   - `httpOnly: true` (no JavaScript access)
   - `secure: true` (HTTPS-only in prod)
   - `sameSite: Lax` (CSRF protection)
5. **Input Validation:** Validate all inputs server-side (don't trust client)
6. **SQL Injection:** Use parameterized queries (JPA handles this)
7. **File Upload:** Validate file type, size, and sanitize filenames

---

## 📊 Database Schema

Refer to the original Prisma schema for the complete database structure. Key tables:
- `organizations` - User accounts (ORG and ADMIN roles)
- `events` - Event records with JSON `landing_config` and `form_schema`
- `ticket_categories` - Seat capacity tracking with atomic `registered_count`
- `registrations` - Participant registrations with dynamic `responses` JSON

---

## 🧪 Testing Checklist

- [ ] Authentication: Signup, login, logout, /me endpoint
- [ ] Dashboard: KPIs load correctly
- [ ] Events: CRUD operations work
- [ ] Public event page: Renders correctly, respects status checks
- [ ] Registration: Atomic seat reservation prevents overbooking
- [ ] CSV export: Downloads with correct formatting and UTF-8 BOM
- [ ] File upload: Accepts images/PDFs, rejects oversized files
- [ ] Admin: Deactivate org blocks access, take down event blocks public page
- [ ] Email: Confirmation emails sent asynchronously

---

**Questions?** Refer to the Next.js frontend code for expected request/response formats.
