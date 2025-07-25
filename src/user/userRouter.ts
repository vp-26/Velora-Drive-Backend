import express from "express";
import { createUser, getAllUsers, loginUser } from "./userControl";

const userRouter = express.Router();

userRouter.post("/register", createUser);
userRouter.post("/login", loginUser);
userRouter.get("/getAllUsers", getAllUsers); // New route

export default userRouter;
