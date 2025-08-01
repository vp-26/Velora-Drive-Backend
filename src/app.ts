import express from "express";
import cors from "cors";
import userRouter from "./user/userRouter";
import errorHandler from "./middelwares/errorHandler";
import carRouter from "./car/carRouter";
import locationRouter from "./location/locationRouter";
import bookingRouter from "./booking/bookingRoutes";
import reviewRouter from "./review/reviewRouter";
import brandRouter from "./carBrand/brandRouter";
import carModelRouter from "./carModels/carmodelRouter";

const app = express();

app.use(
   cors({
      origin: "http://localhost:4200",
      credentials: true,
   })
);
app.use(express.json({ limit: "10kb" }));
// app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});


app.use("/api/car-rent/users", userRouter);
app.use("/api/car-rent/cars", carRouter);
app.use("/api/car-rent/location", locationRouter);
app.use("/api/car-rent/booking", bookingRouter);
app.use("/api/car-rent/review", reviewRouter);
app.use("/api/car-rent/brands", brandRouter);
app.use("/api/car-rent/car-model", carModelRouter);

app.use(errorHandler);
export default app;
