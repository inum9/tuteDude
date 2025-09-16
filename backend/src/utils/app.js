// src/app.js - Enhanced static file serving with debugging
import express from "express";

import cookieParser from "cookie-parser";
const app= express();
app.use(cookieParser());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

import { userRoutes } from "../routs/user.routes.js";
import { reportRoutes } from "../routs/report.routes.js";

app.use("/api/v1/user",userRoutes);
app.use("/api/v1/report",reportRoutes)

export { app };
