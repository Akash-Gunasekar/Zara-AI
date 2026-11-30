import { describe, expect, it } from "vitest";
import { launchedPageAppId, launcherExecutable, pageAppArgument } from "./page-app-launch.js";

describe("launchedPageAppId", () => {
  it("reads the app a launcher started on Windows and Linux", () => {
    const argv = ["C:\\Zara\\Zara.exe", pageAppArgument("app_1-B")];
    expect(launchedPageAppId(argv, "win32")).toBe("app_1-B");
    expect(launchedPageAppId(argv, "linux")).toBe("app_1-B");
  });

  it("starts Zara itself on macOS and for an id that is not plain", () => {
    expect(launchedPageAppId(["Zara", "--page-app=app1"], "darwin")).toBeNull();
    expect(launchedPageAppId(["zara", "--page-app=../app1"], "linux")).toBeNull();
    expect(launchedPageAppId(["zara", "--page-app="], "linux")).toBeNull();
    expect(launchedPageAppId(["zara"], "win32")).toBeNull();
  });
});

describe("launcherExecutable", () => {
  it("runs the AppImage when there is one, otherwise Zara's own executable", () => {
    expect(launcherExecutable({ APPIMAGE: "/home/a/Zara.AppImage" }, "/tmp/.mount/zara")).toBe(
      "/home/a/Zara.AppImage",
    );
    expect(launcherExecutable({}, "/opt/zara/zara")).toBe("/opt/zara/zara");
  });
});
