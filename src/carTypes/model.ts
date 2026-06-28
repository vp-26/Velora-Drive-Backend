import mongoose from "mongoose";
import { CarType } from "./Type";

const carTypeSchema = new mongoose.Schema(
   {
      typeId: {
         type: Number,
         required: true,
         unique: true,
      },
      name: {
         type: String,
         required: true,
         unique: true,
         trim: true,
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

export default mongoose.model<CarType>("CarType", carTypeSchema);
