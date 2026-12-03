# TropHub

The home page of the TropVerse. It shows a tile for every site, your recent activity across all of them, and one shared monotone design that every site can use.

Plain HTML, CSS and JavaScript. No build step, no frameworks and nothing to install.

```
trophub/
├── index.html            the hub page, including the site tiles ← add sites here
├── README.md
├── .nojekyll             tells GitHub Pages to serve files as they are
└── assets/
    ├── login.js          admin login for the "Add site" tile
    ├── tropverse.css     shared design system (use it on every site)
    ├── tropverse.js      shared theme + activity tracking (use it on every site)
    ├── hub.css           hub-only styles
    ├── hub.js            hub-only logic
    └── favicon.svg
```

---

## 1. Put it on GitHub Pages

1. On GitHub, create a new repository named **`trophub`** (public).
2. Click **Add file → Upload files** and drag in *everything inside* this folder, including the `assets` folder. Commit.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **`main`**, folder **`/ (root)`**. Save.
4. After about a minute the site is live at `https://YOUR-USERNAME.github.io/trophub/`.

You do not need anything else: no account upgrades, no tokens, no server.

## 2. Add or change a site

Open `index.html` and find the **SITE TILES** section. Each site is one short block:

```html
<a class="tile" href="/tropyglot/" data-icon="video" data-status="live">
  <h3 class="tile__name">Tropyglot</h3>
  <p class="tile__blurb">Learn languages from any YouTube video.</p>
</a>
```

To add a site, copy a block, paste it under the others, and change:

| What | Example |
| --- | --- |
| `href`: the link | `"/mysite/"` or `"https://mysite.com"` |
| `data-icon`: the icon | `video`, `convert`, `compass`, `receipt`, `split`, `code`, `ruler`, `notes`, `tasks`, `files`, `calendar`, `learn`, `chart`, `globe`, `link`, `grid` |
| the name | text inside `tile__name` |
| the description | text inside `tile__blurb` |
| `data-status` *(optional)* | `live`, `beta` or `soon` (`soon` can't be clicked) |

The icon box, status label, address and "Open" arrow are added automatically, so every tile looks the same. Links to other websites open in a new tab.

Links like `/tropyglot/` work when each site is its own GitHub repository with that name under the same account. If a repository is named differently, change the `href`.

## 3. Connect the other sites (shared look + activity)

Add these two lines to the `<head>` of **every** TropVerse site:

```html
<link rel="stylesheet" href="/trophub/assets/tropverse.css">
<script src="/trophub/assets/tropverse.js" data-site="tropyglot"></script>
```

`data-site` is the site's name as it appears in its link: `/tropyglot/` → `tropyglot`, `/filetrop/` → `filetrop`, and so on.

Each site then:
- uses the same colours, fonts, buttons and light/dark theme as TropHub (switching the theme on one site switches it everywhere);
- shows up in **Recent activity** on TropHub every time it is visited.

A site can also log specific actions:

```js
TropVerse.log("tropyglot", "Finished a lesson", "Spanish · Video 12");
```

### Reusing the shared components

```html
<header class="tv-topbar">
  <div class="tv-container tv-topbar__inner">
    <a class="tv-brand" href="/trophub/">
      <span class="tv-brand__mark">T</span>
      <span>TropVerse</span><span class="tv-brand__sep">/</span><span class="tv-brand__sub">Tropyglot</span>
    </a>
    <a class="tv-btn" href="/trophub/">All sites</a>
  </div>
</header>
```

Also available: `.tv-card`, `.tv-btn--primary`, `.tv-btn--ghost`, `.tv-badge`, `.tv-eyebrow`, `.tv-h1`, `.tv-muted`, `.tv-kbd`, `.tv-footer`, and colour variables such as `var(--tv-text)`, `var(--tv-surface)` and `var(--tv-line)`.

## Adding a site from the page (login)

The **Add site** tile lets you add a website or link straight from TropHub once you've signed in.

**First time:** click **Add site**, choose a username and password, and copy the code it shows. In your GitHub repository, open `assets/login.js`, click the pencil icon, replace its contents with that code, and commit.

**Limits.** GitHub Pages only serves files and has no server, so:

- **Links added this way are saved in that browser only.** To show them to everyone, open **Add site**, click **Copy as code**, and paste the result into the tile list in `index.html`.
- **The login is a lock, not real security.** Your password is never stored in plain text, but someone who reads the page's code could get past it. They could only add links in *their own* browser, so nothing reaches you or other visitors.
- Your GitHub login is what really protects the site, because changing what everyone sees means editing `index.html` on GitHub.

## How activity works

Activity is stored in the visitor's own browser (`localStorage`). No data leaves the browser, and you need no database.

- Browsers only share this storage between pages on the **same domain**. All sites under `YOUR-USERNAME.github.io` share it automatically. A site on its own custom domain won't show up.
- Activity is per browser and per device.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `/` or `Ctrl/⌘ K` | Search sites |
| `1`–`9` | Open that site |
| `Enter` (in search) | Open the first match |
| `Esc` | Clear search |

## Previewing locally

Double-clicking `index.html` works for viewing the design. Tile links that start with `/` only work once it is on GitHub Pages (or another web server).
