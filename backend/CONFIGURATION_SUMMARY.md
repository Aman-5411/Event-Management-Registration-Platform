# Spring Boot Backend Configuration Summary

## Current Status: ✅ Ready to Start

**Port**: 8080 (FREE - ready for manual startup)  
**Database**: Neon PostgreSQL (pooler endpoint configured)  
**Build**: SUCCESS (verified)

## Startup Command

```bash
cd backend
mvn spring-boot:run "-Dspring-boot.run.jvmArguments=-Djava.net.preferIPv4Stack=true -Djava.net.preferIPv6Addresses=false"
```

## Recent Fixes Applied

### 1. ✅ HikariCP Transaction Isolation Fix (Latest)

**Problem**: `Transaction isolation level -1 not supported`

**Solutions**:
- Added `transaction-isolation: TRANSACTION_READ_COMMITTED` to HikariCP config
- Added `prepareThreshold=0` to JDBC URL for PgBouncer compatibility
- Optimized connection pool timeouts for Neon serverless
- Removed explicit Hibernate dialect (auto-detection)

**Documentation**: `HIKARICP_TRANSACTION_ISOLATION_FIX.md`

### 2. ✅ VARCHAR to TEXT Migration

**Problem**: `ERROR: value too long for type character varying(255)`

**Solutions**:
- Changed JPA entities to use `@Column(columnDefinition = "TEXT")`
- Created idempotent database migration (`DatabaseMigration.java`)
- Migrated 8 columns: banner_url, logo_url, promo_video_url, venue, description
- Added GlobalExceptionHandler for consistent JSON error responses
- Fixed "Unexpected end of JSON input" in Next.js client

**Documentation**: `VARCHAR_TO_TEXT_FIX.md`

### 3. ✅ Neon PostgreSQL Connection Fix

**Problem**: DNS timeout, connection refused, authentication errors

**Solutions**:
- Switched to Neon connection pooler endpoint (`-pooler` suffix)
- Configured SSL with extended timeouts (60s)
- Optimized HikariCP for serverless database
- IPv4 stack preference for routing

**Documentation**: `CONNECTION_FIX.md`

## Configuration Files

### `backend/.env` (Local Development)
```env
SPRING_DATASOURCE_URL=jdbc:postgresql://ep-purple-bread-bi0r4j95-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&ssl=true&sslrootcert=null&sslfactory=org.postgresql.ssl.NonValidatingFactory&connectTimeout=60&socketTimeout=60&prepareThreshold=0
SPRING_DATASOURCE_USERNAME=neondb_owner
SPRING_DATASOURCE_PASSWORD=npg_Z1zOFqXL0VDu
JWT_SECRET=36ca010caba486b7a10a07c0e13abfddb1f2494067072b1e2026aa3e11913376
APP_URL=http://localhost:3000
CORS_ALLOWED_ORIGINS=http://localhost:3000
SMTP_FROM=noreply@eventcraft.io
```

**Key Parameters**:
- `prepareThreshold=0` - Disables prepared statements for PgBouncer
- `connectTimeout=60` - 60 second connection timeout
- `socketTimeout=60` - 60 second socket read timeout
- `sslmode=require` - Forces SSL encryption

### `backend/src/main/resources/application.yml`

**HikariCP Configuration**:
```yaml
hikari:
  maximum-pool-size: 5                                      # Small pool for serverless
  minimum-idle: 1                                           # Keep 1 warm connection
  connection-timeout: 60000                                 # 60s connection timeout
  idle-timeout: 120000                                      # 2min idle timeout
  max-lifetime: 300000                                      # 5min max lifetime
  keepalive-time: 30000                                     # 30s keepalive ping
  transaction-isolation: TRANSACTION_READ_COMMITTED         # Explicit isolation level
  leak-detection-threshold: 60000                           # 60s leak detection
  initialization-fail-timeout: -1                           # Continue on pool init failure
```

**JPA Configuration**:
```yaml
jpa:
  hibernate:
    ddl-auto: update              # Auto-update schema on startup
  show-sql: false                 # Hide SQL in logs (use DEBUG level)
  properties:
    hibernate:
      format_sql: true            # Pretty-print SQL
      jdbc:
        time_zone: UTC            # Store timestamps in UTC
```

## Demo Accounts

### Organization Account
- **Email**: `demo@novatech.org`
- **Password**: `Demo@1234`
- **Role**: ORG
- **Can**: Create/manage events, view registrations, export CSV

### Admin Account
- **Email**: `admin@eventcraft.io`
- **Password**: `Admin@1234`
- **Role**: ADMIN
- **Can**: View all organizations and events

## Sample Data

**Event**: NovaTech Summit 2026
- **Slug**: `novatech-summit-2026`
- **Status**: PUBLISHED
- **Registrations**: 5 sample participants
- **Ticket Categories**: 3 (General, Student, VIP)

