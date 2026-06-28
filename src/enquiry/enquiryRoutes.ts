import { Router } from "express";
import { createEnquiry, getEnquiries } from "./enquiryControl";

const router = Router();

router.post("/createEnquiry", createEnquiry);
router.get("/getallEnquiries", getEnquiries);

export default router;
