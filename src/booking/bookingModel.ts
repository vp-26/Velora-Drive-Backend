import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
   {
      bookingId: Number,
      carId: Number,
      customerId: Number,

      bookingReason: { type: String, default: null },
      destination: { type: String, required: true },

      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
      totalDays: { type: Number, default: 1 },
      price: { type: Number, required: true },

      status: { type: String, default: "Pending" },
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
