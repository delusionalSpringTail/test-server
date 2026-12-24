import { Router } from "express";
import { verifyToken, verifyRole } from "../../shared/middleware/auth.middleware.js";
import * as usersController from "./users.controller.js";

const router = Router();

// Admin only: list all users
router.get("/", verifyToken, verifyRole(["admin"]), usersController.getAllUsers);

// Admin only: delete (block) a user and clear linked Better Auth sessions/accounts
router.delete(
  "/:id",
  verifyToken,
  verifyRole(["admin"]),
  usersController.deleteUser,
);

export default router;
