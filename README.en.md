# Yuni · Snow Salon

[中文](README.md) · [Enter the room](https://yuni-snow-salon.maojing157.chatgpt.site/) · [Changelog](CHANGELOG.md) · [Contribute](CONTRIBUTING.md)

Write at the desk, find an old entry on the bookshelf, and play a tune by the window. Snow Salon is a static, browser-based journal with two ways to explore the same room. It uses native JavaScript modules and Three.js with no build step, account or API key.

[![Daylight panorama with a bookshelf, sofa, writing desk and piano](dist/salon.webp)](https://yuni-snow-salon.maojing157.chatgpt.site/)

## A short tour of the Chinese interface

1. Drag, scroll or use the arrow keys to pan. Open **对话** (sofa) and choose **把灯调暗一点** to dim the lights. Select **给我一个日记灵感** for a writing prompt. All choices run locally.
2. Select **去书桌写下来** or **日记** (desk), type “First snow” and press **存入书柜**. Under **记忆** (bookshelf), search for “snow”. Open a result to edit or delete it.
3. Open **钢琴** (piano) and press **试听《落雪》** for a short melody. The 13 keys span C4 to C5. Play the white keys with **A S D F G H J K**. Web Audio synthesizes each note.
4. Select **3D** to load the real-time scene, then **全景** to return. All four destinations remain available in panorama mode if WebGL 2 cannot start.

<details>
<summary>See the room at night</summary>

![Night panorama of the same room](dist/night.webp)
</details>

## Run locally

From the extracted project root, run this command with Python 3.7 or later.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the local room](http://127.0.0.1:8080/). Use a local server so the browser can load ES modules. To deploy, serve `dist/` over HTTPS and retain the project and third-party notices. The hosted demo adds a source download button.

## Storage and privacy

Each entry lives in plain text in the current origin’s `localStorage`. Anyone sharing the browser profile can read it. Drafts disappear on reload. Clearing site data or closing a private session can erase saved entries. Nothing syncs across browsers, domains or ports. Use sample text in the demo.

The app has no remote chat, call or cloud storage service. The hosting provider may still log ordinary page requests.

## Code map

| Area | Files |
| --- | --- |
| Navigation, lighting switch, panels | [app.js](dist/app.js) and [pages.js](dist/pages.js) |
| Camera, picking and furniture | [space.js](dist/space.js), [models](dist/models) and [batch.js](dist/batch.js) |
| Lighting and render resolution | [lighting.js](dist/lighting.js) and [resolution.js](dist/resolution.js) |
| Entry storage, search and audio | [journal.js](dist/journal.js) and [keys.js](dist/keys.js) |

The two 5120 × 1280 panoramas are pre-rendered WebP files. Model edits do not regenerate them. Both renderers share panels but position their hotspots independently. Run `node --test` with Node.js 22 or later. See the [contribution guide](CONTRIBUTING.md) for manual checks.

## License and branding

The [MIT License](LICENSE) covers all original code, documentation and both panoramic images in this public repository. The owner retains brand rights in the 予你 and Yuni names and marks. The license grants no trademark rights or official endorsement.

Third-party components keep their own licenses, including [Three.js r160 under MIT](dist/vendor/THREE-LICENSE.txt) and [Pinyon Script under SIL OFL 1.1](dist/type/Pinyon-LICENSE.txt).
