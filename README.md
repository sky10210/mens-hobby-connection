# Men’s Hobby Connection

A static buyer’s guide for home and garage golf simulators: launch monitors, impact screens, enclosures, hitting mats, projectors, practice nets, and complete packages. Other hobby guides stay on the site under More hobbies.

The site is built to be found in search and to send readers to equipment. There are no accounts, memberships, or other checkouts. Product links are ordinary retailer and maker pages until you add affiliate tags.

Published for Skyler DiPasquale.

## Run it locally

From the repository root:

```bash
python3 -m http.server 8080
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/). Any static file server works. Paths are relative, so the site also works as a GitHub project site under `/mens-hobby-connection/`.

## Pages

| Page | URL |
| --- | --- |
| Home | `/` |
| Choose a simulator by the room | `/guides/home-golf-simulator/` |
| Launch monitors | `/guides/launch-monitors/` |
| DIY bays, screens, and packages | `/guides/diy-golf-simulator/` |
| More hobbies | `/more-hobbies/` |
| On the horizon | `/horizon/` |
| Community notes | `/community/` |
| About | `/about/` |
| Contact | `/contact/` |
| Privacy policy | `/privacy/` |
| Affiliate disclosure | `/disclosure/` |

The older guides (learning golf, woodworking, electronics, fishing and grilling, drawing) stay at `/hobbies/…`.

Each hobby page has a short explanation, startup notes (space, skills, safety, and where the money goes without quoting prices), and starter gear. Shop links sit under the gear they belong to.

## Affiliate links

All outbound product URLs live in [`data/affiliate-links.json`](data/affiliate-links.json). The HTML pages repeat those URLs as `href`s so the links work with JavaScript off and so a search crawler sees them. `js/site.js` reads the JSON when the page loads and, if you have set an Amazon tag, appends it.

### Add an Amazon Associates tag

1. Put your real tracking id in `partners.amazon.id`. It looks like `yoursite-20`. Leave the field `""` until you have one. Do not invent an id.
2. Set `"partner": "amazon"` on any product whose `url` is a normal Amazon product URL (`https://www.amazon.com/dp/...`).
3. Commit and deploy the JSON. The script on the page adds `?tag=` (or `&tag=`) in the browser. You do not have to edit each guide.

The safety glasses link is already `partner: "amazon"` with an empty id, so it is a plain product URL until you fill the id in.

### Every other retailer

Home Depot, Weber, Blick, Dick’s, Hakko, and the others in this file use their own affiliate programs. Those usually give you a full tracking URL rather than a `tag` parameter. When you have that URL:

1. Replace the product’s `url` in `data/affiliate-links.json`.
2. Leave `"partner": "direct"`.
3. Refresh the HTML hrefs:

```bash
node scripts/apply-affiliate-links.mjs
```

That script rewrites every `a[data-product]` href so it matches the JSON, and it exits with an error if a page names a product the JSON does not have, or if a product in the JSON never appears on a page. Run it after any URL edit so view-source and the JSON stay the same.

Shop links are already marked `rel="sponsored nofollow noopener noreferrer"`. The disclosure above each gear list, the footer, and [`/disclosure/`](disclosure/) are the FTC-facing statement. As shipped, no tracking id is attached.

Prices and star ratings are not copied onto the site. Change a recommendation by editing the sentence in the HTML and the matching entry in the JSON.

## Deploy on GitHub Pages

The workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) publishes the site when commits land on `main`. It uses GitHub Actions as the Pages source.

After this branch is merged:

1. Open the repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions** if it is not already.
3. If the first run is waiting for approval, approve the `pages` workflow under **Actions**.
4. When the workflow succeeds, the site is at:

[https://sky10210.github.io/mens-hobby-connection/](https://sky10210.github.io/mens-hobby-connection/)

A custom domain later means two edits: add a `CNAME` file, and replace `https://sky10210.github.io/mens-hobby-connection` in the HTML canonical tags, Open Graph URLs, JSON-LD, `sitemap.xml`, and `robots.txt`.

## Search

Each page has its own title and meta description, one `h1`, a canonical URL, and descriptive paths. Guides link to each other. Hobby pages include `Article`, `BreadcrumbList`, and `ItemList` structured data. The home page includes `WebSite` and an `ItemList` of the guides. `sitemap.xml` and `robots.txt` point at the GitHub Pages address above. The stylesheet and fonts are local, so the pages do not wait on a font service.

## On the horizon

Planned golf-simulator topics live in [`data/horizon.json`](data/horizon.json). There are no dates. To add one, append an object with `id`, `title`, and `dek`. `related` is optional and must be a path that already exists in this repository, such as `guides/launch-monitors/`. Then run:

```bash
node scripts/render-lists.mjs
```

That rewrites the list on the home page and on `/horizon/`.

## Estimated starting budget

Gear and the five guides carry an estimated band: under $50, $50–$150, $150–$500, or $500+. These are bands, not store prices. The radio control on the home page and on each guide highlights items in the chosen band or below and dims the rest. It is a group of radio buttons styled with CSS, so it still works with JavaScript off in current browsers.

A product’s band is the `budget` field in [`data/affiliate-links.json`](data/affiliate-links.json). After you change one, run:

```bash
node scripts/apply-budgets.mjs
```

Gear with no product link (a glove, a mat, terminal tackle) is mapped by its heading inside that same script.

## Community notes

`/community/` is a static sample of reader notes: questions, advice, and “don’t make my mistake,” grouped by hobby. Every post is marked example content. It is not a submission from a reader.

[`data/community.json`](data/community.json) is the data model. Each post has `id`, `type` (`question`, `advice`, or `mistake`), `topic`, `title`, `body`, `example: true`, and `comments`. Rebuild the page with `node scripts/render-lists.mjs` after editing it. The script refuses a post that is not flagged as an example.

Follow is a checkbox. JavaScript remembers it in `localStorage` under `mhc-follows`. With JavaScript off, the checkbox still toggles for that visit. It does not create an account.

Upvote and downvote buttons change an example tally stored in `localStorage` under `mhc-votes`. One vote per note, in this browser. Nothing is sent anywhere. With JavaScript off, the buttons are visible and do not change the number.

### Wiring this to WordPress later

Import the static pages as usual. When comments should become real:

- Store each note as a WordPress comment, or as a custom post type `community_note`, with meta `topic` and `note_type`.
- Store child comments as comment replies.
- Store votes as comment meta `up_count` and `down_count`, plus a record of who voted so a person cannot vote twice. A small REST endpoint or admin-ajax action can update those counts.
- Follow can be user meta `followed_topics` once accounts exist. Until then the checkbox on this static page is only a local affordance.

**Five downvotes.** When a vote update makes `down_count` reach 5, the WordPress handler should set that comment to “hold” for review and email the site owner (`admin_email`) with `wp_mail`, including the comment link. This repository does not send that mail. The static page never contacts the owner.

## Fonts

Headlines are Source Serif 4 and text is Source Sans 3, both under the SIL Open Font License. License text is in `fonts/`. Adobe reserves the name “Source.”
