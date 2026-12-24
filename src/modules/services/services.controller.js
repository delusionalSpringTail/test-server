import { AppError } from "../../shared/errors/AppError.js";
import * as servicesService from "./services.service.js";

export async function createService(req, res, next) {
  try {
    const result = await servicesService.createService(req.body);
    res.status(201).send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error creating service:", err);
    res.status(500).send({ message: "Failed to create service." });
  }
}

export async function listServices(req, res, next) {
  try {
    const result = await servicesService.listServices(req.query);
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error fetching services:", err);
    res.status(500).send({ message: "Failed to fetch services." });
  }
}

export async function getServiceById(req, res, next) {
  try {
    const result = await servicesService.getServiceById(req.params.id);
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error fetching service:", err);
    res.status(500).send({ message: "Failed to fetch service." });
  }
}

export async function updateService(req, res, next) {
  try {
    const result = await servicesService.updateService(req.params.id, req.body);
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error updating service:", err);
    res.status(500).send({ message: "Failed to update service." });
  }
}

export async function deleteService(req, res, next) {
  try {
    const result = await servicesService.deleteService(req.params.id);
    res.send(result);
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    console.error("Error deleting service:", err);
    res.status(500).send({ message: "Failed to delete service." });
  }
}