## API Endpoints (Local)

### Public Endpoints (No Auth)
```
GET  /api/health                                      → {"status":"ok"}
POST /api/auth/signup                                 → Register organization
POST /api/auth/login                                  → Login
GET  /api/public/events/{slug}                        → Public event details
POST /api/public/events/{slug}/register               → Event registration
GET  /api/public/registrations/{code}                 → Registration details
```

### Protected Endpoints (Requires Auth)
```
GET  /api/dashboard                                   → Dashboard stats
GET  /api/events                                      → List user's events
POST /api/events                                      → Create event
GET  /api/events/{id}                                 → Event details
PUT  /api/events/{id}                                 → Update event
DELETE /api/events/{id}                               → Delete event
GET  /api/events/{id}/registrations                   → Event registrations
GET  /api/events/{id}/registrations/export            → Export CSV
POST /api/upload                                      → Upload file (base64)
```

### Admin Endpoints (Requires ADMIN role)
```
GET  /api/admin/organizations                         → List all organizations
GET  /api/admin/events                                → List all events
```

## Expected Startup Sequence

1. **Maven compilation** (5-10 seconds)
2. **Spring Boot initialization** (5 seconds)
3. **Database connection** (3-5 seconds)
   - HikariCP pool initialization
   - Connection to Neon pooler
   - Transaction isolation: READ_COMMITTED ✓
4. **Hibernate schema update** (5-10 seconds)
   - Auto-create/update tables
   - Apply column changes from entities
5. **Database migration** (5 seconds)
   - Check and migrate varchar → TEXT columns
   - Idempotent, runs every startup
6. **Data seeder** (2 seconds)
   - Create demo accounts if missing
   - Create sample event if missing
7. **Tomcat startup** (1 second)
   - Listen on port 8080
   - Security filters active

**Total**: ~25-30 seconds

## Success Indicators

✅ **Connection**: `HikariPool-1 - Start completed`  
✅ **Isolation**: `Isolation level: READ_COMMITTED` (not `-1`)  
✅ **Migration**: `Database migrations completed successfully!`  
✅ **Seeder**: `Data seed completed successfully!`  
✅ **Server**: `Tomcat started on port 8080 (http)`  
✅ **Application**: `Started EventBackendApplication in X seconds`  

## Common Issues & Solutions

### Issue 1: Port 8080 Already in Use
```bash
# Windows
Get-NetTCPConnection -LocalPort 8080 | Select-Object OwningProcess
Stop-Process -Id <PID> -Force
```

### Issue 2: Connection Timeout
- Check internet connection
- Verify Neon database is active (not suspended)
- Try direct endpoint (remove `-pooler`)

### Issue 3: Authentication Failed
- Check credentials in `backend/.env`
- Verify Neon database password hasn't rotated
- Check Neon dashboard for connection string

### Issue 4: Schema Migration Errors
- Check Neon dashboard for active connections
- Manually drop and recreate tables if needed
- Change `ddl-auto` from `update` to `create` temporarily

### Issue 5: Prepared Statement Errors
- Verify `prepareThreshold=0` in JDBC URL
- Check if using correct endpoint (`-pooler` suffix)
- Try increasing `connectTimeout` to 90 seconds

## Environment Variables for Production (Render)

When deploying to Render, set these environment variables:

```
SPRING_DATASOURCE_URL=jdbc:postgresql://ep-purple-bread-bi0r4j95-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&ssl=true&sslrootcert=null&sslfactory=org.postgresql.ssl.NonValidatingFactory&connectTimeout=60&socketTimeout=60&prepareThreshold=0
SPRING_DATASOURCE_USERNAME=neondb_owner
SPRING_DATASOURCE_PASSWORD=<your-password>
JWT_SECRET=<generate-new-secret>
APP_URL=https://your-frontend.vercel.app
CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app
SMTP_FROM=noreply@eventcraft.io
PORT=10000
```

## Health Check

After startup, verify:
```bash
curl http://localhost:8080/api/health
# Expected: {"status":"ok"}
```

## Logs to Monitor

```
INFO  HikariDataSource       : HikariPool-1 - Start completed
INFO  DatabaseMigration      : Database migrations completed successfully!
INFO  DataSeeder             : Data seed completed successfully!
INFO  TomcatWebServer        : Tomcat started on port 8080 (http)
INFO  EventBackendApplication: Started EventBackendApplication in X seconds
```

## Next Steps

1. Start Spring Boot in your terminal
2. Test health endpoint: `http://localhost:8080/api/health`
3. Test login with demo account
4. Test event creation with long description (> 255 chars)
5. Verify no transaction isolation errors
6. Check frontend can connect to backend

---

**Last Updated**: 2026-12-11  
**Configuration Version**: v3  
**All Fixes Applied**: ✅  
**Ready for Manual Startup**: ✅
