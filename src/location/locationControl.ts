import { Request, Response } from "express";
import locationModel from "./locationModel";

// GET all locations
export const getAllLocations = async (_req: Request, res: Response) => {
   try {
      const locations = await locationModel.find();
      res.status(200).json({
         message: "Locations fetched",
         result: true,
         data: locations,
      });
   } catch (error) {
      res.status(500).json({
         message: "Error fetching locations",
         result: false,
         data: [],
      });
   }
};

// POST add new location
export const addLocation = async (req: Request, res: Response) => {
  try {
    const { locationId, city, name, title, pincode } = req.body;

    if (
      locationId === undefined || locationId === null ||
      !city || !name || !title || !pincode
    ) {
      return res.status(400).json({
        message: "Validation failed",
        result: false,
        data: [{ error: "Missing required fields (city, title, pincode, name)" }],
      });
    }

    const existing = await locationModel.findOne({ locationId });
    if (existing) {
      return res.status(409).json({
        message: "LocationId already exists",
        result: false,
        data: [],
      });
    }

    const newLocation = new locationModel({ locationId, city, name, title, pincode });
    await newLocation.save();

    res.status(201).json({
      message: "Location added",
      result: true,
      data: newLocation,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error adding location",
      result: false,
      data: [],
    });
  }
};

// DELETE location by locationId
export const deleteLocationById = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      const deleted = await locationModel.findOneAndDelete({
         locationId: Number(id),
      });
      if (!deleted) {
         return res
            .status(404)
            .json({ message: "Location not found", result: false, data: [] });
      }
      res.status(200).json({
         message: "Location deleted",
         result: true,
         data: deleted,
      });
   } catch (error) {
      res.status(500).json({
         message: "Error deleting location",
         result: false,
         data: [],
      });
   }
};
