package com.movie.book.helper;

import com.movie.book.entity.Booking;
import com.movie.book.enums.BookingStatus;

public class BookingValidator {

    public static void validateCanConfirm(Booking booking) {
        if (booking.getStatus() == BookingStatus.EXPIRED) {
            throw new IllegalStateException("Booking has expired");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only PENDING bookings can be confirmed");
        }
    }

    public static void validateCanCancel(Booking booking) {
        if (booking.getStatus() == BookingStatus.CANCELLED
                || booking.getStatus() == BookingStatus.EXPIRED) {
            throw new IllegalStateException("Booking is already " + booking.getStatus());
        }
    }
}
