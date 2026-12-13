
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

dotenv.config();

const seedAdmin = async () => {
  const connectionString = process.env.DATABASE_URL;
  const adminName = process.env.ADMIN_NAME;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!connectionString || !adminName || !adminEmail || !adminPassword) {
    throw new Error(
      "DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be configured."
    );
  }

  if (
    adminPassword.length < 8 ||
    !/[A-Z]/.test(adminPassword) ||
    !/[a-z]/.test(adminPassword) ||
    !/[0-9]/.test(adminPassword) ||
    !/[^A-Za-z0-9]/.test(adminPassword)
  ) {
    throw new Error(
      "Admin password must contain at least 8 characters, including uppercase, lowercase, number and special character."
    );
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: adminName,
        passwordHash,
        role: "ADMIN"
      },
      create: {
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: "ADMIN"
      }
    });

    console.log(`Admin account ready: ${admin.email}`);
  } finally {
    await prisma.$disconnect();
  }
};

seedAdmin().catch((error: unknown) => {
  console.error("Admin seeding failed:", error);
  process.exitCode = 1;
});
