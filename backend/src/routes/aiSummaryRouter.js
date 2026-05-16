import { Router } from "express";
import { generateAiSummary } from "../controllers/aiSummaryController.js";

const aiSummaryRouter = Router();

aiSummaryRouter.post("/", generateAiSummary);

export default aiSummaryRouter;
