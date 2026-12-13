
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import { prisma } from "../lib/prisma";

describe("Booking API", () => {
  const testEmail = "booking-red-user@example.com";
  const testEventCode = "BOOKING-RED-001";

  let userId: string;
  let eventId: string;
  let token: string;

  const createToken = (id: string) =>
    jwt.sign(
      { userId: id, role: "USER" },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" }
    );

  beforeEach(async () => {
    await prisma.booking.deleteMany({
      where: {
        event: {
          eventCode: testEventCode
        }
      }
    });

    await prisma.event.deleteMany({
      where: { eventCode: testEventCode }
    });

    await prisma.user.deleteMany({
      where: { email: testEmail }
    });

    const user = await prisma.user.create({
      data: {
        name: "Booking Test User",
        email: testEmail,
        passwordHash: "test-password-hash"
      }
    });

    userId = user.id;
    token = createToken(userId);

    const event = await prisma.event.create({
      data: {
        eventCode: testEventCode,
        name: "Booking Test Event",
        venue: "Kochi Convention Centre",
        category: "Technology",
        dateTime: new Date("2040-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        seatsAvailable: 10
      }
    });

    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        event: {
          eventCode: testEventCode
        }
      }
    });

    await prisma.event.deleteMany({
      where: { eventCode: testEventCode }
    });

    await prisma.user.deleteMany({
      where: { email: testEmail }
    });

    await prisma.$disconnect();
  });

  describe("POST /api/bookings", () => {
    it("should successfully book tickets and calculate total price", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${token}`)
        .send({
          eventId,
          tickets: 2
        });

      expect(response.status).toBe(201);
      expect(response.body.booking.tickets).toBe(2);
      expect(Number(response.body.booking.totalPrice)).toBe(1000);

      const updatedEvent = await prisma.event.findUnique({
        where: { id: eventId }
      });

      expect(updatedEvent?.seatsAvailable).toBe(8);
    });

    it.each([0, -1, 1.5, "abc"])(
      "should reject invalid ticket quantity: %s",
      async (tickets) => {
        const response = await request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${token}`)
          .send({
            eventId,
            tickets
          });

        expect(response.status).toBe(400);

        const updatedEvent = await prisma.event.findUnique({
          where: { id: eventId }
        });

        expect(updatedEvent?.seatsAvailable).toBe(10);
      }
    );

    it("should reject booking when requested tickets exceed available seats", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${token}`)
        .send({
          eventId,
          tickets: 11
        });

      expect(response.status).toBe(409);

      const updatedEvent = await prisma.event.findUnique({
        where: { id: eventId }
      });

      expect(updatedEvent?.seatsAvailable).toBe(10);
    });

    it("should reject booking for a past event", async () => {
      await prisma.event.update({
        where: { id: eventId },
        data: {
          dateTime: new Date("2020-01-01T10:00:00.000Z")
        }
      });

      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${token}`)
        .send({
          eventId,
          tickets: 2
        });

      expect(response.status).toBe(409);

      const updatedEvent = await prisma.event.findUnique({
        where: { id: eventId }
      });

      expect(updatedEvent?.seatsAvailable).toBe(10);
    });

    it("should prevent overselling during concurrent bookings", async () => {
      await prisma.event.update({
        where: { id: eventId },
        data: {
          seatsAvailable: 5
        }
      });

      const bookingRequests = await Promise.all([
        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${token}`)
          .send({ eventId, tickets: 3 }),

        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${token}`)
          .send({ eventId, tickets: 3 })
      ]);

      const successfulBookings = bookingRequests.filter(
        (response) => response.status === 201
      );

      expect(successfulBookings.length).toBe(1);

      const updatedEvent = await prisma.event.findUnique({
        where: { id: eventId }
      });

      expect(updatedEvent?.seatsAvailable).toBe(2);
      expect(updatedEvent!.seatsAvailable).toBeGreaterThanOrEqual(0);
    });
  });
});
