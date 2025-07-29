import { Request, Response } from "express";
import reviewModel from "./reviewModel";

// GET reviews by carId
export const getAllReviewByCarId = async (req: Request, res: Response) => {
   const { carId } = req.params;
   if (!carId) {
      return res.status(400).json({
         message: "Car ID is required",
         result: false,
         data: [],
      });
   }

   try {
      const reviews = await reviewModel.find({ carId });
      res.status(200).json({
         message: "Reviews fetched successfully",
         result: true,
         data: reviews,
      });
   } catch (err) {
      console.error("Error fetching reviews:", err);
      res.status(500).json({
         message: "Failed to fetch reviews",
         result: false,
         data: [],
      });
   }
};

// POST new review
export const addReview = async (req: Request, res: Response) => {
   const { carId, userId, rating, comment } = req.body;

   if (!carId || !userId || !rating || !comment) {
      return res.status(400).json({
         message: "Missing required fields",
         result: false,
         data: [],
      });
   }

   try {
      const newReview = new reviewModel({ carId, userId, rating, comment });
      await newReview.save();
      res.status(201).json({
         message: "Review added successfully",
         result: true,
         data: [newReview],
      });
   } catch (err) {
      console.error("Error adding review:", err);
      res.status(500).json({
         message: "Failed to add review",
         result: false,
         data: [],
      });
   }
};
