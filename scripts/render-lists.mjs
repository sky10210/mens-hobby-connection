import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const horizon = JSON.parse(readFileSync(join(root, "data", "horizon.json"), "utf8"));
const community = JSON.parse(readFileSync(join(root, "data", "community.json"), "utf8"));

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const typeOrder = ["question", "advice", "mistake"];
const typeLabel = {
  question: "Questions",
  advice: "Advice",
  mistake: "Don't make my mistake",
};

function horizonItems(relatedPrefix, topicPrefix) {
  return horizon.topics
    .map((topic, index) => {
      const num = String(index + 1).padStart(2, "0");
      const related = topic.related
        ? `<a class="horizon-related" href="${esc(relatedPrefix + topic.related)}">Related guide</a>`
        : "";
      return `          <li id="${esc(topic.id)}">
            <div class="horizon-row">
              <span class="num">${num}</span>
              <span>
                <a class="horizon-title" href="${esc(topicPrefix)}#${esc(topic.id)}"><span class="title">${esc(topic.title)}</span></a>
                <span class="dek">${esc(topic.dek)}</span>
                <span class="est">Planned. No date set.</span>
                ${related}
              </span>
            </div>
          </li>`;
    })
    .join("\n");
}

function voteBlock(id, label) {
  return `<div class="vote" data-vote-id="${esc(id)}">
              <button type="button" class="vote-btn" data-vote="up" aria-pressed="false">Upvote <span class="sr-only">${esc(label)}</span></button>
              <span class="vote-count"><span class="vote-num">0</span> <span class="vote-caption">example tally</span></span>
              <button type="button" class="vote-btn" data-vote="down" aria-pressed="false">Downvote <span class="sr-only">${esc(label)}</span></button>
            </div>`;
}

function renderPost(post) {
  if (post.example !== true) throw new Error(`${post.id} must be marked example`);
  const comments = (post.comments || [])
    .map((comment) => {
      if (comment.example !== true) throw new Error(`${comment.id} must be marked example`);
      return `<li class="comment">
              <p class="example-flag">Example comment</p>
              <p>${esc(comment.body)}</p>
              ${voteBlock(comment.id, "example comment")}
            </li>`;
    })
    .join("\n");
  const flags = { question: "Example question", advice: "Example advice", mistake: "Example mistake" };
  return `<article class="note-card" id="${esc(post.id)}">
            <p class="example-flag">${esc(flags[post.type])}</p>
            <h3>${esc(post.title)}</h3>
            <p>${esc(post.body)}</p>
            ${voteBlock(post.id, "example post")}
            ${comments ? `<ul class="comments">${comments}</ul>` : ""}
          </article>`;
}

function communityBody(prefix) {
  const topics = community.topics;
  const known = new Set(topics.map((topic) => topic.id));
  for (const post of community.posts) {
    if (!known.has(post.topic)) throw new Error(`unknown topic ${post.topic}`);
    if (!typeLabel[post.type]) throw new Error(`unknown type ${post.type}`);
  }
  const jumps = topics
    .map((topic) => `<a href="#topic-${esc(topic.id)}">${esc(topic.name)}</a>`)
    .join("\n          ");
  const blocks = topics
    .map((topic) => {
      const groups = typeOrder
        .map((type) => {
          const posts = community.posts.filter((post) => post.topic === topic.id && post.type === type);
          if (!posts.length) return "";
          return `<div class="note-group" data-type="${type}">
            <p class="kicker">${esc(typeLabel[type])}</p>
            ${posts.map(renderPost).join("\n")}
          </div>`;
        })
        .filter(Boolean)
        .join("\n");
      if (!groups) return "";
      return `<section class="topic-block" id="topic-${esc(topic.id)}">
          <div class="section-head">
            <h2>${esc(topic.name)}</h2>
          </div>
          <p class="topic-tools">
            <label class="follow">
              <input type="checkbox" data-follow="${esc(topic.id)}">
              <span>Follow ${esc(topic.name)}</span>
            </label>
            <a href="${esc(prefix + topic.guide)}">Read the guide</a>
          </p>
          ${groups}
        </section>`;
    })
    .filter(Boolean)
    .join("\n");
  return { jumps, blocks };
}

