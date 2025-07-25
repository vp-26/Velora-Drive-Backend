import mongoose from "mongoose";
import { Car } from "./carTypes";

const carSchema = new mongoose.Schema<Car>(
   {
      _id: {
         type: Number,
         required: true,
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
      _id: false,
   }
);

export default mongoose.model<Car>("Car", carSchema);
