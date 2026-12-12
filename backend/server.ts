//Imports
import express, { type Express } from "express";
import mongoose from "mongoose";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import "dotenv/config";
import ClothesItem from "./models/clothesItem";
import User from "./models/user";
import { authenticateUser, requireAdmin } from "./middleware/authMiddleware";

//Main variables
const server: Express = express();
const port: number = 3000;
const { MONGO_URI, JWT_SECRET } = process.env;

//Middleware
server.use(express.urlencoded({ extended: true }));
server.use(express.json());
server.use(cors());

//Connection
if (!MONGO_URI || !JWT_SECRET) {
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
server.post(
  "/data",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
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
  },
);

//DELETE Route to delete a clothes article by id
server.delete(
  "/data/:id",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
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
  },
);

//PATCH Route to edit one clothes article by id
server.patch(
  "/data/:id",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
    const id = Number(request.params.id);
    const clothesArticle = request.body;

    try {
      await ClothesItem.findOneAndUpdate({ id }, { ...clothesArticle });
      response.status(201).send({
        message: `The new item with id ${id} has been updated successfully`,
      });
    } catch (error) {
      console.log(error);
      response.status(500).send(error);
    }
  },
);

//POST register route to create new users
server.post("/register", async (request, response) => {
  const { username, password } = request.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      password: hashedPassword,
      role: "customer",
    });
    await newUser.save();

    response.status(200).send({ message: `User ${username} has been created` });
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return response.status(409).send({ message: "Username already exists" });
    }
  }
});

//POST login route to authenticate users by finding their username
//then comparing their hash password w the password they entered to login

server.post("/login", async (request, response) => {
  const { username, password } = request.body;
  try {
    //first check for username in db
    const loginUser = await User.findOne({ username });
    if (!loginUser) {
      return response
        .status(400)
        .send({ message: "Incorrect username or password" });
    }

    //if user exists, check if password matches password in db
    const matchPassword = await bcrypt.compare(password, loginUser.password);
    if (!matchPassword) {
      return response
        .status(400)
        .send({ message: "Incorrect username or password" });
    }

    //user is authenticated, create unique jwt token to confirm the authenticity of the user
    const jwtToken = jwt.sign(
      { id: loginUser._id, username, role: loginUser.role },
      JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );
    return response
      .status(200)
      .send({ message: "User is Authenticated", token: jwtToken });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});
