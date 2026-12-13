That flow is clear. Let me check the remaining backend pieces (cities, movie-by-city/language support) so the plan covers exactly what's missing:I have everything I need. The backend already supports `GET /shows?movieId&city&date`, `GET /shows/{id}` with seat labels + reserved flags, and `GET /theatres?city`. What's missing for your flow: a **cities list endpoint**, a **movies-by-city/language endpoint**, **strong seed data**, and the **frontend pages** (city select → movie list → detail → showtimes grouped by theatre → seat preview).

Here's the full plan:

---

**Implementation Plan — Browse-to-Seat-Map Flow (Booking Excluded)**

**Problem Statement:**
The backend has movies, theatres, shows, and seat-map APIs, but only the movie list is integrated into the frontend. The user journey must run end-to-end from city selection to the seat layout page (preview only, no seat selection/booking/payment), backed by strong seed data.

**Requirements:**
1. Page 1 — city selection (list of cities available in the system).
2. Page 2 — all movies available (running) in the selected city, with language filter.
3. Movie detail page; "Book Ticket" leads to language/showtime step.
4. Date-wise filter showing theatres and their shows for the chosen movie/city/date.
5. Clicking a show redirects to a read-only seat layout page: available vs booked seats clearly visible; a disabled "Booking coming soon" button ends the journey.
6. Robust seed data: multiple movies/languages, theatres across several cities, shows for today + next several days, and some pre-reserved seats so the seat map shows both states.

**Background (verified from code):**
- `ShowController` already exposes `GET /api/v1/shows?movieId&city&date` and `GET /api/v1/shows/{id}` returning `ShowDetailResponse` with `SeatResponse(label, reserved)` — enough for the seat preview page.
- `ShowService.create()` auto-generates seats labeled `A1..` per `seatRows`/`seatsPerRow`, all unreserved — so reserved seats must be set by the seed step.
- `MovieController` has no city/language/active filters; `TheatreController` has no distinct-cities endpoint — these two gaps (pending Tasks 12/13 variants) must be filled.
- Frontend already has the axios client, types, services, hooks pattern (movies done) — new pages copy that pattern.

**Flow diagram:**

```mermaid
flowchart TD
    A[City Selection Page] -->|select city| B[Movies in City + Language filter]
    B -->|click movie| C[Movie Detail Page]
    C -->|Book Ticket / select language| D[Showtimes Page: date filter + theatres with shows]
    D -->|click show time| E[Seat Layout Preview Page]
    E -->|Booking coming soon disabled button| F[Journey ends - no booking]
```

**Task Breakdown:**

**Task 1: Cities endpoint (backend)**
Add `GET /api/v1/theatres/cities` returning the distinct list of cities that have active theatres (derive from theatres, or preferably from active shows so only cities with running shows appear). Add a repository method (e.g., `findDistinctCities` / projection query) and wire through TheatreService → TheatreController. Place the route before `/{id}` so "cities" is not treated as an id.
Test: `curl /api/v1/theatres/cities` returns the seeded city list; verify `/theatres/1` still resolves.
Demo: Distinct city list served by the API.

**Task 2: Movies-by-city/language/active endpoint (backend)**
Extend `GET /api/v1/movies` with optional `city`, `language`, and `active=true` params. Back it with a query/specification that returns movies having at least one active show in the given city (join shows → theatres) and matching language/active flags. Keep the no-param behavior unchanged (all movies).
Test: curl with and without `city`/`language` params; confirm a movie with no shows in that city is excluded.
Demo: `GET /api/v1/movies?city=Mumbai&active=true` returns only movies running in Mumbai.

**Task 3: Strong seed data (backend/scripts)**
Build a repeatable seed script (extend the existing `add-sample-movies.sh` curl-script approach): seed 6–8 movies across languages (Hindi/English/Tamil/Telugu), 8–10 theatres across 4–5 cities, and shows for each movie/city combination spanning today plus the next 6 days with varied times and ticket prices (varied `seatRows`/`seatsPerRow`, e.g., 8×10 and 10×12). Because `ShowService.create()` marks every seat unreserved, add a final step that flips a realistic subset of seats to `reserved=true` (SQL UPDATE per show, reserving roughly 20–40% of seats) so the seat map shows both available and booked states. Re-running the script should be safe (idempotent-ish cleanup or clear instructions to reset).
Test: after running the script, verify counts via `GET /shows?city=...&date=today` and confirm `GET /shows/{id}` returns a mix of reserved/unreserved seats.
Demo: Seeded database supporting every step of the user journey.

