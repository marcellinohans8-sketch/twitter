const { getDatabase } = require("../config/mongodb");
const { ObjectId } = require("mongodb");

class Post {
  static collection() {
    return getDatabase().collection("posts");
  }

  static async create(payload) {
    const { content, tags, imgUrl, authorId } = payload;
    if (!content) throw new Error("Content is required");
    if (!authorId) throw new Error("AuthorId is required");
    const user = await getDatabase()
      .collection("users")
      .findOne({ _id: new ObjectId(authorId) });
    if (!user) throw new Error("User not found");
    const newPost = {
      content,
      tags: tags || [],
      imgUrl: imgUrl || "",
      authorId: new ObjectId(authorId),
      comments: [],
      likes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = await this.collection().insertOne(newPost);
    return {
      id: result.insertedId.toString(),
      content: newPost.content,
      tags: newPost.tags,
      imgUrl: newPost.imgUrl,
      authorId: newPost.authorId.toString(),
      authorName: user.username,
      comments: newPost.comments,
      likes: newPost.likes,
      createdAt: newPost.createdAt,
      updatedAt: newPost.updatedAt,
    };
  }

  static async findAll() {
    const db = getDatabase();
    const posts = await this.collection()
      .aggregate([
        {
          $lookup: {
            from: "users",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
          },
        },
        {
          $unwind: {
            path: "$author",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "comments.userId",
            foreignField: "_id",
            as: "commentUsers",
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "likes.userId",
            foreignField: "_id",
            as: "likeUsers",
          },
        },
        {
          $project: {
            _id: 1,
            content: 1,
            tags: 1,
            imgUrl: 1,
            authorId: { $toString: "$authorId" },
            author: {
              id: { $toString: "$author._id" },
              username: "$author.username",
              imgUrl: "$author.imgUrl",
            },
            comments: 1,
            likes: 1,
            likeUsers: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $sort: { createdAt: -1 },
        },
      ])
      .toArray();
    return posts.map((post) => {
      const likes = (post.likes || []).map((l) => {
        const user = post.likeUsers.find(
          (u) => String(u._id) === String(l.userId),
        );
        return {
          username: user?.username || "Unknown",
        };
      });
      const comments = (post.comments || []).map((c) => {
        const user = post.commentUsers?.find(
          (u) => String(u._id) === String(c.userId),
        );
        return {
          content: c.content,
          username: user?.username || "Unknown",
          imgUrl: user?.imgUrl || null,
          createdAt: c.createdAt,
        };
      });
      return {
        id: post._id.toString(),
        content: post.content,
        tags: post.tags,
        imgUrl: post.imgUrl,
        authorId: post.authorId,
        author: post.author,
        comments,
        likes,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      };
    });
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid ID");
    }
    const result = await this.collection()
      .aggregate([
        {
          $match: { _id: new ObjectId(id) },
        },
        {
          $lookup: {
            from: "users",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
          },
        },
        {
          $unwind: {
            path: "$author",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "comments.userId",
            foreignField: "_id",
            as: "commentUsers",
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "likes.userId",
            foreignField: "_id",
            as: "likeUsers",
          },
        },
      ])
      .toArray();
    const post = result[0];
    if (!post) throw new Error("Post not found");
    const comments = (post.comments || []).map((c) => {
      const user = post.commentUsers.find(
        (u) => String(u._id) === String(c.userId),
      );
      return {
        content: c.content,
        username: user?.username || "Unknown User",
        imgUrl: user?.imgUrl || null,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      };
    });

    const likes = (post.likes || []).map((l) => {
      const user = post.likeUsers.find(
        (u) => String(u._id) === String(l.userId),
      );
      return {
        username: user?.username || "Unknown User",
        createdAt: l.createdAt,
        updatedAt: l.updatedAt,
      };
    });
    return {
      id: post._id.toString(),
      content: post.content,
      tags: post.tags,
      imgUrl: post.imgUrl,
      authorId: post.authorId.toString(),
      authorName: post.author?.username || null,
      author: {
        id: post.author?._id?.toString(),
        username: post.author?.username,
        imgUrl: post.author?.imgUrl,
      },
      comments,
      likes,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  static async addComment(postId, content, userId) {
    if (!ObjectId.isValid(postId)) throw new Error("Invalid Post ID");
    if (!content) throw new Error("Comment content is required");
    if (!ObjectId.isValid(userId)) throw new Error("Invalid userId");
    const db = getDatabase();
    const user = await db.collection("users").findOne({
      _id: new ObjectId(userId),
    });
    if (!user) throw new Error("User not found");
    const newComment = {
      content,
      userId: new ObjectId(userId),
      username: user.username,
      imgUrl: user.imgUrl,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = await this.collection().updateOne(
      { _id: new ObjectId(postId) },
      { $push: { comments: newComment } },
    );
    if (result.matchedCount === 0) {
      throw new Error("Post not found");
    }
    return {
      content: newComment.content,
      username: newComment.username,
      imgUrl: newComment.imgUrl,
      createdAt: newComment.createdAt,
      updatedAt: newComment.updatedAt,
    };
  }

  static async addLike(postId, userId) {
    if (!ObjectId.isValid(postId)) {
      throw new Error("Invalid Post ID");
    }
    if (!ObjectId.isValid(userId)) {
      throw new Error("Invalid userId");
    }
    const db = getDatabase();
    const userObjectId = new ObjectId(userId);
    const user = await db.collection("users").findOne({
      _id: userObjectId,
    });
    if (!user) throw new Error("User not found");
    const post = await this.collection().findOne({
      _id: new ObjectId(postId),
    });
    const alreadyLiked = (post.likes || []).find(
      (l) => String(l.userId) === String(userId),
    );
    if (alreadyLiked) {
      throw new Error("Already liked");
    }
    const newLike = {
      userId: userObjectId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await this.collection().updateOne(
      { _id: new ObjectId(postId) },
      { $push: { likes: newLike } },
    );
    return {
      username: user.username,
      createdAt: newLike.createdAt,
      updatedAt: newLike.updatedAt,
    };
  }

  static async getFollowingPosts(userId) {
    const db = getDatabase();
    const follows = await db
      .collection("follows")
      .find({ followerId: new ObjectId(userId) })
      .toArray();
    const followingIds = follows.map((f) => f.followingId);
    if (followingIds.length === 0) return [];
    const posts = await db
      .collection("posts")
      .aggregate([
        {
          $match: {
            authorId: { $in: followingIds },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
          },
        },
        {
          $unwind: {
            path: "$author",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "likes.userId",
            foreignField: "_id",
            as: "likeUsers",
          },
        },
        {
          $project: {
            _id: 1,
            content: 1,
            tags: 1,
            imgUrl: 1,
            authorId: { $toString: "$authorId" },
            authorName: "$author.username",
            author: {
              id: { $toString: "$author._id" },
              username: "$author.username",
              imgUrl: "$author.imgUrl",
            },
            comments: 1,
            likes: 1,
            likeUsers: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $sort: { createdAt: -1 },
        },
      ])
      .toArray();
    return posts.map((post) => {
      const likes = (post.likes || []).map((l) => {
        const user = post.likeUsers.find(
          (u) => String(u._id) === String(l.userId),
        );
        return {
          username: user?.username || "Unknown",
        };
      });
      return {
        id: post._id.toString(),
        content: post.content,
        tags: post.tags,
        imgUrl: post.imgUrl,
        authorId: post.authorId,
        authorName: post.authorName,
        author: post.author,
        comments: post.comments,
        likes,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      };
    });
  }

  static async getPostsByUser(userId) {
    if (!ObjectId.isValid(userId)) throw new Error("Invalid userId");
    const posts = await this.collection()
      .find({ authorId: new ObjectId(userId) })
      .sort({ createdAt: -1 })
      .toArray();
    return posts.map((post) => ({
      id: post._id.toString(),
      content: post.content,
      imgUrl: post.imgUrl,
      createdAt: post.createdAt,
    }));
  }
}

module.exports = Post;
