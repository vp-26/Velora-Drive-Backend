import mongoose from "mongoose";
import { Car } from "./carTypes";

const carSchema = new mongoose.Schema<Car>(
   {
      carId: {
         type: Number,
         required: true,
         unique: true,
      },
      brandId: {
         type: Number,
         required: true,
      },
      modelId: {
         type: Number,
         required: true,
      },
      image: {
         type: String,
         required: true,
      },
      doors: {
         type: Number,
         required: true,
      },
      passengers: {
         type: Number,
         required: true,
      },
      transmission: {
         type: String,
         required: true,
      },
      airCondition: {
         type: Boolean,
         required: true,
      },
      petrolVehicle: {
         type: Boolean,
         required: true,
      },
      sunroof: {
         type: Boolean,
         required: true,
      },
      insurance: {
         type: Boolean,
         required: true,
      },
      rentalPricing: [
         {
            rentalPeriod: {
               type: String,
               required: true,
            },
            rentalCost: {
               type: String,
               required: true,
            },
         },
      ],
      isActive: {
         type: Boolean,
         default: true, 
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
