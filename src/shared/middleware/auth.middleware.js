import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../../config/env.js";
import { findUserForAuth } from "../../modules/users/users.service.js";

// Cache JWKS once at module level instead of recreating it on every request
const JWKS = env.clientUrl
  ? createRemoteJWKSet(new URL(`${env.clientUrl}/api/auth/jwks`))
  : null;

export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send({ message: "Unauthorized!" });
  }

  const token = authHeader.split(" ")[1]?.trim();
  if (!token) {
    return res.status(401).send({ message: "Unauthorized!" });
  }

  if (!JWKS) {
    return res
      .status(500)
      .send({ message: "Server auth configuration error." });
  }

  try {
    const { payload } = await jwtVerify(token, JWKS);

    // Confirm user still exists (blocks deleted users immediately) and pull authoritative role
    const dbUser = await findUserForAuth(payload);

    if (!dbUser) {
      return res
        .status(401)
        .send({ message: "Unauthorized: Account not found or removed." });
    }

    req.user = {
      ...payload,
      id: dbUser._id.toString(),
      email: dbUser.email || String(payload.email || "").trim(),
      name: dbUser.name || String(payload.name || "").trim(),
      role: dbUser.role || payload.role || "user",
    };

    return next();
  } catch (error) {
    const code = error?.code || "";
    if (
      code.startsWith("ERR_JWT") ||
      code.startsWith("ERR_JWS") ||
      code.startsWith("ERR_JOSE") ||
      code === "ERR_JWKS_NO_MATCHING_KEY"
    ) {
      return res
        .status(401)
        .send({ message: "Unauthorized: Invalid or expired token." });
    }

    console.error("Token verification error:", error);
    return res.status(500).send({ message: "Server Error!" });
  }
};

export const verifyRole = (roles = []) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).send({ message: "Unauthorized!" });
    }

    const role = req.user.role;

    if (role && allowedRoles.includes(role)) {
      return next();
    }

    return res.status(403).send({
      message:
        "Forbidden: You do not have the required role to access this resource.",
    });
  };
};
