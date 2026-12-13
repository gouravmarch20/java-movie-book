// Yes — your flow and my plan are the same. Let me restate it plainly, page by page, with the backend API each page needs:

// **Your flow:**

// 1. **Home page → select city**
//    - Backend needed: cities list API → `GET /api/v1/theatres/cities` (Task 4)

// 2. **After city → all movies available in that city**
//    - Backend needed: movie list filtered by city → `GET /api/v1/movies?city=Mumbai&active=true` (Task 2)

// 3. **Click "Book Tickets" → language popup appears first**
//    - Popup shows only the languages that movie runs in (e.g., a movie running in Hindi and English shows only those two options)
//    - Backend needed: movie's supported languages (Task 3) + language stored per show (Task 1, because the same movie has separate shows per language)

// 4. **Show detail page → filter by date, theatres list for that day, show timings inside each theatre**
//    - User picks a date, picks a language (from step 3), and the page shows theatres with their show timings
//    - Backend needed: one API → `GET /api/v1/shows?movieId=X&city=Mumbai&date=2025-01-15&language=Hindi` (Task 1 + Task 5). Frontend groups the result by theatre. Then clicking a show time uses `GET /api/v1/shows/{id}` which already exists.

// 5. **Seat layout page**
//    - Already supported: `GET /api/v1/shows/{id}` returns seats with reserved flags → show available vs booked seats (preview only, no booking)

// Plus **Task 6 (seed data)** so every page above has real data, and **Task 7** to update `pending.js` and the test script.

// In short, backend additions needed: **language on show + language filter**, **movies-by-city filter**, **movie's languages lookup**, **cities endpoint**, **seed data**. Nothing about booking or payment.

// The plan saved in `todo.js` covers exactly these steps. Does this match what you want, so I can hand it over for implementation?



// Pending in backend for this flow:

// Language on Show (Task 1) — the shows table has no language column today, and GET /shows has no language filter. Without this, the language popup (step 3) can't work, because a movie's different-language shows can't be distinguished. Needs entity change + DTO/spec updates.

// Movies-by-city (Task 2) — GET /api/v1/movies returns all movies regardless of city, and has no active=true filter. Your page 2 ("all movies available in that city") needs GET /api/v1/movies?city=X&active=true.

// Movie's supported languages (Task 3) — nothing tells the frontend which languages a movie runs in (needed to render only "Hindi / English" chips in the popup). Add languages to MovieResponse, computed from that movie's active shows, ideally scoped to the selected city.

// Cities endpoint (Task 4) — there's no endpoint returning the list of cities. GET /theatres?city= filters one city but can't produce the picker list for your page 1. Needs GET /api/v1/theatres/cities.

// Seed data (Task 6) — right now there's no guaranteed data covering cities, movies in multiple languages, shows across dates, and some reserved seats. Without it, none of the five pages can be demonstrated.