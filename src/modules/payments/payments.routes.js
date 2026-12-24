import { Router } from "express";
import { verifyToken } from "../../shared/middleware/auth.middleware.js";
import * as paymentsController from "./payments.controller.js";

const router = Router();

// Authenticated users: verify their own Stripe Checkout session and mark booking as paid
router.post(
  "/checkout-verify",
  verifyToken,
  paymentsController.verifyCheckoutSession,
);

// Authenticated users: admin sees all payments (optionally filtered); others see only their own
router.get("/", verifyToken, paymentsController.listPayments);

export default router;
