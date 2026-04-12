const { getDatabase } = require("../config/mongodb");
const { hashPassword, comparePassword } = require("../helpers/bcryptjs");
const { ObjectId } = require("mongodb");

class User {
  static collection() {
    return getDatabase().collection("users");
  }

  static async register(payload) {
    const { name, username, email, password, imgUrl } = payload;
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
    if (existingEmail) throw new Error("Email sudah terdaftar");
    const existingUsername = await this.collection().findOne({ username });
    if (existingUsername) throw new Error("Username sudah dipakai");

    const newUser = {
      name,
      username,
      email,
      password: hashPassword(password),
      imgUrl,
    };
    const result = await this.collection().insertOne(newUser);
    return {
      id: result.insertedId.toString(),
      name,
      username,
      email,
      imgUrl: newUser.imgUrl,
    };
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) throw new Error("Invalid ID");
    const user = await this.collection().findOne({
      _id: new ObjectId(id),
    });
    if (!user) throw new Error("User not found");
    return {
      id: user._id.toString(),
      name: user.name,
      username: user.username,
      email: user.email,
      imgUrl: user.imgUrl,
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
      imgUrl: el.imgUrl,
    }));
  }

  static async login(payload) {
    const { username, password } = payload;
    if (!username) throw new Error("Username is required");
    if (!password) throw new Error("Password is required");
    const user = await this.collection().findOne({ username });
    if (!user) throw new Error("Invalid username/password");
    const isValid = comparePassword(password, user.password);
    if (!isValid) throw new Error("Invalid username/password");
    return user;
  }

  static async findByIdWithFollow(id) {
    if (!ObjectId.isValid(id)) throw new Error("Invalid ID");
    const db = getDatabase();
    const result = await db
      .collection("users")
      .aggregate([
        {
          $match: { _id: new ObjectId(id) },
        },
        {
          $lookup: {
            from: "follows",
            localField: "_id",
            foreignField: "followingId",
            as: "followersData",
          },
        },
        {
          $lookup: {
            from: "users",
            let: { followerIds: "$followersData.followerId" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$_id", "$$followerIds"],
                  },
                },
              },
            ],
            as: "followers",
          },
        },
        {
          $lookup: {
            from: "follows",
            localField: "_id",
            foreignField: "followerId",
            as: "followingsData",
          },
        },
        {
          $lookup: {
            from: "users",
            let: { followingIds: "$followingsData.followingId" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$_id", "$$followingIds"],
                  },
                },
              },
            ],
            as: "followings",
          },
        },
        {
          $project: {
            _id: 1,
            name: 1,
            username: 1,
            email: 1,
            imgUrl: 1,
            followers: {
              $map: {
                input: "$followers",
                as: "f",
                in: {
                  id: { $toString: "$$f._id" },
                  name: "$$f.name",
                  username: "$$f.username",
                  imgUrl: "$$f.imgUrl",
                },
              },
            },
            followings: {
              $map: {
                input: "$followings",
                as: "f",
                in: {
                  id: { $toString: "$$f._id" },
                  name: "$$f.name",
                  username: "$$f.username",
                  imgUrl: "$$f.imgUrl",
                },
              },
            },
          },
        },
      ])
      .toArray();
    const user = result[0];
    if (!user) throw new Error("User not found");
    return {
      id: user._id.toString(),
      name: user.name,
      username: user.username,
      email: user.email,
      imgUrl: user.imgUrl,
      followers: user.followers || [],
      followings: user.followings || [],
    };
  }

  static async findAll() {
    const users = await this.collection().find().toArray();
    return users.map((el) => ({
      id: el._id.toString(),
      name: el.name,
      username: el.username,
      email: el.email,
    }));
  }
}

module.exports = User;
