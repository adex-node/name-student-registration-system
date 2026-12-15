import express from "express";
const router=express.Router();



import {register,login}  from "../controlls/authControl.js";
router.post("/register",register);
router.post("/login", login);


export default router;