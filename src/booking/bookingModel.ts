import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
   {
      bookingId: Number,
      carId: Number,
      customerId: Number,
      startDate: Date,
      endDate: Date,
      fromLocation: String,
      toLocation: String,
      status: { type: String, default: "Pending" },
      amount: Number,
   },
   {
      timestamps: true,
      toJSON: {
         transform: function (_doc, ret: any) {
            delete ret._id;
            delete ret.__v;
            return ret;
         },
      },
   }
);

export default mongoose.model("Booking", bookingSchema);
