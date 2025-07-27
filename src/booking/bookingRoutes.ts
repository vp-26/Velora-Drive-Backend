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

const bookingRouter = express.Router();

bookingRouter.get("/getAllBookings", getAllBookings);
bookingRouter.get("/getBookingById/:id", getBookingById);
bookingRouter.get("/getAllBookingsByCarId/:carId", getBookingsByCarId);
bookingRouter.get(
   "/getBookingsByCustomerId/:customerId",
   getBookingsByCustomerId
);
bookingRouter.post("/createNewBooking", createNewBooking);
bookingRouter.put("/updateBooking/:id", updateBooking);
bookingRouter.delete("/deleteBookingById/:id", deleteBookingById);

export default bookingRouter;
