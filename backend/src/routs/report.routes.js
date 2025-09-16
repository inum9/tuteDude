// routs/report.routes.js

import { Router } from "express";
import { 
    submitReport, 
    getReportById, 
    getAllReports 
} from "../controller/report.controller.js";
import { verifyJWT } from "../middleware/Auth.middleware.js";

const reportRoutes = Router();

reportRoutes.route("/").post(verifyJWT,submitReport).get(getAllReports);
reportRoutes.route("/:id").get(verifyJWT,getReportById);

export { reportRoutes };