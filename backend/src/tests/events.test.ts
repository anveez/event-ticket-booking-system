
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import { prisma } from "../lib/prisma";

describe("Events API - RED", () => {
  let adminToken: string;
  let userToken: string;

  const adminId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const userId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

  const eventData = {
    eventCode: "EVT-RED-001",
    name: "Technology Conference",
    venue: "Kochi Convention Centre",
    category: "Technology",
    dateTime: "2030-06-15T10:00:00.000Z",
    ticketPrice: 500,
    seatsAvailable: 100
  };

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
      where: {
        event: {
          eventCode: {
            in: ["EVT-RED-001", "EVT-RED-002"]
          }
        }
      }
    });

    await prisma.event.deleteMany({
      where: {
        eventCode: {
          in: ["EVT-RED-001", "EVT-RED-002"]
        }
      }
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        event: {
          eventCode: {
            in: ["EVT-RED-001", "EVT-RED-002"]
          }
        }
      }
    });

    await prisma.event.deleteMany({
      where: {
        eventCode: {
          in: ["EVT-RED-001", "EVT-RED-002"]
        }
      }
    });

    await prisma.$disconnect();
  });

  describe("POST /api/events", () => {
    it("should allow an admin to create an event", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(eventData);

      expect(response.status).toBe(201);
      expect(response.body.event.eventCode).toBe(eventData.eventCode);
    });

    it("should reject event creation by a normal user", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(eventData);

      expect(response.status).toBe(403);
    });

    it("should reject duplicate event codes", async () => {
      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(eventData);

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(eventData);

      expect(response.status).toBe(409);
    });
  });

  describe("GET /api/events", () => {
    it("should list only upcoming events", async () => {
      await prisma.event.createMany({
        data: [
          {
            ...eventData,
            eventCode: "EVT-RED-001",
            dateTime: new Date("2030-06-15T10:00:00.000Z")
          },
          {
            ...eventData,
            eventCode: "EVT-RED-002",
            dateTime: new Date("2020-06-15T10:00:00.000Z")
          }
        ]
      });

      const response = await request(app).get("/api/events");

      expect(response.status).toBe(200);

      const eventCodes = response.body.events.map(
        (event: { eventCode: string }) => event.eventCode
      );

      expect(eventCodes).toContain("EVT-RED-001");
      expect(eventCodes).not.toContain("EVT-RED-002");
    });
  });

  describe("PUT /api/events/:id", () => {
    it("should allow an admin to update an event", async () => {
      const event = await prisma.event.create({
        data: {
          ...eventData,
          dateTime: new Date(eventData.dateTime)
        }
      });

      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated Conference" });

      expect(response.status).toBe(200);
      expect(response.body.event.name).toBe("Updated Conference");
    });

    it("should reject updates by a normal user", async () => {
      const event = await prisma.event.create({
        data: {
          ...eventData,
          dateTime: new Date(eventData.dateTime)
        }
      });

      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ name: "Unauthorized Update" });

      expect(response.status).toBe(403);
    });

    it("should reject duplicate event codes during update", async () => {
      await prisma.event.create({
        data: {
          ...eventData,
          eventCode: "EVT-RED-001",
          dateTime: new Date(eventData.dateTime)
        }
      });

      const secondEvent = await prisma.event.create({
        data: {
          ...eventData,
          eventCode: "EVT-RED-002",
          dateTime: new Date(eventData.dateTime)
        }
      });

      const response = await request(app)
        .put(`/api/events/${secondEvent.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventCode: "EVT-RED-001" });

      expect(response.status).toBe(409);
    });
  });

  describe("DELETE /api/events/:id", () => {
    it("should allow an admin to delete an event", async () => {
      const event = await prisma.event.create({
        data: {
          ...eventData,
          dateTime: new Date(eventData.dateTime)
        }
      });

      const response = await request(app)
        .delete(`/api/events/${event.id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    it("should reject deletion by a normal user", async () => {
      const event = await prisma.event.create({
        data: {
          ...eventData,
          dateTime: new Date(eventData.dateTime)
        }
      });

      const response = await request(app)
        .delete(`/api/events/${event.id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });
  });
});
