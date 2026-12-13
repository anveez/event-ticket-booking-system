import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";

import {
  createUser,
  findUserByEmail
} from "../repositories/auth.repository";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),

  email: z.string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),

  password: z.string()
    .min(8)
    .max(72)
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[0-9]/, "Password must contain a number")
    .regex(/[^A-Za-z0-9]/, "Password must contain a special character")
});

const loginSchema = z.object({
  email: z.string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),

  password: z.string().min(1)
});

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "AuthError";
  }
}

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
};

export const registerUser = async (input: unknown) => {
  const data = registerSchema.parse(input);

  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new AuthError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  try {
    return await createUser({
      name: data.name,
      email: data.email,
      passwordHash
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AuthError("Email already registered", 409);
    }

    throw error;
  }
};

export const loginUser = async (input: unknown) => {
  const data = loginSchema.parse(input);

  const user = await findUserByEmail(data.email);

  if (!user) {
    throw new AuthError("Invalid email or password", 401);
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new AuthError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    {
      userId: user.id,
      role: user.role
    },
    getJwtSecret(),
    {
      expiresIn: "1d"
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};