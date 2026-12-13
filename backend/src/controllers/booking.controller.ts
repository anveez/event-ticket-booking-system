
import { Request, Response } from "express";
import { ZodError } from "zod";
import {
  bookEvent,
  BookingError,
  getMyBookings,
  cancelBooking
} from "../services/booking.service";

export const createBookingController = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const booking = await bookEvent(
      req.user.userId,
      req.body
    );

    return res.status(201).json({
      message: "Booking successful",
      booking
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        message: "Validation failed",
        errors: error.issues
      });
    }

    if (error instanceof BookingError) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

export const getMyBookingsController = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const bookings = await getMyBookings(req.user.userId);

    return res.status(200).json({ bookings });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

export const cancelBookingController = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const booking = await cancelBooking(
      req.user.userId,
      req.params.id
    );

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking
    });
  } catch (error) {
    if (error instanceof BookingError) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
