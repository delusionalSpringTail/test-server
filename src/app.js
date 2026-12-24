import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./config/db.js";
import { errorHandler } from "./shared/middleware/error.middleware.js";
import { servicesRoutes } from "./modules/services/index.js";
import { bookingsRoutes } from "./modules/bookings/index.js";
import { paymentsRoutes } from "./modules/payments/index.js";
import { usersRoutes } from "./modules/users/index.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello backend!");
});

app.use(async (req, res, next) => {
  try {
    await connectToMongoDB();
    return next();
  } catch (err) {
    return next(err);
  }
});

app.use("/services", servicesRoutes);
app.use("/bookings", bookingsRoutes);
app.use("/payments", paymentsRoutes);
app.use("/users", usersRoutes);

app.use(errorHandler);

export default app;
