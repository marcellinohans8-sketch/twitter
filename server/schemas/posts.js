const redis = require("../config/redis");
const Post = require("../model/posts");
const typeDefs = `#graphql
  type Comments {
    content: String
    username: String
    imgUrl: String 
    createdAt: String
    updatedAt: String
  }

  type Likes {
    username: String
    createdAt: String
    updatedAt: String
  }
  
  type Author {
    id: ID
    username: String
    imgUrl: String
}

 type Post {
  id: ID
  content: String
  tags: [String]
  imgUrl: String
  authorId: ID
  authorName: String 
  author: Author 
  comments: [Comments]
  likes: [Likes]
  createdAt: String
  updatedAt: String
}

type Query {
  getPosts: [Post]
  getPostById(id: ID!): Post
  getFollowingPosts: [Post] 
  getPostsByUser(userId: ID!): [Post]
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
      console.log("getPosts called");
      const cachedPosts = await redis.get("posts");
      if (cachedPosts) {
        console.log("from CACHE");
        return JSON.parse(cachedPosts);
      }
      console.log("from DATABASE");
      const posts = await Post.findAll();
      await redis.set("posts", JSON.stringify(posts));
      return posts;
    },

    getPostById: async (_, args, context) => {
      await context.auth();
      return await Post.findById(args.id);
    },

    getFollowingPosts: async (_, __, context) => {
      const user = await context.auth();
      return await Post.getFollowingPosts(user.id);
    },

    getPostsByUser: async (_, args, context) => {
      await context.auth();
      return await Post.getPostsByUser(args.userId);
    },
  },

  Mutation: {
    addPost: async (_, args, context) => {
      const user = await context.auth();
      const newPost = await Post.create({
        ...args,
        authorId: user.id,
        authorName: user.username,
      });
      await redis.del("posts");
      return newPost;
    },

    commentPost: async (_, args, context) => {
      const user = await context.auth();
      const result = await Post.addComment(args.postId, args.content, user.id);
      const deleted = await redis.del("posts");
      console.log(" CACHE DELETED:", deleted);
      return result;
    },

    likePost: async (_, args, context) => {
      const user = await context.auth();
      const result = await Post.addLike(args.postId, user.id);
      await redis.del("posts");
      return result;
    },
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
