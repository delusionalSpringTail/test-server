import { stripe } from "../../config/stripe.js";
import { AppError } from "../../shared/errors/AppError.js";
import { bookingsService } from "../bookings/index.js";
import * as paymentsModel from "./payments.model.js";

export async function verifyCheckoutSession(body, user) {
  const { sessionId } = body ?? {};

  if (!sessionId) {
    throw new AppError(400, "Session ID is required.", { success: false });
  }

  try {
    const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);

    const {
      status,
      payment_status,
      customer_email,
      customer_details,
      metadata,
      payment_intent,
      amount_total,
      currency,
    } = stripeSession;

    // 1. Ensure the session belongs to the authenticated user (or admin)
    if (!metadata?.userId || !metadata?.bookingId) {
      throw new AppError(
        400,
        "Missing booking or user metadata on payment session.",
        { success: false },
      );
    }

    if (String(metadata.userId) !== user.id && user.role !== "admin") {
      throw new AppError(
        403,
        "This payment session does not belong to the current user.",
        { success: false },
      );
    }

    // 2. Confirm Stripe reports the checkout as complete and paid
    if (status !== "complete" || payment_status !== "paid") {
      throw new AppError(400, "Payment verification failed.", {
        success: false,
      });
    }

    // 3. Idempotency: if already saved (e.g. page refresh), return cleanly without duplicating
    const existingPayment = await paymentsModel.findPaymentBySessionId(sessionId);
    if (existingPayment) {
      return {
        success: true,
        alreadyVerified: true,
        message: "Payment already verified.",
        payment: existingPayment,
      };
    }

    // 4. Insert payment record into `payments` collection
    const nowIso = new Date().toISOString();
    const payment = {
      sessionId,
      bookingId: String(metadata.bookingId),
      serviceId: String(metadata.serviceId || ""),
      serviceName: String(metadata.serviceName || ""),
      amountTotal: (amount_total ?? 0) / 100,
      currency: currency || "usd",
      status,
      payment_status,
      customer_email: customer_email || customer_details?.email || "",
      userId: String(metadata.userId),
      payment_intent:
        typeof payment_intent === "string"
          ? payment_intent
          : payment_intent?.id || null,
      payment_date: nowIso,
    };

    const result = await paymentsModel.insertPayment(payment);

    // 5. Mark the booking as paid inside `booking` collection
    const updateResult = await bookingsService.markBookingAsPaid(
      metadata.bookingId,
      {
        sessionId,
        paidAt: nowIso,
      },
    );

    return {
      success: true,
      alreadyVerified: false,
      result,
      updateResult,
      payment: { ...payment, _id: result.insertedId },
    };
  } catch (err) {
    if (err?.code === 11000) {
      const existing = await paymentsModel.findPaymentBySessionId(sessionId);
      return {
        success: true,
        alreadyVerified: true,
        message: "Payment already verified.",
        payment: existing,
      };
    }

    throw err;
  }
}

export function listPayments(queryParams = {}, user) {
  const query = {};
  const isAdmin = user.role === "admin";

  if (isAdmin) {
    if (queryParams.userId) {
      query.userId = String(queryParams.userId).trim();
    }
  } else {
    query.userId = user.id;
  }

  if (queryParams.payment_status) {
    query.payment_status = String(queryParams.payment_status).trim();
  }

  return paymentsModel.findPayments(query);
}
