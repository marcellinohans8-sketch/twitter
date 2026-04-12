require("dotenv").config();
const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");
const { userTypeDefs, userResolvers } = require("./schemas/user");
const { postTypeDefs, postResolvers } = require("./schemas/posts");
const { followTypeDefs, followResolvers } = require("./schemas/follow");
const { connect } = require("./config/mongodb");
const { verifyToken } = require("./helpers/jwt");
const User = require("./model/user");
const server = new ApolloServer({
  typeDefs: [userTypeDefs, postTypeDefs, followTypeDefs],
  resolvers: [userResolvers, postResolvers, followResolvers],
  introspection: true,
});
const PORT = process.env.PORT || 3000;
connect().then(() => {
  startStandaloneServer(server, {
    listen: { port: PORT },
    context: ({ req }) => {
      return {
        hello: "world",
        auth: async () => {
          const authorization =
            req.headers.authorization || req.headers.Authorization;
          if (!authorization) {
            throw new Error("Please Login First");
          }
          const [type, token] = authorization.split(" ");
          if (type !== "Bearer" || !token) {
            throw new Error("Please Login First");
          }
          try {
            const decoded = verifyToken(token);
            const user = await User.findById(decoded.id);
            if (!user) {
              throw new Error("User not found");
            }
            return user;
          } catch (error) {
            throw new Error("Invalid Token");
          }
        },
      };
    },
  }).then(({ url }) => {
    console.log(`🚀 Server ready at: ${url}`);
  });
});
