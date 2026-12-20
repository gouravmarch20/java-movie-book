-- Dev seed data (runs only in the 'dev' profile).
-- Coverage: 5 cities / 3 theatres per city, 8 movies, language-wise shows
-- for every movie+language that is relevant per city, from CURDATE() through
-- CURDATE() + 30 days (31 calendar days).
-- Dates are computed relative to the day the migration first runs, so any
-- developer seeding a fresh database gets "today -> next 30 days" out of the box.
--
-- The seed deliberately varies the schedule instead of replaying one template
-- on every calendar day:
--   * slot start times shift by (theatre, movie, day) so the same show starts
--     at a different time on different days and in different cities;
--   * movies rotate across days, so a city does not run all 8 movies daily;
--   * a city's primary language screens daily, secondary languages skip some
--     days, so language availability differs city-wise and date-wise;
--   * prices pick up a weekend and a late-show surcharge on top of the
--     city/language/theatre tier, so the same seat is not priced identically
--     every day.

-- ---------------------------------------------------------------- cleanup
DELETE FROM show_seats;
DELETE FROM shows;
DELETE FROM movies;
DELETE FROM theatres;
DELETE FROM customers;

-- ---------------------------------------------------------------- helpers
DROP TEMPORARY TABLE IF EXISTS seed_rows;
CREATE TEMPORARY TABLE seed_rows (v INT PRIMARY KEY);
INSERT INTO seed_rows (v) VALUES (0),(1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11);

DROP TEMPORARY TABLE IF EXISTS seed_cols;
CREATE TEMPORARY TABLE seed_cols (v INT PRIMARY KEY);
INSERT INTO seed_cols (v) VALUES (0),(1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11);

DROP TEMPORARY TABLE IF EXISTS seed_days;
CREATE TEMPORARY TABLE seed_days (day INT PRIMARY KEY);
INSERT INTO seed_days (day) VALUES
  (0),(1),(2),(3),(4),(5),(6),(7),(8),(9),(10),
  (11),(12),(13),(14),(15),(16),(17),(18),(19),(20),
  (21),(22),(23),(24),(25),(26),(27),(28),(29),(30);

-- Movies with version numbers (city-wise distribution).
-- Each city gets a different subset:
--   v1: Pathaan, Inception, Dangal (oldest/universal)
--   v3: Jawan, Leo, Salaar (newer mid-tier)
--   v6: Oppenheimer, Kantara (latest premium)
--   v7: Kantara extended (regional premium)
-- Languages each movie is screened in, with one slot per (movie, language).
DROP TEMPORARY TABLE IF EXISTS seed_movie_lang;
CREATE TEMPORARY TABLE seed_movie_lang (
  movie_title VARCHAR(255), lang VARCHAR(255), hh INT, mm INT, version INT
);
INSERT INTO seed_movie_lang (movie_title, lang, hh, mm, version) VALUES
  ('Pathaan',      'Hindi',    11,  0, 1),
  ('Pathaan',      'Hindi',    18, 30, 1),
  ('Pathaan',      'English',  14, 15, 1),
  ('Inception',   'English',  12,  0, 1),
  ('Inception',   'English',  19, 45, 1),
  ('Inception',   'Hindi',    15, 30, 1),
  ('Dangal',       'Hindi',    18, 15, 1),
  ('Jawan',        'Hindi',    10, 30, 3),
  ('Jawan',        'Tamil',    13, 45, 3),
  ('Jawan',        'Tamil',    20, 15, 3),
  ('Jawan',        'Telugu',   17, 30, 3),
  ('Jawan',        'Kannada',  14, 00, 3),
  ('Jawan',        'English',  16, 45, 3),
  ('Leo',          'Tamil',    11, 30, 3),
  ('Leo',          'Telugu',   16, 15, 3),
  ('Leo',          'Kannada',  13, 15, 3),
  ('Salaar',       'Telugu',   10, 45, 3),
  ('Salaar',       'Hindi',    19,  0, 3),
  ('Salaar',       'Kannada',  18, 00, 3),
  ('Salaar',       'English',  21, 15, 3),
  ('Oppenheimer', 'English',  20, 30, 6),
  ('Oppenheimer', 'Hindi',    17, 00, 6),
  ('Oppenheimer', 'Telugu',   15, 15, 6),
  ('Kantara',      'Kannada',  12, 45, 7),
  ('Kantara',      'Kannada',  19, 45, 7),
  ('Kantara',      'Hindi',    16, 45, 7),
  ('Kantara',      'Telugu',   21, 15, 7),
  ('Kantara',      'Tamil',    14, 30, 7),
  ('Kantara',      'English',  18, 00, 7);

