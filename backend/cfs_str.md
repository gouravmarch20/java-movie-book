Understood — no more questions. Here's the complete plan: every table, every API, and the step-wise build order. I've made the design decisions for you (pessimistic locking for seat booking, since that's the correct pattern and what the reference project intended).

---

**Implementation Plan — BookMyShow Backend (First Project)**

**Problem Statement:**
Build a movie ticket booking backend from scratch in Java Spring Boot + MySQL. A monolith with no authentication. Users can browse movies, find theatres and shows, view seat layouts, create a profile, and book/cancel tickets. The API must also let you create movies, theatres, and shows (so the system is usable without manually editing the database).

**Requirements (from our discussion):**
- Database: **MySQL**
- Include **create endpoints** for movies, theatres, shows (auto-generate seats on show creation)
- **Fresh project** from scratch, layered architecture inspired by the tutorial project
- **No login/logout/auth**, monolith
- First Spring Boot project — granular steps, concepts explained inline

**Background:**
The reference project (`BookMyShowBE`) uses a clean layered architecture: controller → service → repository → entity, with DTOs for request/response separation, bean validation, and a global exception handler. It had two bugs to avoid: (1) `ShowResponse` reported wrong available-seats count, (2) seat locking was missing its `@Lock` annotation so concurrent bookings could double-book. This plan fixes both. It also adds the create/seed endpoints the reference lacked, and auto-generates seat rows when a show is created.

---

## Database Schema — 7 Tables

```mermaid
erDiagram
    movies ||--o{ shows : "movie_id"
    theatres ||--o{ shows : "theatre_id"
    shows ||--o{ show_seats : "show_id"
    customers ||--o{ bookings : "customer_id"
    shows ||--o{ bookings : "show_id"
    bookings ||--o{ booking_seats : "booking_id"

    movies {
        BIGINT id PK
        VARCHAR title UK
        VARCHAR language
        VARCHAR genre
        INT duration_minutes
        VARCHAR certificate
        VARCHAR description
        VARCHAR poster_url
        VARCHAR trailer_url
        BOOLEAN active
    }
    theatres {
        BIGINT id PK
        VARCHAR name
        VARCHAR city
        VARCHAR address
    }
    shows {
        BIGINT id PK
        BIGINT movie_id FK
        BIGINT theatre_id FK
        DATETIME starts_at
        DATETIME ends_at
        DECIMAL ticket_price
        INT total_seats
        INT available_seats
        BOOLEAN active
        BIGINT version
    }
    show_seats {
        BIGINT id PK
        BIGINT show_id FK
        VARCHAR seat_label
        BOOLEAN reserved
    }
    customers {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR phone UK
    }
    bookings {
        BIGINT id PK
        BIGINT show_id FK
        BIGINT customer_id FK
        VARCHAR customer_name
        VARCHAR customer_email
        VARCHAR customer_phone
        DECIMAL total_amount
        DATETIME booked_at
        VARCHAR status
    }
    booking_seats {
        BIGINT booking_id FK
        VARCHAR seat_label
    }
```

### Table Details

**1. `movies`** — the films available to watch
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | PK, auto-increment |
| title | VARCHAR | unique constraint |
| language | VARCHAR | e.g. "Hindi", "English" |
| genre | VARCHAR | e.g. "Action", "Drama" |
| duration_minutes | INT | e.g. 148 |
| certificate | VARCHAR | e.g. "U/A", "A" |
| description | VARCHAR | movie synopsis |
| poster_url | VARCHAR | image link |
| trailer_url | VARCHAR | video link |
| active | BOOLEAN | default true; inactive movies hidden from listing |

**2. `theatres`** — cinema halls
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | PK, auto-increment |
| name | VARCHAR | e.g. "PVR Phoenix" |
| city | VARCHAR | e.g. "Mumbai" |
| address | VARCHAR | full address |

**3. `shows`** — a specific screening of a movie at a theatre
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | PK, auto-increment |
| movie_id | BIGINT | FK → movies.id, not null |
| theatre_id | BIGINT | FK → theatres.id, not null |
| starts_at | DATETIME | show start time |
| ends_at | DATETIME | show end time |
| ticket_price | DECIMAL | price per seat |
| total_seats | INT | capacity of this show |
| available_seats | INT | starts equal to total_seats, decremented on booking |
| active | BOOLEAN | default true |
| version | BIGINT | `@Version` — optimistic lock on the show row |

**4. `show_seats`** — individual seats for a show (auto-generated when a show is created)
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | PK, auto-increment |
| show_id | BIGINT | FK → shows.id, not null |
| seat_label | VARCHAR | e.g. "A1", "B5" |
| reserved | BOOLEAN | default false |
| | | unique(show_id, seat_label) |

**5. `customers`** — user profiles (no password, no auth)
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | PK, auto-increment |
| name | VARCHAR | |
| email | VARCHAR | unique, not null |
| phone | VARCHAR | unique, not null (digits only, normalized) |

**6. `bookings`** — a ticket booking made by a customer
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | PK, auto-increment |
| show_id | BIGINT | FK → shows.id, not null |
| customer_id | BIGINT | FK → customers.id |
| customer_name | VARCHAR | snapshot at booking time |
| customer_email | VARCHAR | snapshot |
| customer_phone | VARCHAR | snapshot |
| total_amount | DECIMAL | price × number of seats |
| booked_at | DATETIME | when booked |
| status | VARCHAR | "CONFIRMED" or "CANCELLED" |

**7. `booking_seats`** — which seats a booking holds (element collection of seat-label strings)
| Column | Type | Notes |
|--------|------|-------|
| booking_id | BIGINT | FK → bookings.id |
| seat_label | VARCHAR | e.g. "A1", "A2" |

---

## API Surface — 15 Endpoints

All under base path `/api/v1`. No auth required.

### Movies (3 endpoints)

**1. GET `/api/v1/movies`** — list all active movies
- Request: none
- Response: `List<MovieResponse>`
```json
[{
  "id": 1, "title": "Inception", "language": "English", "genre": "Sci-Fi",
  "durationMinutes": 148, "certificate": "U/A", "description": "...",
  "posterUrl": "https://...", "trailerUrl": "https://..."
}]
```

**2. GET `/api/v1/movies/{id}`** — get one movie
- Request: path param `id`
- Response: `MovieResponse` (404 if not found)

**3. POST `/api/v1/movies`** — create a movie
- Request body:
```json
{
  "title": "Inception", "language": "English", "genre": "Sci-Fi",
  "durationMinutes": 148, "certificate": "U/A", "description": "...",
  "posterUrl": "https://...", "trailerUrl": "https://..."
}
```
- Response: `201 Created` → `MovieResponse`

### Theatres (3 endpoints)

**4. GET `/api/v1/theatres?city=`** — list theatres (city is optional; omit to list all)
- Request: query param `city` (optional)
- Response: `List<TheatreResponse>`
```json
[{ "id": 1, "name": "PVR Phoenix", "city": "Mumbai", "address": "..." }]
```

**5. GET `/api/v1/theatres/{id}`** — get one theatre
- Response: `TheatreResponse` (404 if not found)

**6. POST `/api/v1/theatres`** — create a theatre
- Request body:
```json
{ "name": "PVR Phoenix", "city": "Mumbai", "address": "Phoenix Mall, Mumbai" }
```
- Response: `201 Created` → `TheatreResponse`

### Shows (3 endpoints)

**7. GET `/api/v1/shows?city=&date=`** — list active shows for a city on a date
- Request: query params `city` (required), `date` (required, format `yyyy-MM-dd`)
- Response: `List<ShowResponse>` — each includes the movie, theatre, price, seat counts, and the list of available seat labels
```json
[{
  "id": 1, "movie": { "id":1, "title":"Inception", ... },
  "theatre": { "id":1, "name":"PVR Phoenix", ... },
  "startAt": "2025-01-15T18:00:00", "endAt": "2025-01-15T21:00:00",
  "ticketPrice": 250.00, "totalSeats": 50, "availableSeats": 48,
  "availableSeatsLabels": ["A1","A2","B1",...]
}]
```

**8. GET `/api/v1/shows/{id}`** — get one show with full seat layout
- Response: `ShowDetailResponse` — show info plus a list of **all** seats with their reserved status (for rendering a seat-selection screen)
```json
{
  "id": 1, "movie": {...}, "theatre": {...},
  "startAt": "...", "endAt": "...", "ticketPrice": 250.00,
  "totalSeats": 50, "availableSeats": 48,
  "seats": [
    { "label": "A1", "reserved": false },
    { "label": "A2", "reserved": true },
    ...
  ]
}
```

**9. POST `/api/v1/shows`** — create a show (auto-generates seat rows)
- Request body:
```json
{
  "movieId": 1, "theatreId": 1,
  "startsAt": "2025-01-15T18:00:00", "endsAt": "2025-01-15T21:00:00",
  "ticketPrice": 250.00, "totalSeats": 50,
  "seatRows": 5, "seatsPerRow": 10
}
```
- Behavior: saves the show, then auto-generates `seatRows × seatsPerRow` `show_seats` rows with labels A1, A2, … A10, B1, … E10. Sets `available_seats = totalSeats`.
- Response: `201 Created` → `ShowResponse`

### Profiles (3 endpoints)

**10. POST `/api/v1/profiles`** — create a customer profile
- Request body (validated):
```json
{ "name": "Gourav", "email": "gourav@mail.com", "phone": "9876543210" }
```
- Response: `201 Created` → `ProfileResponse`
```json
{ "id": 1, "name": "Gourav", "email": "gourav@mail.com", "phone": "9876543210" }
```
- Errors: 409 if email or phone already exists

**11. GET `/api/v1/profiles/{id}`** — get a profile
- Response: `ProfileResponse` (404 if not found)

**12. GET `/api/v1/profiles/{id}/bookings`** — list a profile's bookings
- Response: `List<BookingResponse>`

### Bookings (3 endpoints)

**13. POST `/api/v1/bookings/shows/{showId}`** — book seats
- Request body:
```json
{ "profileId": 1, "seatLabels": ["A1", "A2"] }
```
- Behavior: validates seats exist and are not reserved; **locks the seat rows** (`@Lock(PESSIMISTIC_WRITE)`), marks them reserved, decrements `available_seats`, creates the booking. Duplicate or already-reserved seats → 409.
- Response: `201 Created` → `BookingResponse`
```json
{
  "id": 1, "showId": 1, "profileId": 1,
  "movieTitle": "Inception", "theatreName": "PVR Phoenix",
  "customerName": "Gourav", "customerEmail": "gourav@mail.com",
  "customerPhone": "9876543210",
  "seatLabels": ["A1","A2"], "totalAmount": 500.00,
  "status": "CONFIRMED", "bookedAt": "2025-01-14T10:30:00"
}
```

**14. POST `/api/v1/bookings/{bookingId}/cancel`** — cancel a booking
- Request body: `{ "profileId": 1 }`
- Behavior: releases the seats (sets `reserved=false`), restores `available_seats`, sets status to `CANCELLED`. Only the booking owner can cancel (matched by profileId). Already-cancelled → no-op.
- Response: `BookingResponse`

**15. GET `/api/v1/bookings/{bookingId}`** — get a booking
- Response: `BookingResponse` (404 if not found)

### Error handling (applies to all)
Every error returns a consistent body:
```json
{
  "timestamp": "2025-01-14T10:30:00Z",
  "status": 404,
  "error": "Not Found",
  "message": "Show not found",
  "path": "/api/v1/shows/99"
}
```
| Exception | HTTP Status | When |
|-----------|-------------|------|
| ResourceNotFoundException | 404 | movie/theatre/show/booking/profile not found |
| SeatUnavailableException | 409 | seat already booked or duplicate labels |
| ProfileConflictException | 409 | email/phone already registered |
| ValidationException | 400 | invalid request body |
| Optimistic/lock failure | 409 | concurrent booking conflict |

---

## Task Breakdown

Each task builds on the previous one and results in a testable, demoable increment. Test each endpoint with a REST client (Postman, curl, or IntelliJ HTTP client) after completing it.

**Task 1: Set up the Spring Boot project + MySQL connection**
- Objective: A runnable empty Spring Boot app connected to MySQL.
- Implementation: Generate a project with Spring Initializr (Maven, Java 21, dependencies: Spring Web, Spring Data JPA, MySQL Driver, Validation). Configure `application.properties` for MySQL (`jdbc:mysql://localhost:3306/bookmyshow?createDatabaseIfNotExist=true`, root/root, `ddl-auto=update`, `show-sql=true`, port 8080). Create the base package `com.cfs.bookmyshow` with sub-packages: `controller`, `service`, `repository`, `entity`, `dto`, `config`, `exception`.
- Concept to learn: Spring Boot auto-configuration, how JPA scans entities, why `ddl-auto=update` auto-creates tables from your `@Entity` classes.
- Test: Run the app, confirm it starts and connects to MySQL (no errors in console).
- Demo: App starts on port 8080 with "Started BookMyShowApplication" in the log.

**Task 2: Build the Movie CRUD (list, get, create)**
- Objective: First end-to-end slice — entity → repository → service → DTO → controller — for movies.
- Implementation: Create `Movie` entity (`@Entity`, `@Table`, fields, getters/setters). Create `MovieRepository extends JpaRepository`. Create `MovieRequest` and `MovieResponse` DTOs (Java records). Create `MovieService` with `findAll()`, `findById()`, `create()`. Create `MovieController` with `GET /api/v1/movies`, `GET /api/v1/movies/{id}`, `POST /api/v1/movies`. Add `@Valid` on the POST body.
- Concept to learn: the layered flow — controller receives the request, calls service, service calls repository, repository talks to MySQL. DTOs separate the API contract from the database entity.
- Test requirements: POST a movie, then GET the list to confirm it appears. GET by id to confirm. GET a non-existent id → should throw (handler added later, so expect a raw error for now).
- Demo: `curl -X POST localhost:8080/api/v1/movies -H "Content-Type: application/json" -d '{"title":"Inception","language":"English","genre":"Sci-Fi","durationMinutes":148,"certificate":"U/A","description":"test","posterUrl":"http://x","trailerUrl":"http://y"}'` returns the created movie with an id. `curl localhost:8080/api/v1/movies` returns it in the list.

**Task 3: Build the Theatre CRUD (list with city filter, get, create)**
- Objective: Second entity, same pattern, plus query-by-city.
- Implementation: Create `Theatre` entity, `TheatreRepository` (add `findByCityIgnoreCaseOrderByName`), `TheatreRequest`/`TheatreResponse` DTOs, `TheatreService`, `TheatreController` with `GET /api/v1/theatres?city=`, `GET /api/v1/theatres/{id}`, `POST /api/v1/theatres`.
- Concept to learn: Spring Data JPA derived query methods — `findByCityIgnoreCaseOrderByName` is auto-implemented by Spring from the method name; no SQL needed.
- Test: POST a couple of theatres in different cities, GET filtered by city, GET all, GET by id.
- Demo: `GET /api/v1/theatres?city=Mumbai` returns only Mumbai theatres.

**Task 4: Build the Show + ShowSeat entities (list, get with seat layout, create with auto-seed)**
- Objective: The core entity — shows linked to movies and theatres, with auto-generated seats.
- Implementation: Create `Show` entity (with `@ManyToOne` to Movie and Theatre, `@Version` for optimistic lock, `reserve(int)`/`release(int)` methods). Create `ShowSeat` entity (`@ManyToOne` to Show, `seatLabel`, `reserved`, unique constraint, `reserve()`/`release()` methods). Create `ShowRepository` (add `findActiveShows(city, from, to)` with a `@Query`). Create `ShowSeatRepository` (add `findAvailableLabels(showId)` and `findForUpdate` — **this time with `@Lock(LockModeType.PESSIMISTIC_WRITE)`**). Create DTOs: `ShowRequest` (includes `seatRows`, `seatsPerRow`), `ShowResponse`, `ShowDetailResponse` (includes full seat list with reserved flags), `SeatResponse`. Create `ShowService.create()` that saves the show then generates `seatRows × seatsPerRow` ShowSeat rows with labels A1…E10. Create `ShowService.findById()` returning the show + all seats. Create `ShowService.shows()` returning shows + available labels.
- Concept to learn: `@ManyToOne` relationships and lazy fetching, `@Version` for optimistic locking, `@Lock(PESSIMISTIC_WRITE)` for row-level locking, and how a service can orchestrate creating a parent entity plus its child rows in one transaction.
- Test: Create a movie and theatre first (from Tasks 2-3), then POST a show with 5 rows × 10 seats. GET the show by id and confirm 50 seat rows appear. GET shows by city+date and confirm available labels list has 50 entries.
- Demo: `POST /api/v1/shows` with seatRows=5, seatsPerRow=10 → `GET /api/v1/shows/1` shows 50 seats all `reserved: false`.

**Task 5: Build the Customer/Profile (create, get)**
- Objective: User profiles with validation and duplicate detection.
- Implementation: Create `Customer` entity (unique email and phone). Create `CustomerRepository` (add `existsByEmail`, `existsByPhone`). Create `ProfileRequest` (with `@NotBlank`, `@Email`, `@Pattern` on phone), `ProfileResponse`. Create `ProfileService` with `create()` (normalize email to lowercase, normalize phone to digits-only, check duplicates → throw `ProfileConflictException`) and `findById()`. Create `ProfileController` with `POST /api/v1/profiles`, `GET /api/v1/profiles/{id}`.
- Concept to learn: bean validation annotations (`@NotBlank`, `@Email`, `@Pattern`), and how to enforce business rules (duplicate detection) in the service layer before saving.
- Test: POST a profile, GET it back. POST again with same email → expect 409 (after exception handler in Task 8; for now expect a 500 which you'll fix in Task 8).
- Demo: Create a profile and retrieve it by id.

**Task 6: Build the Booking system (book, cancel, get) — the hardest task**
- Objective: The booking flow with seat locking, the centerpiece of the app.
- Implementation: Create `Booking` entity (`@ManyToOne` to Show and Customer, denormalized customer snapshot fields, `seatLabels` element collection, `status` enum, `bookedAt`, `cancel()` method). Create `BookingStatus` enum (CONFIRMED, CANCELLED). Create `BookingRepository` (add `findByCustomerIdOrderByBookedAtDesc`, `findByIdAndCustomerId`). Create `CreateBookingRequest` (validated `profileId`, `seatLabels`). Create `BookingResponse` DTO (use `showId` lowercase, not `ShowId`). Create `BookingService`: `book()` — validate show exists, validate customer exists, normalize/uppercase labels, reject duplicates, **lock seat rows with `findForUpdate`** (`@Lock(PESSIMISTIC_WRITE)`), check all available, reserve each seat, decrement `show.availableSeats`, compute `total = price × seat count`, save booking. `cancel()` — find booking by id+customerId, if CONFIRMED: lock seats, release them, restore `availableSeats`, set CANCELLED. `findById()`, `findByProfileId()`. All methods `@Transactional` (use `org.springframework.transaction.annotation.Transactional`, not the JTA one).
- Concept to learn: transactions, pessimistic locking for preventing double-booking, why we snapshot customer details into the booking, and the difference between Spring's `@Transactional` and JTA's.
- Test: Book 2 seats on a show, confirm `availableSeats` drops and seats show `reserved: true`. Book the same seat again → expect 409. Cancel the booking → confirm seats released and `availableSeats` restored.
- Demo: Full booking lifecycle — create movie → theatre → show → profile → book 2 seats → see them reserved → cancel → see them released.

**Task 7: Wire the profile bookings endpoint**
- Objective: Connect bookings to profiles so you can see a user's history.
- Implementation: Add `GET /api/v1/profiles/{id}/bookings` to `ProfileController`, calling `BookingService.findByProfileId()`. Validate the profile exists first.
- Test: Make 2 bookings for a profile, GET `/profiles/{id}/bookings`, confirm both appear ordered by `bookedAt` descending.
- Demo: A profile's booking history is retrievable.

**Task 8: Add the global exception handler + finalize validation**
- Objective: Consistent error responses across all endpoints.
- Implementation: Create `ApiError` DTO (timestamp, status, error, message, path). Create `ApiExceptionHandler` (`@RestControllerAdvice`) handling: `ResourceNotFoundException` → 404, `SeatUnavailableException` + `IllegalArgumentException` → 409, `ProfileConflictException` → 409, `MethodArgumentNotValidException` + `ConstraintViolationException` → 400, `OptimisticLockingFailureException`/`ObjectOptimisticLockingFailureException` → 409. Create the exception classes in an `exception` package: `ResourceNotFoundException`, `SeatUnavailableException`, `ProfileConflictException`.
- Concept to learn: `@RestControllerAdvice` intercepts exceptions thrown by any controller and converts them to HTTP responses — so your controllers stay clean and error handling lives in one place.
- Test: Hit each error path: GET non-existent movie (404), book an already-taken seat (409), POST a profile with duplicate email (409), POST a movie with missing title (400).
- Demo: All error responses share the same JSON shape with correct HTTP status codes.

**Task 9: Add CORS configuration**
- Objective: Allow a frontend running on localhost to call the API.
- Implementation: Create `CorsConfig` (note: spell it `Cors`, not `Cros`) implementing `WebMvcConfigurer`, mapping `/api/**` with allowed origins `http://localhost:*` and `http://127.0.0.1:*`, allowed methods `GET, POST, PUT, DELETE, OPTIONS` (include PUT/DELETE now, ahead of future admin features).
- Concept to learn: CORS — browsers block cross-origin requests by default; this config tells the browser which origins and methods are allowed.
- Test: From a browser dev console on `localhost:3000`, `fetch('http://localhost:8080/api/v1/movies')` succeeds without a CORS error.
- Demo: A browser-based request works cross-origin.

**Task 10: Seed data + end-to-end test**
- Objective: A working dataset so the whole system is testable immediately on startup.
- Implementation: Create `data.sql` in `src/main/resources` (or a `CommandLineRunner` bean) that inserts sample movies, theatres, a show with generated seats, and a test profile on startup if the tables are empty. Add `spring.sql.init.mode=never` guarded so it only seeds once. Verify the full flow: list movies → pick a show → view seats → create profile → book seats → cancel.
- Concept to learn: how to seed a database on startup, and the difference between schema creation (Hibernate `ddl-auto`) and data seeding (`data.sql` / `CommandLineRunner`).
- Test: Delete the database, restart the app, confirm seed data appears, then run the full booking flow end-to-end.
- Demo: From a fresh start, the entire user journey works: browse movies → find a show → see available seats → create a profile → book tickets → view booking → cancel → see seats freed.

---

**Proposed Solution Summary:**
A 7-table MySQL schema (movies, theatres, shows, show_seats, customers, bookings, booking_seats) exposed through 15 REST endpoints across 5 controllers, built in a standard layered architecture. The build order goes from the simplest entity (Movie) to the most complex (Booking with seat locking), each step producing a testable increment, ending with exception handling, CORS, and seed data so the full flow works on first run. The concurrency design uses pessimistic row locking on `show_seats` (`@Lock(PESSIMISTIC_WRITE)`) to prevent double-booking — the bug that existed in the reference project.

Does this plan look good, or would you like me to adjust anything?