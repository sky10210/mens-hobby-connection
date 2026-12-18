# Men’s Hobby Connection

A static gear-guide site for five hobbies: woodworking, DIY electronics and 3D printing, golf (including a home net and a later simulator), fishing and backyard grilling, and urban sketching with miniature painting.

The first version is built to be found in search and to send readers to equipment. There are no accounts, memberships, or other checkouts. Product links are ordinary retailer and maker pages until you add affiliate tags.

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
| Woodworking and the home shop | `/hobbies/woodworking/` |
| DIY electronics and 3D printing | `/hobbies/electronics-and-3d-printing/` |
| Golf, including home practice | `/hobbies/golf/` |
| Fishing and backyard grilling | `/hobbies/fishing-and-grilling/` |
| Urban sketching and miniature painting | `/hobbies/visual-art/` |
| About | `/about/` |
| Affiliate disclosure | `/disclosure/` |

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

## Fonts

Headlines are Source Serif 4 and text is Source Sans 3, both under the SIL Open Font License. License text is in `fonts/`. Adobe reserves the name “Source.”
