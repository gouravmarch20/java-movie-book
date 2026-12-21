package com.movie.book.service;

import com.movie.book.dto.BookingResponse;
import com.movie.book.dto.CreateBookingRequest;
import com.movie.book.dto.UpdateBookingRequest;
import com.movie.book.entity.Booking;
import com.movie.book.entity.Customer;
import com.movie.book.entity.Show;
import com.movie.book.entity.ShowSeat;
import com.movie.book.enums.BookingAction;
import com.movie.book.enums.BookingStatus;
import com.movie.book.exception.ResourceNotFoundException;
import com.movie.book.helper.BookingValidator;
import com.movie.book.repository.BookingRepository;
import com.movie.book.repository.CustomerRepository;
import com.movie.book.repository.ShowRepository;
import com.movie.book.repository.ShowSeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository  bookingRepository;
    private final ShowRepository     showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final CustomerRepository customerRepository;

    // ── 1. CREATE booking → status = PENDING ─────────────────────────────
    @Transactional
    public BookingResponse book(Long showId, CreateBookingRequest request) {

        Show show = showRepository.findById(showId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Show not found with id: " + showId));

        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + request.customerId()));

        // show must be active
        if (!show.getActive()) {
            throw new IllegalArgumentException("This show is no longer available");
        }

        // show must not have started yet
        if (show.getStartsAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("This show has already started");
        }

        // normalize labels → uppercase + trim  e.g. " a1 " → "A1"
        List<String> labels = request.seatLabels().stream()
                .map(l -> l.trim().toUpperCase(Locale.ROOT))
                .toList();

        // reject duplicates in the same request
        if (labels.stream().distinct().count() != labels.size()) {
            throw new IllegalArgumentException("Duplicate seat labels in request");
        }

        // lock seat rows — blocks concurrent booking of the same seats
        List<ShowSeat> seats = showSeatRepository.findForUpdate(showId, labels);

        // all requested labels must exist for this show
        if (seats.size() != labels.size()) {
            throw new IllegalArgumentException("One or more seat labels are invalid for this show");
        }

        // none can already be reserved
        boolean anyReserved = seats.stream().anyMatch(ShowSeat::getReserved);
        if (anyReserved) {
            throw new IllegalArgumentException("One or more seats are already reserved");
        }

        // reserve seats + decrement count
        seats.forEach(s -> s.setReserved(true));
        show.setAvailableSeats(show.getAvailableSeats() - labels.size());

        // total = price × seat count
        BigDecimal total = show.getTicketPrice()
                .multiply(BigDecimal.valueOf(labels.size()));

        // build booking — PENDING, expires in 15 min
        Booking booking = new Booking();
        booking.setShow(show);
        booking.setCustomer(customer);
        booking.setTotalAmount(total);
        booking.setSeatLabels(labels);
        booking.setStatus(BookingStatus.PENDING);
        booking.setBookedAt(LocalDateTime.now());
        booking.setExpiresAt(LocalDateTime.now().plusMinutes(15));

        return BookingResponse.from(bookingRepository.save(booking));
    }

    // ── 2. UPDATE booking → CONFIRM or CANCEL ────────────────────────────
    @Transactional
    public BookingResponse updateStatus(Long bookingId, UpdateBookingRequest request) {

        // load with joins + verify ownership in one query
        Booking booking = bookingRepository
                .findByIdAndCustomerIdWithDetails(bookingId, request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Booking not found with id: " + bookingId));

        if (request.action() == BookingAction.CONFIRM) {
            BookingValidator.validateCanConfirm(booking);
            booking.setStatus(BookingStatus.CONFIRMED);
            booking.setConfirmedAt(LocalDateTime.now());

        } else if (request.action() == BookingAction.CANCEL) {
            BookingValidator.validateCanCancel(booking);

            // release locked seat rows
            List<ShowSeat> seats = showSeatRepository
                    .findForUpdate(booking.getShow().getId(), booking.getSeatLabels());
            seats.forEach(s -> s.setReserved(false));

            // restore availableSeats
            booking.getShow().setAvailableSeats(
                    booking.getShow().getAvailableSeats() + booking.getSeatLabels().size());

            booking.setStatus(BookingStatus.CANCELLED);
        }

        return BookingResponse.from(bookingRepository.save(booking));
    }

    // ── 3. GET single booking ─────────────────────────────────────────────
    public BookingResponse findById(Long bookingId) {
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Booking not found with id: " + bookingId));
        return BookingResponse.from(booking);
    }

    // ── 4. GET all bookings for a customer ────────────────────────────────
    @Transactional(readOnly = true)
    public List<BookingResponse> findByCustomer(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }
        return bookingRepository
                .findByCustomerIdWithDetails(customerId)
                .stream()
                .map(BookingResponse::from)
                .toList();
    }
}
