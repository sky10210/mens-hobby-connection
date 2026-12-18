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
})();
