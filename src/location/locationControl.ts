import { Request, Response } from "express";
import locationModel from "./locationModel";
import Counter from "../middelwares/counterModel";

// GET all locations
export const getAllLocations = async (_req: Request, res: Response) => {
   try {
      const locations = await locationModel.find();
      return res.status(200).json(locations);
   } catch (err) {
      console.error("Error fetching locations:", err);
      return res.status(500).json({ error: "Failed to fetch locations" });
   }
};

// POST add multiple locations
export const addBulkLocations = async (req: Request, res: Response) => {
   try {
      const { locations } = req.body;

      if (!Array.isArray(locations) || locations.length === 0) {
         return res.status(400).json({ error: "locations array is required" });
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

         // Check for existing location by name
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

      return res
         .status(201)
         .json({ message: "Locations processed", data: inserted });
   } catch (err) {
      console.error("Error adding locations:", err);
      return res.status(500).json({ error: "Failed to add locations" });
   }
};

// DELETE location by ID
export const deleteLocationById = async (req: Request, res: Response) => {
   try {
      const id = req.params.id;

      if (!id || isNaN(Number(id))) {
         return res.status(400).json({ error: "Valid Location ID required" });
      }

      const deleted = await locationModel.findOneAndDelete({
         locationId: Number(id),
      });

      if (!deleted) {
         return res.status(404).json({ error: "Location not found" });
      }

      return res
         .status(200)
         .json({ message: "Location deleted successfully", data: deleted });
   } catch (err) {
      console.error("Error deleting location:", err);
      return res.status(500).json({ error: "Failed to delete location" });
   }
};
