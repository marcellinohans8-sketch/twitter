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
  followUser(followingId: ID!): Follow
  unfollowUser(followingId: ID!): Follow
}
`;

const resolvers = {
  Mutation: {
    followUser: async (_, args, context) => {
      const user = await context.auth();
      return await Follow.followUser(user.id, args.followingId);
    },

    unfollowUser: async (_, args, context) => {
      const user = await context.auth();
      return await Follow.unfollowUser(user.id, args.followingId);
    },
  },
};

module.exports = {
  followTypeDefs: typeDefs,
  followResolvers: resolvers,
};
