const User = require("../model/user");
const { signToken } = require("../helpers/jwt");
const typeDefs = `#graphql
  type User {
    id: ID
    name: String
    username: String
    email: String
  }

 type FollowUser {
  id: ID
  name: String
  username: String
}

type UserDetail {
  id: ID
  name: String
  username: String
  email: String
  followers: [FollowUser]
  followings: [FollowUser]
}

type Query {
  users: [User]
  searchUsers(keyword: String!): [User]
  getUserById(id: ID!): UserDetail
}

  type LoginResponse {
  access_token: String
}

  type Mutation {
    addUser(
      name: String
      username: String
      email: String
      password: String
    ): User
    login(
    username: String
    password: String
  ): LoginResponse

}

`;

const resolvers = {
  Query: {
    users: async (_, __, context) => {
      await context.auth();
      return await User.findAll();
    },

    searchUsers: async (_, args, context) => {
      await context.auth();
      return await User.search(args.keyword);
    },

    getUserById: async (_, args, context) => {
      await context.auth();
      return await User.findByIdWithFollow(args.id);
    },
  },

  Mutation: {
    addUser: async (_, args) => {
      return await User.register(args);
    },

    login: async (_, args) => {
      const user = await User.login(args);
      const access_token = signToken({
        id: user._id,
        username: user.username,
      });
      return { access_token };
    },
  },
};

module.exports = { userTypeDefs: typeDefs, userResolvers: resolvers };
