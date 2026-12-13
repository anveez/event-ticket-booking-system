
import { prisma } from "../lib/prisma";

export const createBooking = async (
  userId: string,
  eventId: string,
  tickets: number
) => {
  return prisma.$transaction(async (transaction) => {
    const event = await transaction.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    if (event.dateTime <= new Date()) {
      throw new Error("EVENT_ALREADY_STARTED");
    }

    if (event.seatsAvailable < tickets) {
      throw new Error("INSUFFICIENT_SEATS");
    }

    const seatUpdate = await transaction.event.updateMany({
      where: {
        id: eventId,
        dateTime: { gt: new Date() },
        seatsAvailable: { gte: tickets }
      },
      data: {
        seatsAvailable: { decrement: tickets }
      }
    });

    if (seatUpdate.count !== 1) {
      throw new Error("BOOKING_NOT_AVAILABLE");
    }

    return transaction.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice: event.ticketPrice.mul(tickets)
      }
    });
  });
};

export const findBookingsByUserId = (userId: string) => {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      event: true
    },
    orderBy: {
      bookedAt: "desc"
    }
  });
};

export const cancelBookingById = async (
  bookingId: string,
  userId: string
) => {
  return prisma.$transaction(async (transaction) => {
    const booking = await transaction.booking.findUnique({
      where: { id: bookingId },
      include: { event: true }
    });

    if (!booking) {
      throw new Error("BOOKING_NOT_FOUND");
    }

    if (booking.userId !== userId) {
      throw new Error("BOOKING_FORBIDDEN");
    }

    if (booking.status === "CANCELLED") {
      throw new Error("BOOKING_ALREADY_CANCELLED");
    }

    if (booking.event.dateTime <= new Date()) {
      throw new Error("EVENT_ALREADY_STARTED");
    }

    const bookingUpdate = await transaction.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: "CONFIRMED"
      },
      data: {
        status: "CANCELLED"
      }
    });

    if (bookingUpdate.count !== 1) {
      throw new Error("BOOKING_ALREADY_CANCELLED");
    }

    const seatUpdate = await transaction.event.updateMany({
      where: {
        id: booking.eventId,
        dateTime: { gt: new Date() }
      },
      data: {
        seatsAvailable: {
          increment: booking.tickets
        }
      }
    });

    if (seatUpdate.count !== 1) {
      throw new Error("EVENT_ALREADY_STARTED");
    }

    return transaction.booking.findUnique({
      where: { id: bookingId },
      include: { event: true }
    });
  });
};
