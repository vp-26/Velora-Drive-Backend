import mongoose, { Schema, Document } from "mongoose";
import { Location } from "./locationTypes";

export interface LocationDocument extends Location, Document {}

const LocationSchema: Schema = new Schema(
   {
      locationId: { type: Number, required: true, unique: true },
      city: { type: String, required: true },
      name: { type: String, required: true },
      title: { type: String, required: true },
      pincode: { type: String, required: true },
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

const locationModel = mongoose.model<LocationDocument>(
   "Location",
   LocationSchema
);

export default locationModel;
