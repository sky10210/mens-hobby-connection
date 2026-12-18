(function () {
  var script = document.querySelector('script[src*="js/site.js"]');
  if (!script) return;

  var root = new URL("../", script.src);
  var yearNodes = document.querySelectorAll("[data-year]");
  var year = String(new Date().getFullYear());
  for (var i = 0; i < yearNodes.length; i++) {
    yearNodes[i].textContent = year;
  }

  fetch(new URL("data/affiliate-links.json", root), { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error(String(response.status));
      return response.json();
    })
    .then(function (data) {
      var amazon = data.partners && data.partners.amazon;
      var amazonId = amazon && String(amazon.id || "").trim();
      var links = document.querySelectorAll("[data-product]");
      for (var i = 0; i < links.length; i++) {
        var el = links[i];
        var id = el.getAttribute("data-product");
        var product = data.products && data.products[id];
        if (!product || !product.url) continue;
        var href = product.url;
        if (product.partner === "amazon" && amazonId) {
          try {
            var url = new URL(href);
            url.searchParams.set(amazon.param || "tag", amazonId);
            href = url.toString();
          } catch (err) {
            href = product.url;
          }
        }
        el.setAttribute("href", href);
      }
    })
    .catch(function () {
      /* The href already in the page is the product URL. */
    });

  var votes = {};
  var follows = {};
  try {
    votes = JSON.parse(localStorage.getItem("mhc-votes") || "{}") || {};
  } catch (err) {
    votes = {};
  }
  try {
    follows = JSON.parse(localStorage.getItem("mhc-follows") || "{}") || {};
  } catch (err) {
    follows = {};
  }

  function paintVote(block) {
    var id = block.getAttribute("data-vote-id");
    var choice = votes[id] || "";
    var num = block.querySelector(".vote-num");
    if (num) num.textContent = String(choice === "up" ? 1 : choice === "down" ? -1 : 0);
    var buttons = block.querySelectorAll("[data-vote]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", buttons[i].getAttribute("data-vote") === choice ? "true" : "false");
    }
  }

  var voteBlocks = document.querySelectorAll("[data-vote-id]");
  for (var v = 0; v < voteBlocks.length; v++) paintVote(voteBlocks[v]);

  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("[data-vote]") : null;
    if (!button) return;
    var block = button.closest("[data-vote-id]");
    if (!block) return;
    var id = block.getAttribute("data-vote-id");
    var dir = button.getAttribute("data-vote");
    votes[id] = votes[id] === dir ? "" : dir;
    try {
      localStorage.setItem("mhc-votes", JSON.stringify(votes));
    } catch (err) {
      /* Private mode can refuse storage. The button state still updates. */
    }
    paintVote(block);
  });

  var followBoxes = document.querySelectorAll("[data-follow]");
  for (var f = 0; f < followBoxes.length; f++) {
    var box = followBoxes[f];
    box.checked = Boolean(follows[box.getAttribute("data-follow")]);
  }
  document.addEventListener("change", function (event) {
    var input = event.target;
    if (!input || !input.matches || !input.matches("[data-follow]")) return;
    follows[input.getAttribute("data-follow")] = input.checked;
    try {
      localStorage.setItem("mhc-follows", JSON.stringify(follows));
    } catch (err) {
      /* The checkbox still toggles for this page view. */
    }
  });
})();
