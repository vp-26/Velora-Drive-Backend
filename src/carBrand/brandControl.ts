import { Request, Response } from "express";
import brandModel from "./brandModel";
import Counter from "../middelwares/counterModel";

// Add a new car brand
export const addCarBrand = async (req: Request, res: Response) => {
   try {
      const { brandName } = req.body;

      if (!brandName) {
         return res.status(400).json({ message: "brandName is required" });
      }

      // Use _id as the filter key here to match the counter schema
      const counter = await Counter.findOneAndUpdate(
         { _id: "brandId" },     // <-- use _id instead of name
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const newBrand = new brandModel({
         brandId: counter?.seq || 1,
         brandName,
      });

      await newBrand.save();

      res.status(200).json({ message: "Brand created", brand: newBrand });
   } catch (err) {
      console.error("Brand creation failed:", err);
      res.status(500).json({ error: "Failed to create brand" });
   }
};

// Get all car brands
export const getAllBrands = async (_req: Request, res: Response) => {
   try {
      const brands = await brandModel.find();
      res.status(200).json({ message: "Success", data: brands });
   } catch (err) {
      console.error("Fetching brands failed:", err);
      res.status(500).json({ error: "Failed to fetch brands" });
   }
};

// Delete brand by ID
export const deleteBrandById = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      await brandModel.findOneAndDelete({ brandId: Number(id) });
      res.status(200).json({ message: "Brand deleted successfully" });
   } catch (err) {
      console.error("Delete brand failed:", err);
      res.status(500).json({ error: "Failed to delete brand" });
   }
};
