import { Request, Response } from "express";
import bookingModel from "./bookingModel";
import Counter from "../middelwares/counterModel";

// GET all bookings
export const getAllBookings = async (_req: Request, res: Response) => {
   try {
      const bookings = await bookingModel.find();
      res.status(200).json({ message: "Bookings fetched", result: true, data: bookings });
   } catch (err) {
      res.status(500).json({ message: "Failed to fetch bookings", result: false, data: [] });
   }
};

// GET by Booking ID
export const getBookingById = async (req: Request, res: Response) => {
   const { id } = req.params;
   if (!id) return res.status(400).json({ message: "Booking ID required", result: false, data: [] });

   try {
      const booking = await bookingModel.findOne({ bookingId: Number(id) });
      if (!booking) return res.status(404).json({ message: "Booking not found", result: false, data: [] });
      res.status(200).json({ message: "Booking fetched", result: true, data: booking });
   } catch (err) {
      res.status(500).json({ message: "Failed to fetch booking", result: false, data: [] });
   }
};

// GET by Car ID
export const getBookingsByCarId = async (req: Request, res: Response) => {
   const { carId } = req.params;
   if (!carId) return res.status(400).json({ message: "Car ID required", result: false, data: [] });

   try {
      const bookings = await bookingModel.find({ carId });
      res.status(200).json({ message: "Bookings for car fetched", result: true, data: bookings });
   } catch (err) {
      res.status(500).json({ message: "Failed to fetch bookings by car ID", result: false, data: [] });
   }
};

// GET by Customer ID
export const getBookingsByCustomerId = async (req: Request, res: Response) => {
   const { customerId } = req.params;
   if (!customerId) return res.status(400).json({ message: "Customer ID required", result: false, data: [] });

   try {
      const bookings = await bookingModel.find({ customerId });
      res.status(200).json({ message: "Bookings for customer fetched", result: true, data: bookings });
   } catch (err) {
      console.error("Error in getBookingsByCustomerId:", err);
      res.status(500).json({ message: "Failed to fetch bookings", result: false, data: [] });
   }
};

// POST new booking
export const createNewBooking = async (req: Request, res: Response) => {
   try {
      const { carId, customerId, startDate, endDate, amount } = req.body;

      if (!carId || !customerId || !startDate || !endDate || !amount) {
         return res.status(400).json({ message: "Missing required fields", result: false, data: [] });
      }

      const counter = await Counter.findByIdAndUpdate(
         { _id: "bookingId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const newBooking = new bookingModel({
         bookingId: counter?.seq || 1,
         carId,
         customerId,
         startDate,
         endDate,
         amount,
         status: "Pending",
      });

      await newBooking.save();
      res.status(201).json({ message: "Booking created", result: true, data: newBooking });
   } catch (err) {
      res.status(500).json({ message: "Failed to create booking", result: false, data: [] });
   }
};

// PUT update booking
export const updateBooking = async (req: Request, res: Response) => {
   const { id } = req.params;
   const updateData = req.body;

   if (!id) return res.status(400).json({ message: "Booking ID required", result: false, data: [] });

   try {
      const updated = await bookingModel.findOneAndUpdate(
         { bookingId: Number(id) },
         updateData,
         { new: true }
      );

      if (!updated) return res.status(404).json({ message: "Booking not found", result: false, data: [] });

      res.status(200).json({ message: "Booking updated", result: true, data: updated });
   } catch (err) {
      res.status(500).json({ message: "Failed to update booking", result: false, data: [] });
   }
};

// DELETE booking by ID
export const deleteBookingById = async (req: Request, res: Response) => {
   const { id } = req.params;
   if (!id) return res.status(400).json({ message: "Booking ID required", result: false, data: [] });

   try {
      const deleted = await bookingModel.findOneAndDelete({
         bookingId: Number(id),
      });
      if (!deleted) return res.status(404).json({ message: "Booking not found", result: false, data: [] });

      res.status(200).json({ message: "Booking deleted", result: true, data: [] });
   } catch (err) {
      res.status(500).json({ message: "Failed to delete booking", result: false, data: [] });
   }
};
