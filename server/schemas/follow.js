const Follow = require("../model/follow");

const typeDefs = `#graphql
  type Follow {
    id: ID
    followerId: ID
    followingId: ID
    createdAt: String
    updatedAt: String
  }

  type Mutation {
    followUser(
      followerId: ID!
      followingId: ID!
    ): Follow
  }
`;

const resolvers = {
  Mutation: {
    followUser: async (_, args) => {
      const { followerId, followingId } = args;
      return await Follow.followUser(followerId, followingId);
    },
  },
};

module.exports = {
  followTypeDefs: typeDefs,
  followResolvers: resolvers,
};
