
import { prisma } from "../lib/prisma";

describe("PostgreSQL Database Connection", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("should connect to the tickets_test database", async () => {
    const result = await prisma.$queryRaw<
      { database: string }[]
    >`SELECT current_database() AS database`;

    expect(result[0].database).toBe("tickets_test");
  });
});
