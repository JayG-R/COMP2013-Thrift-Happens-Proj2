//Imports
import express, { type Express } from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import clothesItem from "./models/clothesItem";

//Main variables
const server: Express = express();
const port: number = 3000;
const { MONGO_URI } = process.env;

//Middleware
server.use(express.urlencoded({ extended: true }));
server.use(express.json());
server.use(cors());

//Connection
if (!MONGO_URI) {
  throw new Error("MongoDB URI missing from .env file");
}
mongoose
  .connect(MONGO_URI)
  .then(() =>
    server.listen(port, () => {
      console.log(`Connected to DB\n Listing to port ${port}`);
    }),
  )
  .catch((error) => console.log(error));

//Routes
