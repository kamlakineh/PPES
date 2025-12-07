import { prisma } from "@/lib/prisma";

let clients = [];

export async function GET(req) {
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    start(controller) {
      const clientId = Date.now();
      const client = { id: clientId, controller };
      clients.push(client);

      // Remove client when connection closes
      const close = () => {
        clients = clients.filter(c => c.id !== clientId);
      };
      req.signal.addEventListener("abort", close);

      // Initial send
      const sendInitial = async () => {
        try {
          const settings = await prisma.settings.findFirst();
          if (settings) {
            const data = `data: ${JSON.stringify(settings)}\n\n`;
            controller.enqueue(encoder.encode(data));
          }
        } catch (error) {
          console.error("Error sending initial settings:", error);
        }
      };
      
      sendInitial();
    }
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}

// Helper function to broadcast changes
export function broadcastSettings(settings) {
  const encoder = new TextEncoder();
  const data = `data: ${JSON.stringify(settings)}\n\n`;
  
  clients.forEach(client => {
    try {
      client.controller.enqueue(encoder.encode(data));
    } catch (error) {
      console.error("Error broadcasting to client:", error);
      // Remove disconnected client
      clients = clients.filter(c => c.id !== client.id);
    }
  });
}
