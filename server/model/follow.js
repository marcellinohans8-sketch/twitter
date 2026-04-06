const { getDatabase } = require("../config/mongodb");
const { ObjectId } = require("mongodb");

class Follow {
  static collection() {
    return getDatabase().collection("follows");
  }

  static async followUser(followerId, followingId) {
    if (followerId === followingId) {
      throw new Error("Cannot follow yourself");
    }

    if (!ObjectId.isValid(followerId) || !ObjectId.isValid(followingId)) {
      throw new Error("Invalid userId");
    }

    const db = getDatabase();

    const follower = await db.collection("users").findOne({
      _id: new ObjectId(followerId),
    });

    const following = await db.collection("users").findOne({
      _id: new ObjectId(followingId),
    });

    if (!follower || !following) {
      throw new Error("User not found");
    }

    const existing = await this.collection().findOne({
      followerId: new ObjectId(followerId),
      followingId: new ObjectId(followingId),
    });

    if (existing) {
      throw new Error("Already followed");
    }

    const newFollow = {
      followerId: new ObjectId(followerId),
      followingId: new ObjectId(followingId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await this.collection().insertOne(newFollow);

    return {
      id: result.insertedId.toString(),
      followerId,
      followingId,
      createdAt: newFollow.createdAt,
      updatedAt: newFollow.updatedAt,
    };
  }
}

module.exports = Follow;
