import { getDb } from "../../config/db.js";

const paymentsCollection = () => getDb().collection("payments");

export function findPaymentBySessionId(sessionId) {
  return paymentsCollection().findOne({ sessionId });
}

export function insertPayment(payment) {
  return paymentsCollection().insertOne(payment);
}

export function findPayments(query) {
  return paymentsCollection()
    .find(query)
    .sort({ payment_date: -1, _id: -1 })
    .toArray();
}
