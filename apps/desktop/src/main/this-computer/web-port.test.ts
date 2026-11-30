import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STACK_WEB_URL_FILE } from "./local-stack.js";
import { chooseLocalWebUrl, firstFreePort, INSTALL_PORT_FILE } from "./web-port.js";

async function dirs() {
  const root = await mkdtemp(path.join(os.tmpdir(), "zara-port-"));
  const stackDir = path.join(root, "stack");
  await mkdir(stackDir, { recursive: true });
  return { userDataDir: root, stackDir };
}

const defaultUrl = "http://127.0.0.1:45173";
const neverAllocate = async () => 50000;

describe("firstFreePort", () => {
  it("returns the start when it is free", async () => {
    await expect(firstFreePort(45173, async () => true, neverAllocate)).resolves.toBe(45173);
  });

  it("walks upward past ports in use", async () => {
    const taken = new Set([45173, 45174]);
    await expect(
      firstFreePort(45173, async (p) => !taken.has(p), neverAllocate),
    ).resolves.toBe(45175);
  });

  it("asks the system for a port when the whole range is taken", async () => {
    await expect(firstFreePort(45173, async () => false, neverAllocate)).resolves.toBe(50000);
  });
});

describe("chooseLocalWebUrl", () => {
  it("uses the default port on a clean first run", async () => {
    const d = await dirs();
    const url = await chooseLocalWebUrl({
      ...d,
      defaultUrl,
      portFree: async () => true,
      allocatePort: neverAllocate,
    });
    expect(url).toBe("http://127.0.0.1:45173");
  });

  it("moves to the next free port when the default is taken", async () => {
    const d = await dirs();
    const url = await chooseLocalWebUrl({
      ...d,
      defaultUrl,
      portFree: async (p) => p !== 45173,
      allocatePort: neverAllocate,
    });
    expect(url).toBe("http://127.0.0.1:45174");
  });

  it("starts from the port the installer chose", async () => {
    const d = await dirs();
    await writeFile(path.join(d.userDataDir, INSTALL_PORT_FILE), "45180");
    const url = await chooseLocalWebUrl({
      ...d,
      defaultUrl,
      portFree: async () => true,
      allocatePort: neverAllocate,
    });
    expect(url).toBe("http://127.0.0.1:45180");
  });

  it("ignores a malformed installer file", async () => {
    const d = await dirs();
    await writeFile(path.join(d.userDataDir, INSTALL_PORT_FILE), "not a port");
    const url = await chooseLocalWebUrl({
      ...d,
      defaultUrl,
      portFree: async () => true,
      allocatePort: neverAllocate,
    });
    expect(url).toBe("http://127.0.0.1:45173");
  });

  it("keeps the saved origin of a stack that already ran", async () => {
    const d = await dirs();
    await writeFile(path.join(d.stackDir, STACK_WEB_URL_FILE), "http://127.0.0.1:45190");
    const url = await chooseLocalWebUrl({
      ...d,
      defaultUrl,
      portFree: async () => false,
      allocatePort: neverAllocate,
    });
    expect(url).toBe("http://127.0.0.1:45190");
  });
});
