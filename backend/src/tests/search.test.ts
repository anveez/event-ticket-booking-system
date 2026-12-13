
import request from "supertest";
import app from "../app";
import { prisma } from "../lib/prisma";

describe("Event Search API - RED", () => {
  const events = [
    {
      eventCode: "SEARCH-001",
      name: "Python Developer Conference",
      venue: "Kochi Convention Centre",
      category: "Technology",
      dateTime: new Date("2030-06-15T10:00:00.000Z"),
      ticketPrice: 500,
      seatsAvailable: 100
    },
    {
      eventCode: "SEARCH-002",
      name: "JavaScript Workshop",
      venue: "Trivandrum Tech Park",
      category: "Technology",
      dateTime: new Date("2030-07-20T10:00:00.000Z"),
      ticketPrice: 800,
      seatsAvailable: 80
    },
    {
      eventCode: "SEARCH-003",
      name: "Music Festival",
      venue: "Kochi Marine Drive",
      category: "Music",
      dateTime: new Date("2030-08-10T10:00:00.000Z"),
      ticketPrice: 1200,
      seatsAvailable: 200
    },
    {
      eventCode: "SEARCH-004",
      name: "Past Technology Meetup",
      venue: "Kochi Convention Centre",
      category: "Technology",
      dateTime: new Date("2020-01-01T10:00:00.000Z"),
      ticketPrice: 300,
      seatsAvailable: 50
    }
  ];

  beforeEach(async () => {
    await prisma.booking.deleteMany({
      where: {
        event: {
          eventCode: {
            in: events.map((event) => event.eventCode)
          }
        }
      }
    });

    await prisma.event.deleteMany({
      where: {
        eventCode: {
          in: events.map((event) => event.eventCode)
        }
      }
    });

    await prisma.event.createMany({
      data: events
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        event: {
          eventCode: {
            in: events.map((event) => event.eventCode)
          }
        }
      }
    });

    await prisma.event.deleteMany({
      where: {
        eventCode: {
          in: events.map((event) => event.eventCode)
        }
      }
    });

    await prisma.$disconnect();
  });

  it("should search events by name", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "Python" });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("SEARCH-001");
  });

  it("should search events by venue", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "Kochi" });

    expect(response.status).toBe(200);
    expect(response.body.events.length).toBe(2);
  });

  it("should search events by category", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "Music" });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("SEARCH-003");
  });

  it("should filter events by date range", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        startDate: "2030-07-01",
        endDate: "2030-07-31"
      });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("SEARCH-002");
  });

  it("should filter events by minimum and maximum price", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        minPrice: 400,
        maxPrice: 900
      });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it("should combine multiple search filters", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        venue: "Kochi",
        category: "Technology",
        minPrice: 400,
        maxPrice: 600
      });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("SEARCH-001");
  });

  it("should return only upcoming matching events", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "Technology" });

    expect(response.status).toBe(200);

    const eventCodes = response.body.events.map(
      (event: { eventCode: string }) => event.eventCode
    );

    expect(eventCodes).toContain("SEARCH-001");
    expect(eventCodes).toContain("SEARCH-002");
    expect(eventCodes).not.toContain("SEARCH-004");
  });
});
