import type { IncomingMessage, ServerResponse } from "node:http";
import Fastify from "fastify";
import { registerCatalog } from "./catalog.js";

const app = Fastify();
registerCatalog(app);
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await app.ready();
  app.server.emit("request", req, res);
}
