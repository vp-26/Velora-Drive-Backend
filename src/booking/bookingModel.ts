import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
   bookingId: Number,
   carId: String,
   customerId: String,
   startDate: Date,
   endDate: Date,
   status: { type: String, default: "Pending" },
   amount: Number,
});

export default mongoose.model("Booking", bookingSchema);
