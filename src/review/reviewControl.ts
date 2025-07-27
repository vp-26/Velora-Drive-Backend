import { Request, Response } from "express";
import reviewModel from "./reviewModel";

// GET reviews by carId
export const getAllReviewByCarId = async (req: Request, res: Response) => {
   const { carId } = req.params;
   if (!carId) return res.status(400).json({ error: "Car ID required" });

   try {
      const reviews = await reviewModel.find({ carId });
      res.status(200).json(reviews);
   } catch (err) {
      console.error("Error fetching reviews:", err);
      res.status(500).json({ error: "Failed to fetch reviews" });
   }
};

// POST new review
export const addReview = async (req: Request, res: Response) => {
   const { carId, userId, rating, comment } = req.body;

   if (!carId || !userId || !rating || !comment) {
      return res.status(400).json({ error: "Missing required fields" });
   }

   try {
      const newReview = new reviewModel({ carId, userId, rating, comment });
      await newReview.save();
      res.status(201).json({ message: "Review added", data: newReview });
   } catch (err) {
      console.error("Error adding review:", err);
      res.status(500).json({ error: "Failed to add review" });
   }
};
