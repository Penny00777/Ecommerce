import amqp, { ChannelModel, Channel } from "amqplib";

const rabbitmqUrl = process.env.RABBITMQ_URL || "amqp://localhost:5672";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

export const connectRabbitMQ = async () => {
  try {
    connection = await amqp.connect(rabbitmqUrl);
    channel = await connection.createChannel();
    console.log("RabbitMQ Connected");
  } catch (error) {
    console.error("Failed to connect to RabbitMQ:", error);
  }
};

export const getChannel = () => channel;

export const publishMessage = async (queue: string, message: any) => {
  try {
    if (!channel) {
      console.warn("RabbitMQ channel not available, skipping message publish.");
      return false;
    }
    await channel.assertQueue(queue, { durable: true });
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), {
      persistent: true,
    });
    return true;
  } catch (error) {
    console.error("Error publishing to RabbitMQ:", error);
    return false;
  }
};

// Connect asynchronously (avoids crashing server if unavailable)
connectRabbitMQ();
