import { Request, Response, NextFunction } from "express";
import Counter from "../middelwares/counterModel";
import bookingModel from "./bookingModel";

// GET all bookings
export const getAllBookings = async (
   _req: Request,
   res: Response,
   next: NextFunction
) => {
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
export const getBookingById = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { id } = req.params;
   if (!id) {
      return res
         .status(400)
         .json({ message: "Booking ID required", result: false, data: [] });
   }

   try {
      const booking = await bookingModel
         .findOne({ bookingId: Number(id) })
         .lean();
      if (!booking) {
         return res
            .status(404)
            .json({ message: "Booking not found", result: false, data: [] });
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
export const getBookingsByCarId = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { carId } = req.params;
   if (!carId) {
      return res
         .status(400)
         .json({ message: "Car ID required", result: false, data: [] });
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
export const getBookingsByCustomerId = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { customerId } = req.params;
   if (!customerId) {
      return res
         .status(400)
         .json({ message: "Customer ID required", result: false, data: [] });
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
export const createNewBooking = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const {
         carId,
         customerId,
         bookingReason,
         destination,
         startDate,
         endDate,
         price,
      } = req.body;

      const files = req.files as {
         [fieldname: string]: Express.Multer.File[];
      };

      if (
         carId === undefined ||
         customerId === undefined ||
         !destination ||
         !startDate ||
         !endDate ||
         price === undefined
      ) {
         return res.status(400).json({
            message: "Missing required fields",
            result: false,
            data: [],
         });
      }

      const start = new Date(startDate);
      const end = new Date(endDate);

      if (start > end) {
         return res.status(400).json({
            message: "Start date cannot be later than end date",
            result: false,
            data: [],
         });
      }

      // Check if car is already booked in this date range
      const existingBooking = await bookingModel.findOne({
         carId: Number(carId),
         $or: [
            {
               startDate: { $lte: end },
               endDate: { $gte: start },
            },
         ],
      });

      if (existingBooking) {
         return res.status(400).json({
            message: "Car already booked for this date range",
            result: false,
            data: [],
         });
      }

      // Calculate totalDays
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      const counter = await Counter.findByIdAndUpdate(
         { _id: "bookingId" },
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const bookingId = counter?.seq || 1;

      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let status: "Pending" | "Complete" | "Ongoing" = "Pending";

      if (endDateObj < today) {
         status = "Complete";
      } else if (startDateObj > today) {
         status = "Pending";
      } else {
         status = "Ongoing";
      }

      const newBooking = new bookingModel({
         bookingId,
         carId: Number(carId),
         customerId: Number(customerId),
         bookingReason,
         destination,
         startDate: start,
         endDate: end,
         totalDays,
         price,
         status,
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
export const updateBooking = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const {
         bookingId,
         carId,
         customerId,
         bookingReason,
         destination,
         startDate,
         endDate,
         status,
         price,
      } = req.body;

      if (!bookingId) {
         return res.status(400).json({
            message: "bookingId is required in body",
            result: false,
            data: [],
         });
      }

      const files = req.files as {
         [fieldname: string]: Express.Multer.File[];
      };

      const updateFields: any = {};
      if (carId !== undefined) updateFields.carId = Number(carId);
      if (customerId !== undefined)
         updateFields.customerId = Number(customerId);
      if (bookingReason !== undefined)
         updateFields.bookingReason = bookingReason;
      if (destination !== undefined) updateFields.destination = destination;
      if (status !== undefined) updateFields.status = status;
      if (price !== undefined) updateFields.price = Number(price); 

      // Handle date update
      if (startDate !== undefined && endDate !== undefined) {
         const start = new Date(startDate);
         const end = new Date(endDate);

         if (start > end) {
            return res.status(400).json({
               message: "Start date cannot be later than end date",
               result: false,
               data: [],
            });
         }

         // Check if another booking overlaps (exclude current bookingId)
         const conflict = await bookingModel.findOne({
            bookingId: { $ne: Number(bookingId) }, // exclude self
            carId: Number(carId),
            startDate: { $lte: end },
            endDate: { $gte: start },
         });

         if (conflict) {
            return res.status(400).json({
               message: "Car already booked for this date range",
               result: false,
               data: [],
            });
         }

         // Calculate totalDays
         const diffTime = Math.abs(end.getTime() - start.getTime());
         const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

         updateFields.startDate = start;
         updateFields.endDate = end;
         updateFields.totalDays = totalDays;

         // agar price bhi present hai to totalAmount update karo
         if (price !== undefined) {
            updateFields.totalAmount = Number(price) * totalDays;
         }

         // normalize today
         const today = new Date();
         today.setHours(0, 0, 0, 0);

         if (end < today) {
            updateFields.status = "Complete";
         } else if (start > today) {
            updateFields.status = "Pending";
         } else {
            updateFields.status = "Ongoing";
         }
      }

      // Agar sirf price aaya hai (date nahi badli), to bhi totalAmount update ho
      if (price !== undefined && updateFields.totalAmount === undefined) {
         const existingBooking = await bookingModel.findOne({
            bookingId: Number(bookingId),
         });
         if (existingBooking) {
            const totalDays = existingBooking.totalDays;
            updateFields.totalAmount = Number(price) * totalDays;
         }
      }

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
export const deleteBookingById = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const { id } = req.params;
   if (!id) {
      return res
         .status(400)
         .json({ message: "Booking ID required", result: false, data: [] });
   }

   try {
      const deleted = await bookingModel.findOneAndDelete({
         bookingId: Number(id),
      });

      if (!deleted) {
         return res
            .status(404)
            .json({ message: "Booking not found", result: false, data: [] });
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
