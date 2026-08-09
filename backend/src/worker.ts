import amqp from "amqplib";

const rabbitmqUrl = process.env.RABBITMQ_URL || "amqp://localhost:5672";

async function startWorker() {
  try {
    const connection = await amqp.connect(rabbitmqUrl);
    const channel = await connection.createChannel();
    const queue = "order_notifications";

    await channel.assertQueue(queue, { durable: true });
    
    channel.prefetch(1);

    console.log(`[*] Worker started. Waiting for messages in queue: ${queue}`);

    channel.consume(queue, async (msg) => {
      if (msg !== null) {
        try {
          const orderData = JSON.parse(msg.content.toString());
          console.log(`[x] Received order notification for Order ID: ${orderData.orderId}`);
          
          console.log(`[x] Processing background task...`);
          await new Promise((resolve) => setTimeout(resolve, 2000));
          
          console.log(`[x] Successfully processed notification for User ID: ${orderData.userId}`);
          
          channel.ack(msg);
        } catch (err) {
          console.error("Error processing message:", err);
          channel.nack(msg, false, false);
        }
      }
    }, {
      noAck: false,
    });
  } catch (error) {
    console.error("Worker failed to start:", error);
    process.exit(1);
  }
}

startWorker();
