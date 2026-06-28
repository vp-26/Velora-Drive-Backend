import express from "express";
import {
  addCarType,
  getAllCarTypes,
  deleteCarTypeById,
} from "./control";

const carTypeRouter = express.Router();

carTypeRouter.post("/addType", addCarType);
carTypeRouter.get("/getAllTypes", getAllCarTypes);
carTypeRouter.delete("/deleteType/:id", deleteCarTypeById);

export default carTypeRouter;
