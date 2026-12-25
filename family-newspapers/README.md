# Family newspapers

An independent, bilingual broadsheet for a monthly family archive. The sample uses two original illustrations and fictional copy. All assets load from the same origin. The reader uses plain HTML, CSS and JavaScript with no build step.

## Try the sample

Run `python3 -m http.server 8080 --directory dist` from this directory. Open [the front page](http://localhost:8080/) or [a Tamil edition](http://localhost:8080/?style=mani&lang=ta#2026-01).

- The month selector, section links and viewer work with browser history. A published link can point to a specific issue, article or film.
- Choose from seven independent layouts inspired by English and Tamil print newspapers. A Tamil style initially selects Tamil. The language button changes the text without changing the style.
- Dark mode follows the system until the reader selects a preference. The reader keeps preferences in local storage. Print styles use a light page.
- Use touch, arrow keys or the viewer controls. The share button opens the system share sheet when available and otherwise offers a copyable link. Nothing is sent automatically.

## Make a publication

1. Copy the files into a **separate private working folder** outside this checkout. Each publication gets its own folder and media directory. The sample issue files are already tracked in this public branch. Editing them here could expose real content even with the ignore rules.
2. In `dist/edition.js`, set a unique key, the two halves of the masthead in each language, an introduction, credits and the people directory. Replace `dist/emblem.svg`, the page title and metadata in `dist/index.html`.
3. In `dist/issues.js`, put the newest issue first. Use a YYYY-MM month, last covered day in `through` and issue number in `no`. For a partial month set both `partial` and `partialTa`. Use stable, URL-safe story IDs. The first story leads the front page. The second can feature a film. Each story has one cover, an optional second image in `pair`, an optional video in `film` and an ordered array of numeric media IDs in `items`. Include the cover, pair and film in that array. Each media ID belongs to exactly one story per publication.
4. Supply the Tamil copy by story ID in `dist/tamil.js`. Each translation includes a section, headline, deck, caption, body paragraphs and editor's note.
5. Put reviewed, publishable files in `dist/media/`. For item 7 use `007.webp` and `007-s.webp`. For a film add `007.mp4` with H.264 video and optional AAC sound. Use the two WebP files as posters. Keep raw exports, private metadata and chats out of this folder.
6. Run `node make-index.mjs` with Node 20+ and FFprobe available. The script checks file coverage and clip formats and writes `dist/media.js` plus a local checksum list. Run `node verify.mjs` to check the bilingual copy. Preview the result and publish only `dist/` on a static web host.
7. Next month, add a new issue and its translations, run the same checks and redeploy. Keep existing IDs to preserve shared links.

## Privacy and credits

Anyone who can reach the deployed static files can view them. The noindex tag asks crawlers to skip the site and does not limit access. Check permissions, image backgrounds, audio and captions before publication. There is no messaging integration, group import, tracking or scheduled publishing in this code.

The mastheads are original illustrations. Newspaper names in the selector describe design references. This project is independent of those publishers. Font licenses are in `dist/fonts/`.
