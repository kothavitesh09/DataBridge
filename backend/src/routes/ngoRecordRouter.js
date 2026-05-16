import { Router } from "express";
import {
  addNgoRecord,
  deleteNgoRecord,
  getNgoRecords,
  updateNgoRecord,
} from "../controllers/ngoRecordController.js";

const ngoRecordRouter = Router();

ngoRecordRouter.post("/", addNgoRecord);
ngoRecordRouter.get("/", getNgoRecords);
ngoRecordRouter.put("/:id", updateNgoRecord);
ngoRecordRouter.delete("/:id", deleteNgoRecord);

export default ngoRecordRouter;
