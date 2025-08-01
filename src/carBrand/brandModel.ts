import mongoose from "mongoose";
import { CarBrand } from "./brandTypes";

const brandSchema = new mongoose.Schema<CarBrand>(
  {
    brandId: {
      type: Number,
      required: true,
      unique: true,
    },
    brandName: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: any) {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model<CarBrand>("CarBrand", brandSchema);
