const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog"),
  path = location.pathname.replace(/\/$/,"") || "/",
  params = new URLSearchParams(location.search),
  ta = localStorage.ta === "1",
  t = (a, b) => (ta ? b : a);
document.documentElement.lang = t("en", "ta");
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let timer;
function notice(msg) {
  let n = $("[role=alert]");
  (modal.open ? modal : document.body).append(n);
  n.textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => (n.textContent = ""), 4500);
}
window.onunhandledrejection = (e) => notice(e.reason.message);
const paths = {
  cake: "M3 21h18M4 21V11q0-2 2-2h12q2 0 2 2v10M4 14q2 3 4 0t4 0 4 0 4 0M8 9V6m4 3V5m4 4V6M8 3v.5M12 1v1m4 1v.5",
  search: "M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  bag: "M4 7h16l1 14H3L4 7M8 10V6a4 4 0 0 1 8 0v4",
  arrow: "M3 12h17m-6-6 6 6-6 6",
  box: "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7 5l10 5",
  pin: "M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0m-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  home: "M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9",
  menu: "M3 6h18M3 12h18M3 18h18",
  down: "M6 9l6 6 6-6",
};
const icon = (k) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    paths[k] +
    '"/></svg>',
  link = (u, l, c = "") =>
    '<a class="' + c + '" href="' + esc(u) + '">' + l + "</a>",
  btn = (a, l, c = "") =>
    '<button type="button" data-action="' +
    esc(a) +
    '" class="' +
    c +
    '">' +
    l +
    "</button>",
  img = (u, n = "", c = "") =>
    '<img class="' + c + '" src="' + esc(u) + '" alt="' + esc(n) + '">',
  price = (x) => "₹" + Number(x).toLocaleString("en-IN"),
  options = (a) =>
    a
      .map(
        (v) =>
          '<option value="' +
          esc(v) +
          '">' +
          esc(
            ta
              ? {
                  Pickup: "நேரில் பெறுதல்",
                  Delivery: "வீட்டு விநியோகம்",
                  Cash: "ரொக்கம்",
                  Online: "இணையம்",
                  Egg: "முட்டை",
                  Eggless: "முட்டையில்லா",
                  Round: "வட்டம்",
                  Heart: "இதயம்",
                  Flavour: "சுவை",
                  Weight: "எடை",
                  Sort: "வரிசை",
                  Newest: "புதியது",
                  Popularity: "பிரபலம்",
                }[v] ||
                  String(v)
                    .replace("Eggless", "முட்டையில்லா")
                    .replace("Egg", "முட்டை")
              : v,
          ) +
          "</option>",
      )
      .join(""),
  field = (k, l, type = "text", req = true) =>
    "<label>" +
    l +
    '<input name="' +
    k +
    '" type="' +
    type +
    '" ' +
    (req ? "required" : "") +
    "></label>",
  select = (k, l, a) =>
    "<label>" +
    l +
    '<select name="' +
    k +
    '" required>' +
    options(a) +
    "</select></label>",
  submit = (l) => '<button class="btn">' + l + "</button>",
  wrap = (s) => '<div class="wrap">' + s + "</div>",
  formData = (f) => Object.fromEntries(new FormData(f)),
  popup = (s) => {
    modal.querySelector("section").innerHTML = s;
    modal.showModal();
  };
$("#close").onclick = () => modal.close();
const occ = t(
    [
      "Birthday",
      "Anniversary",
      "Kids’ Birthday",
      "Wedding",
      "Premium",
      "Eggless",
      "Photo",
      "Custom Theme",
    ],
    [
      "பிறந்தநாள்",
      "திருமண நாள்",
      "குழந்தைகள்",
      "திருமணம்",
      "பிரீமியம்",
      "முட்டையில்லா",
      "புகைப்படம்",
      "சிறப்பு வடிவம்",
    ],
  ),
  home = t("Home", "முகப்பு"),
  all = t("All Cakes", "கேக்குகள்"),
  custom = t("Custom Cakes", "விருப்ப கேக்"),
  track = t("Track Order", "ஆர்டர் நிலை"),
  search = t("Search", "தேடல்"),
  basket = t("Cart", "கூடை"),
  checkout = t("Checkout", "வாங்குங்கள்"),
  namePhone =
    field("name", t("Your name", "பெயர்")) +
    field("phone", t("Mobile number", "கைபேசி எண்"), "tel"),
  dateField = field("date", t("Preferred date", "தேதி"), "date"),
  slotField = select("slot", t("Available time · IST", "நேரம்"), []);
let C,
  P,
  D,
  cart = JSON.parse(localStorage.cart || "[]"),
  filters = {},
  slide = 0,
  current,
  auth,
  admin,
  summary;
const list = (a) =>
    a.map(([u, l]) => link(u, l, path === u ? "active" : "")).join(""),
  occlinks = occ.map((x, i) => [
    "/cakes?occasion=" + i,
    x + t(" Cakes", " கேக்"),
  ]),
  menu = [
    ["/", home],
    ["/cakes", all],
    ["/custom", custom],
    ["/#about", t("About Us", "எங்களை பற்றி")],
    ["/#contact", t("Contact", "தொடர்பு")],
    ["/track", track],
  ];
function header() {
  $("header").classList.toggle("homeHeader",path==="/");
  $("header").innerHTML =
    btn("menu", icon("menu") + "<span hidden>Menu</span>", "mobile") +
    link(
      "/",
      img(C.logo || "/static/sundaram_logo.jpg", "Sundaram Bakery logo") +
        "<span>Sundaram<small>BAKERY</small></span>",
      "brand",
    ) +
    "<nav>" +
    list(menu.slice(0, 1)) +
    btn(
      "cakes",
      all + ' <span style="font-size:12px">⌄</span>',
      path == "/cakes" ? "active" : "",
    ) +
    list(menu.slice(2, 5)) +
    '</nav><div class="tools">' +
    btn("search", icon("search")) +
    btn("lang", t("தமிழ்", "English")) +
    link("/track", icon("box") + track, "outline") +
    link(
      "/cart",
      icon("bag") + "<b>" + cart.reduce((s, x) => s + x.qty, 0) + "</b>",
      "bag",
    ) +
    '</div><div class="mobile bottom">' +
    link("/", icon("home") + home) +
    link("/cakes", icon("cake") + all) +
    btn("search", icon("search") + search) +
    link("/cart", icon("bag") + basket) +
    link("/track", icon("box") + track) +
    "</div>";
  $("header button").ariaLabel = "Menu";
  $(".tools button").ariaLabel = search;
  $(".bag").ariaLabel = basket;
}
const faq = (obj) =>
  Object.entries(obj)
    .map(
      ([k, v]) =>
        "<details><summary>" + esc(k) + "</summary>" + esc(v) + "</details>",
    )
    .join("");
