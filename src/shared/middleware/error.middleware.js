import { AppError } from "../errors/AppError.js";

export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).send({
      ...err.extra,
      message: err.message,
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).send({ message: "Server Error!" });
}
