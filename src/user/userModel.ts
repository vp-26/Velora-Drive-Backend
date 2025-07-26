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
      userRole: {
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
   },
   {
      timestamps: true,
      toJSON: {
         transform: function (_doc, ret: any) {
            delete ret._id;
            delete ret.__v;

            if (ret.userRole === "CarOwner") {
               ret.ownerId = ret.userId;
               delete ret.userId;
            }

            return ret;
         },
      },
   }
);

export default mongoose.model<User>("User", userSchema);
