
import { prisma } from "../lib/prisma";

export const createEvent = (data: {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}) => {
  return prisma.event.create({ data });
};

export const findEventById = (id: string) => {
  return prisma.event.findUnique({
    where: { id }
  });
};

export const findEventByCode = (eventCode: string) => {
  return prisma.event.findUnique({
    where: { eventCode }
  });
};

export const findUpcomingEvents = () => {
  return prisma.event.findMany({
    where: {
      dateTime: {
        gt: new Date()
      }
    },
    orderBy: {
      dateTime: "asc"
    }
  });
};

export const searchUpcomingEvents = (filters: {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}) => {
  return prisma.event.findMany({
    where: {
      dateTime: {
        gt: new Date(),
        ...(filters.startDate && { gte: filters.startDate }),
        ...(filters.endDate && { lt: filters.endDate })
      },
      ...(filters.name && {
        name: {
          contains: filters.name,
          mode: "insensitive"
        }
      }),
      ...(filters.venue && {
        venue: {
          contains: filters.venue,
          mode: "insensitive"
        }
      }),
      ...(filters.category && {
        category: {
          contains: filters.category,
          mode: "insensitive"
        }
      }),
      ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
        ? {
            ticketPrice: {
              ...(filters.minPrice !== undefined && {
                gte: filters.minPrice
              }),
              ...(filters.maxPrice !== undefined && {
                lte: filters.maxPrice
              })
            }
          }
        : {})
    },
    orderBy: {
      dateTime: "asc"
    }
  });
};

export const updateEvent = (
  id: string,
  data: {
    eventCode?: string;
    name?: string;
    venue?: string;
    category?: string;
    dateTime?: Date;
    ticketPrice?: number;
    seatsAvailable?: number;
  }
) => {
  return prisma.event.update({
    where: { id },
    data
  });
};

// Atomically increment available seats
export const addSeatsToEvent = (id: string, seats: number) => {
  return prisma.event.update({
    where: { id },
    data: {
      seatsAvailable: {
        increment: seats
      }
    }
  });
};

export const deleteEvent = (id: string) => {
  return prisma.event.delete({
    where: { id }
  });
};
