const { app, output } = require("@azure/functions");

const notificationsOutput = output.eventHub({
  eventHubName: "notifications",
  connection: "EventHubConnection",
});

app.http("sendTestEvent", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "test/send-event",
  extraOutputs: [notificationsOutput],
  handler: async (request, context) => {
    const body = await request.json().catch(() => ({}));
    const event = {
      orderId: body.orderId || `test-${Date.now()}`,
      type: body.type || "test-notification",
      payload: body.payload || { message: "e2e test event" },
      sentAt: new Date().toISOString(),
    };

    context.log(`Sending test event to notifications hub: ${JSON.stringify(event)}`);
    context.extraOutputs.set(notificationsOutput, event);

    return {
      status: 200,
      jsonBody: { status: "sent", event },
    };
  },
});
