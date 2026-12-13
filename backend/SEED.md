# Dev seed data (Flyway)

The dev dataset ships inside the backend jar as Flyway migrations, so any
developer who clones the repo and runs the app once has a fully populated
database. Nothing depends on curl scripts or a hand-restored dump.

## What is seeded

- **5 cities**, 3 theatres each: Mumbai, Delhi, Bengaluru, Hyderabad, Chennai.
- **8 movies** across Hindi, English, Tamil, Telugu and Kannada.
- **Language-wise shows**: a movie is screened once per language it runs in
  (e.g. Pathaan runs in Hindi and English), and only in the languages each
  city actually screens. `GET /api/v1/movies/{id}?city=...` therefore returns
  real per-city language lists for the popup.
- **Today through the next 30 days**: every show date is derived from
  `CURDATE()` inside the migration, so the calendar is always current on the
  day the database is first seeded.
- **Seats with mixed state**: every show gets seats `A1..` for its
  `seat_rows x seats_per_row` layout, ~30% of them reserved, and
  `shows.available_seats` is recomputed to match.
- 3 sample customers.

## Files

- `src/main/resources/db/migration/V1__baseline_schema.sql` — table DDL,
  identical to what Hibernate generates for the entities.
- `src/main/resources/db/seed/V2__seed_dev_data.sql` — the dev dataset.
- `src/main/resources/application-dev.yml` — enables Flyway, scans both
  folders, baselines pre-existing dev databases at version 1 and switches
  JPA to `ddl-auto=validate`.

## Running it

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

- Fresh database: Flyway applies V1 (schema) and V2 (seed).
- Database created earlier by Hibernate: Flyway baselines at version 1 and
  applies only the seed.

## Refreshing the dates later

Shows drift into the past as days pass. To rebuild the dataset relative to
today:

```bash
cd backend
./reseed-dev.sh          # clears data + the V2 history row
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

## Verify

```bash
curl -s http://localhost:8080/api/v1/theatres/cities
curl -s 'http://localhost:8080/api/v1/movies?city=Mumbai'
curl -s 'http://localhost:8080/api/v1/movies/{id}?city=Bengaluru'          # languages list
curl -s "http://localhost:8080/api/v1/shows?city=Chennai&date=$(date +%F)&language=Tamil"
curl -s http://localhost:8080/api/v1/shows/{showId} | head -c 500           # seats + reserved flags
```
