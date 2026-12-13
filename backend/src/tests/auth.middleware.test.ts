import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";

import {
  authenticate,
  requireAdmin
} from "../middleware/auth.middleware";

app.get(
  "/api/test/admin",
  authenticate,
  requireAdmin,
  (_req, res) => {
    res.status(200).json({
      message: "Admin access granted"
    });
  }
);

describe("Admin Authorization Middleware", () => {
  const secret = process.env.JWT_SECRET!;

  it("should allow an ADMIN user", async () => {
    const token = jwt.sign(
      { userId: "admin-test", role: "ADMIN" },
      secret,
      { expiresIn: "1h" }
    );

    const response = await request(app)
      .get("/api/test/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Admin access granted");
  });

  it("should reject a normal USER", async () => {
    const token = jwt.sign(
      { userId: "user-test", role: "USER" },
      secret,
      { expiresIn: "1h" }
    );

    const response = await request(app)
      .get("/api/test/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  it("should reject a request without a token", async () => {
    const response = await request(app)
      .get("/api/test/admin");

    expect(response.status).toBe(401);
  });
});