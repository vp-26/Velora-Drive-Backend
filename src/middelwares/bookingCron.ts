import { Request, Response, NextFunction } from "express";
import bookingModel from "../booking/bookingModel";

// Middleware to update booking status based on dates
export const updateBookingStatus = async (
   _req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Update any bookings that should be marked as Complete
      await bookingModel.updateMany(
         {
            endDate: { $lt: today },
            status: { $ne: "Complete" },
         },
         {
            $set: { status: "Complete" },
         }
      );

      // Update any bookings that should be marked as Ongoing
      await bookingModel.updateMany(
         {
            startDate: { $lte: today },
            endDate: { $gte: today },
            status: { $ne: "Ongoing" },
         },
         {
            $set: { status: "Ongoing" },
         }
      );

      next();
   } catch (err) {
      console.error("Error updating booking statuses:", err);
      next();
   }
};
