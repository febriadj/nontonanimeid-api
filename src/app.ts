import dotenv from "dotenv";

dotenv.config();

import express, { Application } from "express";
import morgan from "morgan";
import routes from "@/routes";
import error from "@/middlewares/error";
import mongo from "@/configs/mongo";
import cors from "@/configs/cors";

const app: Application = express();

mongo();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(morgan("tiny"));
app.use(cors);

app.get("/", (req, res) => {
    res.status(200).send("hello, world!");
});

app.use("/v1", routes);
app.use(error);

export default app;
