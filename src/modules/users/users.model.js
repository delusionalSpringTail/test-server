import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.js";

const usersCollection = () => getDb().collection("user");
const sessionsCollection = () => getDb().collection("session");
const accountsCollection = () => getDb().collection("account");

export function findUserById(id) {
  return usersCollection().findOne({ _id: new ObjectId(id) });
}

export function findUserByEmail(email) {
  return usersCollection().findOne({ email });
}

export function findAllUsers() {
  return usersCollection().find().sort({ createdAt: -1 }).toArray();
}

export function deleteUserById(id) {
  return usersCollection().deleteOne({ _id: new ObjectId(id) });
}

export function deleteAuthRecords(id) {
  const userIdMatch = { $in: [new ObjectId(id), id] };
  return Promise.all([
    sessionsCollection().deleteMany({ userId: userIdMatch }),
    accountsCollection().deleteMany({ userId: userIdMatch }),
  ]);
}
