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

carRouter.post("/addCar", upload.single("image"), createCar);
carRouter.delete("/deleteCar/:id", deleteCar);
carRouter.put("/updateCar/:id", upload.single("image"), updateCar);
carRouter.get("/getAllCars", getAllCars);
carRouter.get("/getCarById/:id", getCarById);
carRouter.get("/getCarsByOwnerId/:ownerId", getCarsByOwnerId);
carRouter.get("/getCarsByLocation/:location", getCarsByLocation);
carRouter.get("/searchCarsByLocation/:key", searchCarsByLocation);

export default carRouter;
