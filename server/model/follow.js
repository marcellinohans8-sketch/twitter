const { getDatabase } = require("../config/mongodb");
const { ObjectId } = require("mongodb");

class Follow {
  static collection() {
    return getDatabase().collection("follows");
  }

  static async followUser(followerId, followingId) {
    console.log("FOLLOW MASUK:", followerId, followingId);
    let followingObjectId;
    try {
      followingObjectId = new ObjectId(followingId);
    } catch (err) {
      throw new Error("Invalid userId");
    }

    const user = await getDatabase().collection("users").findOne({
      _id: followingObjectId,
    });
    if (!user) {
      throw new Error("User tidak ditemukan ❌");
    }
    const existing = await this.collection().findOne({
      followerId: new ObjectId(followerId),
      followingId: followingObjectId,
    });

    if (existing) {
      throw new Error("Already followed");
    }
    const newFollow = {
      followerId: new ObjectId(followerId),
      followingId: followingObjectId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await this.collection().insertOne(newFollow);
    return newFollow;
  }
  static async unfollowUser(followerId, followingId) {
    const result = await this.collection().deleteOne({
      followerId: new ObjectId(followerId),
      followingId: new ObjectId(followingId),
    });
    if (result.deletedCount === 0) {
      throw new Error("Follow not found");
    }
    return {
      followerId,
      followingId,
    };
  }
}

module.exports = Follow;
