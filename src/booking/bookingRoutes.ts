import express from "express";
import {
   getAllBookings,
   getBookingById,
   getBookingsByCarId,
   getBookingsByCustomerId,
   createNewBooking,
   updateBooking,
   deleteBookingById,
} from "./bookingControl";
import { updateBookingStatus } from "../middelwares/bookingCron";

const bookingRouter = express.Router();

bookingRouter.get("/getAllBookings",updateBookingStatus, getAllBookings);
bookingRouter.get("/getBookingById/:id",updateBookingStatus, getBookingById);
bookingRouter.get("/getAllBookingsByCarId/:carId", getBookingsByCarId);
bookingRouter.get(
   "/getBookingsByCustomerId/:customerId",
   getBookingsByCustomerId
);
bookingRouter.post("/createNewBooking", createNewBooking);
bookingRouter.put("/updateBooking", updateBooking);
bookingRouter.delete("/deleteBookingById/:id", deleteBookingById);

export default bookingRouter;
