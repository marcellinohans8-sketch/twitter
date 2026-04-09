const redis = require("../config/redis");
const Post = require("../model/posts");
const typeDefs = `#graphql
  type Comments {
    content: String
    username: String
    createdAt: String
    updatedAt: String
  }

  type Likes {
    username: String
    createdAt: String
    updatedAt: String
  }

 type Post {
  id: ID
  content: String
  tags: [String]
  imgUrl: String
  authorId: ID
  authorName: String 
  comments: [Comments]
  likes: [Likes]
  createdAt: String
  updatedAt: String
}

type Query {
  getPosts: [Post]
  getPostById(id: ID!): Post
}

 type Mutation {
  addPost(
    content: String
    tags: [String]
    imgUrl: String
  ): Post

 commentPost(
  postId: ID!
  content: String!
): Comments

likePost(
  postId: ID!
): Likes
}
`;

const resolvers = {
  Query: {
    getPosts: async (_, __, context) => {
      await context.auth();

      const cache = await redis.get("posts");

      if (cache) {
        console.log("🚀 from cache");
        return JSON.parse(cache);
      }

      console.log("🔥 from database");
      const posts = await Post.findAll();

      await redis.set("posts", JSON.stringify(posts));

      return posts;
    },

    getPostById: async (_, args, context) => {
      await context.auth();
      return await Post.findById(args.id);
    },
  },

  Mutation: {
    addPost: async (_, args, context) => {
      const user = await context.auth();
      const newPost = await Post.create({
        ...args,
        authorId: user._id,
        authorName: user.username,
      });
      await redis.del("posts");
      return newPost;
    },

    commentPost: async (_, args, context) => {
      const user = await context.auth();
      return await Post.addComment(
        args.postId,
        args.content,
        user._id,
        user.username,
      );
    },

    likePost: async (_, args, context) => {
      const user = await context.auth();

      const result = await Post.addLike(args.postId, user._id);

      await redis.del("posts"); 

      return result;
    },
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
