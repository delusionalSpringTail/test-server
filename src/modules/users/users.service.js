import { ObjectId } from "mongodb";
import { AppError } from "../../shared/errors/AppError.js";
import * as usersModel from "./users.model.js";

export async function findUserForAuth(payload) {
  const tokenUserId = payload.id || payload.sub;

  if (tokenUserId && ObjectId.isValid(String(tokenUserId))) {
    return usersModel.findUserById(String(tokenUserId));
  }

  if (payload.email) {
    return usersModel.findUserByEmail(String(payload.email).trim());
  }

  return null;
}

export function getAllUsers() {
  return usersModel.findAllUsers();
}

export async function deleteUser(id, currentUserId) {
  if (!ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid user ID.");
  }

  if (currentUserId === id) {
    throw new AppError(400, "You cannot delete your own admin account.");
  }

  const result = await usersModel.deleteUserById(id);

  if (result.deletedCount === 0) {
    throw new AppError(404, "User not found.");
  }

  await usersModel.deleteAuthRecords(id);

  return {
    acknowledged: result.acknowledged,
    deletedCount: result.deletedCount,
    message: "User blocked and deleted successfully.",
  };
}
