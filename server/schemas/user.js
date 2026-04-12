const User = require("../model/user");
const { signToken } = require("../helpers/jwt");
const typeDefs = `#graphql
 type User {
  id: ID
  name: String
  username: String
  email: String
  imgUrl: String   
}

type FollowUser {
  id: ID
  name: String
  username: String
  imgUrl: String
}

type UserDetail {
  id: ID
  name: String
  username: String
  email: String
  imgUrl: String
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
  id: ID
  username:String
  imgUrl: String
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
      const users = await User.search(args.keyword);
      console.log("USERS", users);
      return users.map((u) => ({
        id: u.id,
        name: u.name,
        username: u.username,
        email: u.email,
        imgUrl: u.imgUrl,
      }));
    },

    getUserById: async (_, args, context) => {
      await context.auth();
      const user = await User.findByIdWithFollow(args.id);
      return {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        imgUrl: user.imgUrl,
        followers: user.followers?.map((f) => ({
          id: f.id,
          name: f.name,
          username: f.username,
          imgUrl: f.imgUrl,
        })),
        followings: user.followings?.map((f) => ({
          id: f.id,
          name: f.name,
          username: f.username,
          imgUrl: f.imgUrl,
        })),
      };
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
      return {
        access_token,
        id: user._id.toString(),
        username: user.username,
        imgUrl: user.imgUrl,
      };
    },
  },
};

module.exports = { userTypeDefs: typeDefs, userResolvers: resolvers };
