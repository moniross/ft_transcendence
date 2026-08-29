import express from "express";
import registerUser from ""

const route = express.Router();

route.post("/", registerUser);

export default router;