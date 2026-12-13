
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import { prisma } from "../lib/prisma";

const testUser = {
  name: "Test User",
  email: "auth.test@example.com",
  password: "StrongPass123!"
};

describe("Authentication API - RED", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: {
        email: testUser.email
      }
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: testUser.email
      }
    });

    await prisma.$disconnect();
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.status).toBe(201);
      expect(response.body.user).toMatchObject({
        name: testUser.name,
        email: testUser.email,
        role: "USER"
      });
      expect(response.body.user.passwordHash).toBeUndefined();
    });

    it("should reject duplicate email addresses", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);

      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.status).toBe(409);
    });

    it("should store a hashed password", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);

      const user = await prisma.user.findUnique({
        where: {
          email: testUser.email
        }
      });

      expect(user).not.toBeNull();
      expect(user!.passwordHash).not.toBe(testUser.password);
      expect(user!.passwordHash).toMatch(/^\$2[aby]\$/);
    });

    it("should reject weak passwords", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...testUser,
          password: "123"
        });

      expect(response.status).toBe(400);
    });

    it("should reject invalid email addresses", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...testUser,
          email: "invalid-email"
        });

      expect(response.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);
    });

    it("should login successfully and return a JWT", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(response.status).toBe(200);
      expect(response.body.token).toBeDefined();
      expect(typeof response.body.token).toBe("string");
    });

    it("should reject an incorrect password with 401", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: "WrongPassword123!"
        });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /api/auth/me", () => {
    let token: string;

    beforeEach(async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);

      const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password
        });

      token = loginResponse.body.token;
    });

    it("should allow access with a valid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe(testUser.email);
    });

    it("should reject a missing token", async () => {
      const response = await request(app)
        .get("/api/auth/me");

      expect(response.status).toBe(401);
    });

    it("should reject an expired token", async () => {
      const expiredToken = jwt.sign(
        {
          userId: "expired-user",
          role: "USER"
        },
        process.env.JWT_SECRET!,
        {
          expiresIn: -1
        }
      );

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${expiredToken}`);

      expect(response.status).toBe(401);
    });
  });
});
