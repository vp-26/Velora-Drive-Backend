import { Request, Response } from "express";
import bookingModel from "./bookingModel";
import Counter from "../middelwares/counterModel";

// GET all bookings
export const getAllBookings = async (_req: Request, res: Response) => {
   try {
      const bookings = await bookingModel.find();
      res.status(200).json(bookings);
   } catch (err) {
      res.status(500).json({ error: "Failed to fetch bookings" });
   }
};

// GET by Booking ID
export const getBookingById = async (req: Request, res: Response) => {
   const { id } = req.params;
   if (!id) return res.status(400).json({ error: "Booking ID required" });

   try {
      const booking = await bookingModel.findOne({ bookingId: Number(id) });
      if (!booking) return res.status(404).json({ error: "Booking not found" });
      res.status(200).json(booking);
   } catch (err) {
      res.status(500).json({ error: "Failed to fetch booking" });
   }
};

// GET by Car ID
export const getBookingsByCarId = async (req: Request, res: Response) => {
   const { carId } = req.params;
   if (!carId) return res.status(400).json({ error: "Car ID required" });

   try {
      const bookings = await bookingModel.find({ carId });
      res.status(200).json(bookings);
   } catch (err) {
      res.status(500).json({ error: "Failed to fetch bookings by car ID" });
   }
};

// GET by Customer ID
export const getBookingsByCustomerId = async (req: Request, res: Response) => {
   const { customerId } = req.params;
   console.log("Controller hit — Customer ID:", customerId);

   try {
      const bookings = await bookingModel.find({ customerId });
      res.status(200).json(bookings);
   } catch (err) {
      console.error("Error in getBookingsByCustomerId:", err);
      res.status(500).json({ error: "Failed to fetch bookings" });
   }
};

// POST new booking
export const createNewBooking = async (req: Request, res: Response) => {
   try {
      const { carId, customerId, startDate, endDate, amount } = req.body;

      if (!carId || !customerId || !startDate || !endDate || !amount) {
         return res.status(400).json({ error: "Missing required fields" });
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
      res.status(201).json({ message: "Booking created", data: newBooking });
   } catch (err) {
      res.status(500).json({ error: "Failed to create booking" });
   }
};

// PUT update booking
export const updateBooking = async (req: Request, res: Response) => {
   const { id } = req.params;
   const updateData = req.body;

   if (!id) return res.status(400).json({ error: "Booking ID required" });

   try {
      const updated = await bookingModel.findOneAndUpdate(
         { bookingId: Number(id) },
         updateData,
         { new: true }
      );

      if (!updated) return res.status(404).json({ error: "Booking not found" });

      res.status(200).json({ message: "Booking updated", data: updated });
   } catch (err) {
      res.status(500).json({ error: "Failed to update booking" });
   }
};

// DELETE booking by ID
export const deleteBookingById = async (req: Request, res: Response) => {
   const { id } = req.params;
   if (!id) return res.status(400).json({ error: "Booking ID required" });

   try {
      const deleted = await bookingModel.findOneAndDelete({
         bookingId: Number(id),
      });
      if (!deleted) return res.status(404).json({ error: "Booking not found" });

      res.status(200).json({ message: "Booking deleted" });
   } catch (err) {
      res.status(500).json({ error: "Failed to delete booking" });
   }
};
