import express from "express";
import {
   createUser,
   getAllUsers,
   loginUser,
   updateUser,
   deleteUser,
   getUserById,
} from "./userControl";

const userRouter = express.Router();

userRouter.post("/register", createUser);
userRouter.post("/login", loginUser);
userRouter.get("/getAllUsers", getAllUsers);
userRouter.get("/getUser/:id", getUserById);
userRouter.put("/update/:id", updateUser);
userRouter.delete("/delete/:id", deleteUser);

export default userRouter;
