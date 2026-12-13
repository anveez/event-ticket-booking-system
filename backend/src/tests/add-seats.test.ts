
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import { prisma } from "../lib/prisma";

describe("Add Seats API - RED", () => {
  let adminToken: string;
  let userToken: string;

  const adminId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const userId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

  const eventData = {
    eventCode: "ADD-SEATS-001",
    name: "Technology Conference",
    venue: "Kochi Convention Centre",
    category: "Technology",
    dateTime: new Date("2030-06-15T10:00:00.000Z"),
    ticketPrice: 500,
    seatsAvailable: 100
  };

  let eventId: string;

  beforeAll(() => {
    adminToken = jwt.sign(
      { userId: adminId, role: "ADMIN" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    userToken = jwt.sign(
      { userId, role: "USER" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );
  });

  beforeEach(async () => {
    await prisma.booking.deleteMany({
      where: { event: { eventCode: "ADD-SEATS-001" } }
    });

    await prisma.event.deleteMany({
      where: { eventCode: "ADD-SEATS-001" }
    });

    const event = await prisma.event.create({
      data: eventData
    });

    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: { event: { eventCode: "ADD-SEATS-001" } }
    });

    await prisma.event.deleteMany({
      where: { eventCode: "ADD-SEATS-001" }
    });

    await prisma.$disconnect();
  });

  describe("POST /api/events/:id/seats", () => {
    it("should allow an admin to add seats to an event", async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(200);
      expect(response.body.event.seatsAvailable).toBe(150);
    });

    it("should reject adding seats by a normal user", async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(403);
    });

    it.each([
      ["zero", 0],
      ["negative", -10],
      ["decimal", 1.5]
    ])("should reject %s number of seats", async (_label, seats) => {
      const response = await request(app)
        .post(`/api/events/${eventId}/seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats });

      expect(response.status).toBe(400);
    });
  });
});
