import express from "express";
import { getAllReviewByCarId, addReview } from "./reviewControl";

const reviewRouter = express.Router();

reviewRouter.get("/getAllReviewByCarId/:carId", getAllReviewByCarId);
reviewRouter.post("/addReview", addReview);

export default reviewRouter;
