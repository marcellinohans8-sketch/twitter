const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");
const { userTypeDefs, userResolvers } = require("./schemas/user");
const { postTypeDefs, postResolvers } = require("./schemas/posts");
const { connect } = require("./config/mongodb");
const server = new ApolloServer({
  typeDefs: [userTypeDefs, postTypeDefs],
  resolvers: [userResolvers, postResolvers],
});
connect().then(() => {
  startStandaloneServer(server, {
    listen: { port: 3000 },
  }).then(({ url }) => {
    console.log(`🚀 Server ready at: ${url}`);
  });
});
