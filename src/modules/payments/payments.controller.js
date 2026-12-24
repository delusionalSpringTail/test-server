import { AppError } from "../../shared/errors/AppError.js";
import * as paymentsService from "./payments.service.js";

export async function verifyCheckoutSession(req, res, next) {
  try {
    const result = await paymentsService.verifyCheckoutSession(
      req.body,
      req.user,
    );
    return res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error verifying payment:", err);
    return res.status(500).send({
      success: false,
      message: "Payment verification failed.",
    });
  }
}

export async function listPayments(req, res, next) {
  try {
    const result = await paymentsService.listPayments(req.query, req.user);
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error fetching payments:", err);
    res.status(500).send({ message: "Failed to fetch payments." });
  }
}
