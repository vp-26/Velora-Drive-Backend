import express from "express";
import cors from "cors";
import userRouter from "./user/userRouter";
import errorHandler from "./middelwares/errorHandler";
import carRouter from "./car/carRouter";
import bookingRouter from "./booking/bookingRoutes";
import brandRouter from "./carBrand/brandRouter";
import carModelRouter from "./carModels/carmodelRouter";
import carTypeRouter from "./carTypes/router";
import razorpayRoutes from "./payment/razorpayRoutes";
import forgotRoutes from "./forgot-password/forgotRoutes";
import enquiryRoutes from "./enquiry/enquiryRoutes";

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
app.use("/api/car-rent/booking", bookingRouter);
app.use("/api/car-rent/brands", brandRouter);
app.use("/api/car-rent/car-model", carModelRouter);
app.use("/api/car-rent/cartypes", carTypeRouter);
app.use("/api/car-rent/razorpay", razorpayRoutes);
app.use("/api/car-rent/forgot", forgotRoutes);
app.use("/api/car-rent/enquiries", enquiryRoutes);
app.use(errorHandler);
export default app;
