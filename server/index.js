const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");
const { userTypeDefs, userResolvers } = require("./schemas/user");
const { postTypeDefs, postResolvers } = require("./schemas/posts");
const { followTypeDefs, followResolvers } = require("./schemas/follow");
const { connect } = require("./config/mongodb");
const server = new ApolloServer({
  typeDefs: [userTypeDefs, postTypeDefs, followTypeDefs],
  resolvers: [userResolvers, postResolvers, followResolvers],
});
connect().then(() => {
  startStandaloneServer(server, {
    listen: { port: 3000 },
  }).then(({ url }) => {
    console.log(`🚀 Server ready at: ${url}`);
  });
});
