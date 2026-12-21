package com.movie.book.service;

import com.movie.book.dto.CustomerRequest;
import com.movie.book.dto.CustomerResponse;
import com.movie.book.entity.Customer;
import com.movie.book.exception.ResourceNotFoundException;
import com.movie.book.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    // GET all active customers
    public List<CustomerResponse> findAll() {
        return customerRepository.findAll().stream()
                .filter(Customer::getActive)
                .map(CustomerResponse::from)
                .toList();
    }

    // GET by id
    public CustomerResponse findById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + id));
        return CustomerResponse.from(customer);
    }

    // POST — create new customer
    public CustomerResponse create(CustomerRequest request) {
        if (customerRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException(
                    "Email already registered: " + request.email());
        }

        Customer customer = new Customer(
                null,
                request.name(),
                request.email(),
                request.phone(),
                request.city(),
                true);

        return CustomerResponse.from(customerRepository.save(customer));
    }

    // PUT — update profile
    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + id));

        // if email changed, check it's not taken by another customer
        if (!customer.getEmail().equalsIgnoreCase(request.email())
                && customerRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException(
                    "Email already registered: " + request.email());
        }

        customer.setName(request.name());
        customer.setEmail(request.email());
        customer.setPhone(request.phone());
        customer.setCity(request.city());

        return CustomerResponse.from(customerRepository.save(customer));
    }

    // GET by email
    public CustomerResponse findByEmail(String email) {
        return customerRepository.findByEmail(email.trim().toLowerCase())
                .map(CustomerResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with email: " + email));
    }

    // soft delete
    public void delete(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + id));
        customer.setActive(false);
        customerRepository.save(customer);
    }
}
