import { AppError } from "../../shared/errors/AppError.js";
import * as usersService from "./users.service.js";

export async function getAllUsers(req, res, next) {
  try {
    const result = await usersService.getAllUsers();
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error fetching users:", err);
    res.status(500).send({ message: "Failed to fetch users." });
  }
}

export async function deleteUser(req, res, next) {
  try {
    const result = await usersService.deleteUser(req.params.id, req.user.id);
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error deleting user:", err);
    res.status(500).send({ message: "Failed to delete user." });
  }
}
