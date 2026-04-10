const { app } = require("@azure/functions");
const { DefaultAzureCredential } = require("@azure/identity");
const { BlobServiceClient } = require("@azure/storage-blob");

app.http("storageCheck", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "storage-check",
  handler: async (request, context) => {
    const accountName = process.env.AzureWebJobsStorage__accountName;
    if (!accountName) {
      return {
        status: 500,
        jsonBody: { status: "error", message: "storage not configured" },
      };
    }
    try {
      const credential = new DefaultAzureCredential();
      const client = new BlobServiceClient(
        `https://${accountName}.blob.core.windows.net`,
        credential
      );
      const containers = [];
      for await (const c of client.listContainers()) {
        containers.push(c.name);
      }
      return {
        status: 200,
        jsonBody: {
          status: "ok",
          storageAccount: accountName,
          containers,
          authMethod: "managed-identity",
        },
      };
    } catch (err) {
      context.log(`Storage check failed: ${err.message}`);
      return {
        status: 500,
        jsonBody: {
          status: "error",
          message: err.message,
          storageAccount: accountName,
        },
      };
    }
  },
});
