Booking API (Task 6) — the big one. There is no Booking entity, repository, DTO, controller or service anywhere under com.movie.book; the only write path for seats is ShowService.create generating seats at show-creation time. Nothing can currently flip show_seats.reserved, decrement shows.available_seats, or do so atomically. Needed: POST /api/v1/bookings (validate seats are unreserved inside one transaction, mark them reserved, decrement availability), GET /api/v1/bookings/{id}, and PUT /api/v1/bookings/{id} for cancel (release seats). Concurrency control (pessimistic lock or optimistic version check on the seat rows) is part of this, per the pending note.


scheduler/
  BookingExpiryJob.java      ← @Scheduled, runs every 60s, expires PENDING bookings

controller/
  BookingController.java     ← 4 endpoints (book, updateStatus, findById)

patches/
  CustomerController.java    ← add GET /customers/{id}/bookings
  GlobalExceptionHandler.java ← add ObjectOptimisticLockingFailureException → 409
  BookApplication.java       ← add @EnableScheduling




Profile bookings (Task 7): GET /api/v1/customers/{id}/bookings depends on the Booking entity existing.
Customer lookup by email (Task 10): GET /api/v1/customers/by-email/{email} — small addition to CustomerController/repository; the schema already has a unique key on customers.email, so the lookup is safe.
Optional, decide before building the grid: languages is always [] on the movie list endpoint; only the detail endpoint fills it. If the grid renders language chips, either call the detail endpoint per movie or add the grouped-query fill in MovieService.findAll as discussed earlier.