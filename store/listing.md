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

Chrome and Edge:

Blockwork is a free app for Windows, macOS and Linux where you make macros by
snapping blocks together. This extension lets those macros work inside web
pages.

Without it, a macro has to find things by how they look on your screen. If a
page has five buttons that look the same, it can easily click the wrong one.
With the extension, you pick the exact button or text box you want.

Your macros can:

- click buttons and links, fill in text boxes and choose from dropdowns
- wait for something to show up, then read its text
- open a page in the same tab or a new one
- tell apart things that look the same, like the button next to the box you're
  typing in
- run JavaScript you've written, once you turn on Allow user scripts for the
  extension

To pick something, press Pick an element in the popup and click it, or
right-click it and choose Copy Blockwork selector. Then paste the selector into
your block. You don't need to know any HTML.

You'll need the Blockwork app, 0.6 or newer, from https://blockworked.com. The
extension only connects to the app on your own computer. When a macro reads
something from a page, the text, address or title goes to the app, and the
extension doesn't send it anywhere else. There's no account and no tracking.

On AMO the JavaScript line is different, because Firefox works differently:

- run JavaScript you've written (you see each script and have to allow it
  before it runs)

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

**Single purpose:** Lets macros made in the Blockwork desktop app work on web
pages: click, type, read elements, open pages, and copy the selectors those
macros use.

**Permission justifications:**

- `scripting`: Finds, clicks, fills in and reads elements on the page a macro
  is working on, and shows the element picker when the user opens it.
- `tabs`: Finds the tab a macro should work on, opens pages in it or in a new
  tab, and gives the macro the page's address and title.
- `storage`: Saves the pairing key and port, plus the last selector the user
  picked.
- `alarms`: Wakes the extension so it can reconnect if the Blockwork app was
  started after the browser.
- `contextMenus`: Adds "Copy Blockwork selector" to the right-click menu.
- `userScripts`: Runs JavaScript that the user wrote themselves, in their own
  macro's "Run JavaScript" block, on the page that macro is working with. No
  script comes from the extension or from any server.
- Host permission `<all_urls>`: People choose which sites their macros work on,
  so there's no fixed list to ask for. engine.js loads on every page so macros
  can find elements there. Until a macro, the picker, the popup or the "Copy
  Blockwork selector" menu item uses it, all it does is remember which element
  was last right-clicked.

**Remote code:** No. All of the extension's code is in the package. The only
other code it runs is JavaScript the user writes in their own macro, run
through the userScripts API that Chrome provides for user-written scripts.

**Data usage:** Collects none of the listed types. Page text the user's macro
asks for goes only to the Blockwork app on the same computer, over a loopback
connection (127.0.0.1), and nothing leaves the device. Tick the three
certifications (no selling, no unrelated use, no creditworthiness).

## Chrome Web Store: test instructions (500 characters at most)

No account needed.

Without the app: open any website, click the Blockwork icon, press Pick an
element and click something to copy its selector. Right-click > Copy Blockwork
selector does the same.

With the free app (https://blockworked.com): in Settings > Integrations, turn
on Browser extension and copy the key. Paste it under Pairing in the popup and
press Connect. Macros with Browser blocks now work on the current tab.
JavaScript blocks also need Allow user scripts.

## Edge: notes for certification (2,000 characters at most)

Answer Yes to testers needing info. Edge wants these with every submission.

No account or login is needed.

Blockwork is a free desktop app for making macros. This extension lets those
macros work on web pages, and part of it works without the app.

Without the app:
1. Open any website and click the Blockwork button in the toolbar.
2. Press Pick an element, then click something on the page. That copies its
   selector.
3. Right-clicking something and choosing Copy Blockwork selector does the same.

With the app:
1. Install Blockwork from https://blockworked.com (Windows, macOS or Linux).
2. In Settings > Integrations, turn on Browser extension and copy the pairing
   key.
3. Paste the key under Pairing in the popup and press Connect. The dot turns
   green.
4. Make a macro with blocks from the Browser category and run it. It works on
   the current tab.

To test the JavaScript block, first turn on Allow user scripts on the
extension's Details page.

## Firefox (AMO): license

Choose "GNU General Public License v3.0 only". AMO's list has no "or later"
choice, though this repo is GPL-3.0-or-later.

## Firefox (AMO): privacy policy

The extension only connects to the Blockwork app on your own computer
(127.0.0.1), using a key you copy from the app's settings.

When one of your macros uses a web page, the extension does what the macro asks
on the page and sends the answer back to the app. That can be an element's
text, the page's address and title, or the result of a script you wrote. That's
why Firefox lists browsing activity and website content when you install it.
The app is also told that this is Firefox, and when Firefox gains or loses
focus, so macros use the browser you used last. The extension doesn't send any
of this to us or anyone else.

A few things are saved in Firefox: your pairing key and port, the last selector
you picked (not from private windows), and the scripts you've allowed. A
selector can include words from the page, such as a button's name. You can
remove allowed scripts from the popup.

There are no servers, accounts, analytics or ads, and we don't sell or share
your browsing data.

Full policy: https://blockworked.com/privacy

## Firefox (AMO): notes for reviewers

> This add-on lets macros from the Blockwork desktop app
> (https://github.com/Blockworked/Blockwork) click, type and read on web pages.
>
> To test it without the app: open any website, click the Blockwork button in
> the toolbar, press Pick an element and click something. That copies its
> selector.
>
> To test it with the app (no account needed):
> 1. Install Blockwork from https://blockworked.com.
> 2. In Settings > Integrations, turn on Browser extension and copy the pairing
>    key.
> 3. Paste the key under Pairing in the popup and press Connect.
> 4. Run a macro that uses blocks from the Browser category.
>
> It only connects to the app on the same computer, at ws://127.0.0.1:8788.
>
> userScripts is optional and only runs JavaScript the user wrote in their own
> macro. They're shown each script first, and it only runs if they press Allow.
> Allowed scripts can be removed from the popup.
>
> Nothing is minified or bundled. The source is at
> https://github.com/Blockworked/blockwork-browser.

Data collection: the manifest requires `browsingActivity` and `websiteContent`,
because AMO counts what goes to the Blockwork app.

## Before submitting

- Bump `version` in `package.json` for every upload.
- AMO keeps a new add-on's form only in the open tab until Submit Version is
  pressed. The icon (Blockwork's `res/icons/blockwork-300x300.png`), homepage
  and screenshots go on the listing's edit page afterwards.
- AMO asks for source code: answer Yes, since `build.mjs` writes two files, and
  upload `git archive --format=zip -o source.zip HEAD`. The README has the
  build steps it wants.
- AMO screenshot captions, in order: "A macro that opens a page, searches it and
  clicks a result", "Click anything on a page to copy its selector", "The popup
  shows how many things on the page match", "The popup in dark mode".
- Chrome's review for `<all_urls>` is a manual one and can take a week or more.
