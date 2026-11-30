# Publishing Zara on the Microsoft Store

The Store signs the app for you, so people install it with no SmartScreen warning.

1. Create a Microsoft Partner Center developer account (partner.microsoft.com/dashboard) as an
   individual or company. Check the current registration fee on that page.
2. Create a new app and reserve the name **Zara** (or another free name).
3. In the app's **Product identity** page, copy three values and save them as repository variables
   (Settings, Secrets and variables, Actions, Variables):
   - `MSSTORE_IDENTITY_NAME` (Package/Identity/Name)
   - `MSSTORE_PUBLISHER` (Package/Identity/Publisher, starts with `CN=`)
   - `MSSTORE_PUBLISHER_DISPLAY_NAME`
4. Run the **windows-store** workflow (Actions tab, Run workflow). It publishes `Zara-Store.appx` to
   the `windows-store` release.
5. In Partner Center start a submission, upload `Zara-Store.appx`, and fill in the listing:
   description, screenshots, age rating, a privacy policy URL, and a note that Zara needs Docker
   Desktop to run its services.
6. Submit. Microsoft reviews it, usually within a few days.

Notes:
- A Store package has no installer script, so the installer's port and Docker checks do not run.
  The app itself checks the port on first launch and chooses a free one.
- Zara needs Docker Desktop, which it cannot install silently from the Store. State this clearly in
  the listing, or review can reject the app.
