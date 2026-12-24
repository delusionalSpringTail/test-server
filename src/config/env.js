import "dotenv/config";

const clientUrl = process.env.CLIENT_URL?.replace(/\/+$/, "");
if (!clientUrl) {
  console.warn(
    "Warning: CLIENT_URL is not set. Protected routes will fail until CLIENT_URL is configured.",
  );
}

export const env = {
  port: process.env.PORT || 8000,
  mongoUri: process.env.MONGODB_URI,
  dbName: "trimly",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  clientUrl,
};
