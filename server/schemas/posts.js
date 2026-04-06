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
    comments: [Comments]
    likes: [Likes]
    createdAt: String
    updatedAt: String
  }

  type Query {
    getPosts: [Post]
  }

  type Mutation {
    addPost(
      content: String
      tags: [String]
      imgUrl: String
    ): Post
  }
`;

const resolvers = {
  Query: {
    getPosts: async () => {
      return await Post.findAll();
    },
  },

  Mutation: {
    addPost: async (_, args) => {
      return await Post.create(args);
    },
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
