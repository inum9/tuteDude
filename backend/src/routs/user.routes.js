import {Router} from "express";
import { loginUser, logOutuser, registerUser } from "../controller/user.controller.js";
import {  verifyJWT } from "../middleware/Auth.middleware.js";


const userRoutes= Router();
userRoutes.route("/register").post(registerUser);
userRoutes.route("/login").post (loginUser);
//protected routes
userRoutes.route("/logout").post(verifyJWT,logOutuser);

export {userRoutes}