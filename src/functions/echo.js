const { app } = require("@azure/functions");

app.http("echo", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  route: "echo",
  handler: async (request) => ({
    status: 200,
    jsonBody: {
      method: request.method,
      url: request.url,
      headers: Object.fromEntries(request.headers),
      timestamp: new Date().toISOString(),
    },
  }),
});
