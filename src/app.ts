import express from "express";
import userRouter from "./user/userRouter";
import errorHandler from "./middelwares/errorHandler";
import carRouter from "./car/carRouter";
import locationRouter from "./location/locationRouter";

const app = express();
app.use(express.json());

app.get("/", (req, res, next) => {
   // const error = createHttpError(400, "somthing went wrong");
   // throw error;
   res.json({ message: "Hello..!" });
   next();
});

app.use("/api/car-rent/users", userRouter);
app.use("/api/car-rent/cars", carRouter);
app.use("/api/car-rent/location", locationRouter);

app.use(errorHandler);
export default app;
