import { Router } from "express";
import { verifyToken, verifyRole } from "../../shared/middleware/auth.middleware.js";
import * as servicesController from "./services.controller.js";

const router = Router();

// Admin only: create a new service
router.post(
  "/",
  verifyToken,
  verifyRole(["admin"]),
  servicesController.createService,
);

// Public: browse/search services (used by home page, /services, and admin catalog)
router.get("/", servicesController.listServices);

// Public: get single service details
router.get("/:id", servicesController.getServiceById);

// Admin only: update an existing service
router.patch(
  "/:id",
  verifyToken,
  verifyRole(["admin"]),
  servicesController.updateService,
);

// Admin only: delete a service
router.delete(
  "/:id",
  verifyToken,
  verifyRole(["admin"]),
  servicesController.deleteService,
);

export default router;
