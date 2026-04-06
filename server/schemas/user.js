const User = require("../model/user");

const typeDefs = `#graphql
  type User {
    id: ID
    name: String
    username: String
    email: String
  }

  type Query {
    users: [User]
  }

  type Mutation {
    addUser(
      name: String
      username: String
      email: String
      password: String
    ): User
  }
`;

const resolvers = {
  Query: {
    users: async () => {
      return await User.findAll();
    },
  },

  Mutation: {
    addUser: async (_, args) => {
      return await User.create(args);
    },
  },
};

module.exports = { userTypeDefs: typeDefs, userResolvers: resolvers };
