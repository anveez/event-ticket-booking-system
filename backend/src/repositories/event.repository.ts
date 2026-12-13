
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

export const deleteEvent = (id: string) => {
  return prisma.event.delete({
    where: { id }
  });
};
