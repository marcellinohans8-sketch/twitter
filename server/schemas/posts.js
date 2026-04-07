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
    username: String!
  ): Comments

   likePost(
    postId: ID!
    username: String!
  ): Likes   
}
`;

const resolvers = {
  Query: {
    getPosts: async () => {
      return await Post.findAll();
    },

    getPostById: async (_, args) => {
      return await Post.findById(args.id);
    },
  },

  Mutation: {
    addPost: async (_, args) => {
      return await Post.create(args);
    },
    commentPost: async (_, args) => {
      return await Post.addComment(args.postId, args.content, args.username);
    },
    likePost: async (_, args) => {
      return await Post.addLike(args.postId, args.username);
    },
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
