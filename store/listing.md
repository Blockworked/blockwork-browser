# Store listing

Text and answers for the Chrome Web Store, Edge Add-ons and Firefox Add-ons
(AMO).

Images are in `images/`. `store/editor.sh` remakes the parts that show
Blockwork itself (`screenshot-editor.png` and the marquee's blocks), then
`node build.mjs && node store/shots.mjs` remakes the rest, on the live
Community site. Upload the screenshots in this order: editor, picker, popup
light, popup dark. They follow one macro, which works as shown.

Upload `blockwork-chrome-<version>.zip` to Chrome and Edge and
`blockwork-firefox-<version>.zip` to AMO (`node build.mjs --zip`).

## Name

Blockwork

## Summary (132 characters at most)

Also the manifest's `description`:

Let your Blockwork macros click, type and read on web pages, aiming at the exact element instead of a spot on screen.

## Description

Blockwork is powerful, understandable and fun automation: you build macros by
snapping blocks together, on Windows, macOS and Linux. This extension brings
those macros into your browser.

Macros that work from the screen go by pictures, so when a page has five
buttons that look the same, they can click the wrong one. With the extension,
a macro points at the element itself:

- Click buttons and links, fill in fields and choose from lists
- Wait for something to appear, then read its text
- Get the one you mean when several look alike, like the button next to the
  box you're typing in
- Click an element to copy its selector, no HTML needed
- Run your own JavaScript on the page

The extension only talks to the Blockwork app on your own computer, paired with
a key. It has no accounts or tracking, and nothing leaves your device.

Needs Blockwork 0.6 or newer, free at https://blockworked.com

## Category

Chrome: Productivity > Workflow & Planning. Edge: Productivity. AMO: "My
add-on doesn't fit into any of the categories".

Edge search terms: macros, browser automation, auto clicker, form filling,
visual programming, element picker, automation.

## Links

- Homepage: https://blockworked.com
- Support email: support@blockworked.com
- Support site: https://support.blockworked.com on Chrome,
  https://github.com/Blockworked/Blockwork/issues on AMO
- Privacy policy: https://blockworked.com/privacy
  (the "The browser extension" section)

## Chrome Web Store: privacy practices tab

**Single purpose:** Lets the user's own Blockwork desktop macros act on web
pages: click, type into and read page elements, open pages, and copy element
selectors for use in those macros.

**Permission justifications:**

- `scripting`: Injects the selector engine and the element picker into the
  page the user's macro or the user is working with, to find, click, fill and
  read elements.
- `tabs`: Finds the active tab a macro acts on, opens a page in it or in a new
  tab, and reports its address and title back to the user's macro.
- `storage`: Keeps the pairing key and port for the connection to the local
  Blockwork app.
- `alarms`: Wakes the service worker to reconnect to the Blockwork app when it
  starts after the browser.
- `contextMenus`: Adds "Copy Blockwork selector" to the right-click menu.
- `userScripts`: Runs JavaScript the user wrote in their own macro's "Run
  JavaScript" block in the page. It only works after the user turns on Allow
  user scripts for the extension.
- Host permission `<all_urls>`: Macros act on whatever site the user automates,
  which can't be known in advance. A small script (engine.js) loads with each
  page so macros can find elements there. On its own it only remembers which
  element was last right-clicked, for the "Copy Blockwork selector" menu item.
  It reads or changes nothing until the user's macro asks for it, or the user
  uses the picker or that menu item.

**Remote code:** No. All of the extension's code is in the package. The only
other code it runs is JavaScript the user writes in their own macro, run
through the userScripts API that Chrome provides for user-written scripts.

**Data usage:** Collects none of the listed types. Page text the user's macro
asks for goes only to the Blockwork app on the same computer, over a loopback
connection (127.0.0.1), and nothing leaves the device. Tick the three
certifications (no selling, no unrelated use, no creditworthiness).

## Chrome Web Store: test instructions (500 characters at most)

No account is needed. Without the app: on any website, open the Blockwork
popup, press Pick an element and click something to copy its selector, or
right-click > Copy Blockwork selector. With the free app from
https://blockworked.com: in Settings > Integrations turn on Browser extension
and copy the pairing key, then paste it under Pairing in the popup and press
Connect. Macros with Browser blocks then act on the active tab. Run JavaScript
also needs Allow user scripts turned on.

## Firefox (AMO): license

AMO's list only has "GNU General Public License v3.0 only", and this repo is
v3.0 or later. Choose Other, name it "GNU General Public License v3.0 or
later", and paste the notice from the end of the GPL.

## Firefox (AMO): notes for reviewers

> This add-on is the browser side of Blockwork, an open-source desktop macro
> app (https://github.com/Blockworked/Blockwork). It connects only to
> ws://127.0.0.1:<port> (default 8788) and proves both ends know a pairing key
> with HMAC-SHA256 before accepting any request.
>
> To try it without the desktop app: nothing visible happens beyond the
> toolbar popup (status, Pick an element, Pairing) and the right-click "Copy
> Blockwork selector" item, both of which work on any page.
>
> userScripts: used only for the "Run JavaScript" block, where the user writes
> the script in their own macro. Following the user scripts policy, each
> script must be allowed by the user in a window that shows its code before
> it ever runs (src/approve/), a changed script asks again, and the allowed
> scripts are listed in the toolbar popup with a Remove button. The
> permission is optional and requested from that window's Allow button.
>
> The package is not minified or bundled: build.mjs only copies src/ and
> writes manifest.json and target.js, so the files are the source.

Data collection: the manifest declares `data_collection_permissions: none`.

## Before submitting

- Bump `version` in `package.json` for every upload.
- AMO keeps a new add-on's form only in the open tab until Submit Version is
  pressed. Its screenshots go on the listing's edit page afterwards.
- Chrome's review for `<all_urls>` is a manual one and can take a week or more.
