"use client";

import { io, type Socket } from "socket.io-client";

const url =
  process.env.NEXT_PUBLIC_CHAOS_WS_URL ??
  process.env.NEXT_PUBLIC_WHOIS_WS_URL ??
  "http://localhost:3001";

let socket: Socket | null = null;

export function getChaosSocket() {
  if (!socket) {
    socket = io(url, {
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }
  return socket;
}