function footer() {
  $("footer").innerHTML =
    '<div id="contact"><h3>Sundaram Bakery</h3>' +
    esc(C.contact) +
    '<div class="row">' +
    Object.entries(C.links)
      .filter(([k, u]) => /^https:\/\//.test(u))
      .map(([k, u]) => link(u, esc(k)))
      .join("") +
    "</div><p>" +
    t(
      "Preview · Sample prices and generated images. Use fictional details only.",
      "மாதிரி விலைகள் மற்றும் படங்கள். சோதனை விவரங்களை மட்டும் பயன்படுத்தவும்.",
    ) +
    "</p>" +
    faq(
      ta && Object.keys(C.tamilPolicies).length ? C.tamilPolicies : C.policies,
    ) +
    "</div>";
  if (/^\d{10,15}$/.test(C.whatsapp))
    $("footer").innerHTML += link(
      "https://wa.me/" +
        C.whatsapp +
        "?text=" +
        encodeURIComponent(
          "Hello Sundaram Bakery, I have a " +
            ({ "/custom": "custom cake", "/track": "cake order" }[path] ||
              "cake or bulk order") +
            " enquiry",
        ),
      "WhatsApp",
      "wa",
    );
}
const stateLabel = (s) =>
  ta
    ? [
        "ஆர்டர் பெறப்பட்டது",
        "உறுதிப்படுத்த காத்திருக்கிறது",
        "உறுதியானது",
        "தயாராகிறது",
        "அலங்காரம்",
        "பெறத் தயார்",
        "வழியில் உள்ளது",
        "வழங்கப்பட்டது",
        "ரத்து செய்யப்பட்டது",
      ][D.states.indexOf(s)] || s
    : s;
const slug = (p) =>
    "/cake/" + p.id + "-" + p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  start = (p) => Math.min(...Object.values(p.prices));
function cards(a) {
  return (
    '<div class="grid">' +
    a
      .map(
        (p) =>
          '<article class="card">' +
          link(slug(p), img(p.images[0], p.name)) +
          '<div class="pad"><h3>' +
          esc(ta ? p.tamilName || p.name : p.name) +
          "</h3>" +
          esc(ta ? p.tamilDescription || p.description : p.description) +
          "<p><small>" +
          esc(
            [
              ...new Set(Object.keys(p.prices).map((x) => x.split(" ·")[0])),
            ].join(" / "),
          ) +
          "</small><small>" +
          (p.available
            ? t("Available", "கிடைக்கும்")
            : t("Unavailable", "இல்லை")) +
          (Object.keys(p.prices).some((x) => x.includes("Eggless"))
            ? " · " + t("Eggless option", "முட்டையில்லா")
            : "") +
          "</small></p><strong>" +
          t("From ", "முதல் ") +
          price(start(p)) +
          '</strong><p class="row">' +
          link(slug(p), t("View Details", "விவரங்கள்"), "outline") +
          link(slug(p) + "#options", t("Customize", "வடிவமை"), "btn") +
          "</p></div></article>",
      )
      .join("") +
    "</div>"
  );
}
function hero() {
  let titles = [
    "Life Is <em>Sweeter</em><br>with Sundaram Bakery",
    "Birthday <em>Wishes</em><br>in Every Slice",
    "Design Your<br><em>Dream Cake</em>",
  ];
  $(".hero").innerHTML =
    img(
      [C.hero, P[16]?.images[0], P[17]?.images[0]][slide],
      "Sundaram Bakery celebration cake",
    ) +
    '<div><div class="eyebrow">' +
    icon("pin") +
    t("Aranthangi, Tamil Nadu", "அறந்தாங்கி, தமிழ்நாடு") +
    "</div><h1>" +
    t(
      titles[slide],
      [
        "சுந்தரம் பேக்கரியுடன்<br>இனிமையான வாழ்க்கை",
        "பிறந்தநாள் கேக்குகள்",
        "உங்கள் கனவு கேக்",
      ][slide],
    ) +
    "</h1><p>" +
    t(
      "Discover delicious cakes for birthdays, anniversaries and every special moment. Order your favourite cake in Aranthangi.",
      "உங்கள் பிறந்தநாள், திருமண நாள் மற்றும் சிறப்பான தருணங்களுக்கு சுவையான கேக்குகள்!",
    ) +
    '</p><div class="row">' +
    link(
      ["/cakes", "/cakes?occasion=0", "/custom"][slide],
      t("Order Your Cake", "ஆர்டர் செய்க") + icon("arrow"),
      "btn",
    ) +
    link(
      "#collection",
      t("Explore Our Collection", "தொகுப்பைப் பாருங்கள்"),
      "outline",
    ) +
    '</div></div><div class="pager">' +
    titles
      .map(
        (_, i) =>
          '<button aria-label="Slide ' +
          (i + 1) +
          '" data-action="slide:' +
          i +
          '" class="' +
          (i === slide ? "on" : "") +
          '"></button>',
      )
      .join("") +
    "</div>";
}
function landing() {
  main.innerHTML =
    '<div class="hero"></div><section id="collection" class="wrap center"><h2 class="ornament">' +
    t("Shop by Occasion", "நிகழ்ச்சிக்கேற்ப வாங்குங்கள்") +
    '</h2><div class="occasions">' +
    occlinks
      .map(([u], i) =>
        link(
          u,
          img("/static/" + [17, 19, 18, 20, 12, 7, 3, 6][i] + ".webp", occ[i]) +
            occ[i],
        ),
      )
      .join("") +
    '</div></section><section class="soft"><div class="wrap center"><h2>' +
    t("Featured Cakes", "சிறப்பு கேக்குகள்") +
    "</h2>" +
    esc(ta ? C.tamilOffer || C.offer : C.offer) +
    cards(P.filter((p) => p.featured).slice(0, 6)) +
    "<br>" +
    link("/cakes", all, "outline") +
    "</div></section>" +
    wrap(
      '<div id="about"><h2>' +
        t(
          "Making Every Celebration Sweeter",
          "ஒவ்வொரு கொண்டாட்டத்தையும் இனிமையாக்குவோம்!",
        ) +
        "</h2><p>" +
        t(
          "At Sundaram Bakery in Aranthangi, choose a cake for a family birthday, a wedding or a small moment worth celebrating. Add a personal message and schedule pickup online.",
          "அறந்தாங்கி சுந்தரம் பேக்கரியில் உங்கள் கொண்டாட்டத்திற்கான கேக்கைத் தேர்வு செய்யுங்கள்.",
        ) +
        "</p>" +
        link("/custom", t("Customize Your Cake", "விருப்ப கேக்"), "btn") +
        '</div><div class="grid">' +
        C.gallery.map((u) => img(u, "Celebration", "photo")).join("") +
        "</div>" +
        D.reviews
          .map((r) => "<blockquote>" + esc(r) + "</blockquote>")
          .join("") +
        "<h2>" +
        t("Frequently Asked Questions", "அடிக்கடி கேட்கப்படும் கேள்விகள்") +
        "</h2>" +
        faq(ta && Object.keys(C.tamilFAQ).length ? C.tamilFAQ : C.faq),
    );
  hero();
}
function catalog() {
  main.innerHTML = wrap(
    "<h2>" +
      all +
      '</h2><form id="filters"><input name="q" placeholder="' +
      search +
      '" aria-label="' +
      search +
      '"><div class="row">' +
      select("occasion", "", [all, ...occ]) +
      select("category", "", [
        "Flavour",
        ...new Set(P.map((p) => p.category)),
      ]) +
      select("weight", "", [
        "Weight",
        "0.5 kg",
        "1 kg",
        "1.5 kg",
        "2 kg",
        "3 kg",
      ]) +
      select("sort", "", [
        "Sort",
        "Price ↑",
        "Price ↓",
        "Newest",
        "Popularity",
      ]) +
      field("max", "Max ₹", "number", false) +
      '<label><input style="width:auto" type="checkbox" name="available"> Available</label>' +
      btn("reset", "Reset") +
      '</div></form><p id="count"></p><div id="results"></div>',
  );
  const f = $("#filters");
  f.q.value = params.get("q") || "";
  f.occasion.selectedIndex = Number(params.get("occasion") ?? -1) + 1;
  f.onsubmit = (e) => e.preventDefault();
  f.oninput = () => {
    let a = P.filter(
      (p) =>
        (p.name + " " + p.description + " " + (p.tamilName || ""))
          .toLowerCase()
          .includes(f.q.value.toLowerCase()) &&
        (!f.occasion.selectedIndex ||
          (f.occasion.selectedIndex === 6
            ? Object.keys(p.prices).some((x) => x.includes("Eggless"))
            : p.occasions.includes(f.occasion.selectedIndex - 1))) &&
        (!f.category.selectedIndex || p.category === f.category.value) &&
        (!f.available.checked || p.available) &&
        Object.entries(p.prices).some(
          ([k, v]) =>
            (!f.weight.selectedIndex || k.startsWith(f.weight.value + " ·")) &&
            (!f.max.value || v <= +f.max.value),
        ),
    );
    if (f.sort.selectedIndex)
      a.sort(
        [
          null,
          (x, y) => start(x) - start(y),
          (x, y) => start(y) - start(x),
          (x, y) => y.id.localeCompare(x.id),
          (x, y) => (D.popular[y.id] || 0) - (D.popular[x.id] || 0),
        ][f.sort.selectedIndex],
      );
    $("#count").textContent =
      a.length + " " + t("cakes · Demo prices", "கேக்குகள் · மாதிரி விலை");
    $("#results").innerHTML = a.length
      ? cards(a)
      : "<h3>No matches. Try another flavour.</h3>";
  };
  f.oninput();
}
function detail() {
  const p = (current = P.find(
    (p) => p.id === path.split("/")[2].split("-")[0],
  ));
  if (!p) return catalog();
  main.innerHTML = wrap(
    '<div class="split"><div>' +
      btn("zoom", img(p.images[0], p.name, "photo")) +
      '<div class="row">' +
      p.images.map((u, i) => btn("zoom:" + i, "Image " + (i + 1))).join("") +
      "</div></div><div><small>" +
      esc(p.category) +
      " · " +
      esc(p.lead) +
      " h · Demo prices</small><h2>" +
      esc(ta ? p.tamilName || p.name : p.name) +
      "</h2>" +
      esc(ta ? p.tamilDescription || p.description : p.description) +
      '<form id="options"><strong class="price"></strong>' +
      select(
        "variant",
        t("Weight & preference", "எடை மற்றும் வகை"),
        Object.keys(p.prices),
      ) +
      '<div class="form">' +
      select("shape", t("Shape", "வடிவம்"), p.shapes) +
      select(
        "qty",
        t("Quantity", "எண்ணிக்கை"),
        Array.from({ length: 20 }, (_, i) => i + 1),
      ) +
      "</div>" +
      field("message", t("Message on cake", "கேக்கில் செய்தி"), "text", false) +
      '<div class="form">' +
      dateField +
      slotField +
      '</div><br><div class="row">' +
      (p.available
        ? submit(t("Add to Cart", "கூடையில் சேர்")) +
          '<button class="outline" value="buy">' +
          t("Buy Now", "இப்போது வாங்கு") +
          "</button>"
        : "Unavailable") +
      "</div></form><p>" +
      link("/custom", "Custom weight enquiry →") +
      "</p>" +
      faq({ "Ingredients & storage": p.allergens + " Keep refrigerated." }) +
      "</div></div><h2>More cakes</h2>" +
      cards(P.filter((x) => x.id !== p.id).slice(0, 3)),
  );
  const f = $("#options");
  f.date.required = f.slot.required = false;
  f.oninput = async (e) => {
    $(".price").textContent = price(p.prices[f.variant.value] * f.qty.value);
    if (e?.target === f.date) {
      let a = await api("calculate", {
        date: f.date.value,
        cart: [{ ...formData(f), id: p.id, qty: 1 }],
      });
      f.slot.innerHTML = options(a.slots);
      if (!a.slots.length) notice("Select a later date");
    }
  };
  f.oninput();
  f.onsubmit = (e) => {
    e.preventDefault();
    cart.push({ ...formData(f), id: p.id, qty: +f.qty.value });
    persist();
    location.href = e.submitter.value === "buy" ? "/checkout" : "/cart";
  };
}
function persist() {
  localStorage.cart = JSON.stringify(cart);
  header();
}
function shopping() {
  let buy = path === "/checkout";
  if (!cart.length) {
    main.innerHTML = wrap(
      "<h2>" + basket + " · 0</h2>" + link("/cakes", all, "btn"),
    );
    return;
  }
  main.innerHTML = wrap(
    "<h2>" +
      (buy ? checkout : basket) +
      '</h2><p>Demo only · Use fictional details</p><div class="split"><div>' +
      cart
        .map((x, i) => {
          let p = P.find((p) => p.id === x.id);
          return (
            '<div class="panel"><div class="row">' +
            img(p?.images[0], p?.name, "thumb") +
            "<div><b>" +
            esc(p?.name) +
            "</b><small>" +
            esc([x.variant, x.shape, x.message].join(" · ")) +
            '</small><div class="row">' +
            btn("less:" + i, "−") +
            x.qty +
            btn("more:" + i, "+") +
            price(x.qty * p?.prices[x.variant]) +
            btn("remove:" + i, t("Remove", "நீக்கு")) +
            "</div></div></div></div>"
          );
        })
        .join("") +
      link("/cakes", "← " + all) +
      '</div><form id="purchase">' +
      (buy
        ? '<div class="form">' +
          namePhone +
          field("email", "Email", "email", false) +
          field("recipient", t("Recipient", "பெறுநர்"), "text", false) +
          field(
            "recipientPhone",
            t("Recipient mobile", "பெறுநர் எண்"),
            "tel",
            false,
          ) +
          field("instructions", t("Instructions", "குறிப்புகள்"), "text", false) +
          "</div>"
        : "") +
      select("mode", t("Fulfilment", "பெறும் முறை"), [
        ...(C.pickup ? ["Pickup"] : []),
        "Delivery",
      ]) +
      '<div id="delivery">' +
      field("pin", "PIN") +
      (buy
        ? field("address", t("Address", "முகவரி")) +
          field("landmark", t("Landmark", "அடையாளம்"), "text", false)
        : "") +
      "</div>" +
      field("coupon", t("Coupon", "கூப்பன்"), "text", false) +
      (buy
        ? '<div class="form">' +
          dateField +
          slotField +
          "</div>" +
          select("method", t("Payment", "கட்டணம்"), [])
        : "") +
      '<div id="summary"></div>' +
      submit(buy ? t("Place Order", "ஆர்டர் செய்க") : checkout) +
      "</form></div>",
  );
  let f = $("#purchase"),
    pref = JSON.parse(sessionStorage.pref || "{}"),
    seq = 0;
  for (let k of ["mode", "pin", "coupon", "date"])
    if (f.elements[k] && (pref[k] || cart.at(-1)[k]))
      f.elements[k].value = pref[k] || cart.at(-1)[k];
  async function refresh() {
    let n = ++seq,
      delivery = f.mode.value === "Delivery";
    $("#delivery").hidden = !delivery;
    $("#delivery")
      .querySelectorAll("input")
      .forEach((i) => (i.disabled = !delivery));
    if (buy)
      f.method.innerHTML = options([
        ...(!delivery || C.cod ? ["Cash"] : []),
        ...(D.online ? ["Online"] : []),
      ]);
    summary = null;
    $("#summary").textContent = "…";
    try {
      let a = await api("calculate", { cart, ...formData(f) });
      if (n !== seq) return;
      summary = a;
      $("#summary").innerHTML =
        '<div class="panel">' +
        ["subtotal", "discount", "fee", "tax", "total"]
          .map(
            (k, i) =>
              '<div class="between">' +
              t(
                ["Subtotal", "Discount", "Delivery", "Tax", "Total"],
                ["தொகை", "தள்ளுபடி", "விநியோகம்", "வரி", "மொத்தம்"],
              )[i] +
              "<b>" +
              price(a[k]) +
              "</b></div>",
          )
          .join("") +
        "</div>";
      if (buy) {
        let old = f.slot.value || cart.at(-1).slot;
        f.slot.innerHTML = options(a.slots);
        if (a.slots.includes(old)) f.slot.value = old;
        if (f.date.value && !a.slots.length) notice("Choose another date");
      }
    } catch (e) {
      if (n === seq) $("#summary").textContent = e.message;
    }
  }
  f.oninput = (e) => {
    if (["mode", "coupon", "pin", "date"].includes(e.target.name)) refresh();
  };
  refresh();
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!summary) return refresh();
    const d = formData(f);
    sessionStorage.pref = JSON.stringify({
      mode: d.mode,
      pin: d.pin,
      coupon: d.coupon,
      date: d.date,
    });
    if (!buy) return (location.href = "/checkout");
    e.submitter.disabled = true;
    try {
      let a = await api("order", { ...d, cart, total: summary.total });
      cart = [];
      persist();
      sessionStorage.removeItem("pref");
      saved(a);
    } finally {
      e.submitter.disabled = false;
    }
  };
}
function saved(a) {
  sessionStorage.removeItem("submission");
  sessionStorage.receipt = JSON.stringify(a);
  location.href = "/track";
}
function dream() {
  main.innerHTML = wrap(
    "<h2>" +
      t("Design Your Dream Cake", "உங்கள் கனவு கேக்கை வடிவமைக்கவும்") +
      '</h2><p>Demo request · No payment until approval</p><form class="panel form">' +
      namePhone +
      [
        "Occasion",
        "Flavour",
        "Weight",
        "Shape",
        "Colour",
        "Theme",
        "Message",
        "Budget",
        "Instructions",
      ]
        .map((l, i) =>
          field(
            l.toLowerCase(),
            t(
              l,
              [
                "நிகழ்ச்சி",
                "சுவை",
                "எடை",
                "வடிவம்",
                "நிறம்",
                "கருத்து",
                "செய்தி",
                "பட்ஜெட்",
                "குறிப்புகள்",
              ][i],
            ),
            i === 7 ? "number" : "text",
            i < 6,
          ),
        )
        .join("") +
      select("egg", t("Preference", "வகை"), ["Egg", "Eggless"]) +
      field("needed", t("Date & time", "தேதி நேரம்"), "datetime-local") +
      field("image", t("Reference photo", "படம்"), "file", false) +
      submit(t("Request quote", "விலை கேட்க")) +
      "</form>",
  );
  $("main form").onsubmit = async (e) => {
    e.preventDefault();
    saved(await api("quote", new FormData(e.target)));
  };
}
function tracking() {
  main.innerHTML = wrap(
    "<h2>" +
      track +
      '</h2><form class="panel">' +
      field("ref", t("Reference", "ஆர்டர் எண்")) +
      field("token", t("Private tracking key", "தனிப்பட்ட குறியீடு"), "password") +
      submit(track) +
      '</form><div id="receipt"></div>',
  );
  let f = $("main form");
  f.onsubmit = (e) => {
    e.preventDefault();
    show(formData(f));
  };
  if (sessionStorage.receipt) show(JSON.parse(sessionStorage.receipt));
}
async function show(a) {
  let o = await api("track", a);
  auth = a;
  $("#receipt").innerHTML =
    '<div class="panel"><h3>' +
    esc(o.id) +
    " · " +
    esc(stateLabel(o.status)) +
    "</h3>" +
    t("Save your private tracking key", "தனிப்பட்ட குறியீட்டை சேமிக்கவும்") +
    ' <code style="overflow-wrap:anywhere">' +
    esc(a.token) +
    "</code>" +
    (o.lines
      ? "<ol>" +
        D.states
          .filter(
            (s) =>
              s !== "Cancelled" &&
              s !==
                (o.mode === "Delivery"
                  ? "Ready for Pickup"
                  : "Out for Delivery"),
          )
          .map(
            (s) =>
              "<li>" +
              (o.status === s
                ? "<b>● " + stateLabel(s) + "</b>"
                : stateLabel(s)) +
              "</li>",
          )
          .join("") +
        "</ol>" +
        o.lines
          .map((l) => esc(l.qty + " × " + l.name + " " + (l.variant || "")))
          .join("<br>") +
        "<p>" +
        esc(
          [
            o.mode,
            o.address,
            o.date,
            o.slot,
            o.method,
            o.payment,
            price(o.total),
          ].join(" · "),
        ) +
        "</p>" +
        (o.method === "Online" &&
        o.payment === "Pending" &&
        o.status !== "Cancelled"
          ? btn("pay", "Pay with Razorpay · Test", "btn")
          : "") +
        (o.status === D.states[7] && !o.review
          ? field("review", "Review") + btn("review", "Submit review", "btn")
          : "")
      : "<p>" +
        esc(o.details.theme) +
        " · " +
        esc(o.details.needed) +
        "</p>" +
        esc(o.proposal) +
        (o.price ? " " + price(o.price) : "") +
        (o.status === "Quoted" ? btn("accept", "Accept quote", "btn") : "")) +
    "</div>";
}
async function payment() {
  let opts = await api("pay", auth);
  if (!window.Razorpay)
    await new Promise((resolve, reject) => {
      let s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.append(s);
    });
  new Razorpay({
    ...opts,
    name: "Sundaram Bakery",
    handler: async (r) => {
      await api("verify", { ...auth, ...r });
      show(auth);
    },
  }).open();
}
async function dashboard() {
  if (!D.admin) {
    main.innerHTML = wrap(
      "<h2>Owner sign in</h2><form>" +
        select("role", "Role", ["Owner", "Staff"]) +
        field("password", "Password", "password") +
        field("otp", "Authenticator code") +
        submit("Sign in") +
        "</form>",
    );
    $("main form").onsubmit = async (e) => {
      e.preventDefault();
      await api("login", formData(e.target));
      location.reload();
    };
    return;
  }
  admin = await api("dashboard", {});
  let section = params.get("view") || "Overview",
    views = [
      "Overview",
      "Orders",
      "Calendar",
      "Quotes",
      "Products",
      "Settings",
      "Customers",
    ];
  if (!views.includes(section)) section="Overview";
  if (D.admin === "Staff") {
    views = views.slice(0, 4);
    if (!views.includes(section)) section = "Overview";
  }
  main.innerHTML = wrap(
    '<div class="admin"><aside>' +
      views.map((v) => link("/admin?view=" + v, v, section===v?"active":"")).join("") +
      btn("logout", "Reset demo") +
      '</aside><div><div class="adminHeading"><h2>' +
      esc(section) +
      '</h2><div class="row">' +
      btn("print", "Print") +
      (section==="Orders"?btn("csv", "Orders CSV"):"") +
      '</div></div><input id="find" placeholder="Search name, phone, order number, date or status"><div id="work"></div></div></div>',
  );
  let orders = admin.orders,
    work = $("#work"),
    today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());
  const searchBox=$("#find");
  if(section==="Orders") searchBox.value=params.get("q")||"";
  searchBox.hidden=section==="Settings";
  searchBox.placeholder=({Customers:"Search by customer name, phone or email",Products:"Search cakes",Quotes:"Search quote requests",Overview:"Filter by date, status or customer"})[section]||searchBox.placeholder;
  searchBox.setAttribute("aria-label",searchBox.placeholder);
  if(section==="Orders"){
    const choices=values=>values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("");
    searchBox.insertAdjacentHTML("beforebegin",`
      <div class="orderViews" role="group" aria-label="Order views">
        <button data-scope="all">All orders <b></b></button>
        <button data-scope="pending">Today’s pending deliveries <b></b></button>
        <button data-scope="completed">Today’s completed orders <b></b></button>
      </div>
      <div class="orderFilters">
        <label>Delivery / pickup date<input type="date" id="dueDate"></label>
        <label>Order status<select id="orderState"><option value="">All statuses</option>${choices(D.states)}</select></label>
        <label>Payment status<select id="payState"><option value="">All payments</option>${choices([...new Set(["Pending","Paid","Refunded",...orders.map(o=>o.payment)])])}</select></label>
        <button id="clearOrders">Clear filters</button>
      </div>`);
    const date=$("#dueDate"),status=$("#orderState"),payment=$("#payState");
    const views={
      all:()=>true,
      pending:o=>o.date===today && o.mode==="Delivery" && !D.states.slice(-2).includes(o.status),
      completed:o=>o.date===today && o.status===D.states[7]
    };
    let scope=Object.hasOwn(views,params.get("scope"))?params.get("scope"):"all";
    date.value=scope==="all"?params.get("date")||"":today;
    status.value=params.get("status")||"";
    payment.value=params.get("payment")||"";
    function choose(next){
      scope=next;
      date.value=next==="all"?"":today;
      status.value=payment.value=searchBox.value="";
      draw();
    }
    const buttons=document.querySelectorAll(".orderViews button");
    buttons.forEach(b=>b.onclick=()=>choose(b.dataset.scope));
    $("#clearOrders").onclick=()=>choose("all");
    date.onchange=()=>{if(date.value!==today)scope="all";draw()};
    status.onchange=payment.onchange=()=>draw();
    admin.filterOrders=rows=>{
      for(const b of buttons){
        b.setAttribute("aria-pressed",String(scope===b.dataset.scope));
        b.querySelector("b").textContent=orders.filter(views[b.dataset.scope]).length;
      }
      const url=new URL(location.href);
      for(const [key,value] of Object.entries({q:searchBox.value,date:date.value,status:status.value,payment:payment.value,scope:scope==="all"?"":scope})){
        if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
      }
      if(url.href!==location.href)history.replaceState(null,"",url);
      return rows.filter(o=>views[scope](o)&&(!date.value||o.date===date.value)&&(!status.value||o.status===status.value)&&(!payment.value||o.payment===payment.value));
    };
  }
  function draw() {
    let term = $("#find").value.toLowerCase(),
      matches = (o) => JSON.stringify(o).toLowerCase().includes(term),
      a = orders.filter(matches);
    if(section==="Orders") a=admin.visibleOrders=admin.filterOrders(a);
    if (section === "Customers") {
      const groups = new Map();
      for (const o of orders) {
        const key = String(o.phone || "").trim().replace(/[ ()-]/g,"").replace(/^\+91(?=\d{10}$)/,"") || o.id;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(o);
      }
      const profiles = Array.from(groups.values())
        .map(history => history.sort((x,y)=>y.created.localeCompare(x.created)))
        .filter(history => history.some(o=>[o.name,o.phone,o.email].some(v=>v && String(v).toLowerCase().includes(term.trim()))))
        .sort((a,b)=>b[0].created.localeCompare(a[0].created));
      const dateText = o => new Date(o.created.slice(0,10)+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
      work.innerHTML = '<div class="orderCount">'+profiles.length+' customers · '+profiles.filter(h=>h.filter(o=>o.status!==D.states[8]).length>1).length+' repeat customers</div>'+
        profiles.map(history=>{
          const latest=history[0], email=history.find(o=>o.email)?.email;
          const paid=history.reduce((total,o)=>total+(o.payment==="Paid"?o.total:0),0);
          return '<details class="profile"><summary><span><strong>'+esc(latest.name)+'</strong><small>'+esc(latest.phone)+'</small></span>'+
            '<span><small>Orders</small>'+history.length+'</span><span><small>Total paid</small>'+price(paid)+'</span><span><small>Last order</small>'+dateText(latest)+'</span></summary>'+
            (email?'<p>'+esc(email)+'</p>':'')+'<h3>Purchase history</h3>'+
            history.map(o=>'<div class="purchase"><div>'+link('/admin?view=Orders&q='+encodeURIComponent(o.id),esc(o.id),'orderRef')+
            '<small>'+dateText(o)+' · '+esc(o.status)+'</small></div><div>'+esc(o.lines.map(l=>l.qty+' × '+l.name).join(', '))+'</div><div>'+price(o.total)+'<small>'+esc(o.payment)+'</small></div></div>').join('')+'</details>';
        }).join('') + (!profiles.length?'<p>No customers found.</p>':'');
      return;
    }
    if (section === "Overview") {
      let paid = a.filter((x) => x.payment === "Paid"),
        sum = (x) => price(x.reduce((s, o) => s + o.total, 0));
      work.innerHTML =
        '<div class="stats">'+[
          ["Today's orders",a.filter(o=>o.created.startsWith(today)).length],
          ["Paid on today's orders",sum(paid.filter(o=>o.created.startsWith(today)))],
          ["Pending payments",a.filter(o=>o.payment==="Pending"&&o.status!==D.states[8]).length],
          ["Upcoming",a.filter(o=>o.date>=today&&!D.states.slice(-2).includes(o.status)).length]
        ].map(([label,val])=>'<div><small>'+label+'</small><b>'+val+'</b></div>').join('')+'</div><h3>Order status</h3>'+
        D.states
          .map(
            (s) =>
              "<p>" +
              s +
              ' <meter max="' +
              (a.length || 1) +
              '" value="' +
              a.filter((o) => o.status === s).length +
              '"></meter> ' +
              a.filter((o) => o.status === s).length +
              "</p>",
          )
          .join("") +
        "<h3>Paid sales</h3>" +
        ["date", "mode", "method"]
          .map((k) =>
            [...new Set(paid.map((o) => o[k]))]
              .map((v) => esc(v) + " · " + sum(paid.filter((o) => o[k] === v)))
              .join("<br>"),
          )
          .join("<br>") +
        ["Weekly", "Monthly"]
          .map((period) => {
            let totals = {};
            for (let o of paid) {
              let day = new Date(o.date + "T00:00:00Z");
              day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
              let k =
                period === "Monthly"
                  ? o.date.slice(0, 7)
                  : day.toISOString().slice(0, 10);
              totals[k] = (totals[k] || 0) + o.total;
            }
            return (
              "<h3>" +
              period +
              "</h3>" +
              Object.keys(totals)
                .sort()
                .map(
                  (k) =>
                    "<p>" +
                    esc(k) +
                    ' <meter max="' +
                    Math.max(...Object.values(totals)) +
                    '" value="' +
                    totals[k] +
                    '"></meter> ' +
                    price(totals[k]) +
                    "</p>",
                )
                .join("")
            );
          })
          .join("") +
        "<h3>Completed cake counts</h3>" +
        (Object.entries(D.popular).sort((x,y)=>y[1]-x[1]).map(([id,count])=>'<p>'+esc(P.find(p=>p.id===id)?.name||id)+'<b>'+count+'</b></p>').join('')||'<p>No completed orders yet.</p>');
      return;
    }
    if (section === "Calendar") {
      work.innerHTML = a
        .sort((x, y) => (x.date + x.slot).localeCompare(y.date + y.slot))
        .filter((o) => o.status !== D.states[8])
        .map(
          (o) =>
            '<div class="panel"><b>' +
            esc(o.date + " · " + o.slot + " · " + o.id) +
            "</b><br>" +
            o.lines
              .map((l) =>
                esc([l.qty, l.name, l.variant, l.shape, l.message].join(" ")),
              )
              .join("<br>") +
            "</div>",
        )
        .join("");
      return;
    }
    let kind =
        { Products: "product", Settings: "config", Quotes: "quote" }[section] ||
        "order",
      items =
        kind === "config"
          ? [admin.config]
          : kind === "product"
            ? admin.products.filter(matches)
            : kind === "quote"
              ? admin.quotes.filter(matches)
              : a.sort((x, y) =>
                  Number(D.states.slice(7).includes(x.status)) - Number(D.states.slice(7).includes(y.status)) ||
                  (x.date + x.slot).localeCompare(y.date + y.slot),
                );
    if (kind === "product")
      items = [
        ...items,
        { ...admin.products[0], id: "CK" + Date.now(), name: "New cake" },
      ];
    work.innerHTML =
      (["config", "product"].includes(kind)
        ? '<p>Upload an image and paste the returned path into the appropriate image field.</p><input id="upload" type="file"><output></output>'
        : "") +
      items
        .map((o) => {
          let edit =
            kind === "order"
              ? {
                  status: o.status,
                  notes: o.notes || "",
                  published: !!o.published,
                  payment: o.payment,
                }
              : kind === "quote"
                ? {
                    price: o.price,
                    proposal: o.proposal || "",
                    date: o.details.needed.slice(0, 10),
                    slot: C.slots[0],
                  }
                : kind === "product"
                  ? {
                      archived: false,
                      tamilName: "",
                      tamilDescription: "",
                      ...o,
                    }
                  : o;
          return (
            "<details><summary>" +
            esc(
              [
                o.date,
                o.slot,
                o.id,
                o.name || o.details?.theme || "Store configuration",
                o.status,
              ]
                .filter(Boolean)
                .join(" · "),
            ) +
            "</summary>" +
            (o.image ? link(o.image, "Private image") : "") +
            (edit !== o
              ? "<pre>" +
                esc(JSON.stringify({ ...o, digest: undefined }, null, 2)) +
                "</pre>"
              : "") +
            (kind === "order" ? esc(D.states.join(" / ")) : "") +
            '<div class="fields">' +
            Object.entries(edit)
              .map(([k, v]) => {
                let choices =
                  k === "status"
                    ? D.states
                    : k === "payment"
                      ? ["Pending", "Paid", "Refunded"]
                      : k === "slot"
                        ? C.slots
                        : typeof v === "boolean"
                          ? ["true", "false"]
                          : null;
                let control = choices
                  ? "<select>" +
                    choices
                      .map(
                        (x) =>
                          "<option " +
                          (String(v) === x ? "selected" : "") +
                          ">" +
                          esc(x) +
                          "</option>",
                      )
                      .join("") +
                    "</select>"
                  : typeof v === "object"
                    ? "<textarea>" +
                      esc(JSON.stringify(v, null, 2)) +
                      "</textarea>"
                    : "<input " +
                      (k === "id" ? "readonly " : "") +
                      'type="' +
                      (typeof v === "number"
                        ? "number"
                        : k === "date"
                          ? "date"
                          : "text") +
                      '" value="' +
                      esc(v) +
                      '">';
                return (
                  '<label data-key="' +
                  esc(k) +
                  '" data-type="' +
                  typeof v +
                  '">' +
                  esc(k) +
                  " " +
                  control +
                  "</label>"
                );
              })
              .join("") +
            "</div>" +
            btn(
              "save:" + kind + ":" + (o.id || "main"),
              kind === "quote"
                ? o.status === "Accepted"
                  ? "Convert to pickup order"
                  : "Offer quote"
                : "Save",
              "btn",
            ) +
            (D.admin === "Owner" && o.pid && o.payment === "Paid"
              ? btn("refund:order:" + o.id, "Refund")
              : "") +
            "</details>"
          );
        })
        .join("");
    if (kind === "order") {
      const editors = [...work.querySelectorAll("details")];
      const columns = ["Order number","Customer name","Phone number","Delivery / pickup date","Total","Order status","Action"];
      work.innerHTML = '<div class="orderCount">'+items.length+(items.length===1?' order':' orders')+' · Scheduled dates in IST</div><div class="orderScroll"><table class="orderTable"><thead><tr>'+columns.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody></tbody></table></div>';
      const body=work.querySelector("tbody");
      items.forEach((o,n)=>{
        const row=body.insertRow();
        const completed=o.mode==="Pickup"?"Collected":"Delivered";
        const label=s=>s===D.states[7]?completed:s;
        const cell=(i,html)=>{
          const td=row.insertCell();
          td.dataset.label=columns[i];
          td.innerHTML=html;
          return td;
        };
        const toggle=cell(0,'<button class="orderRef" aria-expanded="false">'+esc(o.id)+'</button>').firstChild;
        cell(1,esc(o.name));
        cell(2,esc(o.phone));
        cell(3,esc(new Date(o.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}))+'<small>'+esc(o.slot)+' · '+esc(o.mode)+'</small>');
        cell(4,'<b>'+price(o.total)+'</b><small>'+esc(o.payment)+'</small>');
        const select=cell(5,'<select aria-label="Status for '+esc(o.id)+'">'+D.states.map(s=>'<option value="'+esc(s)+'">'+esc(label(s))+'</option>').join('')+'</select>').firstChild;
        select.value=o.status;
        const action=cell(6,'<button class="orderUpdate"></button>').firstChild;
        const detail=body.insertRow();
        detail.hidden=true;
        const full=detail.insertCell();full.colSpan=7;
        const editor=editors[n];editor.open=true;full.append(editor);
        toggle.onclick=()=>{detail.hidden=!detail.hidden;toggle.setAttribute('aria-expanded',String(!detail.hidden));editor.open=true};
        function refreshAction(){
          const changed=select.value!==o.status;
          action.disabled=!changed&&D.states.slice(7).includes(o.status);
          action.textContent=changed?'Save status':action.disabled?label(o.status):'Mark '+completed.toLowerCase();
          row.classList.toggle('finished',o.status===D.states[7]);
        }
        refreshAction();
        select.onchange=refreshAction;
        action.onclick=async()=>{
          const status=select.value!==o.status?select.value:D.states[7];
          action.disabled=select.disabled=true;
          try{
            await api("save",{kind:"order",id:o.id,value:{status}});
            o.status=status;
            select.value=status;
            editor.querySelector('[data-key="status"] select').value=status;
            editor.querySelector("summary").textContent=[o.date,o.slot,o.id,o.name,status].join(" · ");
            const pre=editor.querySelector('pre');
            if(pre)pre.textContent=JSON.stringify({...o,digest:undefined,token:undefined},null,2);
            draw();
            notice(o.id+" · "+label(status));
          }finally{select.disabled=false;refreshAction()}
        };
      });
      if(!items.length)work.innerHTML='<p class="panel">No matching orders. Try clearing the filters.</p>';
    }
    if(section==="Settings"){
      work.insertAdjacentHTML("afterbegin",'<div class="panel"><h3>Homepage logo</h3>Choose a PNG or JPEG to display unchanged in this browser. <input id="originalLogo" type="file" accept="image/png,image/jpeg"></div>');
      $("#originalLogo").onchange=async e=>{
        const file=e.target.files[0];
        if(!file)return;
        if(!["image/png","image/jpeg"].includes(file.type)||file.size>2000000)return notice("Choose a PNG or JPEG under 2 MB");
        const reader=new FileReader();
        reader.onload=async()=>{
          const image=new Image();image.src=reader.result;await image.decode();
          await api("save",{kind:"config",id:"main",value:{...admin.config,logo:reader.result}});
          location.reload();
        };
        reader.readAsDataURL(file);
      };
    }
    if ($("#upload"))
      $("#upload").onchange = async (e) => {
        let f = new FormData();
        f.append("image", e.target.files[0]);
        $("output").textContent = (await api("upload", f)).url;
      };
  }
  $("#find").oninput = draw;
  draw();
}
document.onclick = async (e) => {
  let b = e.target.closest("[data-action]");
  if (!b) return;
  let [a, i, id] = b.dataset.action.split(":");
  switch (a) {
    case "lang":
      localStorage.ta = ta ? "0" : "1";
      location.reload();
      break;
    case "menu":
    case "cakes":
      popup(
        '<div class="menu">' +
          list(a === "menu" ? [...menu, ...occlinks] : [menu[1], ...occlinks]) +
          "</div>",
      );
      break;
    case "search":
      popup(
        '<form action="/cakes">' +
          field("q", search) +
          submit(search) +
          "</form>",
      );
      break;
    case "slide":
      slide = +i;
      hero();
      break;
    case "reset":
      location.href = "/cakes";
      break;
    case "zoom":
      popup(img(current.images[i || 0], current.name, "photo"));
      break;
    case "more":
    case "less":
    case "remove":
      if (a === "remove") cart.splice(i, 1);
      else
        cart[i].qty = Math.max(
          1,
          Math.min(20, cart[i].qty + (a === "more" ? 1 : -1)),
        );
      persist();
      shopping();
      break;
    case "accept":
    case "review":
      await api(a, { ...auth, review: $("[name=review]")?.value });
      show(auth);
      break;
    case "pay":
      payment();
      break;
    case "logout":
      await api(a, {});
      location.reload();
      break;
    case "print":
      print();
      break;
    case "save":
    case "refund":
      if (a === "refund" && !confirm("Refund full payment?")) return;
      await api(a, {
        kind: i,
        id,
        value: Object.fromEntries(
          [...b.parentNode.querySelectorAll("[data-key]")].map((l) => {
            let v = l.firstElementChild.value;
            return [
              l.dataset.key,
              l.dataset.type === "string" ? v : JSON.parse(v),
            ];
          }),
        ),
      });
      location.reload();
      break;
    case "csv": {
      let keys = "id date slot mode method status payment total".split(" "),
        csv = [
          keys.join(","),
          ...(admin.visibleOrders || admin.orders).map((o) =>
            keys
              .map(
                (k) =>
                  '"' +
                  String(o[k])
                    .replace(/^[=+@-]/, "'$&")
                    .replaceAll('"', '""') +
                  '"',
              )
              .join(","),
          ),
        ].join("\n");
      let l = document.createElement("a");
      l.download = "orders.csv";
      l.href = URL.createObjectURL(new Blob([csv]));
      l.click();
      break;
    }
  }
};
modal.addEventListener("click", (e) => {
  if (e.target.closest("a")) modal.close();
});
api().then((data) => {
  D = data;
  C = D.config;
  P = D.products;
  header();
  footer();
  (
    ({
      "/": landing,
      "/cakes": catalog,
      "/custom": dream,
      "/cart": shopping,
      "/checkout": shopping,
      "/track": tracking,
      "/admin": dashboard,
    })[path] || (path.startsWith("/cake/") ? detail : landing)
  )();
  if (location.hash)
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
});
