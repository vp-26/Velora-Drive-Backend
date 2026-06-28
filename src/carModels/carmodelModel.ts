import mongoose from "mongoose";
import { CarModel } from "./carmodelTypes";

const carModelSchema = new mongoose.Schema(
  {
    modelId: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    brandId: {
      type: Number,
      required: true,
    },
    typeId: {
      type: Number,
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

export default mongoose.model<CarModel>("CarModel", carModelSchema);