function pageShell({ title, description, canonicalPath, crumb, current, main }) {
  const currentAttr = (name) => (current === name ? ' aria-current="page"' : "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="https://sky10210.github.io/mens-hobby-connection/${canonicalPath}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://sky10210.github.io/mens-hobby-connection/${canonicalPath}">
  <meta property="og:site_name" content="Men’s Hobby Connection">
  <meta name="twitter:card" content="summary">
  <meta name="theme-color" content="#f3ecdf">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../css/site.css">
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="masthead">
    <div class="wrap">
      <p class="dateline">
        <span>Field notes · <span data-year>2026</span></span>
        <a href="../disclosure/">Affiliate disclosure</a>
      </p>
      <div class="masthead-main">
        <a class="wordmark" href="../"><span class="mark" aria-hidden="true"></span>Men’s Hobby Connection</a>
        <nav class="site-nav" aria-label="Primary">
          <a href="../guides/home-golf-simulator/">Simulators</a>
          <a href="../guides/launch-monitors/">Monitors</a>
          <a href="../guides/diy-golf-simulator/">DIY build</a>
          <a href="../more-hobbies/">More hobbies</a>
          <a href="../horizon/"${currentAttr("horizon")}>Horizon</a>
          <a href="../community/"${currentAttr("community")}>Community</a>
          <a href="../about/">About</a>
        </nav>
      </div>
    </div>
    <div class="rules" aria-hidden="true"><span></span><span></span></div>
  </header>
  <main id="content">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="../">Home</a> <span aria-hidden="true">/</span> <span>${crumb}</span></nav>
      ${main}
    </div>
  </main>
  <footer class="site-footer">
    <div class="rules" aria-hidden="true"><span></span><span></span></div>
    <div class="wrap footer-grid">
      <div>
        <p>Shop links may earn a commission later. They do not today. Example notes are not reader mail.</p>
        <p class="colophon">Published by Skyler DiPasquale. © <span data-year>2026</span></p>
      </div>
      <nav class="footer-links" aria-label="Footer">
        <a href="../">Home</a>
        <a href="../about/">About</a>
        <a href="../contact/">Contact</a>
        <a href="../privacy/">Privacy</a>
        <a href="../disclosure/">Affiliate disclosure</a>
      </nav>
    </div>
  </footer>
  <script src="../js/site.js"></script>
</body>
</html>
`;
}

const homeList = horizonItems("", "horizon/");
const indexPath = join(root, "index.html");
let index = readFileSync(indexPath, "utf8");
const start = "<!-- horizon-list:start -->";
const end = "<!-- horizon-list:end -->";
if (!index.includes(start) || !index.includes(end)) {
  throw new Error("index.html is missing horizon list markers");
}
index = index.replace(
  new RegExp(`${start}[\\s\\S]*?${end}`),
  `${start}\n        <ol class="guide-index horizon-list">\n${homeList}\n        </ol>\n        ${end}`
);
writeFileSync(indexPath, index);

mkdirSync(join(root, "horizon"), { recursive: true });
const horizonPage = pageShell({
  title: "On the horizon | Men’s Hobby Connection",
  description: "Hobby topics planned next for Men’s Hobby Connection, including cycling, home brewing, photography, radio control, and watches. No dates are set.",
  canonicalPath: "horizon/",
  crumb: "On the horizon",
  current: "horizon",
  main: `<article class="prose">
        <p class="kicker">Planned</p>
        <h1>On the horizon</h1>
        <p class="deck">Golf-sim topics lined up after the simulator guides. No date is attached to any of them.</p>
        <p>Each line is a guide that is not written yet. When a guide already exists, the line points at it.</p>
        <ol class="guide-index horizon-list">
${horizonItems("../", "")}
        </ol>
        <p><a href="../">Back to the guides</a></p>
      </article>`,
});
writeFileSync(join(root, "horizon", "index.html"), horizonPage);

const { jumps, blocks } = communityBody("../");
mkdirSync(join(root, "community"), { recursive: true });
const communityPage = pageShell({
  title: "Community notes | Men’s Hobby Connection",
  description: "Example questions, advice, and don’t-make-my-mistake notes for the hobby guides. Sample posts are labeled. Votes stay in this browser.",
  canonicalPath: "community/",
  crumb: "Community",
  current: "community",
  main: `<article>
        <p class="kicker">Sample notes</p>
        <h1>Questions, advice, and mistakes</h1>
        <p class="deck">A place for reader topics, shown here with example lines so the shape of the page is visible.</p>
        <aside class="disclosure">
          <p><strong>Example content.</strong> Every note and comment on this page was written for the demo. They are not submissions from readers. Upvotes and downvotes change an example tally in this browser only. Nothing is sent to the site owner.</p>
        </aside>
        <fieldset class="note-filter">
          <legend class="kicker">Show</legend>
          <div class="budget-options">
            <label><input type="radio" name="note-type" id="notes-all" value="all" checked> <span>All notes</span></label>
            <label><input type="radio" name="note-type" id="notes-questions" value="question"> <span>Questions</span></label>
            <label><input type="radio" name="note-type" id="notes-advice" value="advice"> <span>Advice</span></label>
            <label><input type="radio" name="note-type" id="notes-mistakes" value="mistake"> <span>Don’t make my mistake</span></label>
          </div>
        </fieldset>
        <nav class="toc topic-jumps" aria-label="Topics">
          ${jumps}
        </nav>
        ${blocks}
        <p class="community-foot">Following a topic keeps a checkmark in this browser. It does not create an account or send a message. <a href="../disclosure/">Affiliate disclosure</a></p>
      </article>`,
});
writeFileSync(join(root, "community", "index.html"), communityPage);

const schema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Hobby topics on the horizon",
  itemListElement: horizon.topics.map((topic, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: topic.title,
    url: `https://sky10210.github.io/mens-hobby-connection/horizon/#${topic.id}`,
  })),
};
const horizonFile = readFileSync(join(root, "horizon", "index.html"), "utf8");
const withSchema = horizonFile.replace(
  "</head>",
  `  <script type="application/ld+json">\n  ${JSON.stringify(schema, null, 2)}\n  </script>\n</head>`
);
writeFileSync(join(root, "horizon", "index.html"), withSchema);

console.log(`Rendered ${horizon.topics.length} horizon topics and ${community.posts.length} example posts.`);
