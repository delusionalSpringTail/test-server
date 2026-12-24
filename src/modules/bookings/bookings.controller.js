import { AppError } from "../../shared/errors/AppError.js";
import * as bookingsService from "./bookings.service.js";

export async function createBooking(req, res, next) {
  try {
    const result = await bookingsService.createBooking(req.body, req.user);
    res.status(201).send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error creating booking:", err);
    res.status(500).send({ message: "Failed to create booking." });
  }
}

export async function listBookings(req, res, next) {
  try {
    const result = await bookingsService.listBookings(req.query, req.user);
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error fetching bookings:", err);
    res.status(500).send({ message: "Failed to fetch bookings." });
  }
}

export async function getBookingById(req, res, next) {
  try {
    const result = await bookingsService.getBookingById(
      req.params.id,
      req.user,
    );
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error fetching booking:", err);
    res.status(500).send({ message: "Failed to fetch booking." });
  }
}

export async function updateBooking(req, res, next) {
  try {
    const result = await bookingsService.updateBooking(
      req.params.id,
      req.body,
      req.user,
    );
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error updating booking:", err);
    res.status(500).send({ message: "Failed to update booking." });
  }
}
