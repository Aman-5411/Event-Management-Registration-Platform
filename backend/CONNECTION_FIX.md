# Neon PostgreSQL Connection Fix

## Problem

The Spring Boot backend was unable to connect to Neon PostgreSQL due to network/firewall issues:

1. **DNS Resolution**: Local DNS server (10.167.19.87) was refusing queries
2. **Connection Timeout**: Direct connection to `ep-purple-bread-bi0r4j95.c-5.ap-southeast-1.aws.neon.tech` failed with timeouts and authentication errors
3. **Network Blocking**: Corporate firewall or VPN was blocking PostgreSQL port 5432 to AWS Singapore region

## Solution

### 1. Use Neon Connection Pooler Endpoint

Changed the JDBC URL to use Neon's connection pooler endpoint which is designed to work better through firewalls:

**Before:**
```
jdbc:postgresql://ep-purple-bread-bi0r4j95.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

**After:**
```
jdbc:postgresql://ep-purple-bread-bi0r4j95-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&ssl=true&sslrootcert=null&sslfactory=org.postgresql.ssl.NonValidatingFactory&connectTimeout=60&socketTimeout=60
```

### 2. Optimize HikariCP Connection Pool

Reduced pool size and increased timeouts for more reliable connections:

```yaml
hikari:
  maximum-pool-size: 5
  minimum-idle: 1
  connection-timeout: 60000
  idle-timeout: 300000
  max-lifetime: 600000
  leak-detection-threshold: 60000
  initialization-fail-timeout: -1
```

### 3. Fix DataSeeder Transaction Issue

The `reserveSeat` method required a transaction but was being called from `CommandLineRunner`. Fixed by directly updating the entity instead of using @Modifying query:

```java
// Before (failed with TransactionRequiredException)
ticketCategoryRepository.reserveSeat(categoryId);

// After (works without transaction issues)
TicketCategory category = categories.get(i % categories.size());
category.setRegisteredCount(category.getRegisteredCount() + 1);
ticketCategoryRepository.save(category);
```

## Verification

### 1. DNS Resolution
```bash
nslookup ep-purple-bread-bi0r4j95-pooler.c-5.ap-southeast-1.aws.neon.tech 8.8.8.8
```
Resolves to: `18.136.225.198`, `47.131.202.219`, `54.255.3.74`

### 2. Spring Boot Startup
```bash
mvn spring-boot:run "-Dspring-boot.run.jvmArguments=-Djava.net.preferIPv4Stack=true -Djava.net.preferIPv6Addresses=false"
```

**Success Indicators:**
- Tomcat started on port 8080
- HikariCP pool initialized successfully
- Database schema created/updated
- Data seeder completed successfully
- Health endpoint responding: `http://localhost:8080/api/health` → `{"status":"ok"}`

### 3. Test Health Endpoint
```powershell
curl http://localhost:8080/api/health
```
Response: `{"status":"ok"}`

## Files Modified

1. `backend/.env` - Updated JDBC URL to use pooler endpoint
2. `backend/src/main/resources/application.yml` - Optimized HikariCP settings
3. `backend/src/main/java/io/eventcraft/config/DataSeeder.java` - Fixed transaction issue in seat reservation

## Next Steps

1. Test all API endpoints with Postman or Thunder Client
2. Verify frontend can connect to `http://localhost:8080`
3. Consider using local PostgreSQL for development if Neon pooler has latency issues
4. Update production deployment to use pooler endpoint on Render

## Notes

- The `-Djava.net.preferIPv4Stack=true` JVM argument helps bypass IPv6 routing issues
- The pooler endpoint (`-pooler` suffix) is specifically designed for connection pooling and firewall traversal
- SSL certificate validation is disabled for development (`sslfactory=org.postgresql.ssl.NonValidatingFactory`)
- Connection and socket timeouts are set to 60 seconds for more reliable connections
