import express from "express";
const router=express.Router();



import {register,login}  from "../controlls/authControl.js";
router.post("/register",register);
router.post("/login", (req, res, next) => {
    console.log("LOGIN ROUTE REACHED");
    next();
}, login);

export default router;