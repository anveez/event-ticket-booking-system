
import request from "supertest";
import express from "express";

const app = express();

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Ticket Booking API is running"
  });
});

describe("Health Check API", () => {
  it("should return 200 when the server is running", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Event Ticket Booking API is running"
    });
  });
});

