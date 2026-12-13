package com.movie.book.dto;

import com.movie.book.entity.Customer;

public record CustomerResponse(
        Long id,
        String name,
        String email,
        String phone,
        String city) {

    public static CustomerResponse from(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getCity());
    }
}
