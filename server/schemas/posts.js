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
    authorId: ID!
  ): Post

 commentPost(
  postId: ID!
  content: String!
  userId: ID!
): Comments

likePost(
  postId: ID!
  userId: ID!
): Likes
}
`;

const resolvers = {
  Query: {
    getPosts: async (_, __, context) => {
      await context.auth();
      return await Post.findAll();
    },

    getPostById: async (_, args, context) => {
      await context.auth();
      return await Post.findById(args.id);
    },
  },

  Mutation: {
    addPost: async (_, args, context) => {
      const user = await context.auth();
      return await Post.create({
        ...args,
        authorId: user._id,
        authorName: user.username,
      });
    },

    commentPost: async (_, args, context) => {
      const user = await context.auth();

      return await Post.addComment(
        args.postId,
        args.content,
        user._id, //
        user.username,
      );
    },

    likePost: async (_, args, context) => {
      const user = await context.auth();

      return await Post.addLike(args.postId, user._id);
    },
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
