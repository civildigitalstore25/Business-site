import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import type { Express } from "express";

function createIncomingRequest(request: Request, bodyBuffer: Buffer): IncomingMessage {
  const url = new URL(request.url);
  const socket = new Socket();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  Object.defineProperty(socket, "remoteAddress", {
    value: forwarded || "127.0.0.1",
    configurable: true,
  });

  const req = new IncomingMessage(socket);
  req.method = request.method;
  req.url = `${url.pathname}${url.search}`;

  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });
  if (bodyBuffer.length > 0 && !headers["content-length"] && !headers["transfer-encoding"]) {
    headers["content-length"] = String(bodyBuffer.length);
  }
  req.headers = headers;

  let pushed = false;
  req._read = () => {
    if (pushed) return;
    pushed = true;
    if (bodyBuffer.length > 0) {
      req.push(bodyBuffer);
    }
    req.push(null);
  };

  return req;
}

function buildWebHeaders(res: ServerResponse): Headers {
  const headers = new Headers();
  const raw = res.getHeaders();
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, String(item));
    } else {
      headers.set(key, String(value));
    }
  }
  return headers;
}

export async function handleExpressRequest(app: Express, request: Request): Promise<Response> {
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const bodyBuffer = hasBody ? Buffer.from(await request.arrayBuffer()) : Buffer.alloc(0);
  const req = createIncomingRequest(request, bodyBuffer);

  return new Promise<Response>((resolve, reject) => {
    const res = new ServerResponse(req);
    const chunks: Buffer[] = [];
    let settled = false;

    const finishResponse = () => {
      if (settled) return;
      settled = true;
      const status = res.statusCode || 200;
      const headers = buildWebHeaders(res);
      if (status === 204 || status === 304 || request.method === "HEAD") {
        resolve(new Response(null, { status, headers }));
        return;
      }
      resolve(new Response(Buffer.concat(chunks), { status, headers }));
    };

    res.write = ((
      chunk: unknown,
      encodingOrCb?: BufferEncoding | ((err?: Error | null) => void),
      cb?: (err?: Error | null) => void
    ) => {
      if (chunk !== undefined && chunk !== null) {
        const enc = typeof encodingOrCb === "string" ? encodingOrCb : "utf8";
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), enc));
      }
      const callback = typeof encodingOrCb === "function" ? encodingOrCb : cb;
      callback?.();
      return true;
    }) as ServerResponse["write"];

    res.end = ((
      chunkOrCb?: unknown,
      encodingOrCb?: BufferEncoding | (() => void),
      cb?: () => void
    ) => {
      if (typeof chunkOrCb !== "function" && chunkOrCb !== undefined && chunkOrCb !== null) {
        const enc = typeof encodingOrCb === "string" ? encodingOrCb : "utf8";
        chunks.push(Buffer.isBuffer(chunkOrCb) ? chunkOrCb : Buffer.from(String(chunkOrCb), enc));
      }
      finishResponse();
      const callback =
        typeof chunkOrCb === "function"
          ? chunkOrCb
          : typeof encodingOrCb === "function"
            ? encodingOrCb
            : cb;
      callback?.();
      return res;
    }) as ServerResponse["end"];

    res.on("close", finishResponse);
    res.on("error", (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    const invoke = app as unknown as (
      rq: IncomingMessage,
      rs: ServerResponse,
      done: (err?: unknown) => void
    ) => void;

    invoke(req, res, (err?: unknown) => {
      if (err && !settled) {
        settled = true;
        reject(err);
      }
    });
  });
}
