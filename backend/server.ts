//Imports
import express, { type Express } from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import ClothesItem from "./models/clothesItem";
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

//Index route (/)
server.get("/", (request, response) => {
  response.send("Server is Live");
});

//GET data API route
server.get("/data", async (request, response) => {
  try {
    const data = await ClothesItem.find(); //grab all entries from DB
    response.status(200).send(data); //send OK response coupled with data
    // 200: OK (response for successful request)
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
    // 500: Server Error
  }
});

//POST Route to add clothing item to DB
server.post("/data", async (request, response) => {
  const {
    id,
    name,
    image,
    fit,
    category,
    size,
    color,
    description,
    price,
    quantity,
    itemQuantity,
  } = request.body;
  const newArticle = new ClothesItem({
    id,
    name,
    image,
    fit,
    category,
    size,
    color,
    description,
    price,
    quantity,
    itemQuantity,
  });

  try {
    await newArticle.save();
    response.status(201).send({
      message: `The new item with id ${id} has been added successfully`,
    });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

//DELETE Route to delete a clothes article by id
server.delete("/data/:id", async (request, response) => {
  const id = Number(request.params.id);
  //since params converts to string it must be reconverted to number,
  //to abide model schema
  try {
    await ClothesItem.findOneAndDelete({ id });
    response.status(201).send({
      message: `The new item with id ${id} has been deleted successfully`,
    });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

//PATCH Route to edit one clothes article by id
server.patch("/data/:id", async (request, response) => {
  const id = Number(request.params.id);
  const clothesArticle = request.body;

  try {
    await clothesItem.findOneAndUpdate({ id }, { ...clothesArticle });
    response.status(201).send({
      message: `The new item with id ${id} has been updated successfully`,
    });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});
