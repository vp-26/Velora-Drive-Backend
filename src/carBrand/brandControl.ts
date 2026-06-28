import { Request, Response } from "express";
import brandModel from "./brandModel";
import Counter from "../middelwares/counterModel";

// Add a new car brand
export const addCarBrand = async (req: Request, res: Response) => {
   try {
      const { brandName } = req.body;

      if (!brandName) {
         return res.status(400).json({
            message: "brandName is required",
            result: false,
            data: [],
         });
      }

      const existingBrand = await brandModel.findOne({
         brandName: { $regex: new RegExp(`^${brandName}$`, "i") },
      });

      if (existingBrand) {
         return res.status(409).json({
            message: "Brand already exists",
            result: false,
            data: existingBrand,
         });
      }

      // Use _id as the filter key here to match the counter schema
      const counter = await Counter.findOneAndUpdate(
         { _id: "brandId" }, // <-- use _id instead of name
         { $inc: { seq: 1 } },
         { new: true, upsert: true }
      );

      const newBrand = new brandModel({
         brandId: counter?.seq || 1,
         brandName,
      });

      await newBrand.save();

      res.status(200).json({
         message: "Brand created successfully",
         result: true,
         data: newBrand,
      });
   } catch (err) {
      console.error("Brand creation failed:", err);
      res.status(500).json({
         message: "Failed to create brand",
         result: false,
         data: [],
      });
   }
};

// Get all car brands
export const getAllBrands = async (req: Request, res: Response) => {
   try {
      const brands = await brandModel.find();
      res.status(200).json({
         message: "All brands fetched",
         result: true,
         data: brands,
      });
   } catch (err) {
      console.error("Fetching brands failed:", err);
      res.status(500).json({
         message: "Failed to fetch brands",
         result: false,
         data: [],
      });
   }
};

// Delete brand by ID
export const deleteBrandById = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      const deleted = await brandModel.findOneAndDelete({
         brandId: Number(id),
      });

      if (!deleted) {
         return res.status(404).json({
            message: "Brand not found",
            result: false,
            data: [],
         });
      }

      res.status(200).json({
         message: "Brand deleted successfully",
         result: true,
         data: deleted,
      });
   } catch (err) {
      console.error("Delete brand failed:", err);
      res.status(500).json({
         message: "Failed to delete brand",
         result: false,
         data: [],
      });
   }
};

// Get brand by brandId
export const getBrandByBrandId = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;

      if (!id) {
         return res.status(400).json({
            message: "brandId is required",
            result: false,
            data: [],
         });
      }

      const brand = await brandModel.findOne({ brandId: Number(id) });

      if (!brand) {
         return res.status(404).json({
            message: "Brand not found",
            result: false,
            data: [],
         });
      }

      res.status(200).json({
         message: "Brand fetched successfully",
         result: true,
         data: brand,
      });
   } catch (err) {
      console.error("Fetching brand by ID failed:", err);
      res.status(500).json({
         message: "Failed to fetch brand",
         result: false,
         data: [],
      });
   }
};
