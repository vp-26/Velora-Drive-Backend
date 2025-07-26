import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
   {
      locationId: {
         type: Number,
         unique: true,
      },
      city: {
         type: String,
         required: true,
      },
      title: {
         type: String,
         required: true,
      },
      pincode: {
         type: String,
         required: true,
      },
      name: {
         type: String,
         required: true,
         unique: true,
      },
   },
   {
      timestamps: true,
      toJSON: {
         transform: function (_doc, ret: any) {
            delete ret._id;
            delete ret.name;
            delete ret.__v;

            return ret;
         },
      },
   }
);

export default mongoose.model("locations", locationSchema);
