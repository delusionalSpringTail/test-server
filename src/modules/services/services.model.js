import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.js";

const servicesCollection = () => getDb().collection("services");

export function insertService(data) {
  return servicesCollection().insertOne(data);
}

export function findServices(query, sortOption) {
  return servicesCollection().find(query).sort(sortOption).toArray();
}

export function findServiceById(id) {
  return servicesCollection().findOne({ _id: new ObjectId(id) });
}

export function updateServiceById(id, updates) {
  return servicesCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: updates },
    { returnDocument: "after" },
  );
}

export function deleteServiceById(id) {
  return servicesCollection().deleteOne({ _id: new ObjectId(id) });
}
