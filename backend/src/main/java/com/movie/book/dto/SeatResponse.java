package com.movie.book.dto;

import com.movie.book.entity.ShowSeat;

public record SeatResponse(String label, Boolean reserved) {

    public static SeatResponse from(ShowSeat seat) {
        return new SeatResponse(seat.getLabel(), seat.getReserved());
    }
}
