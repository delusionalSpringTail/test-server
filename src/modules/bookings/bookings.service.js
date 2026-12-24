import { ObjectId } from "mongodb";
import { AppError } from "../../shared/errors/AppError.js";
import { servicesService } from "../services/index.js";
import * as bookingsModel from "./bookings.model.js";

export async function createBooking(body, user) {
  const { serviceId, bookingDate, userName } = body ?? {};

  if (!serviceId || !bookingDate) {
    throw new AppError(400, "serviceId and bookingDate are required.");
  }

  const serviceDoc = await servicesService.getServiceById(serviceId);

  if (serviceDoc.status !== "active") {
    throw new AppError(400, "This service is not currently available.");
  }

  const bookingData = {
    serviceId: serviceDoc._id.toString(),
    serviceName: serviceDoc.serviceName,
    category: serviceDoc.category,
    durationMinutes: Number(serviceDoc.durationMinutes) || 0,
    price: Number(serviceDoc.price) || 0,
    securityDeposit: Number(serviceDoc.securityDeposit) || 0,
    area: serviceDoc.area || "",
    address: serviceDoc.address || "",
    instantBook: Boolean(serviceDoc.instantBook),
    serviceImage: Array.isArray(serviceDoc.images)
      ? serviceDoc.images[0] || ""
      : "",
    providerName: serviceDoc.providerName || "",
    providerEmail: serviceDoc.providerEmail || "",
    providerImage: serviceDoc.providerImage || "",
    bookingDate: String(bookingDate).trim(),
    appointmentStatus: "pending", // "pending" | "confirmed" | "canceled"
    paymentStatus: "unpaid",
    userId: user.id,
    userEmail: user.email,
    userName: String(userName || user.name || "").trim(),
    createdAt: new Date().toISOString(),
  };

  return bookingsModel.insertBooking(bookingData);
}

export function listBookings(queryParams = {}, user) {
  const query = {};
  const isPrivileged = ["admin", "staff"].includes(user.role);

  if (isPrivileged) {
    if (queryParams.userId) {
      query.userId = String(queryParams.userId).trim();
    }
  } else {
    query.userId = user.id;
  }

  if (queryParams.appointmentStatus) {
    query.appointmentStatus = String(queryParams.appointmentStatus).trim();
  }

  if (queryParams.paymentStatus) {
    query.paymentStatus = String(queryParams.paymentStatus).trim();
  }

  return bookingsModel.findBookings(query);
}

export async function getBookingById(id, user) {
  if (!ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid booking ID.");
  }

  const result = await bookingsModel.findBookingById(id);

  if (!result) {
    throw new AppError(404, "Booking not found.");
  }

  const isPrivileged = ["admin", "staff"].includes(user.role);
  if (!isPrivileged && result.userId !== user.id) {
    throw new AppError(403, "Not authorized to view this booking.");
  }

  return result;
}

export async function updateBooking(id, body, user) {
  const { appointmentStatus, paymentStatus } = body ?? {};

  if (!ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid booking ID.");
  }

  const allowedAppointmentStatuses = ["pending", "confirmed", "canceled"];
  const allowedPaymentStatuses = ["unpaid", "paid"];

  if (
    appointmentStatus !== undefined &&
    !allowedAppointmentStatuses.includes(appointmentStatus)
  ) {
    throw new AppError(400, "Invalid appointmentStatus.");
  }

  if (
    paymentStatus !== undefined &&
    !allowedPaymentStatuses.includes(paymentStatus)
  ) {
    throw new AppError(400, "Invalid paymentStatus.");
  }

  const existing = await bookingsModel.findBookingById(id);

  if (!existing) {
    throw new AppError(404, "Booking not found.");
  }

  const isAdmin = user.role === "admin";
  const isPrivileged = isAdmin || user.role === "staff";
  const isOwner = existing.userId === user.id;

  if (!isPrivileged && !isOwner) {
    throw new AppError(403, "Not authorized to update this booking.");
  }

  // Only admins can manually toggle paymentStatus (users pay via /payments/checkout-verify)
  if (paymentStatus !== undefined && !isAdmin) {
    throw new AppError(
      403,
      "Forbidden: Only admins can update payment status directly.",
    );
  }

  // Regular users can only cancel their own bookings
  if (
    !isPrivileged &&
    appointmentStatus !== undefined &&
    appointmentStatus !== "canceled"
  ) {
    throw new AppError(
      403,
      "Forbidden: You can only cancel pending appointments.",
    );
  }

  const updates = {};

  if (appointmentStatus === "canceled") {
    if (!isPrivileged && existing.appointmentStatus !== "pending") {
      throw new AppError(400, "Only pending appointments can be canceled.");
    }
    updates.appointmentStatus = "canceled";
    updates.canceledAt = new Date().toISOString();
  } else if (appointmentStatus !== undefined) {
    updates.appointmentStatus = appointmentStatus;
  }

  const effectiveAppointmentStatus =
    updates.appointmentStatus ?? existing.appointmentStatus;

  if (paymentStatus === "paid") {
    if (effectiveAppointmentStatus !== "confirmed") {
      throw new AppError(400, "Only confirmed appointments can be paid.");
    }
    if (existing.paymentStatus === "paid") {
      throw new AppError(400, "This appointment is already paid.");
    }
    updates.paymentStatus = "paid";
    updates.paidAt = new Date().toISOString();
  } else if (paymentStatus !== undefined) {
    updates.paymentStatus = paymentStatus;
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(400, "No valid fields to update.");
  }

  updates.updatedAt = new Date().toISOString();

  const updatedBooking = await bookingsModel.updateBookingById(id, updates);

  return {
    acknowledged: true,
    modifiedCount: 1,
    data: updatedBooking,
  };
}

export async function markBookingAsPaid(bookingId, { sessionId, paidAt }) {
  if (!ObjectId.isValid(bookingId)) {
    return null;
  }

  return bookingsModel.updateBookingPayment(bookingId, {
    paymentStatus: "paid",
    paymentSessionId: sessionId,
    paidAt,
    updatedAt: paidAt,
  });
}
