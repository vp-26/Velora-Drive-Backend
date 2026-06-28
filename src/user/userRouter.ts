import express from "express";
import { createUser, updateUser, loginUser, deleteUser, getAllUsers, getUserById, upload, getUserByEmail } from "./userControl";

const userRouter = express.Router();

// userRouter.post("/register", createUser);
// userRouter.post("/login", loginUser);
// userRouter.get("/getAllUsers", getAllUsers);
// userRouter.get("/getUser/:id", getUserById);
// userRouter.put("/update", updateUser);
// userRouter.delete("/delete/:id", deleteUser);

// export default userRouter;


// Use multer for file uploads
userRouter.post(
  "/register",
  upload.fields([
    { name: "aadhaarPhoto", maxCount: 1 },
    { name: "licencePhoto", maxCount: 1 },
    { name: "customerPhoto", maxCount: 1 },
  ]),
  createUser
);

userRouter.put(
  "/:userId",
  upload.fields([
    { name: "aadhaarPhoto", maxCount: 1 },
    { name: "licencePhoto", maxCount: 1 },
    { name: "customerPhoto", maxCount: 1 },
  ]),
  updateUser
);

userRouter.post("/login", loginUser);
userRouter.get("/getAllUsers", getAllUsers);
userRouter.get("/getUser/:id", getUserById);
userRouter.delete("/delete/:id", deleteUser);
userRouter.get("/email/:email", getUserByEmail); 

export default userRouter;