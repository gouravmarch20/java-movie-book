-- V4: Add booking flow tables and version column for optimistic locking
-- Adds: bookings, booking_seats
-- Patches: shows (version column for @Version), show_seats (unique constraint)

-- ── 1. Add optimistic lock version column to shows ────────────────────────
ALTER TABLE `shows`
    ADD COLUMN `version` bigint NOT NULL DEFAULT 0;

-- ── 2. Add unique constraint to show_seats (show_id + label must be unique) ──
ALTER TABLE `show_seats`
    ADD CONSTRAINT `uk_show_seat` UNIQUE (`show_id`, `label`);

-- ── 2. bookings table ─────────────────────────────────────────────────────
CREATE TABLE `bookings` (
    `id`           bigint         NOT NULL AUTO_INCREMENT,
    `show_id`      bigint         NOT NULL,
    `customer_id`  bigint         NOT NULL,
    `total_amount` decimal(38,2)  NOT NULL,
    `status`       varchar(20)    NOT NULL,
    `booked_at`    datetime(6)    NOT NULL,
    `confirmed_at` datetime(6)    DEFAULT NULL,
    `expires_at`   datetime(6)    NOT NULL,
    PRIMARY KEY (`id`),
    KEY `FK_bookings_show`     (`show_id`),
    KEY `FK_bookings_customer` (`customer_id`),
    KEY `IDX_bookings_status_expires` (`status`, `expires_at`),
    CONSTRAINT `FK_bookings_show`     FOREIGN KEY (`show_id`)     REFERENCES `shows`     (`id`),
    CONSTRAINT `FK_bookings_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ── 3. booking_seats table (element collection) ───────────────────────────
CREATE TABLE `booking_seats` (
    `booking_id`  bigint       NOT NULL,
    `seat_label`  varchar(10)  NOT NULL,
    KEY `FK_booking_seats_booking` (`booking_id`),
    CONSTRAINT `FK_booking_seats_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
