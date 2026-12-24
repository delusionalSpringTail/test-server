import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";
import { env } from "./config/env.js";

try {
  await connectToMongoDB();
  app.listen(env.port, () => {
    console.log(`Example app listening on port ${env.port}`);
  });
} catch (err) {
  console.error("Failed to start server:", err);
  process.exit(1);
}