**Task 4: Frontend types + services for new endpoints**
Following the existing movie pattern: add `TheatreResponse`/city types and `ShowSummaryResponse`, `ShowDetailResponse`, `SeatResponse` types under `frontend/src/types`; add `theatreService` (`getCities`), extend `movieService` (`getMovies({city, language})`), and add `showService` (`getShows({movieId, city, date})`, `getShowById(id)`). Export everything from the existing service/type indexes.
Test: `npm run build` passes with no type errors; temporary console usage of each service returns data.
Demo: Type-safe service layer for the whole journey.

**Task 5: City selection page (frontend)**
Create the city page as the landing view: fetch cities from Task 1's endpoint, render a responsive grid of selectable city cards with loading/error/empty states (reuse the movie page's state patterns). Store the selected city (localStorage + a small React context/state hook) so all later pages read it. Redirect to the movie listing page on selection; if a city is already stored, land directly on the movie list with the city visible/changeable via a header chip.
Test: Fresh visit shows city grid; selecting a city persists across reload.
Demo: User picks a city and moves to movies available in that city.

**Task 6: City movie listing page with language filter (frontend)**
Rework the current movie grid page to consume `GET /movies?city={selected}&active=true` (Task 2 endpoint) instead of the unfiltered list. Add language filter chips (Hindi / English / Tamil / Telugu, derived from the returned movies' languages) that either re-query with `language` param or filter client-side. Show "No movies in this city" empty state. Each card links to the movie detail route (e.g., `/movies/{id}`).
Test: Changing the stored city changes the movie list; language chips narrow results.
Demo: BookMyShow-style "movies now showing in {city}" page.

**Task 7: Movie detail page with Book Ticket entry (frontend)**
Create `/movies/{id}` page: poster, description, genre, certificate, duration, language, trailer link if present. Prominent "Book Tickets" button navigates to the showtimes page. If the user arrives without a selected city, redirect them to the city page first.
Test: Deep link to `/movies/{id}` renders all fields; Book Tickets navigates correctly with movie context.
Demo: Full movie detail page wired into the journey.

**Task 8: Showtimes page — date filter + theatre-grouped shows (frontend)**
Create the showtimes page for the selected movie: a horizontal date strip (today + next 6 days) that re-queries `GET /shows?movieId={id}&city={city}&date={date}`. Group the returned shows by theatre name (the summary response already carries movie/theatre info — render theatre header, then show cards with start time, price, and available-seat count). Show language from the movie context as the language-selection step (since language lives on the movie). Clicking a show time navigates to `/shows/{showId}`.
Test: Switching dates re-fetches and regroups; a date with no shows shows an empty state.
Demo: BookMyShow-style theatre + showtime listing.

**Task 9: Seat layout preview page (read-only)**
Create `/shows/{id}` page fetching `GET /shows/{id}`: render show header (movie, theatre, city, time, price) and the seat map as a grid using `seatRows × seatsPerRow` with labels from `SeatResponse` — green for available, red/greyed for reserved, plus a legend and screen indicator. Seats are non-clickable (or clickable only to highlight, with the summary showing "Booking coming soon"), and a disabled CTA button clearly ends the flow. Include loading/error states.
Test: Open a seeded show — both reserved and available seats render correctly; labels match row/seat layout.
Demo: The journey's final page: user reaches the seat map and sees availability, with booking explicitly marked unavailable.

**Task 10: End-to-end wiring and smoke test**
Wire all routes/navigation together (city guard on every step, back navigation, consistent header with the selected city). Update `test-integration.sh` (or add a new script) to curl the full backend chain: cities → movies?city → movie by id → shows?movieId&city&date → show detail with seats, asserting non-empty results at each step. Update `pending.js` marking Tasks 11/12/13 done and Task 6 (Booking API) explicitly deferred.
Test: Run the script end-to-end against the seeded DB; walk the full flow manually in the browser.
Demo: Complete user journey from city selection to seat layout preview, with no orphaned pages or dead ends.

---

Two assumptions I baked in: language selection is satisfied by the movie's own language plus language filters on the movie list (the schema stores one language per movie, not per show), and shows are grouped per theatre client-side from the existing shows endpoint.

Does this plan look good, or would you like me to adjust anything?