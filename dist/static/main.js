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
  search = t("Search", "தேடல்"),
  basket = t("Cart", "கூடை"),
  checkout = t("Checkout", "வாங்குங்கள்"),
  namePhone =
    field("name", t("Your name", "பெயர்")) +
    field("phone", t("Mobile number", "கைபேசி எண்"), "tel"),
  dateField = field("date", t("Pickup date", "பெறும் தேதி"), "date");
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
    ["/faq", "FAQ"],
    ["/#contact", t("Contact", "தொடர்பு")],
  ];
// Demo history is local to this browser. The on-screen OTP is not real authentication.
function myOrders() {
  const mobile = sessionStorage.demoMobile;
  if (!mobile) return customerLogin();
  const { orders = [], quotes = [] } = JSON.parse(localStorage.bakeryDemo || "{}");
  const matchesMobile = o => {
    const number = String(o.customerMobile || o.phone || o.details?.phone || "").replace(/[\s()-]/g, "");
    return [mobile, "+91"+mobile, "91"+mobile, "0"+mobile].includes(number);
  };
  const mine = orders.filter(matchesMobile).sort((a,b) => b.created.localeCompare(a.created));
  const date = value => new Date(value+"T00:00:00").toLocaleDateString(
    t("en-IN","ta-IN"), {day:"numeric",month:"short",year:"numeric"});
  const row = (label,value) => '<div class="historyRow"><span>'+label+'</span><b>'+esc(value)+'</b></div>';
  const cards = mine.map(o => {
    const items = o.lines.map(l =>
      '<li>'+row(esc(l.qty+" × "+l.name),price(l.amount))+
      '<small>'+esc([l.variant,l.shape,l.message].filter(Boolean).join(" · "))+'</small></li>'
    ).join("");
    return '<details><summary><span class="historyState">'+esc(stateLabel(o.status))+'</span><b>'+
      esc(o.id)+'</b><small>'+esc(date(o.created))+' · '+price(o.total)+'</small><span class="historyLink">'+
      t("Order details","ஆர்டர் விவரங்கள்")+'</span></summary><div class="historyBody"><ul>'+items+'</ul>'+
      row(t("Customer","வாடிக்கையாளர்"),o.name)+
      row(t("Pickup date","பெறும் தேதி"),date(o.date))+
      (o.instructions ? row(t("Instructions","குறிப்புகள்"),o.instructions) : "")+
      (o.discount ? row(t("Discount","தள்ளுபடி"),"−"+price(o.discount)) : "")+
      (o.tax ? row(t("Tax","வரி"),price(o.tax)) : "")+
      row(t("Payment","கட்டணம்"),[o.method,o.payment].filter(Boolean).join(" · "))+
      row(t("Total","மொத்தம்"),price(o.total))+'</div></details>';
  }).join("");
  const requests=quotes.filter(q=>q.status!=="Converted" && matchesMobile(q));
  const quotesHtml=requests.map(q=>`
    <details><summary><span class="historyState">${esc(q.status)}</span><b>${esc(q.id)}</b>
    <small>${esc(requestTitle(q.details))} · ${q.price?price(q.price):t("Awaiting quote","விலை காத்திருக்கிறது")}</small></summary>
    <div class="historyBody">${row(t("Pickup date","பெறும் தேதி"),date(q.details.needed.slice(0,10)))}
    <p>${esc(q.proposal)}</p>${q.status==="Quoted"?'<button class="btn" data-quote="'+esc(q.id)+'">'+t("Accept quotation","ஏற்கவும்")+'</button>':""}</div></details>`).join("");
  popup('<div class="history">'+btn("customer","← "+t("My account","என் கணக்கு"))+
    '<h2>'+t("My Orders","என் ஆர்டர்கள்")+'</h2><p>'+
    t("Demo orders saved in this browser","இந்த உலாவியில் சேமிக்கப்பட்ட மாதிரி ஆர்டர்கள்")+
    '</p>'+(quotesHtml?'<h3>'+t('Custom cake requests','விருப்ப கேக்')+'</h3>'+quotesHtml:'')+(cards || (quotesHtml?'': '<p>'+t("No orders yet for this number.","இந்த எண்ணுக்கு ஆர்டர்கள் இல்லை.")+'</p>'+
    link("/cakes",all,"btn")))+'</div>');
  modal.querySelectorAll("[data-quote]").forEach(button=>button.onclick=async()=>{
    const q=requests.find(q=>q.id===button.dataset.quote);
    try{
      await api("accept",{ref:q.id,token:q.token,price:q.price,proposal:q.proposal});
      myOrders();
    }catch(err){notice(err.message)}
  });
  modal.scrollTop = 0;
}
window.addEventListener("storage", e => {
  if (e.key !== "bakeryDemo" || !modal.open || !modal.querySelector(".history")) return;
  const expanded = [...modal.querySelectorAll("details[open] summary b")].map(el=>el.textContent);
  const top = modal.scrollTop;
  myOrders();
  modal.querySelectorAll("details").forEach(el=>el.open=expanded.includes(el.querySelector("summary b").textContent));
  modal.scrollTop = top;
});

