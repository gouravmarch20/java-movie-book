-- Baseline schema, byte-for-byte the DDL Hibernate generates for the entities
-- (com.movie.book.entity.*). Kept in Flyway so a fresh developer database gets
-- the same schema as the running app, after which spring.jpa.hibernate.ddl-auto=validate
-- in the dev profile verifies the mappings against it.
CREATE TABLE IF NOT EXISTS `customers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `city` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `phone` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_customer_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `movies` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `certificate` varchar(255) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `duration_minutes` int DEFAULT NULL,
  `genre` varchar(255) DEFAULT NULL,
  `language` varchar(255) DEFAULT NULL,
  `poster_url` varchar(255) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `trailer_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_movie_title` (`title`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `theatres` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) DEFAULT NULL,
  `city` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `shows` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `available_seats` int DEFAULT NULL,
  `ends_at` datetime(6) DEFAULT NULL,
  `seat_rows` int DEFAULT NULL,
  `seats_per_row` int DEFAULT NULL,
  `starts_at` datetime(6) DEFAULT NULL,
  `ticket_price` decimal(38,2) DEFAULT NULL,
  `total_seats` int DEFAULT NULL,
  `movie_id` bigint NOT NULL,
  `theatre_id` bigint NOT NULL,
  `language` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_shows_movie` (`movie_id`),
  KEY `FK_shows_theatre` (`theatre_id`),
  KEY `IDX_shows_starts_at` (`starts_at`),
  CONSTRAINT `FK_shows_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`),
  CONSTRAINT `FK_shows_theatre` FOREIGN KEY (`theatre_id`) REFERENCES `theatres` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `show_seats` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `label` varchar(255) NOT NULL,
  `reserved` bit(1) NOT NULL,
  `show_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_show_seats_show` (`show_id`),
  CONSTRAINT `FK_show_seats_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
