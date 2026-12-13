
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import { prisma } from "../lib/prisma";

describe("GET /api/bookings/me", () => {
  const userEmail = "my-bookings-user@example.com";
  const otherEmail = "my-bookings-other@example.com";
  const eventCode = "MY-BOOKINGS-RED-001";

  let userId: string;
  let otherUserId: string;
  let token: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany({
      where: {
        OR: [
          { user: { email: { in: [userEmail, otherEmail] } } },
          { event: { eventCode } }
        ]
      }
    });

    await prisma.event.deleteMany({
      where: { eventCode }
    });

    await prisma.user.deleteMany({
      where: {
        email: { in: [userEmail, otherEmail] }
      }
    });

    const user = await prisma.user.create({
      data: {
        name: "My Bookings User",
        email: userEmail,
        passwordHash: "test-password-hash"
      }
    });

    const otherUser = await prisma.user.create({
      data: {
        name: "Other User",
        email: otherEmail,
        passwordHash: "test-password-hash"
      }
    });

    userId = user.id;
    otherUserId = otherUser.id;

    token = jwt.sign(
      { userId, role: "USER" },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" }
    );

    const event = await prisma.event.create({
      data: {
        eventCode,
        name: "My Bookings Test Event",
        venue: "Kochi Convention Centre",
        category: "Technology",
        dateTime: new Date("2040-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        seatsAvailable: 100
      }
    });

    await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 2,
        totalPrice: 1000
      }
    });

    await prisma.booking.create({
      data: {
        userId: otherUserId,
        eventId: event.id,
        tickets: 3,
        totalPrice: 1500
      }
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        OR: [
          { user: { email: { in: [userEmail, otherEmail] } } },
          { event: { eventCode } }
        ]
      }
    });

    await prisma.event.deleteMany({
      where: { eventCode }
    });

    await prisma.user.deleteMany({
      where: {
        email: { in: [userEmail, otherEmail] }
      }
    });

    await prisma.$disconnect();
  });

  it("should return only the authenticated user's bookings", async () => {
    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].userId).toBe(userId);
    expect(response.body.bookings[0].tickets).toBe(2);
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app)
      .get("/api/bookings/me");

    expect(response.status).toBe(401);
  });
});