-- Languages that are actually screened per city. is_primary marks the city's
-- main language: it screens every day, while secondary languages are rotated
-- across days further below, so language supply differs per city and per date.
-- version: controls which movie set plays in this city.
DROP TEMPORARY TABLE IF EXISTS seed_city_lang;
CREATE TEMPORARY TABLE seed_city_lang (city VARCHAR(255), lang VARCHAR(255), is_primary INT, version INT);
INSERT INTO seed_city_lang (city, lang, is_primary, version) VALUES
  ('Mumbai',    'Hindi',    1, 1), ('Mumbai',    'English', 0, 1),
  ('Delhi',     'Hindi',    1, 1), ('Delhi',     'English', 0, 1),
  ('Bengaluru', 'Kannada',  1, 3), ('Bengaluru', 'Hindi',   0, 3),
  ('Bengaluru', 'English',  0, 3), ('Bengaluru', 'Tamil',   0, 3),
  ('Hyderabad', 'Telugu',   1, 6), ('Hyderabad', 'Hindi',   0, 6),
  ('Hyderabad', 'English',  0, 6),
  ('Chennai',   'Tamil',    1, 7), ('Chennai',   'English', 0, 7),
  ('Chennai',   'Telugu',   0, 7);

-- ---------------------------------------------------------------- movies
INSERT INTO movies (active, certificate, description, duration_minutes, genre, language, poster_url, title, trailer_url) VALUES
  (b'1', 'UA',   'An ex-spy comes out of retirement for one last high-stakes mission against a rogue mercenary outfit.', 165, 'Action Thriller', 'Hindi',   'https://image.tmdb.org/t/p/w500/qk0RSV0D0fFfLZLhKmG8Lbc6rOe.jpg', 'Pathaan',      'https://www.youtube.com/watch?v=vR8j7R8i-u8'),
  (b'1', 'UA',   'A man sets out to rectify the wrongs in society with an audacious plan that puts a whole system on trial.', 169, 'Action Drama',    'Hindi',   'https://image.tmdb.org/t/p/w500/pZNkpZV4CwCdS6lW6mH6mH6kH2f.jpg', 'Jawan',        'https://www.youtube.com/watch?v=PCPVnWQ3nS8'),
  (b'1', 'UA',   'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.', 148, 'Sci-Fi',          'English', 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', 'Inception',   'https://www.youtube.com/watch?v=YoHD9XEInc0'),
  (b'1', 'UA',   'A mild-mannered cafe owner becomes the target of a ruthless drug syndicate and answers with calculated violence.', 164, 'Action Thriller', 'Tamil',   'https://image.tmdb.org/t/p/w500/lNkDYKmrVem4S9hDbBd3LJGKGPY.jpg', 'Leo',          'https://www.youtube.com/watch?v=VdKvWWbVFIU'),
  (b'1', 'A',    'A revolutionary turns vigilante and wages a brutal war against an empire of crime.', 175, 'Action Drama',     'Telugu',  'https://image.tmdb.org/t/p/w500/6GenFbGA7LmS2mDvVnWaxFY7KMl.jpg', 'Salaar',       'https://www.youtube.com/watch?v=ttgJ9Mv3VL8'),
  (b'1', 'PG',   'A former wrestler trains his daughters to become world-class wrestlers against all social odds.', 161, 'Sports Drama',    'Hindi',   'https://m.media-amazon.com/images/M/MV5BMTQ4MzQzMzM2Nl5BMl5BanBnXkFtZTgwMTQ1NzU3MDI@._V1_FMjpg_UX1000_.jpg', 'Dangal',       'https://www.youtube.com/watch?v=x_7YlGv9u1g'),
  (b'1', 'UA',   'The story of the scientist who led the Manhattan Project and built the atomic bomb.', 180, 'Historical Drama', 'English', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrFQo9K71adN1StpLxwqGpTThb1raQ6O2iTr5umMDjmPNY0CNifkvwxgRU&s=10', 'Oppenheimer', 'https://www.youtube.com/watch?v=uYPbbksJxIg'),
  (b'1', 'UA',   'A folklore performer protects his forest village from greed, invoking divine fury when pushed too far.', 148, 'Action Thriller', 'Kannada', 'https://image.tmdb.org/t/p/w500/lNkDYKmrVem4S9hDbBd3LJGKGPY.jpg', 'Kantara',      'https://www.youtube.com/watch?v=9ioGZR0R3Rw');

-- ---------------------------------------------------------------- theatres
INSERT INTO theatres (address, city, name) VALUES
  ('Kurla West, Mumbai',            'Mumbai',    'PVR Phoenix Marketcity'),
  ('Nariman Point, Mumbai',         'Mumbai',    'INOX Nariman Point'),
  ('Andheri West, Mumbai',          'Mumbai',    'Cinepolis Andheri'),
  ('Select Citywalk, Saket, Delhi', 'Delhi',     'PVR Select Citywalk'),
  ('Nehru Place, Delhi',             'Delhi',     'INOX Nehru Place'),
  ('Vasant Kunj, Delhi',            'Delhi',     'Cinepolis Vasant Kunj'),
  ('Rajajinagar, Bengaluru',        'Bengaluru', 'PVR Orion Mall'),
  ('Ashok Nagar, Bengaluru',        'Bengaluru', 'INOX Garuda Mall'),
  ('Malleshwaram, Bengaluru',        'Bengaluru', 'Cinepolis Rajajinagar'),
  ('Sujana Mall, Hyderabad',        'Hyderabad', 'PVR Forum Sujana'),
  ('Banjara Hills, Hyderabad',      'Hyderabad', 'INOX Banjara Hills'),
  ('Gachibowli, Hyderabad',         'Hyderabad', 'AMB Cinemas'),
  ('Ampa Skywalk, Chennai',         'Chennai',   'PVR Ampa Skywalk'),
  ('Citi Centre, Chennai',          'Chennai',   'INOX Citi Centre'),
  ('OMR Navalur, Chennai',         'Chennai',   'AGS Cinemas Navalur');

-- ---------------------------------------------------------------- shows
-- Slot drift: the base slot from seed_movie_lang is shifted by a hash of
-- (theatre, movie, day) in 15-minute steps, so the same movie starts at
-- different times in different cities, theatres and on different dates.
-- Rotation: movies skip some (day, theatre) combinations, secondary languages
-- skip some days, and theatre/movie pairings are spread out, so no two days
-- look alike and no city runs the full catalogue every single day.
-- City-wise movie versions: each city gets movies from its assigned version set.
INSERT INTO shows (movie_id, theatre_id, starts_at, ends_at, ticket_price,
                   seat_rows, seats_per_row, total_seats, available_seats, active, language)
SELECT
  m.id,
  th.id,
  TIMESTAMP(CURDATE() + INTERVAL d.day DAY) + INTERVAL (ml.hh * 60 + ml.mm + MOD(th.id * 7 + m.id * 11 + d.day * 13, 7) * 15) MINUTE,
  TIMESTAMP(CURDATE() + INTERVAL d.day DAY) + INTERVAL (ml.hh * 60 + ml.mm + MOD(th.id * 7 + m.id * 11 + d.day * 13, 7) * 15 + m.duration_minutes + 25) MINUTE,
  (CASE cl.city WHEN 'Mumbai' THEN 240 WHEN 'Delhi' THEN 220 WHEN 'Hyderabad' THEN 210 ELSE 200 END) + 
  (CASE WHEN cl.is_primary = 1 THEN 0 ELSE 30 END) + 
  (CASE WHEN ml.hh >= 18 THEN 40 ELSE 0 END) + 
  (CASE WHEN DAYOFWEEK(CURDATE() + INTERVAL d.day DAY) IN (1, 6, 7) THEN 50 ELSE 0 END),
  CASE MOD(th.id, 3) WHEN 0 THEN 8 WHEN 1 THEN 9 ELSE 10 END,
  CASE MOD(th.id, 3) WHEN 0 THEN 10 WHEN 1 THEN 11 ELSE 12 END,
  (CASE MOD(th.id, 3) WHEN 0 THEN 8 WHEN 1 THEN 9 ELSE 10 END) * (CASE MOD(th.id, 3) WHEN 0 THEN 10 WHEN 1 THEN 11 ELSE 12 END),
  (CASE MOD(th.id, 3) WHEN 0 THEN 8 WHEN 1 THEN 9 ELSE 10 END) * (CASE MOD(th.id, 3) WHEN 0 THEN 10 WHEN 1 THEN 11 ELSE 12 END),
  b'1',
  ml.lang
FROM seed_days d
CROSS JOIN seed_city_lang cl
JOIN seed_movie_lang ml ON ml.lang = cl.lang AND ml.version = cl.version
JOIN movies m ON m.title = ml.movie_title
JOIN theatres th ON th.city = cl.city
WHERE MOD(th.id + m.id, 3) <> 0
  AND MOD(d.day + m.id + th.id, 4) <> 0
  AND (cl.is_primary = 1 OR MOD(d.day + th.id + m.id, 5) <> 0);

-- ---------------------------------------------------------------- seats
INSERT INTO show_seats (show_id, label, reserved)
SELECT
  s.id,
  CONCAT(CHAR(65 + rn.v), sn.v + 1),
  IF(MOD(rn.v * 5 + sn.v * 3 + s.id + IF(DAYOFWEEK(s.starts_at) IN (1, 6, 7), 3, 0), 7) IN (0, 1), b'1', b'0')
FROM shows s
JOIN seed_rows rn ON rn.v < s.seat_rows
JOIN seed_cols sn ON sn.v < s.seats_per_row
ORDER BY s.id, rn.v, sn.v;

-- Keep shows.available_seats consistent with the reserved seats above.
-- Aggregate once and join: a correlated per-show subquery degrades badly at
-- this row count (~380k seats).
UPDATE shows s
JOIN (
    SELECT show_id, SUM(reserved = b'1') AS reserved_count
    FROM show_seats
    GROUP BY show_id
) c ON c.show_id = s.id
SET s.available_seats = s.total_seats - c.reserved_count;

-- ---------------------------------------------------------------- customers
INSERT INTO customers (active, city, email, name, phone) VALUES
  (b'1', 'Mumbai',    'dev.ronit@example.com', 'Ronit Verma',  '9820011223'),
  (b'1', 'Bengaluru', 'dev.aisha@example.com', 'Aisha Khan',   '9900022334'),
  (b'1', 'Hyderabad', 'dev.kiran@example.com', 'Kiran Reddy',  '9950033445');

DROP TEMPORARY TABLE IF EXISTS seed_rows;
DROP TEMPORARY TABLE IF EXISTS seed_cols;
DROP TEMPORARY TABLE IF EXISTS seed_days;
DROP TEMPORARY TABLE IF EXISTS seed_movie_lang;
DROP TEMPORARY TABLE IF EXISTS seed_city_lang;
