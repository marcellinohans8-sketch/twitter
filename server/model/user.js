const { database } = require("../config/mongodb");
const { hashPassword } = require("../helpers/bcryptjs");

class User {
  static collection() {
    return database.collection("users");
  }

  static async create(payload) {
    const { name, username, email, password } = payload;

    if (!name) throw new Error("Name is required");
    if (!username) throw new Error("Username is required");
    if (!email) throw new Error("Email is required");
    if (!password) throw new Error("Password is required");

    if (password.length < 5) {
      throw new Error("Password minimal 5 karakter");
    }

    if (!email.includes("@") || !email.includes(".")) {
      throw new Error("Email format tidak valid");
    }

    const existingEmail = await this.collection().findOne({ email });
    if (existingEmail) {
      throw new Error("Email sudah terdaftar");
    }

    const existingUsername = await this.collection().findOne({ username });
    if (existingUsername) {
      throw new Error("Username sudah dipakai");
    }

    const newUser = {
      name,
      username,
      email,
      password: hashPassword(password),
    };

    const result = await this.collection().insertOne(newUser);

    return {
      id: result.insertedId,
      name,
      username,
      email,
    };
  }

  static async findAll() {
    const users = await this.collection().find().toArray();

    return users.map((el) => ({
      id: el._id,
      name: el.name,
      username: el.username,
      email: el.email,
    }));
  }
}

module.exports = User;
