import { Request, Response, NextFunction } from "express";
import bookingModel from "./bookingModel";
import Counter from "../middelwares/counterModel";

// GET all bookings
export const getAllBookings = async (_req: Request, res: Response, next: NextFunction) => {
   try {
      const bookings = await bookingModel.find().lean();
      res.status(200).json({
         message: "Bookings fetched",
         result: true,
         data: bookings,
      });
   } catch (err) {
      next(err);
   }
};

// GET by Booking ID
export const getBookingById = async (req: Request, res: Response, next: NextFunction) => {
   const { id } = req.params;
   if (!id) {
      return res.status(400).json({ message: "Booking ID required", result: false, data: [] });
   }

   try {
      const booking = await bookingModel.findOne({ bookingId: Number(id) }).lean();
      if (!booking) {
         return res.status(404).json({ message: "Booking not found", result: false, data: [] });
      }
      res.status(200).json({
         message: "Booking fetched",
         result: true,
         data: booking,
      });
   } catch (err) {
      next(err);
   }
};

// GET by Car ID
export const getBookingsByCarId = async (req: Request, res: Response, next: NextFunction) => {
   const { carId } = req.params;
   if (!carId) {
      return res.status(400).json({ message: "Car ID required", result: false, data: [] });
   }

   try {
      const bookings = await bookingModel.find({ carId }).lean();
      res.status(200).json({
         message: "Bookings for car fetched",
         result: true,
         data: bookings,
      });
   } catch (err) {
      next(err);
   }
};

// GET by Customer ID
export const getBookingsByCustomerId = async (req: Request, res: Response, next: NextFunction) => {
   const { customerId } = req.params;
   if (!customerId) {
      return res.status(400).json({ message: "Customer ID required", result: false, data: [] });
   }

   try {
      const bookings = await bookingModel.find({ customerId }).lean();
      res.status(200).json({
         message: "Bookings for customer fetched",
         result: true,
         data: bookings,
      });
   } catch (err) {
      next(err);
   }
};

// POST new booking
export const createNewBooking = async (req: Request, res: Response, next: NextFunction) => {
   try {
      const {
         carId,
         customerId,
         startDate,
         endDate,
         fromLocation,
         toLocation,
         amount,
      } = req.body;

      if (
         carId === undefined ||
         customerId === undefined ||
         !startDate ||
         !endDate ||
         !fromLocation ||
         !toLocation ||
         amount === undefined
      ) {
         return res.status(400).json({
            message: "Missing required fields",
            result: false,
            data: [],
         });
      }

      const counter = await Counter.findByIdAndUpdate(
         { _id: "bookingId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const bookingId = counter?.seq || 1;

      const newBooking = new bookingModel({
         bookingId,
         carId: Number(carId),
         customerId: Number(customerId),
         startDate: new Date(startDate),
         endDate: new Date(endDate),
         fromLocation,
         toLocation,
         amount: Number(amount),
         status: "Pending",
      });

      await newBooking.save();

      res.status(201).json({
         message: "Booking created",
         result: true,
         data: newBooking,
      });
   } catch (err) {
      next(err);
   }
};

// PUT update booking
export const updateBooking = async (req: Request, res: Response, next: NextFunction) => {
   const {
      bookingId,
      carId,
      customerId,
      startDate,
      endDate,
      fromLocation,
      toLocation,
      amount,
      status,
   } = req.body;

   if (!bookingId) {
      return res.status(400).json({
         message: "bookingId is required in body",
         result: false,
         data: [],
      });
   }

   try {
      const updateFields: any = {};

      if (carId !== undefined) updateFields.carId = Number(carId);
      if (customerId !== undefined) updateFields.customerId = Number(customerId);
      if (startDate !== undefined) updateFields.startDate = new Date(startDate);
      if (endDate !== undefined) updateFields.endDate = new Date(endDate);
      if (fromLocation !== undefined) updateFields.fromLocation = fromLocation;
      if (toLocation !== undefined) updateFields.toLocation = toLocation;
      if (amount !== undefined) updateFields.amount = Number(amount);
      if (status !== undefined) updateFields.status = status;

      const updated = await bookingModel.findOneAndUpdate(
         { bookingId: Number(bookingId) },
         updateFields,
         { new: true }
      );

      if (!updated) {
         return res.status(404).json({
            message: "Booking not found",
            result: false,
            data: [],
         });
      }

      res.status(200).json({
         message: "Booking updated successfully",
         result: true,
         data: updated,
      });
   } catch (err) {
      next(err);
   }
};

// DELETE booking by ID
export const deleteBookingById = async (req: Request, res: Response, next: NextFunction) => {
   const { id } = req.params;
   if (!id) {
      return res.status(400).json({ message: "Booking ID required", result: false, data: [] });
   }

   try {
      const deleted = await bookingModel.findOneAndDelete({
         bookingId: Number(id),
      });

      if (!deleted) {
         return res.status(404).json({ message: "Booking not found", result: false, data: [] });
      }

      res.status(200).json({
         message: "Booking deleted",
         result: true,
         data: [],
      });
   } catch (err) {
      next(err);
   }
};
