require("dotenv").config();
const { MongoClient } = require("mongodb");
const client = new MongoClient(process.env.MONGO_URI);
let database;

async function connect() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");

    database = client.db("gc01");
  } catch (err) {
    console.log(err);
  }
}

function getDatabase() {
  return database;
}

module.exports = { connect, getDatabase };
