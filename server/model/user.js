const { getDatabase } = require("../config/mongodb");
const { hashPassword } = require("../helpers/bcryptjs");
const { comparePassword } = require("../helpers/bcryptjs");
const { ObjectId } = require("mongodb");
class User {
  static collection() {
    return getDatabase().collection("users");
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

  static async search(keyword) {
    const users = await this.collection()
      .find({
        $or: [
          { name: { $regex: keyword, $options: "i" } },
          { username: { $regex: keyword, $options: "i" } },
        ],
      })
      .toArray();

    return users.map((el) => ({
      id: el._id.toString(),
      name: el.name,
      username: el.username,
      email: el.email,
    }));
  }

  static async login(payload) {
    const { username, password } = payload;
    if (!username) throw new Error("Username is required");
    if (!password) throw new Error("Password is required");
    const user = await this.collection().findOne({ username });
    if (!user) {
      throw new Error("Invalid username/password");
    }
    const isValid = comparePassword(password, user.password);
    if (!isValid) {
      throw new Error("Invalid username/password");
    }
    return user;
  }

  static async findByIdWithFollow(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid ID");
    }

    const db = getDatabase();

    const user = await this.collection().findOne({
      _id: new ObjectId(id),
    });

    if (!user) throw new Error("User not found");

    const followersData = await db
      .collection("follows")
      .find({ followingId: new ObjectId(id) })
      .toArray();

    const followingsData = await db
      .collection("follows")
      .find({ followerId: new ObjectId(id) })
      .toArray();

    const followers = [];
    for (let f of followersData) {
      const u = await db.collection("users").findOne({
        _id: f.followerId,
      });
      if (!u) continue;
      followers.push({
        id: u._id.toString(),
        name: u.name,
        username: u.username,
      });
    }

    const followings = [];
    for (let f of followingsData) {
      const u = await db.collection("users").findOne({
        _id: f.followingId,
      });
      if (!u) continue;
      followings.push({
        id: u._id.toString(),
        name: u.name,
        username: u.username,
      });
    }

    return {
      id: user._id.toString(),
      name: user.name,
      username: user.username,
      email: user.email,
      followers,
      followings,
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
