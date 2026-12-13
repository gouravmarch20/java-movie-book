-- Dev seed data (runs only in the 'dev' profile).
-- Coverage: 5 cities / 3 theatres per city, 8 movies, language-wise shows
-- for every movie+language that is relevant per city, one show per theatre per
-- slot, from CURDATE() through CURDATE() + 30 days (31 calendar days).
-- Dates are computed relative to the day the migration first runs, so any
-- developer seeding a fresh database gets "today -> next 30 days" out of the box.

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

-- Languages each movie is screened in, with one slot per (movie, language).
DROP TEMPORARY TABLE IF EXISTS seed_movie_lang;
CREATE TEMPORARY TABLE seed_movie_lang (
  movie_title VARCHAR(255), lang VARCHAR(255), hh INT, mm INT
);
INSERT INTO seed_movie_lang (movie_title, lang, hh, mm) VALUES
  ('Pathaan',      'Hindi',    11,  0),
  ('Pathaan',      'Hindi',    18, 30),
  ('Pathaan',      'English',  14, 15),
  ('Jawan',        'Hindi',    10, 30),
  ('Jawan',        'Tamil',    13, 45),
  ('Jawan',        'Tamil',    20, 15),
  ('Jawan',        'Telugu',   17, 30),
  ('Inception',   'English',  12,  0),
  ('Inception',   'English',  19, 45),
  ('Inception',   'Hindi',    15, 30),
  ('Leo',          'Tamil',    11, 30),
  ('Leo',          'Telugu',   16, 15),
  ('Salaar',       'Telugu',   10, 45),
  ('Salaar',       'Hindi',    19,  0),
  ('Dangal',       'Hindi',    18, 15),
  ('Oppenheimer', 'English',  20, 30),
  ('Kantara',      'Kannada',  12, 45),
  ('Kantara',      'Kannada',  19, 45),
  ('Kantara',      'Hindi',    16, 45),
  ('Kantara',      'Telugu',   21, 15);

-- Languages that are actually screened per city.
DROP TEMPORARY TABLE IF EXISTS seed_city_lang;
CREATE TEMPORARY TABLE seed_city_lang (city VARCHAR(255), lang VARCHAR(255));
INSERT INTO seed_city_lang (city, lang) VALUES
  ('Mumbai',    'Hindi'),   ('Mumbai',    'English'),
  ('Delhi',     'Hindi'),   ('Delhi',     'English'),
  ('Bengaluru', 'Kannada'), ('Bengaluru', 'Hindi'),
  ('Bengaluru', 'English'), ('Bengaluru', 'Tamil'),
  ('Hyderabad', 'Telugu'),  ('Hyderabad', 'Hindi'),
  ('Hyderabad', 'English'),
  ('Chennai',   'Tamil'),   ('Chennai',   'English'),
  ('Chennai',   'Telugu');

