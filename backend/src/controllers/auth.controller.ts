import { Request, Response } from "express";
import { ZodError } from "zod";

import {
  AuthError,
  loginUser,
  registerUser
} from "../services/auth.service";

import { findUserById } from "../repositories/auth.repository";

const handleError = (error: unknown, res: Response) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: error.issues
    });
  }

  if (error instanceof AuthError) {
    return res.status(error.statusCode).json({
      message: error.message
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Internal server error"
  });
};

export const register = async (
  req: Request,
  res: Response
) => {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      message: "User registered successfully",
      user
    });
  } catch (error) {
    return handleError(error, res);
  }
};

export const login = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await loginUser(req.body);

    return res.status(200).json({
      message: "Login successful",
      ...result
    });
  } catch (error) {
    return handleError(error, res);
  }
};

export const getMe = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const user = await findUserById(req.user.userId);

    if (!user) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      user
    });
  } catch (error) {
    return handleError(error, res);
  }
};