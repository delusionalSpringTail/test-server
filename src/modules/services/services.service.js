import { ObjectId } from "mongodb";
import { AppError } from "../../shared/errors/AppError.js";
import * as servicesModel from "./services.model.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function createService(body) {
  const data = body ?? {};
  return servicesModel.insertService(data);
}

export function listServices(queryParams = {}) {
  const query = {};

  if (queryParams.category) {
    query.category = queryParams.category;
  }

  if (queryParams.status) {
    query.status = queryParams.status;
  }

  if (queryParams.serviceName) {
    query.serviceName = {
      $regex: escapeRegex(String(queryParams.serviceName).trim()),
      $options: "i",
    };
  }

  if (queryParams.address) {
    query.address = {
      $regex: escapeRegex(String(queryParams.address).trim()),
      $options: "i",
    };
  }

  if (queryParams.search) {
    const search = escapeRegex(String(queryParams.search).trim());
    if (search) {
      query.$or = [
        { serviceName: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
        { status: { $regex: search, $options: "i" } },
      ];
    }
  }

  const sortOption = {};
  if (queryParams.sort === "price-asc") {
    sortOption.price = 1;
  } else if (queryParams.sort === "price-desc") {
    sortOption.price = -1;
  }

  return servicesModel.findServices(query, sortOption);
}

export async function getServiceById(id) {
  if (!ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid service ID.");
  }

  const result = await servicesModel.findServiceById(id);

  if (!result) {
    throw new AppError(404, "Service not found.");
  }

  return result;
}

export async function updateService(id, bodyData) {
  if (!ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid service ID.");
  }

  const body = bodyData ?? {};
  const updates = {};

  if (body.serviceName !== undefined) {
    const trimmed = String(body.serviceName).trim();
    if (!trimmed) {
      throw new AppError(400, "Service name cannot be empty.");
    }
    updates.serviceName = trimmed;
  }

  if (body.status !== undefined) {
    const allowedStatuses = ["active", "inactive", "draft"];
    if (!allowedStatuses.includes(body.status)) {
      throw new AppError(400, "Invalid service status.");
    }
    updates.status = body.status;
  }

  if (body.durationMinutes !== undefined) {
    const duration = Number(body.durationMinutes);
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new AppError(400, "Duration must be greater than 0 minutes.");
    }
    updates.durationMinutes = duration;
  }

  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new AppError(400, "Price must be 0 or greater.");
    }
    updates.price = price;
  }

  if (body.securityDeposit !== undefined) {
    const deposit = Number(body.securityDeposit);
    if (!Number.isFinite(deposit) || deposit < 0) {
      throw new AppError(400, "Security deposit must be 0 or greater.");
    }
    updates.securityDeposit = deposit;
  }

  if (body.instantBook !== undefined) {
    updates.instantBook = Boolean(body.instantBook);
  }

  const stringFields = [
    "category",
    "area",
    "address",
    "overview",
    "providerName",
    "providerEmail",
    "providerImage",
  ];

  for (const field of stringFields) {
    if (body[field] !== undefined) {
      updates[field] = String(body[field]).trim();
    }
  }

  const arrayFields = [
    "images",
    "audience",
    "accessAndFacilities",
    "bookingPerks",
    "awards",
  ];

  for (const field of arrayFields) {
    if (Array.isArray(body[field])) {
      updates[field] = body[field]
        .map((item) => String(item).trim())
        .filter(Boolean);
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(400, "No valid fields to update.");
  }

  updates.updatedAt = new Date().toISOString();

  const updatedService = await servicesModel.updateServiceById(id, updates);

  if (!updatedService) {
    throw new AppError(404, "Service not found.");
  }

  return {
    acknowledged: true,
    modifiedCount: 1,
    data: updatedService,
  };
}

export async function deleteService(id) {
  if (!ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid service ID.");
  }

  const result = await servicesModel.deleteServiceById(id);

  if (result.deletedCount === 0) {
    throw new AppError(404, "Service not found.");
  }

  return {
    acknowledged: result.acknowledged,
    deletedCount: result.deletedCount,
    message: "Service deleted successfully.",
  };
}
