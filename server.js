const http = require("http");
const express = require("express");
const mongoose = require("mongoose");
const { Sequelize, DataTypes } = require("sequelize");

const app = express();
const server = http.createServer(app);

// ----------------------
// MONGODB CONNECTIONS
// ----------------------

const conn1 = mongoose.createConnection("mongodb://127.0.0.1:27017/conn-1");
const conn2 = mongoose.createConnection("mongodb://192.168.30.106:27017/conn-2");

conn1.on("connected", () => console.log("DATABASE 1 CONNECTED SUCCESSFULLY"));
conn1.on("error", (err) => console.log("ERROR DB 1:", err));

conn2.on("connected", () => console.log("DATABASE 2 CONNECTED SUCCESSFULLY"));
conn2.on("error", (err) => console.log("ERROR DB 2:", err));

// Mongo Models
const UserModelDB1 = conn1.model(
  "User",
  new mongoose.Schema({
    name: String,
  }),
);

const ProductModelDB2 = conn2.model(
  "Product",
  new mongoose.Schema({
    title: String,
  }),
);

// ----------------------
// MYSQL (SEQUELIZE) CONNECTION
// ----------------------

const sequelize = new Sequelize("test-con", "root", "root", {
  host: "192.168.30.10",
  dialect: "mysql",
  logging: false, // disable SQL console logs
});

// Test Connection
(async () => {
  try {
    await sequelize.authenticate();
    console.log("MYSQL (SEQUELIZE) CONNECTED SUCCESSFULLY");
  } catch (err) {
    console.log("ERROR CONNECTING TO MYSQL:", err);
  }
})();

// Define Sequelize Models
const MySQLUser = sequelize.define(
  "MySQLUser",
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
    },
  },
  { tableName: "users", timestamps: false },
);

// Sync tables (optional)
(async () => {
  await sequelize.sync();
})();

// ----------------------
// SAMPLE ROUTES
// ----------------------

// MongoDB: Users
app.get("/mongo-users", async (req, res) => {
  const users = await UserModelDB1.find();
  res.json(users);
});

// MongoDB: Products
app.get("/mongo-products", async (req, res) => {
  const products = await ProductModelDB2.find();
  res.json(products);
});

// MySQL: Users
app.get("/mysql-users", async (req, res) => {
  const users = await MySQLUser.findAll();
  res.json(users);
});

// ----------------------
// START SERVER
// ----------------------

server.listen(5009, () => {
  console.log("server is running on port 5009");
});
