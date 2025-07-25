import express from "express";
import multer from "multer";
import path from "path";
import {
   createCar,
   getAllCars,
   getCarById,
   updateCar,
   deleteCar,
   getCarsByOwnerId,
   getCarsByLocation,
   searchCarsByLocation,
} from "./carControl";

const carRouter = express.Router();

const upload = multer({
   dest: path.resolve(__dirname, "../../public/data/uploads"),
   limits: { fileSize: 3e7 }, // 30MB
});

// CREATE
carRouter.post("/addCar", upload.single("image"), createCar);

// READ
carRouter.get("/getAllCars", getAllCars);
carRouter.get("/getCarById/:id", getCarById);

// UPDATE
carRouter.put("/updateCar/:id", upload.single("image"), updateCar);

// DELETE
carRouter.delete("/deleteCar/:id", deleteCar);

// Get Cars by Owner ID
carRouter.get("/getCarsByOwnerId/:ownerId", getCarsByOwnerId);

// Get Cars by Location
carRouter.get("/getCarsByLocation/:location", getCarsByLocation);

// Search Cars by Location
carRouter.get("/searchCarsByLocation/:key", searchCarsByLocation);

export default carRouter;
