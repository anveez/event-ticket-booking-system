import { prisma } from "../lib/prisma";

export const findUserByEmail = (email: string) => {
  return prisma.user.findUnique({
    where: { email }
  });
};

export const findUserById = (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  });
};

export const createUser = (data: {
  name: string;
  email: string;
  passwordHash: string;
}) => {
  return prisma.user.create({
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  });
};