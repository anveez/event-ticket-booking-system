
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
