const { app, output } = require("@azure/functions");

const ordersOutput = output.eventHub({
  eventHubName: "orders",
  connection: "EventHubConnection",
});

app.eventHub("processNotification", {
  eventHubName: "notifications",
  consumerGroup: "notification-dispatcher",
  connection: "EventHubConnection",
  cardinality: "many",
  extraOutputs: [ordersOutput],
  handler: async (messages, context) => {
    const orders = [];

    for (const message of messages) {
      context.log(`Processing notification: ${JSON.stringify(message)}`);

      const order = {
        orderId: message.orderId || `ord-${Date.now()}`,
        source: "notification-processor",
        notification: message,
        processedAt: new Date().toISOString(),
      };
      orders.push(order);
    }

    context.log(`Sending ${orders.length} orders to orders hub`);
    context.extraOutputs.set(ordersOutput, orders);
  },
});