function customerButton() {
  const bar = $(".demoBar");
  if (!bar || path === "/admin") return;
  bar.querySelector(".customerLogin")?.remove();
  bar.insertAdjacentHTML("beforeend", btn("customer",
    sessionStorage.demoMobile ? t("My account", "என் கணக்கு") : t("Log in", "உள்நுழைய"), "customerLogin"));
}
function customerLogin() {
  const mobile = sessionStorage.demoMobile;
  const phone = $('main input[name="phone"]');
  function finish(number) {
    if (number) sessionStorage.demoMobile = number;
    else {
      sessionStorage.removeItem("demoMobile");
      sessionStorage.removeItem("receipt");
      if (path === "/track") location.replace("/");
    }
    if (phone && (number || phone.value === mobile)) phone.value = number;
    modal.close();
    customerButton();
    notice(number ? t("Signed in", "உள்நுழைந்தீர்கள்") : t("Signed out", "வெளியேறினீர்கள்"));
  }
  if (mobile) {
    popup('<div class="customerPanel"><h2>' + t("My account", "என் கணக்கு") +
      '</h2><p>+91 ' + esc(mobile) + '</p>' + btn("history", t("My Orders", "என் ஆர்டர்கள்"), "btn") + btn("signout", t("Log out", "வெளியேறு"), "btn") + '</div>');
    modal.querySelector('[data-action="signout"]').onclick = () => finish("");
    return;
  }
  const title = '<form class="customerPanel"><h2>' + t("Customer login", "வாடிக்கையாளர் உள்நுழைவு") + '</h2>';
  popup(title + '<p>' + t("Demo only. Use a fictional number. No SMS will be sent.", "மாதிரி மட்டும். கற்பனை எண்ணைப் பயன்படுத்தவும். SMS அனுப்பப்படாது.") +
    '</p><label>' + t("Mobile number (+91)", "கைபேசி எண் (+91)") +
    '<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="9876543210" required></label>' +
    submit(t("Get test OTP", "சோதனை OTP பெறுக")) + '</form>');
  modal.querySelector("form").onsubmit = e => {
    e.preventDefault();
    const number = e.target.elements.mobile.value;
    function challenge() {
      const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
      const expires = Date.now() + 120000;
      popup(title + '<p>+91 ' + esc(number) + '</p><p class="testCode">' +
        t("Test OTP", "சோதனை OTP") + ' <strong>' + code + '</strong><br>' +
        t("Valid for 2 minutes", "2 நிமிடங்களுக்கு செல்லுபடியாகும்") + '</p><label>' +
        t("Enter OTP", "OTP உள்ளிடவும்") +
        '<input name="otp" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></label>' +
        '<span role="status"></span>' + submit(t("Verify & log in", "சரிபார்த்து உள்நுழையவும்")) +
        btn("newCode", t("Get a new OTP", "புதிய OTP பெறுக")) + '</form>');
      const form = modal.querySelector("form");
      form.elements.otp.focus();
      form.querySelector('[data-action="newCode"]').onclick = challenge;
      form.onsubmit = event => {
        event.preventDefault();
        const error = form.querySelector('[role="status"]');
        if (Date.now() >= expires) error.textContent = t("OTP expired. Get a new code.", "OTP காலாவதியானது. புதிய OTP பெறவும்.");
        else if (form.elements.otp.value !== code) error.textContent = t("Incorrect OTP. Try again.", "தவறான OTP. மீண்டும் முயற்சிக்கவும்.");
        else { form.remove(); finish(number); }
      };
    }
    challenge();
  };
}

