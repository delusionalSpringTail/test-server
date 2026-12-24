import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.js";

const bookingCollection = () => getDb().collection("booking");

export function insertBooking(data) {
  return bookingCollection().insertOne(data);
}

export function findBookings(query) {
  return bookingCollection().find(query).sort({ createdAt: -1 }).toArray();
}

export function findBookingById(id) {
  return bookingCollection().findOne({ _id: new ObjectId(id) });
}

export function updateBookingById(id, updates) {
  return bookingCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: updates },
    { returnDocument: "after" },
  );
}

export function updateBookingPayment(id, updates) {
  return bookingCollection().updateOne(
    { _id: new ObjectId(id) },
    { $set: updates },
  );
}
