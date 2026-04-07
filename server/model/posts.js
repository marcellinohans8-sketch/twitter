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
      comments: newPost.comments,
      likes: newPost.likes,
      createdAt: newPost.createdAt,
      updatedAt: newPost.updatedAt,
    };
  }

  static async findAll() {
    const db = getDatabase();

    const posts = await this.collection()
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    const result = [];

    for (let post of posts) {
      const user = await db.collection("users").findOne({
        _id: post.authorId,
      });

      result.push({
        id: post._id.toString(),
        content: post.content,
        tags: post.tags,
        imgUrl: post.imgUrl,
        authorId: post.authorId.toString(),
        authorName: user ? user.name : null,
        comments: post.comments,
        likes: post.likes,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      });
    }

    return result;
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid ID");
    }

    const db = getDatabase();

    const post = await this.collection().findOne({
      _id: new ObjectId(id),
    });

    if (!post) throw new Error("Post not found");

    const user = await db.collection("users").findOne({
      _id: post.authorId,
    });

    return {
      id: post._id.toString(),
      content: post.content,
      tags: post.tags,
      imgUrl: post.imgUrl,
      authorId: post.authorId.toString(),
      authorName: user ? user.name : null,
      comments: post.comments,
      likes: post.likes,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  static async addComment(postId, content, username) {
    if (!ObjectId.isValid(postId)) {
      throw new Error("Invalid Post ID");
    }

    if (!content) throw new Error("Comment content is required");

    const db = getDatabase();

    const newComment = {
      content,
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await this.collection().updateOne(
      { _id: new ObjectId(postId) },
      {
        $push: { comments: newComment },
      },
    );

    if (result.matchedCount === 0) {
      throw new Error("Post not found");
    }

    return newComment;
  }

  static async addLike(postId, username) {
    if (!ObjectId.isValid(postId)) {
      throw new Error("Invalid Post ID");
    }

    if (!username) {
      throw new Error("Username is required");
    }

    const newLike = {
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await this.collection().updateOne(
      { _id: new ObjectId(postId) },
      {
        $push: { likes: newLike },
      },
    );

    if (result.matchedCount === 0) {
      throw new Error("Post not found");
    }

    return newLike;
  }
}

module.exports = Post;
