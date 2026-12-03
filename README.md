# CrusaderBlock

<p align="center">
  <img src="assets/sword_knight.jpg" alt="CrusaderBlock logo" width="180">
</p>

CrusaderBlock is a cross-browser protection extension for Chrome and Firefox that helps users restrict distracting or harmful websites and content. It combines domain-based blocking, keyword censorship, tab closure, and media/iframe filtering in one configurable popup.

## Features

### Domain blocking

Enable protection categories to close matching tabs and redirect users to the extension's protected page:

- **Social networks** — Facebook, Instagram, X/Twitter, Reddit, TikTok, Snapchat, Telegram, and many regional social platforms.
- **YouTube** — Blocks YouTube and short YouTube URLs.
- **Gambling** — Uses the packaged gambling domain blocklist.
- **Adult content** — Uses the packaged adult domain blocklist.
- **Piracy and downloads** — Blocks common torrent indexes, unauthorized streaming sites, download hubs, repack sites, and similar sources.
- **Video platforms** — Blocks a broad collection of video-sharing and short-video services.
- **Streaming platforms** — Blocks major streaming services such as Netflix, Twitch, Kick, Prime Video, Disney+, and Max.

CrusaderBlock matches domains and subdomains, so enabling a category can block variations of its configured websites.

### Text and keyword censorship

When **Keyword censor** is enabled, the extension scans page text and replaces configured terms with a string of black block characters (`█`). It also monitors text added dynamically by pages and supports:

- A built-in multilingual keyword list covering explicit, adult, and gambling terms.
- Case-insensitive, whole-phrase matching.
- A custom blocked-word list with entries separated by a newline or comma.
- Censorship in dynamically loaded content and frames.

### Automatic tab closure

When **Close tab if keyword detected** is enabled, CrusaderBlock closes the current tab if it detects a configured keyword in page content. A protected page then explains that the tab was closed because a keyword was detected.

### Custom domain and word rules

- **Custom domains** accepts one domain per line. Protocols and paths are normalized before the domain is saved.
- **Custom blocked words** accepts one word or phrase per line (or separated by commas).
- Custom rules can be enabled or disabled independently from the built-in categories.

### Iframe and media blocking

- **Block iframes to blocked domains** replaces embedded frames that target an active blocked domain with a clearly labeled placeholder.
- **Block ALL iframes** replaces every iframe on a page.
- **Block all images** replaces page images and picture elements with an image-blocked placeholder.
- **Block all videos** replaces video elements with a video-blocked placeholder.

Blocked iframes and media elements are reintroduced when their corresponding setting is disabled and the cooldown has ended.

## 24-hour protection cooldown

Turning an active protection setting off does not immediately disable it. CrusaderBlock starts a 24-hour cooldown for that setting. During this period:

- The setting remains active.
- The popup control is disabled.
- A countdown shows the nearest pending unlock time.
- Enabling the setting again immediately cancels the pending disable operation.

The same protection applies to:

- Disabling domain categories.
- Removing custom domains.
- Disabling custom blocked words.
- Disabling keyword censoring and tab closure.

Custom domains and words that are added are saved immediately. Existing custom domains are only removed after the cooldown expires.

## Popup languages

The popup interface can be displayed in:

- English
- Spanish
- Portuguese
- Chinese
- Russian

The selected language is stored locally in the browser.

## Installation

### Chrome, Edge, or another Chromium browser

1. Download or clone this repository.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the CrusaderBlock project folder.

### Firefox

1. Download or clone this repository.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on**.
4. Select the project's `manifest.json` file.

Temporary add-on loading in Firefox may require reloading the extension after restarting the browser. For permanent distribution, package and sign the extension according to Mozilla's extension submission process.

## Development

CrusaderBlock has no build step or third-party runtime dependencies. Edit the source files directly and reload the extension from your browser's extension management page.

The main areas are:

- `manifest.json` — Browser permissions and extension entry points.
- `background/` — Domain matching, settings storage, navigation checks, alarms, and tab actions.
- `content/` — Page text censorship and media, iframe, and dynamic DOM filtering.
- `popup/` — The browser toolbar interface and cooldown/settings logic.
- `lists/domains.js` — Built-in domain categories.
- `lists/keywords.js` — Built-in keyword categories and defaults.
- `assets/adult-blocklist.txt` — Packaged adult-domain list.
- `assets/gambling-blocklist.txt` — Packaged gambling-domain list.
- `protected/` — Page shown after navigation or keyword protection is triggered.
- `iframe/` — Page and styling used for replaced blocked frames.

## Privacy

CrusaderBlock processes its settings and blocklists locally in the browser. It does not provide a separate remote account or analytics service. Settings are saved with the browser's local extension storage; page text is inspected only through content scripts running on visited web pages.

A blocklist or custom rule may vary in accuracy. CrusaderBlock is a local protection tool and should not be considered a complete safety or parental-control solution.

## License

This project is licensed under the **GNU General Public License v3.0**. See `LICENSE` for the full license text.


