
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import { prisma } from "../lib/prisma";

describe("Booking Cancellation API", () => {
  const userEmail = "cancel-user@example.com";
  const otherEmail = "cancel-other@example.com";
  const eventCode = "CANCEL-RED-001";

  let userId: string;
  let otherUserId: string;
  let eventId: string;
  let bookingId: string;
  let token: string;
  let otherToken: string;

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
        name: "Cancel Test User",
        email: userEmail,
        passwordHash: "test-password-hash"
      }
    });

    const otherUser = await prisma.user.create({
      data: {
        name: "Other Cancel User",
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

    otherToken = jwt.sign(
      { userId: otherUserId, role: "USER" },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" }
    );

    const event = await prisma.event.create({
      data: {
        eventCode,
        name: "Cancellation Test Event",
        venue: "Kochi Convention Centre",
        category: "Technology",
        dateTime: new Date("2040-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        seatsAvailable: 8
      }
    });

    eventId = event.id;

    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        tickets: 2,
        totalPrice: 1000
      }
    });

    bookingId = booking.id;

    await prisma.event.update({
      where: { id: eventId },
      data: {
        seatsAvailable: 6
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

  describe("DELETE /api/bookings/:id", () => {
    it("should cancel the user's own booking", async () => {
      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);

      const cancelledBooking = await prisma.booking.findUnique({
        where: { id: bookingId }
      });

      expect(cancelledBooking?.status).toBe("CANCELLED");
    });

    it("should reject cancellation by another user", async () => {
      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${otherToken}`);

      expect(response.status).toBe(403);
    });

    it("should restore available seats after cancellation", async () => {
      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);

      const updatedEvent = await prisma.event.findUnique({
        where: { id: eventId }
      });

      expect(updatedEvent?.seatsAvailable).toBe(8);
    });

    it("should reject cancellation after the event starts", async () => {
      await prisma.event.update({
        where: { id: eventId },
        data: {
          dateTime: new Date("2020-01-01T10:00:00.000Z")
        }
      });

      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(409);
    });

    it("should reject cancelling the same booking twice", async () => {
      await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${token}`);

      const secondResponse = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(secondResponse.status).toBe(409);
    });
  });
});
