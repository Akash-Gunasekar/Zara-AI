import { describe, expect, it } from "vitest";
import { helperInfo, pageAppInfo } from "./bundle-builder.js";

describe("pageAppInfo", () => {
  it("gives the app its own name, identity and icon, and drops Zara's links and asset icon", () => {
    const info = pageAppInfo(
      {
        CFBundleExecutable: "Zara",
        CFBundleName: "Zara",
        CFBundleIdentifier: "dev.zara.desktop",
        CFBundleIconName: "Icon",
        CFBundleIconFile: "icon.icns",
        CFBundleURLTypes: [{ CFBundleURLSchemes: ["zara"] }],
        CFBundleShortVersionString: "0.16.0",
        ElectronAsarIntegrity: { "Resources/app.asar": { hash: "abc" } },
      },
      "Deal Tracker",
      "dev.zara.page-app.app1",
    );
    expect(info).toEqual({
      CFBundleExecutable: "Deal Tracker",
      CFBundleName: "Deal Tracker",
      CFBundleDisplayName: "Deal Tracker",
      CFBundleIdentifier: "dev.zara.page-app.app1",
      CFBundleIconFile: "icon.icns",
      CFBundleShortVersionString: "0.16.0",
      ElectronAsarIntegrity: { "Resources/app.asar": { hash: "abc" } },
    });
  });
});

describe("helperInfo", () => {
  it("names a helper after the app and moves its identifier under the app's", () => {
    expect(
      helperInfo(
        {
          CFBundleExecutable: "Zara Helper (GPU)",
          CFBundleIdentifier: "dev.zara.desktop.helper.GPU",
        },
        "Deal Tracker Helper (GPU)",
        "dev.zara.desktop",
        "dev.zara.page-app.app1",
      ),
    ).toEqual({
      CFBundleExecutable: "Deal Tracker Helper (GPU)",
      CFBundleName: "Deal Tracker Helper (GPU)",
      CFBundleDisplayName: "Deal Tracker Helper (GPU)",
      CFBundleIdentifier: "dev.zara.page-app.app1.helper.GPU",
    });
  });
});
