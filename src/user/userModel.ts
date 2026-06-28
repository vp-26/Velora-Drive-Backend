import mongoose from "mongoose";
import { User } from "./userTypes";

const userSchema = new mongoose.Schema<User>(
   {
      userId: {
         type: Number,
         required: true,
         unique: true,
      },
      name: {
         type: String,
         required: true,
      },
      mobileNo: {
         type: Number,
         required: true,
      },
      email: {
         type: String,
         unique: true,
         required: true,
      },
      password: {
         type: String,
         required: true,
      },
      dob: {
         type: String,
         required: true,
      },
      aadhaarPhoto: {
         type: String,
         default: null,
      },
      licencePhoto: {
         type: String,
         default: null,
      },
      customerPhoto: {
         type: String,
         default: null,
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

export default mongoose.model<User>("User", userSchema);
