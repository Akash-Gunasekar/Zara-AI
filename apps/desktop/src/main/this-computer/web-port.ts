import path from "node:path";
import { readPrivateFile } from "../setup/setup-store.js";
import {
  allocateLoopbackPort,
  portFreeOnLoopback,
  readStackWebUrl,
  STACK_WEB_URL_FILE,
} from "./local-stack.js";

/** Written by the Windows installer after it checked which port is free. */
export const INSTALL_PORT_FILE = "install-port.txt";
const SEARCH_SPAN = 100;
const MIN_PORT = 1024;
const MAX_PORT = 65535;

function parsePort(raw: string | null): number | null {
  const text = raw?.trim() ?? "";
  if (!/^\d{4,5}$/.test(text)) return null;
  const port = Number(text);
  return port >= MIN_PORT && port <= MAX_PORT ? port : null;
}

export type WebPortDeps = {
  userDataDir: string;
  stackDir: string;
  /** The origin used when nothing else decides, for example `http://127.0.0.1:45173`. */
  defaultUrl: string;
  portFree?: (port: number) => Promise<boolean>;
  allocatePort?: () => Promise<number>;
};

/**
 * The first free port at or after `start`, then any free port the system hands out. Searching
 * upward keeps the choice predictable, so a re-run lands on the same number.
 */
export async function firstFreePort(
  start: number,
  portFree: (port: number) => Promise<boolean>,
  allocatePort: () => Promise<number>,
): Promise<number> {
  for (let port = start; port < Math.min(start + SEARCH_SPAN, MAX_PORT + 1); port += 1) {
    if (await portFree(port)) return port;
  }
  return allocatePort();
}

/**
 * The local web origin. A stack that already ran keeps its saved origin, because changing it would
 * sign people out. A first run starts from the port the installer picked, else the default, and
 * moves to a free one when that port is taken by another program.
 */
export async function chooseLocalWebUrl(deps: WebPortDeps): Promise<string> {
  const saved = await readPrivateFile(path.join(deps.stackDir, STACK_WEB_URL_FILE), 128);
  if (saved !== null) {
    const kept = await readStackWebUrl(deps.stackDir, "");
    if (kept !== "") return kept;
  }
  const installed = parsePort(
    await readPrivateFile(path.join(deps.userDataDir, INSTALL_PORT_FILE), 16),
  );
  const defaultPort = parsePort(new URL(deps.defaultUrl).port) ?? 45173;
  const port = await firstFreePort(
    installed ?? defaultPort,
    deps.portFree ?? portFreeOnLoopback,
    deps.allocatePort ?? allocateLoopbackPort,
  );
  return `http://127.0.0.1:${port}`;
}
