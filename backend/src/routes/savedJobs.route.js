import { Router } from "express";

import { seekerMiddleware } from "../middlewares/auth.middleware.js";
import { getAllSavedJobs, RemoveSavedJob, savedJob } from "../controllers/savedJobs.controller.js";


const savedJobRouter = Router();

savedJobRouter.post("/job", seekerMiddleware, savedJob)
savedJobRouter.get("/all", seekerMiddleware, getAllSavedJobs)
savedJobRouter.delete("/remove", seekerMiddleware, RemoveSavedJob)

export default savedJobRouter;