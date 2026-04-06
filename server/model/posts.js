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
}

module.exports = Post;
