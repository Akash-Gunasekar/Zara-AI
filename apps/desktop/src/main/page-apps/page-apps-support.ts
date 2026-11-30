import { app } from "electron";

/** The preload offers `pageApps` only to app windows started with this argument. */
export const PAGE_APPS_ARGUMENT = "--zara-page-apps";

/** Installed page apps start from Zara's own installed files, so only a packaged Zara makes them. */
export function pageAppsSupported() {
  return app.isPackaged;
}