-- ---------------------------------------------------------------- movies
INSERT INTO movies (active, certificate, description, duration_minutes, genre, language, poster_url, title, trailer_url) VALUES
  (b'1', 'UA',   'An ex-spy comes out of retirement for one last high-stakes mission against a rogue mercenary outfit.', 165, 'Action Thriller', 'Hindi',   'https://image.tmdb.org/t/p/w500/qk0RSV0D0fFfLZLhKmG8Lbc6rOe.jpg', 'Pathaan',      'https://www.youtube.com/watch?v=vR8j7R8i-u8'),
  (b'1', 'UA',   'A man sets out to rectify the wrongs in society with an audacious plan that puts a whole system on trial.', 169, 'Action Drama',    'Hindi',   'https://image.tmdb.org/t/p/w500/pZNkpZV4CwCdS6lW6mH6mH6kH2f.jpg', 'Jawan',        'https://www.youtube.com/watch?v=PCPVnWQ3nS8'),
  (b'1', 'UA',   'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.', 148, 'Sci-Fi',          'English', 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', 'Inception',   'https://www.youtube.com/watch?v=YoHD9XEInc0'),
  (b'1', 'UA',   'A mild-mannered cafe owner becomes the target of a ruthless drug syndicate and answers with calculated violence.', 164, 'Action Thriller', 'Tamil',   'https://image.tmdb.org/t/p/w500/lNkDYKmrVem4S9hDbBd3LJGKGPY.jpg', 'Leo',          'https://www.youtube.com/watch?v=VdKvWWbVFIU'),
  (b'1', 'A',    'A revolutionary turns vigilante and wages a brutal war against an empire of crime.', 175, 'Action Drama',     'Telugu',  'https://image.tmdb.org/t/p/w500/6GenFbGA7LmS2mDvVnWaxFY7KMl.jpg', 'Salaar',       'https://www.youtube.com/watch?v=ttgJ9Mv3VL8'),
  (b'1', 'PG',   'A former wrestler trains his daughters to become world-class wrestlers against all social odds.', 161, 'Sports Drama',    'Hindi',   'https://image.tmdb.org/t/p/w500/lNkDYKmrVem4S9hDbBd3LJGKGPY.jpg', 'Dangal',       'https://www.youtube.com/watch?v=x_7YlGv9u1g'),
  (b'1', 'UA',   'The story of the scientist who led the Manhattan Project and built the atomic bomb.', 180, 'Historical Drama', 'English', 'https://image.tmdb.org/t/p/w500/8Gxv8gSICKUYGxYT6LnS3KCGZ2h.jpg', 'Oppenheimer', 'https://www.youtube.com/watch?v=uYPbbksJxIg'),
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
INSERT INTO shows (movie_id, theatre_id, starts_at, ends_at, ticket_price,
                   seat_rows, seats_per_row, total_seats, available_seats, active, language)
SELECT
  m.id,
  th.id,
  TIMESTAMP(CURDATE() + INTERVAL d.day DAY)
      + INTERVAL (ml.hh * 60 + ml.mm + MOD(th.id * 7, 5) * 10) MINUTE AS starts_at,
  TIMESTAMP(CURDATE() + INTERVAL d.day DAY)
      + INTERVAL (ml.hh * 60 + ml.mm + MOD(th.id * 7, 5) * 10) MINUTE
      + INTERVAL (m.duration_minutes + 25) MINUTE                 AS ends_at,
  (CASE cl.city WHEN 'Mumbai' THEN 240 WHEN 'Delhi' THEN 220
                WHEN 'Hyderabad' THEN 210 ELSE 200 END
   + CASE ml.lang WHEN 'English' THEN 60 WHEN 'Telugu' THEN 20
                 WHEN 'Tamil' THEN 20 ELSE 0 END
   + CASE WHEN MOD(th.id, 3) = 2 THEN 40 ELSE 0 END)               AS ticket_price,
  CASE MOD(th.id, 3) WHEN 0 THEN 8 WHEN 1 THEN 9 ELSE 10 END       AS seat_rows,
  CASE MOD(th.id, 3) WHEN 0 THEN 10 WHEN 1 THEN 11 ELSE 12 END     AS seats_per_row,
  (CASE MOD(th.id, 3) WHEN 0 THEN 8 WHEN 1 THEN 9 ELSE 10 END)
    * (CASE MOD(th.id, 3) WHEN 0 THEN 10 WHEN 1 THEN 11 ELSE 12 END) AS total_seats,
  (CASE MOD(th.id, 3) WHEN 0 THEN 8 WHEN 1 THEN 9 ELSE 10 END)
    * (CASE MOD(th.id, 3) WHEN 0 THEN 10 WHEN 1 THEN 11 ELSE 12 END) AS available_seats,
  b'1',
  ml.lang
FROM seed_days d
CROSS JOIN seed_city_lang cl
JOIN seed_movie_lang ml ON ml.lang = cl.lang
JOIN movies m           ON m.title = ml.movie_title
JOIN theatres th        ON th.city = cl.city
                        AND MOD(th.id + m.id, 3) <> 0;

-- ---------------------------------------------------------------- seats
INSERT INTO show_seats (show_id, label, reserved)
SELECT
  s.id,
  CONCAT(CHAR(65 + rn.v), sn.v + 1),
  IF(MOD(rn.v * 5 + sn.v * 3 + s.id, 7) IN (0, 1), b'1', b'0')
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