function header() {
  document.title = storeName()+" · "+(C.location || "Aranthangi");
  customerButton();
  $("header").classList.toggle("homeHeader",path==="/");
  $("header").innerHTML =
    btn("menu", icon("menu") + "<span hidden>Menu</span>", "mobile") +
    link(
      "/",
      img(C.logo || "/static/sundaram_logo.jpg", storeName()+" logo") +
        brandText(),
      "brand",
    ) +
    "<nav>" +
    list(menu.slice(0, 1)) +
    btn(
      "cakes",
      all + ' <span style="font-size:12px">⌄</span>',
      path == "/cakes" ? "active" : "",
    ) +
    list(menu.slice(2)) +
    '</nav><div class="tools">' +
    btn("search", icon("search")) +
    btn("lang", t("தமிழ்", "English")) +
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
    '<div id="contact"><h3>' + esc(storeName()) + '</h3>' +
    esc(C.contact).replaceAll("\n","<br>") +
    (C.hours ? "<br>"+esc(C.hours) : "") +
    (C.phone ? "<br>"+link("tel:"+C.phone.replace(/[^+0-9]/g,""),esc(C.phone)) : "") +
    (C.email ? "<br>"+link("mailto:"+C.email,esc(C.email)) : "") +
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
    "</div>";
  if (/^\d{10,15}$/.test(C.whatsapp))
    $("footer").innerHTML += link(
      "https://wa.me/" +
        C.whatsapp +
        "?text=" +
        encodeURIComponent(
          "Hello "+storeName()+", I have a " +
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
        "உறுதியானது",
        "பெறத் தயார்",
        "பெற்றுக்கொள்ளப்பட்டது",
        "ரத்து செய்யப்பட்டது",
      ][D.states.indexOf(s)] || s
    : s;
const originalPaths = new Map(sample.products.map(p => [
  p.id, "/cake/" + p.id + "-" + p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
]));
const slug = (p) => originalPaths.get(p.id) || "/cakes?cake=" + encodeURIComponent(p.id),
  start = (p) => Math.min(...Object.values(p.prices));
function cards(a) {
  return (
    '<div class="grid">' +
    a
      .map(
        (p) =>
          '<article class="card">' +
          link(slug(p), img(p.images[0], p.name) + (p.available ? "" : '<span class="soldBadge">' + t("Sold out","விற்றுத் தீர்ந்தது") + "</span>"), "cakeImage") +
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
          (p.available ? link(slug(p) + "#options", t("Customize", "வடிவமை"), "btn") : "") +
          "</p></div></article>",
      )
      .join("") +
    "</div>"
  );
}
function hero() {
  let titles = [
    "Life Is <em>Sweeter</em><br>with "+esc(storeName()),
    "Birthday <em>Wishes</em><br>in Every Slice",
    "Design Your<br><em>Dream Cake</em>",
  ];
  $(".hero").innerHTML =
    img(
      bannerImage(slide),
      storeName()+" celebration cake",
    ) +
    '<div><div class="eyebrow">' +
    icon("pin") +
    esc(C.location && C.location !== "Aranthangi, Tamil Nadu" ? C.location : t("Aranthangi, Tamil Nadu", "அறந்தாங்கி, தமிழ்நாடு")) +
    "</div><h1>" +
    t(
      titles[slide],
      [
        (C.bakeryName && C.bakeryName!=="Sundaram Bakery" ? esc(storeName())+" உடன்" : "சுந்தரம் பேக்கரியுடன்")+"<br>இனிமையான வாழ்க்கை",
        "பிறந்தநாள் கேக்குகள்",
        "உங்கள் கனவு கேக்",
      ][slide],
    ) +
    "</h1><p>" +
    t(
      "Discover delicious cakes for birthdays, anniversaries and every special moment. Order your favourite cake in "+esc((C.location || "Aranthangi").split(",")[0])+".",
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
          "At "+esc(storeName())+" in "+esc((C.location || "Aranthangi").split(",")[0])+", choose a cake for a family birthday, a wedding or a small moment worth celebrating. Add a personal message and schedule pickup online.",
          "எங்கள் பேக்கரியில் உங்கள் கொண்டாட்டத்திற்கான கேக்கைத் தேர்வு செய்யுங்கள்.",
        ) +
        "</p>" +
        link("/custom", t("Customize Your Cake", "விருப்ப கேக்"), "btn") +
        '</div><div class="grid">' +
        C.gallery.map((u) => img(u, "Celebration", "photo")).join("") +
        "</div>" +
        D.reviews
          .map((r) => "<blockquote>" + esc(r) + "</blockquote>")
          .join(""),
    );
  hero();
}
function faqPage() {
  document.title = "FAQ · " + storeName();
  const questions = ta && Object.keys(C.tamilFAQ).length ? C.tamilFAQ : C.faq;
  const policies = ta && Object.keys(C.tamilPolicies).length ? C.tamilPolicies : C.policies;
  const entries = {...questions, ...policies};
  main.innerHTML = wrap('<section class="faqPage"><h1>' +
    t("Frequently Asked Questions", "அடிக்கடி கேட்கப்படும் கேள்விகள்") +
    "</h1>" + faq(entries) + "</section>");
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
        ...Array.from(new Set(P.flatMap(p => Object.keys(p.prices).map(k => k.split(" · ")[0]))))
          .sort((a,b) => parseFloat(a)-parseFloat(b)),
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
    (p) => p.id === (params.get("cake") || path.split("/")[2]?.split("-")[0]),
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
  f.date.required = false;
  f.oninput = async (e) => {
    $(".price").textContent = price(p.prices[f.variant.value] * f.qty.value);
    if (e?.target === f.date) {
      let a = await api("calculate", {
        date: f.date.value,
        cart: [{ ...formData(f), id: p.id, qty: 1 }],
      });
      f.date.setCustomValidity(f.date.value && !a.available ? t("Choose another pickup date", "வேறு தேதியைத் தேர்ந்தெடுக்கவும்") : "");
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
          field("instructions", t("Instructions", "குறிப்புகள்"), "text", false) +
          "</div>"
        : "") +
      "<p><strong>" + t("Store pickup", "கடையில் நேரில் பெறுதல்") + "</strong></p>" +
      (buy
        ? '<div class="form">' +
          dateField +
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
  if (buy) f.date.value = pref.date || cart.at(-1).date || "";
  async function refresh() {
    let n = ++seq;
    if (buy)
      f.method.innerHTML = options([
        "Cash",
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
        ["subtotal", "tax", "total"]
          .map(
            (k, i) =>
              '<div class="between">' +
              t(
                ["Subtotal", "Tax", "Total"],
                ["தொகை", "வரி", "மொத்தம்"],
              )[i] +
              "<b>" +
              price(a[k]) +
              "</b></div>",
          )
          .join("") +
        "</div>";
      if (buy) {
        f.date.setCustomValidity(f.date.value && !a.available
          ? t("Choose another pickup date", "வேறு தேதியைத் தேர்ந்தெடுக்கவும்") : "");
        if (f.date.value && !a.available) notice("Choose another date");
      }
    } catch (e) {
      if (n === seq) $("#summary").textContent = e.message;
    }
  }
  f.oninput = (e) => {
    if (e.target === f.date) refresh();
  };
  refresh();
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!summary) return refresh();
    const d = formData(f);
    sessionStorage.pref = JSON.stringify({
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
  const choice = (key,label,values) => `<div><label>${label}
    <select required name="${key}"><option value="">${t("Choose…","தேர்வு செய்க")}</option>
    ${values.map(([en,taLabel])=>'<option value="'+esc(en)+'">'+esc(t(en,taLabel))+'</option>').join("")}
    <option value="other">${t("Other","மற்றவை")}</option></select></label>
    <input hidden disabled required pattern=".*\\S.*" aria-label="${label}" placeholder="${t("Please specify","விவரிக்கவும்")}"></div>`;
  main.innerHTML=wrap(`<div class="dream">
    <h2>${t("Design your dream cake","உங்கள் கனவு கேக்கை வடிவமைக்கவும்")}</h2>
    <p>${t("Share your ideas for a pickup quote. No payment is due now.","உங்கள் விருப்பங்களைத் தெரிவிக்கவும். இப்போது பணம் செலுத்த வேண்டாம்.")}</p>
    <form><section><h3>${t("Cake details","கேக் விவரங்கள்")}</h3><div class="dreamGrid">
    ${choice("occasion",t("Occasion","நிகழ்ச்சி"),[["Birthday","பிறந்தநாள்"],["Anniversary","திருமண நாள்"],["Wedding","திருமணம்"],["Engagement","நிச்சயதார்த்தம்"],["Baby shower","வளைகாப்பு"],["Graduation","பட்டமளிப்பு"]])}
    ${choice("flavour",t("Flavour","சுவை"),[["Chocolate","சாக்லேட்"],["Vanilla","வெண்ணிலா"],["Black Forest","பிளாக் ஃபாரஸ்ட்"],["Butterscotch","பட்டர்ஸ்காட்ச்"],["Red Velvet","ரெட் வெல்வெட்"],["Strawberry","ஸ்ட்ராபெரி"],["Pineapple","அன்னாசி"],["Mango","மாம்பழம்"],["Rasmalai","ரஸ்மலாய்"]])}
    ${choice("weight",t("Weight","எடை"),[0.5,1,1.5,2,2.5,3,4,5].map(n=>[n+" kg",n+" கிலோ"]))}
    ${choice("shape",t("Shape","வடிவம்"),[["Round","வட்டம்"],["Square","சதுரம்"],["Heart","இதயம்"],["Rectangle","செவ்வகம்"],["Number","எண்"],["Letter","எழுத்து"]])}
    ${select("egg",t("Preference","வகை"),["Egg","Eggless"])}
    ${field("colour",t("Colour","நிறம்"))}
    </div>${field("message",t("Message on cake (optional)","கேக் செய்தி (விருப்பம்)"),"text",false)}
    </section><section class="inspiration"><h3>${t("Reference photo","மாதிரிப் படம்")}</h3>
    <p>${t("Optional · JPG, PNG or WebP under 4 MB","விருப்பம் · 4 MB க்குக் குறைவான JPG, PNG அல்லது WebP")}</p>
    <label class="dreamUpload"><img hidden alt="${t("Your cake preview","கேக் முன்னோட்டம்")}">
    <span>${t("＋ Choose photo","＋ படம் தேர்வு செய்க")}</span>
    <input name="image" type="file" accept="image/jpeg,image/png,image/webp"></label>
    <button type="button" hidden class="clearPhoto">${t("Remove photo","படத்தை நீக்கு")}</button>
    <small role="status"></small></section>
    <section class="dreamContact"><h3>${t("Contact and pickup","தொடர்பு மற்றும் பெறுதல்")}</h3>
    <div class="dreamGrid">${namePhone}${field("needed",t("Pickup date","பெறும் தேதி"),"date")}
    ${field("budget",t("Budget in ₹ (optional)","பட்ஜெட் ₹ (விருப்பம்)"),"number",false)}</div>
    ${submit(t("Request quote","விலை கேட்க"))}</section></form></div>`);
  const form=$(".dream form"), file=form.elements.image, preview=$(".dreamUpload img"),
    clear=$(".clearPhoto"), hint=$(".dreamUpload span"), error=$(".dream small"), send=form.querySelector(".btn");
  form.elements.needed.min=day(0);
  form.elements.budget.min=0;
  for(const select of form.querySelectorAll("select")){
    const extra=select.closest("label").nextElementSibling;
    if(!extra?.matches("input"))continue;
    select.onchange=()=>{
      extra.disabled=extra.hidden=select.value!=="other";
      if(!extra.hidden)extra.focus();
    };
  }
  function resetPhoto(){
    if(preview.src)URL.revokeObjectURL(preview.src);
    preview.removeAttribute("src");
    clear.hidden=preview.hidden=true;
    file.value="";
    error.textContent="";
    hint.textContent=t("＋ Choose photo","＋ படம் தேர்வு செய்க");
  }
  clear.onclick=resetPhoto;
  file.onchange=async()=>{
    const image=file.files[0];
    if(!image)return;
    if(preview.src)URL.revokeObjectURL(preview.src);
    file.disabled=send.disabled=true;
    clear.hidden=true;
    try{
      if(!["image/jpeg","image/png","image/webp"].includes(image.type)||image.size>=4000000)throw Error();
      preview.src=URL.createObjectURL(image);
      await preview.decode();
      clear.hidden=preview.hidden=false;
      hint.textContent=t("Change photo","படத்தை மாற்று");
      error.textContent="";
    }catch{
      resetPhoto();
      error.textContent=t("Choose a valid JPG, PNG or WebP under 4 MB.","4 MB க்குக் குறைவான சரியான படத்தைத் தேர்வு செய்க.");
    }finally{file.disabled=send.disabled=false}
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(send.disabled)return;
    const data=new FormData(form);
    for(const select of form.querySelectorAll("select")){
      if(select.value==="other")data.set(select.name,select.closest("label").nextElementSibling.value.trim());
    }
    send.disabled=true;
    try{saved(await api("quote",data))}
    catch(err){notice(err.name==="QuotaExceededError"?"Storage full. Try a smaller photo.":err.message)}
    finally{send.disabled=false}
  };
}
async function confirmation() {
  main.innerHTML = wrap('<div id="receipt" class="panel"></div>');
  try {
    if (sessionStorage.receipt) return await show(JSON.parse(sessionStorage.receipt));
  } catch {
    // The demo data may have been cleared in a different tab.
  }
  $("#receipt").textContent = t("No recent order found.", "சமீபத்திய ஆர்டர் இல்லை.");
}
async function show(a) {
  const o = await api("track", a);
  auth = o.status === "Quoted" ? {...a,price:o.price,proposal:o.proposal} : a;
  $("#receipt").innerHTML =
    "<h2>" + (o.lines
      ? t("Order received", "ஆர்டர் பெறப்பட்டது")
      : t("Request received", "கோரிக்கை பெறப்பட்டது")) +
    "</h2><h3>" + esc(o.id) + " · " + esc(stateLabel(o.status)) + "</h3>" +
    (o.lines
      ? o.lines
          .map((l) => esc(l.qty + " × " + l.name + " " + (l.variant || "")))
          .join("<br>") +
        "<p>" +
        esc(
          [
            o.mode === "Pickup" ? t("Store pickup", "கடையில் நேரில் பெறுதல்") : o.mode,
            o.address,
            o.date,
            o.method,
            o.payment,
            price(o.total),
          ].filter(Boolean).join(" · "),
        ) +
        "</p>" +
        (o.method === "Online" &&
        o.payment === "Pending" &&
        o.status !== "Cancelled"
          ? btn("pay", "Pay with Razorpay · Test", "btn")
          : "")
      : "<p>" +
        esc(requestTitle(o.details)) +
        " · " +
        esc(o.details.needed.slice(0,10)) +
        "</p>" +
        esc(o.proposal) +
        (o.price ? " " + price(o.price) : "") +
        (o.status === "Quoted" ? btn("accept", "Accept quote", "btn") : ""));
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
    name: storeName(),
    handler: async (r) => {
      await api("verify", { ...auth, ...r });
      show(auth);
    },
  }).open();
}
const storeName = () => C.bakeryName || "Sundaram Bakery";
const bannerDefaults = () => [sample.config.hero, P[16]?.images[0] || "/static/17.webp", P[17]?.images[0] || "/static/18.webp"];
const bannerImage = i => (i === 0 ? C.hero : C["banner"+i]) || bannerDefaults()[i];
function brandText(){
  const parts = storeName().split(/\s+/);
  const last = parts.length > 1 ? parts.pop() : "";
  return "<span>"+esc(parts.join(" "))+(last ? "<small>"+esc(last.toUpperCase())+"</small>" : "")+"</span>";
}
function storeSettings(work){
  $(".adminHeading .row").innerHTML=link("/", "View storefront ↗", "storeLink");
  const c=admin.config;
  const draft={...c};
  const inputs=(key,label,attrs="",value=c[key])=>
    `<label>${label}<input name="${key}" value="${esc(value)}" ${attrs}></label>`;
  const fields=["logo","hero","banner1","banner2"];
  const defaults=[sample.config.logo || "/static/sundaram_logo.jpg", ...bannerDefaults()];
  const imageControl=(i,title)=>`<div class="assetBox" data-key="${fields[i]}">
    <img alt="${title} preview" src="${esc(draft[fields[i]] || defaults[i])}">
    <div><b>${title}</b><div class="assetActions">
    <label class="storeUpload">Upload ${i?"image":"logo"}<input type="file" aria-label="Upload ${title}" accept="image/jpeg,image/png,image/webp"></label>
    <button type="button">Reset</button></div></div></div>`;
  const collections={links:"Social links",faq:"FAQs",policies:"Store policies",tamilFAQ:"Tamil FAQs",tamilPolicies:"Tamil policies"};
  work.innerHTML=`<form class="storeForm">
    <section><h3>Bakery details</h3><p>Help customers find your store and get in touch.</p>
    <div class="cakePair">${inputs("bakeryName","Bakery name",'required maxlength="45"',storeName())}
    ${inputs("location","Town and state",'required maxlength="70"',c.location || "Aranthangi, Tamil Nadu")}</div>
    <label>Pickup address<textarea name="contact" rows="2" required>${esc(c.contact)}</textarea></label>
    <div class="cakePair">${inputs("phone","Phone number",'type="tel" placeholder="+91 98765 43210"')}
    ${inputs("whatsapp","WhatsApp with country code",'type="tel" placeholder="91 98765 43210"')}
    ${inputs("email","Email address",'type="email" placeholder="hello@example.com"')}
    ${inputs("hours","Opening hours",'placeholder="Mon – Sat, 9 am – 8 pm"')}</div></section>
    <section><h3>Bakery logo</h3><p>Use a square image for the header. PNG supports a transparent background.</p>
    ${imageControl(0,"Store logo")}</section>
    <section><h3>Homepage banners</h3><p>Choose a photo for each slide. Wide images with the cake on the right work best.</p>
    <div class="bannerGrid">${["1 · Welcome","2 · Birthday cakes","3 · Custom cakes"].map((title,i)=>imageControl(i+1,title)).join("")}</div>
    <small>Logo and banners accept JPG, PNG or WebP under 4 MB each. Reset restores the default image.</small></section>
    <section><h3>Storefront messages</h3><p>Shown above the featured cakes.</p>
    <div class="cakePair">${inputs("offer","Special offer")}${inputs("tamilOffer","Offer in Tamil")}</div></section>
    <details><summary>Pickup and tax</summary><div class="cakePair">
    ${inputs("cutoff","Same-day cutoff (IST)",'type="time" required')}
    ${inputs("tax","Tax (%)",'type="number" min="0" max="100" step="0.01" required')}
    ${inputs("capacity","Capacity per preparation window",'type="number" min="1" required')}
    ${inputs("slots","Preparation windows (HH:MM)",'required',c.slots.join(", "))}</div>
    ${inputs("holidays","Closed dates (YYYY-MM-DD)",'placeholder="Separate dates with commas"',c.holidays.join(", "))}
    <small>Separate times and dates with commas. Windows determine daily capacity. Customers choose a date only.</small></details>
    ${Object.entries(collections).map(([key,title])=>`<details data-list="${key}"><summary>${title}</summary><button type="button" class="addEntry">+ Add entry</button></details>`).join("")}
    <div class="storeSave"><span role="status">Demo changes apply only in this browser.</span>
    <button type="button" class="discard">Discard</button><button class="btn" type="submit">Save changes</button></div>
    </form>`;
  const form=work.querySelector("form"), status=form.querySelector("[role=status]"),save=form.querySelector("[type=submit]");
  let busy=0;
  form.oninput=()=>{form.classList.add("changed");status.textContent="Unsaved changes"};
  form.querySelector(".discard").onclick=()=>storeSettings(work);
  for(const group of form.querySelectorAll("[data-list]")){
    const key=group.dataset.list,add=group.querySelector("button");
    function entry(name="",value=""){
      const row=document.createElement("div");
      row.className="settingEntry";
      row.innerHTML=inputs("entry",key==="links"?"Label":"Heading","required",name)+
        (key==="links"?inputs("url","Link",'type="url" required pattern="https://.+" placeholder="https://"',value):
          '<label>Text<textarea required>'+esc(value)+'</textarea></label>')+
        '<button type="button">Remove</button>';
      row.querySelector("button").onclick=()=>{row.remove();form.oninput()};
      add.before(row);
    }
    Object.entries(c[key]||{}).forEach(pair=>entry(...pair));
    add.onclick=()=>{entry();form.oninput()};
  }
  for(const box of form.querySelectorAll(".assetBox")){
    const key=box.dataset.key, file=box.querySelector("input"), preview=box.querySelector("img"), reset=box.querySelector("button");
    reset.onclick=()=>{draft[key]=key==="hero"?sample.config.hero:"";preview.src=defaults[fields.indexOf(key)];form.oninput()};
    file.onchange=async()=>{
      const image=file.files[0];
      if(!image)return;
      busy++;save.disabled=file.disabled=reset.disabled=true;
      try{
        if(!["image/jpeg","image/png","image/webp"].includes(image.type))throw Error("Choose a JPG, PNG or WebP image.");
        draft[key]=await photo(image,key==="logo"?650:1600);
        preview.src=draft[key];
        status.textContent="Preview updated. Save to apply.";
      }catch(err){status.textContent=err.name==="EncodingError"?"Cannot read this image. Try a different file.":err.message}
      finally{file.value="";file.disabled=reset.disabled=false;save.disabled=!!(--busy)}
    };
  }
  form.addEventListener("invalid",e=>{const panel=e.target.closest("details");if(panel)panel.open=true},true);
  form.onsubmit=async e=>{
    e.preventDefault();
    if(busy)return;
    const data=new FormData(form),read=k=>data.get(k).trim(),split=k=>read(k).split(",").map(v=>v.trim()).filter(Boolean);
    const value={...draft,capacity:Number(read("capacity")),tax:Number(read("tax")),slots:[...new Set(split("slots"))].sort(),holidays:split("holidays")};
    for(const k of ["bakeryName","location","contact","phone","whatsapp","email","hours","offer","tamilOffer","cutoff"])value[k]=read(k);
    if(!value.bakeryName||!value.location||!value.contact)return status.textContent="Enter the bakery name, town and address.";
    value.whatsapp=value.whatsapp.replace(/[+ ()-]/g,"");
    if(value.whatsapp&&!/^\d{10,15}$/.test(value.whatsapp))return status.textContent="Check the WhatsApp number and country code.";
    if(!value.slots.length||value.slots.some(v=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)))return status.textContent="Enter preparation times like 10:00, 14:00.";
    if(value.holidays.some(v=>!/^\d{4}-\d\d-\d\d$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))return status.textContent="Check closed dates. Use YYYY-MM-DD.";
    for(const group of form.querySelectorAll("[data-list]")){
      const entries=Array.from(group.querySelectorAll(".settingEntry"),row=>Array.from(row.querySelectorAll("input,textarea"),el=>el.value.trim()));
      const key=group.dataset.list;
      value[key]=Object.fromEntries(entries);
      if(Object.keys(value[key]).length!==entries.length||entries.some(pair=>pair.includes(""))){group.open=true;status.textContent="Use distinct headings and fill both fields in "+collections[key];return}
    }
    save.disabled=true;
    try{
      await api("save",{kind:"config",value});
      C=admin.config=value;
      header();footer();
      form.classList.remove("changed");status.textContent="Saved in this browser.";notice("Settings saved in this browser");
    }catch(err){status.textContent=err.name==="QuotaExceededError"?"Storage full. Try smaller images. Changes were not saved.":err.message}
    finally{save.disabled=false}
  };
}

function cakeManager(work, searchBox) {
  const add = document.createElement("button");
  add.className="btn cakeAdd";
  add.textContent="+ Add cake";
  $(".adminHeading .row").replaceWith(add);
  add.onclick=()=>edit();
  searchBox.placeholder="Search by cake name, category or code";
  searchBox.setAttribute("aria-label",searchBox.placeholder);
  function listCakes(){
    const term=searchBox.value.trim().toLowerCase();
    const cakes=admin.products.filter(p=>[p.name,p.tamilName,p.category,p.id].join(" ").toLowerCase().includes(term));
    work.innerHTML='<div class="cakeCount">'+cakes.length+' cakes · Changes are saved in this browser</div>'+
      cakes.map(p=>'<article class="cakeRow">'+img(p.images[0],p.name)+
      '<div><strong>'+esc(p.name)+'</strong><small>'+esc(p.category)+' · '+esc(p.id)+'</small></div>'+
      '<div><small>From</small><b>'+price(start(p))+'</b></div>'+
      '<div><button type="button" class="stockSwitch" role="switch" aria-label="Available to order: '+esc(p.name)+'"></button>'+
      (p.archived?'<small>Hidden from store</small>':'')+'</div>'+
      '<button class="editCake" type="button" aria-label="Edit '+esc(p.name)+'">Edit</button></article>').join("")+
      (cakes.length?'':'<p>No matching cakes. Try a different name or add a cake.</p>');
    work.querySelectorAll(".cakeRow").forEach((row,i)=>{
      const cake=cakes[i], toggle=row.querySelector(".stockSwitch");
      row.querySelector(".editCake").onclick=()=>edit(cake);
      function renderStock(){
        toggle.setAttribute("aria-checked",String(cake.available));
        toggle.textContent=cake.available?"Available":"Sold Out";
        toggle.title=cake.available?"Mark as Sold Out":"Mark as Available";
      }
      renderStock();
      toggle.onclick=async()=>{
        toggle.disabled=true;
        const available=!cake.available;
        try{
          await api("save",{kind:"availability",id:cake.id,value:{available}});
          cake.available=available;
          renderStock();
          notice(cake.name+" · "+toggle.textContent+(cake.archived?" · Hidden from store":""));
        }catch(err){notice(err.message)}
        finally{toggle.disabled=false}
      };
    });
  }
  searchBox.oninput=listCakes;
  listCakes();
  function edit(original){
    const p=original || {id:"CK"+Date.now(),images:[],available:true,lead:6,shapes:["Round"],occasions:[],prices:{"0.5 kg · Egg":""}};
    const images=[...p.images];
    const dialog=document.createElement("dialog");
    dialog.className="cakeDialog";
    dialog.setAttribute("aria-labelledby","cakeTitle");
    const input=(key,label,value=p[key],attrs="required")=>`<label>${label}<input name="${key}" value="${esc(value)}" ${attrs}></label>`;
    const area=(key,label)=>`<label>${label}<textarea name="${key}" rows="2">${esc(p[key])}</textarea></label>`;
    const check=(key,label,on)=>`<label><input type="checkbox" name="${key}" ${on?'checked':''}>${esc(label)}</label>`;
    dialog.innerHTML=`<form>
      <div class="cakeHead"><h2 id="cakeTitle">${original?'Edit cake':'Add cake'}</h2><button type="button" aria-label="Close editor" class="cancelCake">×</button></div>
      <div class="cakeFields">
      <h3>Cake photos</h3><div class="cakePhotos"></div>
      <label class="pickPhoto">＋ Upload photos<input type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Upload cake photos"></label>
      <small>JPG, PNG or WebP under 4 MB each. The first photo is the cover.</small>
      <h3>Details</h3>
      <div class="cakePair">${input("name","Cake name",p.name,'required placeholder="e.g. Mango cream cake"')}
      ${input("category","Category",p.category,'required list="cakeCategories" placeholder="Choose or type"')}</div>
      <datalist id="cakeCategories">${[...new Set(admin.products.map(x=>x.category))].map(x=>'<option value="'+esc(x)+'"></option>').join("")}</datalist>
      ${area("description","Description")}
      <div class="cakePair">${input("shapes","Shapes (comma-separated)",p.shapes.join(", "))}${input("lead","Preparation time (hours)",p.lead,'type="number" required min="0"')}</div>
      ${area("allergens","Allergen information")}
      <details><summary>Tamil name and description</summary>${input("tamilName","Tamil name",p.tamilName,"")}${area("tamilDescription","Tamil description")}</details>
      <h3>Sizes and prices</h3><div class="cakePrices"></div>
      <button type="button" class="addSize">＋ Add size or egg option</button>
      <h3>Occasions</h3><div class="cakeChecks">${occ.map((x,i)=>i===5?'':check('occ'+i,x,p.occasions.includes(i))).join('')}</div>
      <h3>Storefront</h3><div class="cakeChecks">${check('available','Available to order',p.available)}${check('featured','Featured',p.featured)}${check('archived','Hide from store',p.archived)}</div>
      </div><div class="cakeFoot"><span role="status"></span><button type="button" class="cancelCake">Cancel</button><button class="btn" type="submit">Save cake</button></div></form>`;
    document.body.append(dialog);
    const form=dialog.querySelector("form"), find=s=>form.querySelector(s);
    const message=find('[role=status]'), save=find('[type=submit]'), upload=find('[type=file]');
    dialog.onclose=()=>dialog.remove();
    form.querySelectorAll(".cancelCake").forEach(b=>b.onclick=()=>dialog.close());
    function photos(){
      const box=find(".cakePhotos");
      box.innerHTML=images.map((u,i)=>`<div>${img(u,"Cake photo "+(i+1))}
        <button type="button" class="removePhoto" aria-label="Remove photo ${i+1}">×</button>
        ${i?'<button type="button" class="coverPhoto">Set cover</button>':'<small>Cover</small>'}</div>`).join('');
      box.querySelectorAll(".removePhoto").forEach((b,i)=>b.onclick=()=>{images.splice(i,1);photos()});
      box.querySelectorAll(".coverPhoto").forEach((b,i)=>b.onclick=()=>{images.unshift(...images.splice(i+1,1));photos()});
    }
    photos();
    upload.onchange=async()=>{
      upload.disabled=save.disabled=true;
      message.textContent="Preparing photos…";
      try{
        for(const file of Array.from(upload.files)){
          if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error("Choose JPG, PNG or WebP.");
          images.push(await photo(file));
          photos();
        }
        message.textContent="";
      }catch(e){message.textContent=e.name==="EncodingError"?"Could not read that image. Try another photo.":e.message}
      finally{upload.value="";upload.disabled=save.disabled=false}
    };
    function size(key="",amount=""){
      const [weight,type]=key.split(" · ");
      const row=document.createElement("div");
      row.className="cakeSize";
      row.innerHTML=input("weight","Weight (kg)",weight.replace(/ kg$/,''),'type="number" min="0.01" step="0.01" required')+
        '<label>Type<select><option>Egg</option><option>Eggless</option></select></label>'+
        input("amount","Price (₹)",amount,'type="number" required min="1"')+
        '<button type="button" aria-label="Remove size">×</button>';
      row.querySelector("select").value=type||"Egg";
      row.querySelector("button").onclick=()=>row.remove();
      find(".cakePrices").append(row);
    }
    Object.entries(p.prices).forEach(([k,v])=>size(k,v));
    find(".addSize").onclick=()=>{size();find(".cakeSize:last-child input").focus()};
    form.onsubmit=async e=>{
      e.preventDefault();
      if(save.disabled)return;
      const data=new FormData(form), read=k=>data.get(k).trim();
      const prices={}, shapes=read("shapes").split(",").map(x=>x.trim()).filter(Boolean);
      if(!images.length){message.textContent="Upload a cake photo.";upload.focus();return}
      if(!read("name")||!read("category")||!shapes.length){message.textContent="Enter a name, category and shape.";return}
      for(const row of form.querySelectorAll(".cakeSize")){
        const key=Number(row.querySelector("input").value)+" kg · "+row.querySelector("select").value;
        if(key in prices){message.textContent="Duplicate size: "+key;row.querySelector("input").focus();return}
        prices[key]=Number(row.querySelector('[name=amount]').value);
      }
      if(!Object.keys(prices).length){message.textContent="Add at least one size and price.";return}
      const value={...p,images,prices,shapes,lead:Number(read("lead")),occasions:occ.flatMap((_,i)=>data.has("occ"+i)?[i]:[])};
      for(const k of ["name","category","description","allergens","tamilName","tamilDescription"])value[k]=read(k);
      for(const k of ["available","featured","archived"])value[k]=data.has(k);
      save.disabled=true;
      try{
        await api("save",{kind:"product",id:p.id,value});
        admin=await api("dashboard");
        searchBox.value="";
        listCakes();
        dialog.close();
        notice(value.name+" saved");
      }catch(err){message.textContent=err.name==="QuotaExceededError"?"Browser storage full. Remove a photo and retry.":err.message}
      finally{save.disabled=false}
    };
    dialog.showModal();
  }
}

function requestManager(work,searchBox){
  const filter=document.createElement("select");
  filter.setAttribute("aria-label","Request status");
  filter.innerHTML=options(["All requests","Requested","Quoted","Accepted","Converted"]);
  $(".adminHeading .row").prepend(filter);
  const date=d=>new Date(d.slice(0,10)+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
  const fact=(label,value)=>value?'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>':"";
  function draw(openId){
    const term=searchBox.value.toLowerCase().trim();
    const requests=admin.quotes.filter(q=>(!filter.selectedIndex||filter.value===q.status)&&
      [q.id,...Object.values(q.details)].join(" ").toLowerCase().includes(term));
    work.innerHTML='<div class="cakeCount">'+requests.length+' matching request'+(requests.length===1?'':'s')+'</div>';
    if(!requests.length)work.insertAdjacentHTML("beforeend",'<p class="panel">No requests match this search and status.</p>');
    for(const q of requests){
      const d=q.details,accepted=q.status==="Accepted",converted=q.status==="Converted";
      const phone=String(d.phone).replace(/[^0-9]/g,"");
      const number=phone.length===10?"91"+phone:phone;
      const valid=/^[1-9]\d{9,14}$/.test(number);
      const card=document.createElement("details");
      card.className="requestCard";
      card.open=q.id===openId;
      const photos=(q.images||[q.image]).filter(Boolean);
      const amount=q.price?price(q.price):"Awaiting quote";
      card.innerHTML=`<summary>
        ${photos.length?img(photos[0],"Reference photo"):'<span class="noPhoto">No photo</span>'}
        <div><small>${esc(q.id)}</small><strong>${esc(requestTitle(d))}</strong>${esc(d.name)} · ${esc(d.weight)}</div>
        <div><small>Pickup requested</small>${date(d.needed)}</div>
        <div><span class="stock ${accepted||converted?'inStock':''}">${esc(q.status)}</span><small>${amount}</small></div>
        <span class="reviewRequest">Review</span></summary>
        <div class="requestBody">
        <div><h3>Customer</h3><b>${esc(d.name)}</b> · ${valid?link("tel:+"+number,esc(d.phone)):esc(d.phone)}
        <h3>Cake details</h3><dl>${[["Occasion",d.occasion],["Flavour",d.flavour],["Weight",d.weight],["Preference",d.egg],["Shape",d.shape],["Colour",d.colour],["Budget",d.budget?price(d.budget):""],["Pickup date",date(d.needed)],["Cake message",d.message],["Instructions",d.instructions]].map(a=>fact(...a)).join("")}</dl>
        <h3>Reference photos</h3>${photos.length?photos.map((u,i)=>'<button class="inspectCake" type="button">'+img(u,"Customer reference "+(i+1))+'Enlarge photo</button>').join(""):'<p>No photo uploaded.</p>'}</div>
        <form><h3>Quotation</h3>
        ${accepted||converted?`<strong>${amount}</strong><p>${esc(q.proposal)}</p>`:`
        <label>Total price (₹)<input required type="number" min="1" step="0.01" name="price" placeholder="Enter total" value="${esc(q.price||"")}"></label>
        <label>Message to customer<textarea required name="proposal" maxlength="900" placeholder="Describe the design, what’s included and any pickup instructions.">${esc(q.proposal)}</textarea></label>`}
        ${converted?'<p>Converted to order '+esc(q.id)+'</p>':accepted?
        '<label>Confirm pickup date<input name="date" type="date" required value="'+esc((q.date||d.needed).slice(0,10))+'"></label>'+submit("Convert to pickup order"):
        '<small>Visible in My Orders and the request receipt in this browser. No external message is sent.</small>'+submit(q.status==="Quoted"?"Update quotation":"Send quotation")}
        <span role="status"></span></form></div>`;
      work.append(card);
      card.querySelectorAll(".inspectCake").forEach((b,i)=>b.onclick=()=>popup(img(photos[i],"Customer reference","fullReference")));
      const form=card.querySelector("form"), feedback=form.querySelector("[role=status]");
      if(q.status==="Quoted"&&valid){
        const body=`Hello ${d.name}, here is your quotation from ${storeName()} (${q.id}).\n${requestTitle(d)} · ${d.weight}\nPickup: ${date(d.needed)}\nTotal: ${amount}\n${q.proposal}`;
        const share=document.createElement("a");
        share.href="https://wa.me/"+number+"?text="+encodeURIComponent(body);
        share.target="_blank";share.rel="noopener noreferrer";
        share.textContent="Open WhatsApp draft ↗";
        form.append(share);
        form.oninput=()=>share.remove();
      }
      form.onsubmit=async e=>{
        e.preventDefault();
        const value=accepted?{price:q.price,date:form.elements.date.value}:
          {price:Number(form.elements.price.value),proposal:form.elements.proposal.value.trim()};
        if(!accepted&&!value.proposal){feedback.textContent="Add a message for the customer.";return}
        const button=form.querySelector(".btn");
        button.disabled=true;
        try{
          await api("save",{kind:"quote",id:q.id,value,expected:q.status});
          admin=await api("dashboard");
          filter.selectedIndex=0;
          draw(q.id);
          notice(accepted?"Pickup order created":"Quotation saved to the customer’s demo account");
        }catch(err){feedback.textContent=err.message;button.disabled=false}
      };
    }
  }
  searchBox.oninput=filter.onchange=()=>draw();
  window.addEventListener("storage",async e=>{
    if(e.key!=="bakeryDemo")return;
    const open=work.querySelector("details[open]");
    admin=await api("dashboard");
    if(!open)draw();
    else notice("Requests updated. Refresh before sending a quote.");
  });
  draw();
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
  const views = ["Orders", "Custom Cake Requests"];
  if (D.admin !== "Staff") views.push("Products", "Settings");
  const requested = params.get("view");
  const section = views.includes(requested) ? requested : "Orders";
  main.innerHTML = wrap(
    '<div class="admin"><aside>' +
      views.map((v) => link("/admin?view=" + encodeURIComponent(v), v, section===v?"active":"")).join("") +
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
  if(section==="Settings"){searchBox.remove();return storeSettings(work)}
  if(section==="Custom Cake Requests"){
    searchBox.placeholder="Search by customer, phone, occasion or reference";
    searchBox.setAttribute("aria-label",searchBox.placeholder);
    return requestManager(work,searchBox);
  }
  if(section==="Products") return cakeManager(work,searchBox);
  searchBox.setAttribute("aria-label",searchBox.placeholder);
  if(section==="Orders"){
    const choices=values=>values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("");
    searchBox.insertAdjacentHTML("beforebegin",`
      <div class="orderViews" role="group" aria-label="Order views">
        <button data-scope="all">All orders <b></b></button>
        <button data-scope="pending">Today’s pending pickups <b></b></button>
        <button data-scope="completed">Today’s completed orders <b></b></button>
      </div>
      <div class="orderFilters">
        <label>Pickup date<input type="date" id="dueDate"></label>
        <label>Order status<select id="orderState"><option value="">All statuses</option>${choices(D.states)}</select></label>
        <label>Payment status<select id="payState"><option value="">All payments</option>${choices([...new Set(["Pending","Paid","Refunded",...orders.map(o=>o.payment)])])}</select></label>
        <button id="clearOrders">Clear filters</button>
      </div>`);
    const date=$("#dueDate"),status=$("#orderState"),payment=$("#payState");
    const views={
      all:()=>true,
      pending:o=>o.date===today && o.mode==="Pickup" && !D.states.slice(-2).includes(o.status),
      completed:o=>o.date===today && o.status==="Collected"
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
    const kind = "order", items = a.sort((x,y) =>
                  Number(D.states.slice(-2).includes(x.status)) - Number(D.states.slice(-2).includes(y.status)) ||
                  x.date.localeCompare(y.date),
                );
    work.innerHTML = renderEditors(kind, items);
    function renderEditors(kind, items) {
      return items
        .map((o) => {
          const edit = {
                  status: o.status,
                  notes: o.notes || "",
                  published: !!o.published,
                  ...(D.admin==="Owner" && o.method==="Cash" && o.status!=="Cancelled" ? {payment:o.payment}:{}),
                };
          return (
            "<details><summary>" +
            esc(
              [
                o.date,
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
              "Save",
              "btn",
            ) +
            (D.admin === "Owner" && o.pid && o.payment === "Paid"
              ? btn("refund:order:" + o.id, "Refund")
              : "") +
            "</details>"
          );
        })
        .join("");
    }
    if (kind === "order") {
      const editors = [...work.querySelectorAll("details")];
      const columns = ["Order number","Customer name","Phone number","Pickup date","Payment","Order status","Action"];
      work.innerHTML = '<div class="orderCount">'+items.length+(items.length===1?' order':' orders')+' · Scheduled dates in IST</div><div class="orderScroll"><table class="orderTable"><thead><tr>'+columns.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody></tbody></table></div>';
      const body=work.querySelector("tbody");
      items.forEach((o,n)=>{
        const row=body.insertRow();
        const cell=(i,html)=>{
          const td=row.insertCell();
          td.dataset.label=columns[i];
          td.innerHTML=html;
          return td;
        };
        const toggle=cell(0,'<button class="orderRef" aria-expanded="false">'+esc(o.id)+'</button>').firstChild;
        cell(1,esc(o.name));
        cell(2,esc(o.phone));
        cell(3,esc(new Date(o.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}))+'<small>'+esc(o.mode)+'</small>');
        cell(4,'<b>'+price(o.total)+'</b><small>'+esc(o.payment)+'</small>');
        const select=cell(5,'<select aria-label="Status for '+esc(o.id)+'">'+D.states.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('')+'</select>').firstChild;
        select.value=o.status;
        const action=cell(6,'<button class="orderUpdate"></button>').firstChild;
        const detail=body.insertRow();
        detail.hidden=true;
        const full=detail.insertCell();full.colSpan=7;
        const editor=editors[n];editor.open=true;full.append(editor);
        toggle.onclick=()=>{detail.hidden=!detail.hidden;toggle.setAttribute('aria-expanded',String(!detail.hidden));editor.open=true};
        function refreshAction(){
          const changed=select.value!==o.status;
          action.disabled=!changed&&D.states.slice(-2).includes(o.status);
          action.textContent=changed?'Save status':action.disabled?o.status:'Mark collected';
          row.classList.toggle('finished',o.status==="Collected");
        }
        refreshAction();
        select.onchange=refreshAction;
        action.onclick=async()=>{
          const status=select.value!==o.status?select.value:"Collected";
          action.disabled=select.disabled=true;
          try{
            const updated=await api("save",{kind:"order",id:o.id,value:{status}});
            Object.assign(o,updated);
            draw();
            notice(o.id+" · "+status);
          }finally{select.disabled=false;refreshAction()}
        };
      });
      if(!items.length)work.innerHTML='<p class="panel">No matching orders. Try clearing the filters.</p>';
    }

  }
  $("#find").oninput = draw;
  draw();
}
document.onclick = async (e) => {
  let b = e.target.closest("[data-action]");
  if (!b) return;
  let [a, i, id] = b.dataset.action.split(":");
  switch (a) {
    case "history":
      myOrders();
      break;
    case "customer":
      customerLogin();
      break;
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
      let keys = "id date mode method status payment total".split(" "),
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
      "/faq": faqPage,
      "/cakes": params.has("cake") ? detail : catalog,
      "/custom": dream,
      "/cart": shopping,
      "/checkout": shopping,
      "/track": confirmation,
      "/admin": dashboard,
    })[path] || (path.startsWith("/cake/") ? detail : landing)
  )();
  const phone = $('main input[name="phone"]');
  if (phone && sessionStorage.demoMobile && path !== "/admin") phone.value = sessionStorage.demoMobile;
  if (location.hash)
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
});
