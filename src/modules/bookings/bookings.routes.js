import { Router } from "express";
import { verifyToken } from "../../shared/middleware/auth.middleware.js";
import * as bookingsController from "./bookings.controller.js";

const router = Router();

// Authenticated users: create a booking tied strictly to req.user
router.post("/", verifyToken, bookingsController.createBooking);

// Authenticated users: admin/staff see all (optionally filtered); regular users see only their own
router.get("/", verifyToken, bookingsController.listBookings);

// Authenticated users: owner, staff, or admin only
router.get("/:id", verifyToken, bookingsController.getBookingById);

// Authenticated users:
// - Regular user: can only cancel their own pending booking
// - Staff: can update appointmentStatus
// - Admin: can update appointmentStatus and paymentStatus
router.patch("/:id", verifyToken, bookingsController.updateBooking);

export default router;
