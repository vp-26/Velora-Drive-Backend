import { Request, Response } from "express";
import locationModel from "./locationModel";
import Counter from "../middelwares/counterModel";

// GET all locations
export const getAllLocations = async (_req: Request, res: Response) => {
   try {
      const locations = await locationModel.find();
      res.status(200).json({
         message: locations.length
            ? "Locations fetched successfully"
            : "No locations found",
         result: true,
         data: locations,
      });
   } catch (err) {
      console.error("Error fetching locations:", err);
      res.status(500).json({
         message: "Failed to fetch locations",
         result: false,
         data: null,
      });
   }
};

// POST add multiple locations
export const addBulkLocations = async (req: Request, res: Response) => {
   try {
      const { locations } = req.body;

      if (!Array.isArray(locations) || locations.length === 0) {
         return res.status(400).json({
            message: "locations array is required",
            result: false,
            data: null,
         });
      }

      const inserted = [];

      for (const loc of locations) {
         const { city, title, pincode, name } = loc;

         if (!city || !title || !pincode || !name) {
            inserted.push({
               ...loc,
               error: "Missing required fields (city, title, pincode, name)",
            });
            continue;
         }

         const exists = await locationModel.findOne({ name });
         if (exists) {
            inserted.push({ ...loc, message: "Already exists, skipped" });
            continue;
         }

         const counter = await Counter.findByIdAndUpdate(
            { _id: "locationId" },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
         );

         const newLocation = new locationModel({
            locationId: counter?.seq || 1,
            city,
            title,
            pincode,
            name,
         });

         await newLocation.save();
         inserted.push(newLocation);
      }

      return res.status(201).json({
         message: "Locations processed",
         result: true,
         data: inserted,
      });
   } catch (err) {
      console.error("Error adding locations:", err);
      res.status(500).json({
         message: "Failed to add locations",
         result: false,
         data: null,
      });
   }
};

// DELETE location by ID
export const deleteLocationById = async (req: Request, res: Response) => {
   try {
      const id = req.params.id;

      if (!id || isNaN(Number(id))) {
         return res.status(400).json({
            message: "Valid Location ID required",
            result: false,
            data: null,
         });
      }

      const deleted = await locationModel.findOneAndDelete({
         locationId: Number(id),
      });

      if (!deleted) {
         return res.status(404).json({
            message: "Location not found",
            result: false,
            data: null,
         });
      }

      return res.status(200).json({
         message: "Location deleted successfully",
         result: true,
         data: deleted,
      });
   } catch (err) {
      console.error("Error deleting location:", err);
      res.status(500).json({
         message: "Failed to delete location",
         result: false,
         data: null,
      });
   }
};
