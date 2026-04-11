#!/usr/bin/env node
const { EventHubConsumerClient, earliestEventPosition } = require("@azure/event-hubs");
const { DefaultAzureCredential } = require("@azure/identity");

const namespace = process.env.EVENT_HUB_NAMESPACE || "evhns-azp-dev-swc-platform.servicebus.windows.net";
const hubName = process.argv[2] || "orders";
const consumerGroup = process.argv[3] || "$Default";

const client = new EventHubConsumerClient(
  consumerGroup, namespace, hubName, new DefaultAzureCredential()
);

console.log(`Listening on ${hubName} / ${consumerGroup} (Ctrl+C to stop)...\n`);

const sub = client.subscribe(
  {
    processEvents: async (events) => {
      for (const event of events) {
        const ts = event.enqueuedTimeUtc?.toISOString() || "unknown";
        console.log(`[partition ${event.partitionId} | ${ts}]`);
        console.log(JSON.stringify(event.body, null, 2));
        console.log();
      }
    },
    processError: async (err, ctx) => {
      console.error(`Error on partition ${ctx.partitionId}: ${err.message}`);
    },
  },
  { startPosition: earliestEventPosition }
);

process.on("SIGINT", async () => {
  console.log("\nClosing...");
  await sub.close();
  await client.close();
  process.exit(0);
});
