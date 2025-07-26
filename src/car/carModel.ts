import mongoose from "mongoose";
import { Car } from "./carTypes";

const carSchema = new mongoose.Schema<Car>(
   {
      ownerId: {
         type: Number,
         required: true,
      },
      carId: {
         type: Number,
         required: true,
         unique: true,
      },
      carName: {
         type: String,
         required: true,
      },
      carBrand: {
         type: String,
         required: true,
      },
      location: {
         type: String,
         required: true,
      },
      carNumber: {
         type: String,
         required: true,
      },
      description: {
         type: String,
         required: true,
      },
      image: {
         type: String,
         required: true,
      },
      createdAt: {
         type: Date,
         default: Date.now,
      },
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

export default mongoose.model<Car>("Car", carSchema);
