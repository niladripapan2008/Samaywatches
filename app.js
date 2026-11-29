const { useState, useEffect, useMemo, useRef, useContext, createContext } = React;
const VID = "media/intro.mp4", CLEAN = "media/hero-clean.png", DEFVID = "media/banner.mp4";
const WA = "https://wa.me/919748841904?text=" + encodeURIComponent("Hi ! I have a query about this watch");
const OWNER_KDF = { salt: "83a9909a05eda3c7ccf63b0ad39f91d1", iter: 31e4, hash: "2b0481ffdb81aa311c4c9da96076b710843f1252c362d309842fba190e54469c" };
const OWNER_KDF2 = { salt: "59fd6ce51675a6f4e62ea83536296dd9", iter: 31e4, hash: "8cf94a758e54c8791578a04a9e636ababbc0572dbe53e050757442217db9ecff" };
const PW = () => {
  try {
    return localStorage.getItem("samay_pw") || "";
  } catch (e) {
    return "";
  }
};
async function serverAuth(pw) {
  try {
    const r = await fetch("/api/auth", { method: "POST", headers: { "x-owner-pass": pw } });
    if (r.ok) {
      try {
        localStorage.setItem("samay_pw", pw);
      } catch (e) {
      }
      return true;
    }
    if (r.status === 401) return false;
  } catch (e) {
  }
  return null;
}
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function checkPass(pw, K) {
  K = K || OWNER_KDF;
  if (!(window.crypto && crypto.subtle)) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const salt = Uint8Array.from(K.salt.match(/../g).map((h) => parseInt(h, 16)));
  const out = hex(await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: K.iter, hash: "SHA-256" }, key, 256));
  let d = 0;
  for (let i = 0; i < out.length; i++) d |= out.charCodeAt(i) ^ K.hash.charCodeAt(i);
  return d === 0 && out.length === K.hash.length;
}
const SEED = [{ id: 1, name: "Hooghly Chronograph", cat: "Men", price: 48500, disc: 0, color: "#1b2440", strap: "#5a3b22", desc: "Named for the river that shaped our city. A hand-finished steel case, a deep indigo dial and a leather strap stitched by hand." }, { id: 2, name: "Howrah Automatic", cat: "Men", price: 62e3, disc: 0, color: "#2f3b3a", strap: "#222", desc: "Self-winding and built to last, inspired by the iron grace of the Howrah Bridge. Sapphire crystal, 40-hour power reserve." }, { id: 3, name: "Maidan Slim", cat: "Unisex", price: 27500, disc: 0, color: "#e8e1d0", strap: "#8b5e3c", desc: "As calm as an evening on the Maidan. An ultra-thin dress watch with a quiet ivory dial, finished by hand." }, { id: 4, name: "Rosogolla Rose", cat: "Women", price: 31800, disc: 10, color: "#f1d9d2", strap: "#c9a37e", desc: "Soft, sweet and unmistakably Bengali. A rose-gold tone case, a blush dial and a mesh bracelet polished by hand." }, { id: 5, name: "Victoria Moonphase", cat: "Women", price: 54900, disc: 0, color: "#14213d", strap: "#b08d57", desc: "A midnight-blue dial with a moonphase, inspired by moonlit nights over the Victoria Memorial." }, { id: 6, name: "Park Street Diver", cat: "Men", price: 39900, disc: 0, color: "#0e3b43", strap: "#111", desc: "Bold, bright and made for the city that never sleeps. 200 m water resistant with a luminous bezel." }, { id: 7, name: "Ganga Skeleton", cat: "Unisex", price: 71e3, disc: 0, color: "#222a35", strap: "#3a2a1d", desc: "An open-worked dial that lets you watch the movement flow like the river it is named after." }, { id: 8, name: "Puja Gold Classic", cat: "Unisex", price: 44200, disc: 15, color: "#f3e7c4", strap: "#6b4a2b", desc: "The glow of Puja lights, worn on the wrist. A gold-tone classic made as a gift to treasure." }];
const DEFCOLS = ["Men", "Women", "Unisex"];
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const EMB = (() => {
  let b = {};
  try {
    b = JSON.parse(document.getElementById("samay-data").textContent) || {};
  } catch (e) {
  }
  const r = window.__REMOTE;
  return r && typeof r === "object" ? { ...b, ...r } : b;
})();
const SITE_URL = location.origin + "/";
const watchLink = (id) => SITE_URL.replace(/#.*$/, "") + "#watch-" + id;
const DEEP = (() => {
  try {
    const m = /^#watch-(\d+)$/.exec(location.hash || "");
    return m ? Number(m[1]) : null;
  } catch (e) {
    return null;
  }
})();
const openCart = () => window.dispatchEvent(new CustomEvent("samay-opencart"));
const dirty = () => {
  try {
    return localStorage.getItem("samay_dirty") === "1";
  } catch (e) {
    return false;
  }
};
const pick = (k, emb, def) => {
  if (dirty()) {
    try {
      const v = localStorage.getItem(k);
      if (v) return JSON.parse(v);
    } catch (e) {
    }
  }
  return emb || def;
};
const load = () => pick("samay_products_v2", EMB.products, SEED);
const loadCols = () => pick("samay_cols", EMB.cols, DEFCOLS);
const saveCols = (c) => {
  STORE.cols = c;
  flush();
};
const save = (p) => {
  STORE.products = p;
  flush();
};
function Watch({ c = "#1b2440", s = "#5a3b22", cs = "#c7ccd4", live }) {
  const [t, setT] = useState(/* @__PURE__ */ new Date());
  useEffect(() => {
    if (!live) return;
    const i = setInterval(() => setT(/* @__PURE__ */ new Date()), 1e3);
    return () => clearInterval(i);
  }, [live]);
  const d = live ? t : new Date(2026, 0, 1, 10, 10, 30);
  const h = (d.getHours() % 12 + d.getMinutes() / 60) * 30, m = d.getMinutes() * 6 + d.getSeconds() / 10, sc = d.getSeconds() * 6;
  const ticks = [...Array(12)].map((_, i) => React.createElement("line", { key: i, x1: "100", y1: "22", x2: "100", y2: i % 3 ? 28 : 34, stroke: "#c9a45c", strokeWidth: i % 3 ? 1.5 : 3, transform: `rotate(${i * 30} 100 100)` }));
  return React.createElement("svg", { viewBox: "0 0 200 260", role: "img", "aria-label": "Wrist watch" }, React.createElement("rect", { x: "64", y: "0", width: "72", height: "260", rx: "14", fill: s, style: { transition: "fill .5s" } }), React.createElement("rect", { x: "64", y: "0", width: "72", height: "260", rx: "14", fill: "none", stroke: "rgba(0,0,0,.25)" }), React.createElement("rect", { x: "70", y: "5", width: "60", height: "250", rx: "10", fill: "none", stroke: "rgba(255,255,255,.28)", strokeDasharray: "4 4" }), React.createElement("rect", { x: "190", y: "112", width: "8", height: "36", rx: "3", fill: cs, style: { transition: "fill .5s" }, transform: "translate(-6 0)" }), React.createElement("circle", { cx: "100", cy: "130", r: "88", fill: cs, style: { transition: "fill .5s" } }), React.createElement("circle", { cx: "100", cy: "130", r: "82", fill: mixc(cs, "k", 0.32), style: { transition: "fill .5s" } }), React.createElement("g", { transform: "translate(0 30)" }, React.createElement("circle", { cx: "100", cy: "100", r: "76", fill: c, style: { transition: "fill .5s" } }), ticks, React.createElement("line", { x1: "100", y1: "100", x2: "100", y2: "58", stroke: "#fff", strokeWidth: "5", strokeLinecap: "round", transform: `rotate(${h} 100 100)` }), React.createElement("line", { x1: "100", y1: "100", x2: "100", y2: "38", stroke: "#fff", strokeWidth: "3", strokeLinecap: "round", transform: `rotate(${m} 100 100)` }), React.createElement("line", { x1: "100", y1: "112", x2: "100", y2: "32", stroke: "#d2a65a", strokeWidth: "1.5", transform: `rotate(${sc} 100 100)` }), React.createElement("circle", { cx: "100", cy: "100", r: "4.5", fill: "#d2a65a" })));
}
const Pic = ({ p }) => p.imgs && p.imgs[0] || p.img ? React.createElement("img", { src: p.imgs && p.imgs[0] || p.img, alt: p.name, decoding: "async" }) : React.createElement(Watch, { c: p.color, s: p.strap });
const Logo = ({ go }) => React.createElement("button", { className: "logo", onClick: () => go("home"), "aria-label": "SAMAY – go to home page" }, React.createElement("img", { className: "mark", src: "data:image/png;base64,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", alt: "", width: "52", height: "52" }), React.createElement("span", null, React.createElement("b", null, "SAMAY"), React.createElement("small", null, "KOLKATA | INDIA")));
const CartIco = ({ full }) => React.createElement("svg", { viewBox: "0 0 24 24", width: "22", height: "22", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, React.createElement("path", { d: "M2.5 3.5h2.7l2.3 10.6a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2l1.5-6.6H6.3" }), React.createElement("circle", { cx: "9.8", cy: "19.4", r: "1.4", fill: "currentColor", stroke: "none" }), React.createElement("circle", { cx: "17", cy: "19.4", r: "1.4", fill: "currentColor", stroke: "none" }), full && React.createElement("rect", { x: "9.4", y: "8.4", width: "7", height: "4.6", rx: ".8", fill: "currentColor", stroke: "none" }));
function CartBtn({ onAdd, label = "Add to cart", cls = "" }) {
  const [go, setGo] = useState(false), t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const click = (e) => {
    onAdd(e);
    if (go) return;
    setGo(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => setGo(false), 2500);
  };
  return React.createElement("button", { type: "button", className: "atcbtn" + (go ? " go" : "") + (cls ? " " + cls : ""), onClick: click }, React.createElement("span", { className: "cb-clip" }, React.createElement("span", { className: "cb-cart" }, React.createElement("span", { className: "cb-e" }, React.createElement(CartIco, null)), React.createElement("span", { className: "cb-f" }, React.createElement(CartIco, { full: true }))), React.createElement("span", { className: "cb-txt" }, React.createElement(Txt, null, label))), React.createElement("span", { className: "cb-box", "aria-hidden": "true" }));
}
const WABtn = ({ cls = "btn", label = "Contact The Boutique", msg }) => React.createElement("a", { className: cls, href: msg ? "https://wa.me/919748841904?text=" + encodeURIComponent(msg) : WA, target: "_blank", rel: "noopener noreferrer", onClick: () => track("contact", CUR.ref) }, React.createElement(Txt, null, label));
const CTX = createContext({ content: {}, edit: false, open: () => {
}, field: () => {
}, vcrops: {} });
const Ed = ({ v, on, multi }) => {
  const { edit, field } = useContext(CTX);
  const t = v == null ? "" : String(v);
  if (edit && on) return React.createElement("span", { className: "ed", role: "button", tabIndex: 0, style: { whiteSpace: "pre-line" }, onClickCapture: (e) => {
    e.preventDefault();
    e.stopPropagation();
    field(t, on);
  } }, t || "(empty, click to edit)");
  return multi || t.includes("\n") ? React.createElement("span", { style: { whiteSpace: "pre-line" } }, t) : React.createElement(React.Fragment, null, t);
};
const vstyle = (c) => c ? { objectPosition: c.x + "% " + c.y + "%", scale: String(c.z || 1), transformOrigin: c.x + "% " + c.y + "%" } : null;
const Txt = ({ children }) => {
  const { content, edit, open } = useContext(CTX);
  const d = String(children);
  const v = content[d] !== void 0 ? content[d] : d;
  if (edit) return React.createElement("span", { className: "ed", role: "button", tabIndex: 0, style: { whiteSpace: "pre-line" }, onClickCapture: (e) => {
    e.preventDefault();
    e.stopPropagation();
    open(d, v);
  } }, v);
  return v.includes("\n") ? React.createElement("span", { style: { whiteSpace: "pre-line" } }, v) : v;
};
const CUR = { ref: "home" }, SEEN = /* @__PURE__ */ new Set();
const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem("samay_events") || "[]");
  } catch (e) {
    return [];
  }
};
const localEv = (ev) => {
  try {
    localStorage.setItem("samay_events", JSON.stringify([...readLocal(), ev].slice(-1e3)));
  } catch (e) {
  }
};
const VISITOR = (() => {
  try {
    let v = localStorage.getItem("samay_vid");
    if (!v) {
      v = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("samay_vid", v);
    }
    return v;
  } catch (e) {
    return "anon";
  }
})();
function track(type, ref) {
  try {
    if (localStorage.getItem("samay_owner") === "1") return;
  } catch (e) {
  }
  const ev = { t: Date.now(), type, ref: String(ref || "").slice(0, 80), vid: VISITOR };
  try {
    fetch("/api/event", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(ev), keepalive: true }).then((r) => {
      if (!r.ok) localEv(ev);
    }).catch(() => localEv(ev));
  } catch (e) {
    localEv(ev);
  }
}
const dk = (t) => {
  const d = new Date(t);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
const topN = (l, n) => Object.entries(l.reduce((a, x) => {
  a[x] = (a[x] || 0) + 1;
  return a;
}, {})).sort((a, b) => b[1] - a[1]).slice(0, n);
function Stats() {
  const [ev, setEv] = useState(null), [src, setSrc] = useState(""), [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    (async () => {
      let list = null, s = "local";
      try {
        const r = await fetch("/api/stats", { headers: { "x-owner-pass": PW() } });
        if (r.ok) {
          list = (await r.json()).events;
          s = "shared";
        }
      } catch (e) {
      }
      if (!list) list = readLocal();
      if (live) {
        setEv(list);
        setSrc(s);
      }
    })();
    return () => {
      live = false;
    };
  }, [n]);
  if (!ev) return React.createElement("div", { className: "wrap sec" }, React.createElement("p", null, "Loading analytics…"));
  const of = (t) => ev.filter((e) => e.type === t), vis = of("visit"), con = of("contact"), pv = of("product");
  const uniq = new Set(ev.map((e) => e.vid)).size, rate = vis.length ? Math.round(con.length / vis.length * 100) : 0;
  const days = [...Array(7)].map((_, i) => {
    const t = Date.now() - (6 - i) * 864e5, k = dk(t);
    return { k, l: new Date(t).toLocaleDateString("en-IN", { weekday: "short" }), v: vis.filter((e) => dk(e.t) === k).length, c: con.filter((e) => dk(e.t) === k).length };
  });
  const mx = Math.max(1, ...days.map((d) => d.v));
  const S = ({ n: n2, l }) => React.createElement("div", { className: "stat" }, React.createElement("b", { className: "serif" }, n2), React.createElement("span", null, l));
  return React.createElement("div", { className: "wrap sec" }, React.createElement("span", { className: "eyebrow" }, "Owner only"), React.createElement("h2", null, "Analytics"), React.createElement("p", { className: "sub" }, src === "shared" ? "Showing the latest 1,000 events from the shared database." : "Showing activity recorded on this device only."), React.createElement("div", { className: "statgrid" }, React.createElement(S, { n: vis.length, l: "Visits" }), React.createElement(S, { n: uniq, l: "Unique visitors" }), React.createElement(S, { n: pv.length, l: "Watch page views" }), React.createElement(S, { n: con.length, l: "Contact clicks" }), React.createElement(S, { n: rate + "%", l: "Contact rate" })), React.createElement("h3", { style: { margin: "26px 0 10px", fontSize: "1.5rem" } }, "Last 7 days"), React.createElement("div", { className: "chart", role: "img", "aria-label": "Visits in the last 7 days" }, days.map((d) => React.createElement("div", { key: d.k, className: "colv" }, React.createElement("span", null, d.v), React.createElement("i", { style: { height: Math.max(3, d.v / mx * 100) + "%" } }), React.createElement("small", null, d.l)))), React.createElement("div", { className: "two2" }, React.createElement("div", null, React.createElement("h3", { style: { fontSize: "1.4rem" } }, "Most viewed watches"), topN(pv.map((e) => e.ref), 5).map(([k, c]) => React.createElement("p", { className: "srow", key: k }, React.createElement("span", null, k), React.createElement("b", null, c))) || null, !pv.length && React.createElement("p", { className: "sub" }, "No data yet.")), React.createElement("div", null, React.createElement("h3", { style: { fontSize: "1.4rem" } }, "Contact clicks from"), topN(con.map((e) => e.ref || "home"), 5).map(([k, c]) => React.createElement("p", { className: "srow", key: k }, React.createElement("span", null, k), React.createElement("b", null, c))), !con.length && React.createElement("p", { className: "sub" }, "No data yet."))), React.createElement("div", { className: "note" }, "Counts every visitor of this website, stored in your own database. Your own visits are not counted."), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn sm", onClick: () => setN(n + 1) }, "Refresh")));
}
function TxtEditor({ d, v, onSave, close, cb }) {
  const [t, setT] = useState(v);
  return React.createElement("div", { className: "modal", style: { zIndex: 80 }, onClick: close }, React.createElement("form", { className: "panel", onClick: (e) => e.stopPropagation(), onSubmit: (e) => {
    e.preventDefault();
    if (cb) cb(t);
    else onSave(d, t);
    close();
  } }, React.createElement("h2", null, "Edit text"), React.createElement("textarea", { autoFocus: true, rows: Math.min(9, Math.max(3, Math.ceil(t.length / 38))), value: t, onChange: (e) => setT(e.target.value), "aria-label": "Text" }), React.createElement("p", { style: { color: "var(--muted)", fontSize: ".85rem" } }, cb ? "This changes the text for this item only." : "This text is replaced everywhere it appears on the website."), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit" }, "Save"), !cb && React.createElement("button", { type: "button", className: "btn alt", onClick: () => {
    onSave(d, d);
    close();
  } }, "Reset to original"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
const fp = (p) => Math.round((Number(p.price) || 0) * (100 - (Number(p.disc) || 0)) / 100);
const Price = ({ p, big }) => React.createElement("span", { className: "pr" }, React.createElement("span", { className: "price", style: big ? { fontSize: "1.7rem" } : null }, inr(fp(p))), p.disc > 0 && React.createElement(React.Fragment, null, React.createElement("s", { className: "was" }, inr(p.price)), React.createElement("span", { className: "off" }, p.disc, "% OFF")));
function Card({ p, open, owner, del, edit, add }) {
  const { patchP, renameCol } = useContext(CTX);
  return React.createElement("article", { className: "card" }, React.createElement("button", { className: "img", onClick: () => open(p.id), "aria-label": "View " + p.name }, React.createElement(CardPics, { p }), p.disc > 0 && React.createElement("span", { className: "badge" }, p.disc, "% OFF")), React.createElement("div", { className: "body" }, React.createElement("span", { className: "eyebrow" }, React.createElement(Ed, { v: p.cat, on: (v) => renameCol(p.cat, v) })), React.createElement("h3", null, React.createElement(Ed, { v: p.name, on: (v) => patchP(p.id, { name: v }) })), React.createElement(Price, { p }), React.createElement("div", { className: "acts" }, React.createElement("button", { className: "btn alt sm", onClick: () => open(p.id) }, React.createElement(Txt, null, "View")), React.createElement(CartBtn, { cls: "sm", onAdd: () => add(p) }), React.createElement("button", { className: "btn alt sm", onClick: openCart }, React.createElement(Txt, null, "Go To Cart")), owner && React.createElement(React.Fragment, null, React.createElement("button", { className: "btn sm", onClick: () => edit(p) }, "Edit"), React.createElement("button", { className: "btn red sm", onClick: () => del(p) }, "Remove")))));
}
const Grid = ({ list, ...r }) => React.createElement("div", { className: "grid" }, list.map((p) => React.createElement(Card, { key: p.id, p, ...r })));
const secImgs = (x) => x.imgs && x.imgs.length ? x.imgs : x.img ? [x.img] : [];
function HomeSections({ sections, owner, act, go }) {
  const { patchSec } = useContext(CTX);
  return React.createElement(React.Fragment, null, sections.map((x, i) => React.createElement("section", { className: "wrap sec cs", key: x.id }, React.createElement("div", { className: "cs-in" + (secImgs(x).length ? " has-img" : "") + (x.pos === "left" ? " imgl" : "") }, secImgs(x).length > 0 && React.createElement("div", { className: "cs-img" + (secImgs(x).length > 1 ? " cs-multi" : ""), "data-n": secImgs(x).length }, secImgs(x).map((s, k) => React.createElement("img", { key: k, src: s, alt: x.title + (k ? " " + (k + 1) : ""), decoding: "async" }))), React.createElement("div", { className: "cs-txt" }, React.createElement("h2", null, React.createElement(Ed, { v: x.title, on: (v) => patchSec(x.id, { title: v }) })), x.body && React.createElement("p", { style: { whiteSpace: "pre-line" } }, React.createElement(Ed, { multi: true, v: x.body, on: (v) => patchSec(x.id, { body: v }) })), x.btn && x.linkType === "url" && x.link && React.createElement("a", { className: "btn", href: x.link, target: "_blank", rel: "noopener noreferrer" }, React.createElement(Ed, { v: x.btn, on: (v) => patchSec(x.id, { btn: v }) })), x.btn && x.linkType && x.linkType !== "url" && x.linkType !== "none" && React.createElement("button", { className: "btn", onClick: () => go(x.linkType) }, React.createElement(Ed, { v: x.btn, on: (v) => patchSec(x.id, { btn: v }) })))), owner && React.createElement("div", { className: "cs-own" }, React.createElement("button", { className: "btn sm", disabled: i === 0, onClick: () => act.move(i, -1), "aria-label": "Move section up" }, "↑"), React.createElement("button", { className: "btn sm", disabled: i === sections.length - 1, onClick: () => act.move(i, 1), "aria-label": "Move section down" }, "↓"), React.createElement("button", { className: "btn sm", onClick: () => act.edit(x) }, "Edit section"), React.createElement("button", { className: "btn red sm", onClick: () => act.del(x) }, "Remove section")))), owner && React.createElement("div", { className: "wrap sec", style: { textAlign: "center" } }, React.createElement("button", { className: "btn", onClick: act.add }, "+ Add a section to the home page")));
}
function SectionForm({ init, onSave, close }) {
  const [f, setF] = useState(init || { title: "", body: "", img: "", pos: "right", btn: "", linkType: "none", link: "" }), [e, setE] = useState("");
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value });
  const imgs = f.imgs || (f.img ? [f.img] : []);
  const addImgs = (ev) => {
    const room = Math.max(0, 6 - imgs.length), fs = [...ev.target.files].filter((z) => z.type.startsWith("image/")).slice(0, room);
    ev.target.value = "";
    fs.forEach((file) => shrink(file, (d) => setF((x) => {
      const cur = x.imgs || (x.img ? [x.img] : []);
      if (cur.length >= 6) return x;
      const arr = [...cur, d];
      return { ...x, imgs: arr, img: arr[0] };
    }), { max: 1400, q: 0.8 }));
  };
  const dropImg = (i) => setF((x) => {
    const arr = (x.imgs || (x.img ? [x.img] : [])).filter((_, n) => n !== i);
    return { ...x, imgs: arr, img: arr[0] || "" };
  });
  const sub = (ev) => {
    ev.preventDefault();
    const title = f.title.trim();
    if (!title) {
      setE("Please enter a section heading.");
      return;
    }
    if (f.btn.trim() && f.linkType === "none") {
      setE("Choose where the button should go, or clear the button text.");
      return;
    }
    if (f.linkType === "url" && f.btn.trim() && !/^https:\/\//i.test((f.link || "").trim())) {
      setE("The website link must start with https://");
      return;
    }
    onSave({ ...f, id: f.id || Date.now(), title, body: (f.body || "").trim(), btn: f.btn.trim(), link: (f.link || "").trim() });
  };
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("form", { className: "panel", onClick: (e2) => e2.stopPropagation(), onSubmit: sub }, React.createElement("h2", null, init ? "Edit section" : "Add home page section"), React.createElement("label", { htmlFor: "st" }, "Heading"), React.createElement("input", { id: "st", autoFocus: true, value: f.title, onChange: set("title") }), React.createElement("label", { htmlFor: "sb" }, "Text"), React.createElement("textarea", { id: "sb", rows: "5", value: f.body, onChange: set("body") }), /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { htmlFor: "si" }, "Pictures (optional, up to 6)"), /* @__PURE__ */ React.createElement("input", { id: "si", type: "file", accept: "image/*", multiple: true, disabled: imgs.length >= 6, onChange: addImgs }), imgs.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("small", { style: { color: "var(--muted)" } }, imgs.length, " of 6 pictures", imgs.length >= 6 ? ". Remove one to add another." : ""), /* @__PURE__ */ React.createElement("div", { className: "secthumbs" }, imgs.map((s, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "secthumb" }, /* @__PURE__ */ React.createElement("img", { src: s, alt: "Picture " + (i + 1) }), /* @__PURE__ */ React.createElement("button", { type: "button", className: "btn red sm", "aria-label": "Remove picture " + (i + 1), onClick: () => dropImg(i) }, "✕")))), /* @__PURE__ */ React.createElement("label", { htmlFor: "sp" }, "Pictures position"), /* @__PURE__ */ React.createElement("select", { id: "sp", value: f.pos, onChange: set("pos") }, /* @__PURE__ */ React.createElement("option", { value: "right" }, "Right of the text"), /* @__PURE__ */ React.createElement("option", { value: "left" }, "Left of the text")))), React.createElement("label", { htmlFor: "sbt" }, "Button text (optional)"), React.createElement("input", { id: "sbt", value: f.btn, onChange: set("btn") }), React.createElement("label", { htmlFor: "sl" }, "Button opens"), React.createElement("select", { id: "sl", value: f.linkType, onChange: set("linkType") }, React.createElement("option", { value: "none" }, "Nothing"), React.createElement("option", { value: "shop" }, "Collections page"), React.createElement("option", { value: "acc" }, "Accessories page"), React.createElement("option", { value: "about" }, "Our Story page"), React.createElement("option", { value: "contact" }, "Contact page"), React.createElement("option", { value: "url" }, "A website link")), f.linkType === "url" && React.createElement(React.Fragment, null, React.createElement("label", { htmlFor: "su" }, "Website link"), React.createElement("input", { id: "su", placeholder: "https://", value: f.link, onChange: set("link") })), e && React.createElement("p", { className: "err" }, e), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit" }, init ? "Save section" : "Add section"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
function HeroBg({ imgs, cur }) {
  return React.createElement("div", { className: "herobg", "aria-hidden": "true" }, React.createElement("div", { className: "hb-abs" + (imgs.length && cur > 0 ? " gone" : "") }, React.createElement("i", null), React.createElement("i", null), React.createElement("i", null), React.createElement("i", null), React.createElement("svg", { className: "hb-rings", viewBox: "0 0 800 800", fill: "none", stroke: "currentColor" }, React.createElement("g", { strokeWidth: ".8", opacity: ".22" }, [360, 300, 240, 180, 120, 60].map((r) => React.createElement("circle", { key: r, cx: "400", cy: "400", r }))), React.createElement("g", { strokeWidth: "1", opacity: ".3" }, [...Array(24)].map((_, i) => React.createElement("line", { key: i, x1: "400", y1: "28", x2: "400", y2: i % 6 ? 44 : 62, transform: "rotate(" + i * 15 + " 400 400)" }))))), imgs.map((d, i) => React.createElement("div", { key: i, className: "hb-slide" + (cur === i + 1 ? " on" : ""), style: { backgroundImage: 'url("' + d + '")' } })), imgs.length > 0 && React.createElement("div", { className: "hb-scrim" + (cur > 0 ? " on" : "") }));
}
function HeroCtl({ imgs, set }) {
  const add = (ev) => {
    const fs = [...ev.target.files].slice(0, Math.max(0, 6 - imgs.length));
    ev.target.value = "";
    fs.forEach((f) => {
      if (!f.type.startsWith("image/")) {
        emit("samay-note", "Please choose a picture file.");
        return;
      }
      shrink(f, (d) => {
        const cur = STORE.hero && STORE.hero.imgs || [];
        if (cur.length >= 6) return;
        set([...cur, d]);
      }, { max: 1400, q: 0.8 });
    });
  };
  return React.createElement("div", { className: "heroctl hcard" }, React.createElement("b", null, "Home page background"), React.createElement("small", null, imgs.length ? imgs.length + " of 6 photos. The home page first shows the abstract background with its text, then your photos one by one (no text), changing every 5 seconds." : "Showing the abstract background. Add up to 6 photos to replace it."), imgs.length > 0 && React.createElement("div", { className: "hthumbs" }, imgs.map((d, i) => React.createElement("div", { className: "hth", key: i }, React.createElement("img", { src: d, alt: "Background photo " + (i + 1) }), React.createElement("button", { type: "button", "aria-label": "Remove photo", onClick: () => set(imgs.filter((_, j) => j !== i)) }, "✕")))), React.createElement("div", { className: "hcbtns" }, React.createElement("label", { className: "btn sm filebtn" }, imgs.length >= 6 ? "6 of 6 added" : "+ Add photos", React.createElement("input", { type: "file", accept: "image/*", multiple: true, hidden: true, disabled: imgs.length >= 6, onChange: add })), imgs.length > 0 && React.createElement("button", { type: "button", className: "btn alt sm", onClick: () => set([]) }, "Use abstract background")));
}
function Home({ products, cols, go, goCol, sections, secAct, ...r }) {
  const { hero, setHeroImgs, edit } = useContext(CTX), himgs = hero && hero.imgs || [];
  const [cur, setCur] = useState(0), [cyc, setCyc] = useState(0), cr = useRef(0), hn = himgs.length;
  useEffect(() => {
    cr.current = 0;
    setCur(0);
    if (hn < 1) return;
    const t = setInterval(() => {
      cr.current = (cr.current + 1) % (hn + 1);
      setCur(cr.current);
      if (cr.current === 0) setCyc((k) => k + 1);
    }, 5e3);
    return () => clearInterval(t);
  }, [hn]);
  return React.createElement(React.Fragment, null, React.createElement("section", { className: "herosec" + (himgs.length && cur > 0 && !edit ? " hide" : "") }, React.createElement(HeroBgM, { imgs: himgs, cur }), React.createElement("div", { className: "wrap hero" }, React.createElement("div", { className: "hstack", key: cyc }, React.createElement("div", { className: "hcard hc1" }, React.createElement("span", { className: "hdot", "aria-hidden": "true" }), React.createElement("span", { className: "eyebrow" }, React.createElement(Txt, null, "Handcrafted in Kolkata"))), React.createElement("div", { className: "hcard hc2" }, React.createElement("h1", null, React.createElement(Txt, null, "Time, made by hand.\nWorn with heart."))), React.createElement("div", { className: "hcard hc3" }, React.createElement("p", null, React.createElement(Txt, null, "Every SAMAY watch is shaped, finished and checked by hand in the City of Joy. The patience of our craftspeople, the warmth of Kolkata and the spirit of India’s heritage live in every detail."))), React.createElement("div", { className: "hcard hc4 cta" }, React.createElement("button", { className: "btn", onClick: () => go("shop") }, React.createElement(Txt, null, "Explore the collection")), React.createElement(WABtn, { cls: "btn alt" }))), React.createElement("div", { className: "clockbox" }, React.createElement(HeroClockM, null))), r.owner && React.createElement("div", { className: "wrap herotools" }, React.createElement(HeroCtl, { imgs: himgs, set: setHeroImgs }))), React.createElement("div", { className: "wrap sec" }, React.createElement("h2", null, React.createElement(Txt, null, "Handcrafted favourites")), React.createElement("p", { className: "sub" }, React.createElement(Txt, null, "Pieces our patrons return to, each made with care and love.")), React.createElement(Grid, { list: products.some((p) => p.fav) ? products.filter((p) => p.fav) : products.slice(0, 4), ...r })), React.createElement("div", { className: "wrap sec" }, React.createElement("h2", null, React.createElement(Txt, null, "Our collections")), React.createElement("p", { className: "sub" }, React.createElement(Txt, null, "Choose a collection and find the watch that feels like yours.")), React.createElement("div", { className: "tiles" }, cols.map((c, i) => React.createElement(ColCard, { key: c, name: c, i, count: products.filter((p) => p.cat === c).length, onClick: () => goCol(c), owner: r.owner })))), React.createElement("div", { className: "wrap sec" }, React.createElement("h2", null, React.createElement(Txt, null, "Complete the set")), React.createElement("p", { className: "sub" }, React.createElement(Txt, null, "Gift boxes, straps, polishing cloths and watch boxes, made to match your SAMAY.")), React.createElement("button", { className: "btn", onClick: () => go("acc") }, React.createElement(Txt, null, "Shop accessories"))), React.createElement("div", { className: "wrap sec" }, React.createElement("h2", null, React.createElement(Txt, null, "The SAMAY way")), React.createElement("p", { className: "sub" }, React.createElement(Txt, null, "Four promises we make with every watch.")), React.createElement("div", { className: "vals" }, React.createElement("div", null, React.createElement("h3", null, React.createElement(Txt, null, "Made by hand, with love")), React.createElement("p", null, React.createElement(Txt, null, "From the first cut of the case to the last polish of the dial, each watch passes through a few careful hands. Nothing is rushed, because time deserves better."))), React.createElement("div", null, React.createElement("h3", null, React.createElement(Txt, null, "The essence of Kolkata")), React.createElement("p", null, React.createElement(Txt, null, "Our dials borrow from the city we love: the blue of monsoon evenings, the brass of old tram bells, the gold of Puja lights and the slow poetry of College Street."))), React.createElement("div", null, React.createElement("h3", null, React.createElement(Txt, null, "A heritage of India")), React.createElement("p", null, React.createElement(Txt, null, "India has honoured time with artistry for centuries, from the sundials of Jaipur to temple clocks. We carry that craft forward in every piece."))), React.createElement("div", null, React.createElement("h3", null, React.createElement(Txt, null, "Warranty you can trust")), React.createElement("p", null, React.createElement(Txt, null, "Two years on the movement and one year on the colour of the case, so your SAMAY stays as good as new."))))), React.createElement(HomeSections, { sections: sections || [], owner: r.owner, act: secAct, go }));
}
const SOC = [["instagram", "Instagram", "https://www.instagram.com/"], ["facebook", "Facebook", "https://www.facebook.com/"], ["twitter", "X (Twitter)", "https://x.com/"], ["youtube", "YouTube", "https://www.youtube.com/"]];
function SocIcon({ k }) {
  const m = { instagram: React.createElement(React.Fragment, null, React.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "5" }), React.createElement("circle", { cx: "12", cy: "12", r: "4" }), React.createElement("circle", { cx: "17.3", cy: "6.7", r: ".6" })), facebook: React.createElement("path", { d: "M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" }), twitter: React.createElement("path", { d: "M4 4l16 16M20 4L4 20" }), youtube: React.createElement(React.Fragment, null, React.createElement("rect", { x: "2.5", y: "5.5", width: "19", height: "13", rx: "4" }), React.createElement("path", { d: "M10 9l5 3-5 3z" })) };
  return React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }, m[k]);
}
const Social = ({ social, owner, edit }) => React.createElement("div", { className: "social" }, React.createElement("span", { className: "eyebrow" }, React.createElement(Txt, null, "Follow SAMAY")), React.createElement("div", { className: "socrow" }, SOC.map(([k, n, d]) => React.createElement("a", { key: k, className: "btn alt sm soc", href: social[k] || d, target: "_blank", rel: "noopener noreferrer", "aria-label": n, title: n }, React.createElement(SocIcon, { k }))), owner && React.createElement("button", { className: "btn sm", onClick: edit }, "Edit links")));
function SocialForm({ init, onSave, close }) {
  const [f, setF] = useState({ instagram: "", facebook: "", twitter: "", youtube: "", ...init }), [er, setEr] = useState("");
  const sub = (ev) => {
    ev.preventDefault();
    const o = {};
    for (const [k, n] of SOC) {
      const v = (f[k] || "").trim();
      if (v && !/^https:\/\//i.test(v)) {
        setEr(n + " link must start with https://");
        return;
      }
      o[k] = v;
    }
    onSave(o);
  };
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("form", { className: "panel", onClick: (e) => e.stopPropagation(), onSubmit: sub }, React.createElement("h2", null, "Social media links"), React.createElement("p", { style: { color: "var(--muted)" } }, "Paste your page links. Leave a box empty to link to that platform’s home page."), SOC.map(([k, n]) => React.createElement("div", { key: k }, React.createElement("label", { htmlFor: "s" + k }, n), React.createElement("input", { id: "s" + k, type: "url", placeholder: "https://", value: f[k] || "", onChange: (e) => setF({ ...f, [k]: e.target.value }) }))), er && React.createElement("p", { className: "err" }, er), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit" }, "Save links"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
function ColArt({ i }) {
  const P = [["#1b2440", "#8f6a2a"], ["#14213d", "#c9a45c"], ["#2f3b3a", "#b08d57"], ["#0e3b43", "#d8b98a"], ["#3a2a1d", "#c9a45c"]], [a, b] = P[i % P.length];
  return React.createElement("svg", { viewBox: "0 0 200 200", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" }, React.createElement("defs", null, React.createElement("linearGradient", { id: "cg" + i, x1: "0", y1: "0", x2: "1", y2: "1" }, React.createElement("stop", { offset: "0", stopColor: a }), React.createElement("stop", { offset: "1", stopColor: b }))), React.createElement("rect", { width: "200", height: "200", fill: "url(#cg" + i + ")" }), React.createElement("circle", { cx: "100", cy: "92", r: "48", fill: "none", stroke: "#fff", strokeOpacity: ".55", strokeWidth: "3" }), [...Array(12)].map((_, k) => React.createElement("line", { key: k, x1: "100", y1: "50", x2: "100", y2: k % 3 ? 54 : 58, stroke: "#fff", strokeOpacity: ".7", strokeWidth: "2", transform: "rotate(" + k * 30 + " 100 92)" })), React.createElement("line", { x1: "100", y1: "92", x2: "100", y2: "62", stroke: "#fff", strokeWidth: "3", strokeLinecap: "round" }), React.createElement("line", { x1: "100", y1: "92", x2: "122", y2: "102", stroke: "#fff", strokeWidth: "3", strokeLinecap: "round" }));
}
function ColCard({ name, i, count, active, onClick, owner }) {
  const c = useContext(CTX);
  const m = c.colMedia && c.colMedia[name] || {};
  const vc = c.vcrops && c.vcrops["c:" + name];
  const up = (kind) => (ev) => {
    const f = ev.target.files[0];
    ev.target.value = "";
    if (f) c.setColMedia(name, kind, f);
  };
  return React.createElement("div", { className: "colc" + (active ? " on" : "") }, React.createElement("button", { className: "colb", onClick, "aria-label": "Open " + name + " collection", "aria-pressed": !!active }, React.createElement("span", { className: "colm" }, m.video ? React.createElement("video", { src: m.video, poster: m.img || void 0, autoPlay: true, muted: true, loop: true, playsInline: true, style: vstyle(vc) }) : m.img ? React.createElement(React.Fragment, null, React.createElement("span", { className: "fitbg", style: { backgroundImage: "url(" + m.img + ")" } }), React.createElement("img", { className: "fitfg", src: m.img, alt: "", decoding: "async" })) : React.createElement(ColArt, { i })), React.createElement("span", { className: "colshade" }), React.createElement("span", { className: "colt" }, React.createElement("b", { className: "serif" }, name === "All" ? React.createElement(Txt, null, "All") : React.createElement(Ed, { v: name, on: (v) => c.renameCol(name, v) })), React.createElement("small", null, count, " ", React.createElement(Txt, null, "watches")))), owner && React.createElement("div", { className: "cown" }, React.createElement("label", { className: "btn sm" }, "Picture", React.createElement("input", { className: "sr", type: "file", accept: "image/*", onChange: up("img") })), React.createElement("label", { className: "btn sm" }, "Video", React.createElement("input", { className: "sr", type: "file", accept: "video/*", onChange: up("video") })), (m.img || m.video) && React.createElement("button", { className: "btn red sm", onClick: () => c.setColMedia(name, "reset") }, "Reset")));
}
function CardPics({ p }) {
  const list = p.imgs && p.imgs.length ? p.imgs : p.img ? [p.img] : [];
  if (!list.length) return React.createElement(Pic, { p });
  return React.createElement("span", { className: "cpics" + (list.length > 1 ? " multi" : "") }, list.slice(0, 2).map((d, i) => React.createElement("img", { key: i, className: "cp i" + i, src: d, alt: i ? "" : p.name, decoding: "async" })));
}
function RevealImg({ src, alt, i, k }) {
  const r = useRef(null), [on, setOn] = useState(false);
  useEffect(() => {
    const el = r.current;
    if (!el) return;
    const fb = setTimeout(() => {
      const b = el.getBoundingClientRect();
      if (b.top < innerHeight && b.bottom > 0) setOn(true);
    }, 1800);
    if (!("IntersectionObserver" in window)) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        setOn(true);
        io.disconnect();
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(fb);
    };
  }, []);
  return React.createElement("div", { ref: r, className: "vslot", style: { "--k": k || 0 } }, React.createElement("div", { className: "vcard" + (on ? " in" : ""), style: { "--d": i % 2 * 140 + "ms" } }, React.createElement("img", { src, alt, decoding: "async" })));
}
function Gallery({ p, list: L }) {
  const list = L || (p.imgs && p.imgs.length ? p.imgs : p.img ? [p.img] : []);
  const [ix, setIx] = useState(0);
  if (!list.length) return React.createElement(Pic, { p });
  const [m, ...rest] = list;
  const sc = (e) => {
    const el = e.currentTarget, c = el.scrollLeft + el.clientWidth / 2;
    let best = 0, bd = 1e9;
    el.querySelectorAll(".vslot").forEach((s, n) => {
      const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - c);
      if (d < bd) {
        bd = d;
        best = n;
      }
    });
    setIx(best);
  };
  return React.createElement(React.Fragment, null, React.createElement("div", { className: "vgal" + (rest.length ? "" : " solo"), onScroll: rest.length ? sc : void 0 }, React.createElement("div", { className: "vcol0" }, React.createElement("div", { className: "vmain" }, React.createElement(RevealImg, { src: m, alt: p.name + " main photo", i: 0, k: 0 }))), rest.length > 0 && React.createElement("div", { className: "vcol" }, rest.map((d, j) => React.createElement(RevealImg, { key: j, src: d, alt: p.name + " photo " + (j + 2), i: j, k: j + 1 })))), rest.length > 0 && React.createElement("div", { className: "vdots", "aria-hidden": "true" }, list.map((_, n) => React.createElement("i", { key: n, className: n === ix ? "on" : "" }))));
}
function Banner({ cat: cat0, videos, owner, setVideo }) {
  const { renameCol, vcrops } = useContext(CTX);
  const cat = cat0 || "All";
  const src = videos[cat] || videos.All || DEFVID;
  const up = (ev) => {
    const f = ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("video/")) {
      emit("samay-note", "Please choose a video file.");
      return;
    }
    if (f.size > 4 * 1024 * 1024) {
      emit("samay-note", "That video is over 4 MB. Please choose a shorter or smaller clip.");
      return;
    }
    cropVideo(f, 16 / 6, (res) => {
      const r = new FileReader();
      r.onload = () => setVideo(cat, r.result, res.crop);
      r.readAsDataURL(f);
    });
  };
  return React.createElement("section", { className: "banner" }, src ? React.createElement("video", { key: src.length, className: "bgvid", src, autoPlay: true, muted: true, loop: true, playsInline: true, style: vstyle(vcrops && vcrops["b:" + (videos[cat] ? cat : "All")]) }) : React.createElement("div", { className: "bgfallback" }), React.createElement("div", { className: "shade" }), React.createElement("div", { className: "wrap btxt" }, React.createElement("span", { className: "eyebrow" }, React.createElement(Txt, null, "Handcrafted in Kolkata")), React.createElement("h1", { className: "serif" }, cat === "All" ? React.createElement(Txt, null, "The Collection") : React.createElement(React.Fragment, null, React.createElement(Ed, { v: cat, on: (v) => renameCol(cat, v) }), " ", React.createElement(Txt, null, "Collection"))), React.createElement("p", null, React.createElement(Txt, null, "Watches made by hand, with care and love.")), owner && React.createElement("div", { className: "ctl" }, React.createElement("label", { className: "btn sm filebtn" }, "Change video", React.createElement("input", { type: "file", accept: "video/*", hidden: true, onChange: up })), videos[cat] && React.createElement("button", { className: "btn red sm", onClick: () => setVideo(cat, null) }, "Remove video"), React.createElement("small", null, "Applies to ", cat === "All" ? "all collections" : cat, ". Short loop, under 4 MB."))));
}
function RefBox() {
  const r = useRef(null);
  useEffect(() => {
    if (window.SamayReferral && r.current) window.SamayReferral.mountCodeBox(r.current);
  }, []);
  return window.SamayReferral ? React.createElement("div", { ref: r }) : null;
}
function CartPanel({ cart, products, accs, setCart, close }) {
  const rows = cart.map((c) => {
    const it = (c.t === "w" ? products : accs).find((x) => x.id === c.id);
    return it ? { ...c, it } : null;
  }).filter(Boolean);
  const unit = (r) => fp(r.it) + (r.cu ? Number(r.cu.add) || 0 : 0);
  const total = rows.reduce((a, r) => a + unit(r) * r.q, 0);
  const [, rvTick] = useState(0), [ordBusy, setOrdBusy] = useState(false);
  useEffect(() => {
    const f = () => rvTick((x) => x + 1);
    window.addEventListener("samay:referral-change", f);
    return () => window.removeEventListener("samay:referral-change", f);
  }, []);
  const RS = window.SamayReferral, rdisc = RS ? Math.min(RS.discount(), total) : 0, payable = total - rdisc;
  const chg = (k, d) => setCart((l) => l.map((x) => x.k === k ? { ...x, q: Math.max(1, Math.min(20, x.q + d)) } : x));
  const [gone, setGone] = useState([]);
  const rm = (k) => {
    if (gone.includes(k)) return;
    setGone((g) => [...g, k]);
    setTimeout(() => {
      setCart((l) => l.filter((x) => x.k !== k));
      setGone((g) => g.filter((x) => x !== k));
    }, 400);
  };
  const msg = "Hi ! I would like to order:\n" + rows.map((r, i) => i + 1 + ". " + r.it.name + (r.sz ? " (" + r.sz + " mm" + (r.cn ? ", " + r.cn : "") + ")" : "") + " x" + r.q + " - " + inr(unit(r) * r.q) + (r.cu ? "\n   Custom: Case - " + r.cu.cname + ", Strap - " + r.cu.sname : "") + (r.t === "w" ? "\n   " + watchLink(r.it.id) : "")).join("\n") + "\nTotal: " + inr(total) + (rdisc ? "\nReferral code " + RS.appliedCode() + ": -" + inr(rdisc) + "\nTo pay: " + inr(payable) : "");
  const sendOrder = (e) => {
    track("contact", CUR.ref);
    if (!(RS && RS.user())) return;
    e.preventDefault();
    if (ordBusy) return;
    const w = window.open("about:blank", "_blank");
    setOrdBusy(true);
    RS.placeOrder({ items: rows.map((r) => ({ name: r.it.name + (r.sz ? " " + r.sz + "mm" : ""), qty: r.q, price: unit(r) })) }).then((res) => {
      setOrdBusy(false);
      if (!res.ok) {
        if (w) w.close();
        emit("samay-note", res.error || "Could not save your order. Please try again.");
        return;
      }
      const m2 = msg + "\nOrder ID: " + res.orderId + (res.discount ? "\nAmount to pay: " + inr(res.payable) : "");
      const u = "https://wa.me/919748841904?text=" + encodeURIComponent(m2);
      if (w) w.location.href = u;
      else window.location.href = u;
    });
  };
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("div", { className: "panel cartp", onClick: (e) => e.stopPropagation() }, React.createElement("h2", null, React.createElement(Txt, null, "Your cart")), rows.length ? React.createElement(React.Fragment, null, rows.map((r) => React.createElement("div", { className: "crow" + (gone.includes(r.k) ? " out" : ""), key: r.k }, React.createElement("div", { className: "thumb" }, r.t === "w" ? React.createElement(Pic, { p: r.it }) : r.it.img ? React.createElement("img", { src: r.it.img, alt: "" }) : React.createElement(AccArt, { k: r.it.kind })), React.createElement("div", { className: "cin" }, React.createElement("b", null, r.it.name), React.createElement("small", null, r.sz ? r.sz + " mm" + (r.cn ? " · " + r.cn : "") : r.it.kind, r.cu && React.createElement(React.Fragment, null, React.createElement("br", null), r.cu.cname, " · ", r.cu.sname)), React.createElement("span", { className: "price" }, inr(unit(r)))), React.createElement("div", { className: "qty" }, React.createElement("button", { className: "btn sm", "aria-label": "Decrease", onClick: () => chg(r.k, -1) }, "−"), React.createElement("span", null, r.q), React.createElement("button", { className: "btn sm", "aria-label": "Increase", onClick: () => chg(r.k, 1) }, "+"), React.createElement("button", { className: "btn red sm rmbtn", "aria-label": "Remove", onClick: () => rm(r.k) }, React.createElement("span", null, "✕"))))), React.createElement(RefBox, null), rdisc > 0 && React.createElement("div", { className: "ctotal", style: { fontSize: ".95rem" } }, React.createElement("span", null, "Referral discount"), React.createElement("b", null, "-" + inr(rdisc))), React.createElement("div", { className: "ctotal" }, React.createElement("span", null, React.createElement(Txt, null, "Total")), React.createElement("b", { className: "serif" }, inr(payable))), React.createElement("div", { className: "cta" }, React.createElement("a", { className: "btn", href: "https://wa.me/919748841904?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener noreferrer", onClick: sendOrder }, React.createElement(Txt, null, ordBusy ? "Saving your order…" : "Order on WhatsApp")), React.createElement("button", { className: "btn alt", onClick: close }, React.createElement(Txt, null, "Continue shopping")))) : React.createElement(React.Fragment, null, React.createElement("p", { style: { color: "var(--muted)" } }, React.createElement(Txt, null, "Your cart is empty. Add a watch you love.")), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", onClick: close }, "Continue shopping")))));
}
function Shop({ products, cols, cat, setCat, owner, addP, addC, delC, videos, setVideo, ...r }) {
  const { renameCol } = useContext(CTX);
  const [sort, setSort] = useState("new"), [q, setQ] = useState(""), [gen, setGen] = useState("all");
  const list = useMemo(() => {
    let l = products.filter((p) => (cat === "All" || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()) && (gen === "all" || p.gender === gen || p.gender === "both"));
    if (sort === "lo") l = [...l].sort((a, b) => fp(a) - fp(b));
    if (sort === "hi") l = [...l].sort((a, b) => fp(b) - fp(a));
    if (sort === "new") l = [...l].reverse();
    l = [...l].sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0));
    return l;
  }, [products, cat, sort, q, gen]);
  const picked = cat != null;
  const countOf = (c) => c === "All" ? products.length : products.filter((p) => p.cat === c).length;
  return React.createElement(React.Fragment, null, React.createElement(Banner, { cat, videos, owner, setVideo }), !picked ? React.createElement("div", { className: "wrap sec" }, React.createElement("h2", null, React.createElement(Txt, null, "Choose a collection")), React.createElement("p", { className: "sub" }, React.createElement(Txt, null, "Tap a collection to see its watches.")), React.createElement("div", { className: "colrow big" }, ["All", ...cols].map((c, i) => React.createElement(ColCard, { key: c, name: c, i, count: countOf(c), onClick: () => {
    setCat(c);
    window.scrollTo(0, 0);
  }, owner }))), owner && React.createElement("div", { className: "tags wrapit" }, React.createElement("button", { className: "btn sm", onClick: addP }, "+ Add product"), React.createElement("button", { className: "btn sm", onClick: addC }, "+ Add collection"))) : React.createElement("div", { className: "wrap sec" }, React.createElement("button", { className: "btn alt sm", onClick: () => {
    setCat(null);
    window.scrollTo(0, 0);
  } }, "‹ ", React.createElement(Txt, null, "All collections")), React.createElement("h2", { style: { marginTop: 18 } }, cat === "All" ? React.createElement(Txt, null, "All watches") : React.createElement(Ed, { v: cat, on: (v) => renameCol(cat, v) })), React.createElement("p", { className: "sub" }, list.length, " ", React.createElement(Txt, null, "handcrafted watches")), owner && React.createElement("div", { className: "tags wrapit" }, React.createElement("button", { className: "btn sm", onClick: addP }, "+ Add product"), React.createElement("button", { className: "btn sm", onClick: addC }, "+ Add collection"), cat !== "All" && React.createElement("button", { className: "btn red sm", onClick: () => delC(cat) }, "Remove “", cat, "” collection")), React.createElement("div", { className: "filters" }, React.createElement("input", { placeholder: "Search watches", value: q, onChange: (e) => setQ(e.target.value), "aria-label": "Search watches" }), React.createElement("select", { value: sort, onChange: (e) => setSort(e.target.value), "aria-label": "Sort" }, React.createElement("option", { value: "new" }, "Newest first"), React.createElement("option", { value: "lo" }, "Price: low to high"), React.createElement("option", { value: "hi" }, "Price: high to low")), (owner || products.some((p) => p.gender)) && /* @__PURE__ */ React.createElement("select", { value: gen, onChange: (e) => setGen(e.target.value), "aria-label": "Show watches for" }, /* @__PURE__ */ React.createElement("option", { value: "all" }, "For everyone"), /* @__PURE__ */ React.createElement("option", { value: "men" }, "Men"), /* @__PURE__ */ React.createElement("option", { value: "women" }, "Women"))), list.length ? React.createElement(Grid, { list, owner, ...r }) : React.createElement("p", null, React.createElement(Txt, null, "No watches match your search. Try another collection or clear the search box."))));
}
const DEFSPEC = { movement: "Japanese Miyota movement", case: "Stainless steel", warranty: "2 years on the movement, 1 year on case colour", extra: [] };
const cleanSpecs = (x) => {
  const o = { ...DEFSPEC, ...x || {} };
  return { movement: (o.movement || "").trim() || DEFSPEC.movement, case: (o.case || "").trim() || DEFSPEC.case, warranty: (o.warranty || "").trim() || DEFSPEC.warranty, warrantyInfo: (o.warrantyInfo || "").trim(), extra: (o.extra || []).filter((r) => r.k.trim() && r.v.trim()) };
};
const KINDS = ["Gift box", "Watch strap", "Watch cloth", "Watch box", "Other"];
const ACC_SEED = [{ id: 101, name: "Signature Gift Box", kind: "Gift box", price: 1200, disc: 0, desc: "A keepsake box tied with a brass-toned ribbon, made to present a SAMAY with love." }, { id: 102, name: "Hand-stitched Leather Strap", kind: "Watch strap", price: 2800, disc: 0, desc: "Full-grain leather, stitched by hand and finished with a stainless steel buckle." }, { id: 103, name: "Microfibre Watch Cloth", kind: "Watch cloth", price: 350, disc: 0, desc: "A soft, lint-free cloth that keeps the case and crystal shining." }, { id: 104, name: "Heritage Watch Box", kind: "Watch box", price: 1800, disc: 10, desc: "A lined wooden box with a cushioned pillow, for safe keeping at home or on the road." }];
const loadAccs = () => pick("samay_accs", EMB.accs, ACC_SEED);
const saveAccs = (l) => {
  STORE.accs = l;
  flush();
};
function AccArt({ k }) {
  const A = { "Gift box": React.createElement(React.Fragment, null, React.createElement("rect", { x: "40", y: "85", width: "120", height: "85", rx: "6", fill: "#1b2440" }), React.createElement("rect", { x: "34", y: "65", width: "132", height: "28", rx: "6", fill: "#26335c" }), React.createElement("rect", { x: "94", y: "65", width: "12", height: "105", fill: "#c9a45c" }), React.createElement("path", { d: "M100 65c-25-30-45-5-25 0zM100 65c25-30 45-5 25 0z", fill: "none", stroke: "#c9a45c", strokeWidth: "6" })), "Watch strap": React.createElement(React.Fragment, null, React.createElement("rect", { x: "72", y: "10", width: "56", height: "180", rx: "24", fill: "#6b4a2b" }), React.createElement("path", { d: "M82 24v152M118 24v152", stroke: "#d8b98a", strokeWidth: "2", strokeDasharray: "5 5" }), [110, 130, 150].map((y) => React.createElement("circle", { key: y, cx: "100", cy: y, r: "4.5", fill: "#3a2616" })), React.createElement("rect", { x: "66", y: "52", width: "68", height: "14", rx: "4", fill: "none", stroke: "#b9bfc9", strokeWidth: "5" })), "Watch cloth": React.createElement(React.Fragment, null, React.createElement("rect", { x: "38", y: "56", width: "124", height: "92", rx: "12", fill: "#8aa0b8" }), React.createElement("path", { d: "M38 90h124M38 122h124", stroke: "#fff", strokeOpacity: ".4" }), React.createElement("rect", { x: "118", y: "124", width: "36", height: "16", rx: "3", fill: "#1b2440" })), "Watch box": React.createElement(React.Fragment, null, React.createElement("rect", { x: "34", y: "96", width: "132", height: "72", rx: "8", fill: "#3a2a1d" }), React.createElement("rect", { x: "34", y: "62", width: "132", height: "40", rx: "8", fill: "#4b3826" }), React.createElement("circle", { cx: "100", cy: "132", r: "22", fill: "#f1e6d2" }), React.createElement("rect", { x: "92", y: "94", width: "16", height: "12", rx: "3", fill: "#c9a45c" })) };
  return React.createElement("svg", { viewBox: "0 0 200 200", "aria-hidden": "true" }, A[k] || React.createElement("circle", { cx: "100", cy: "100", r: "50", fill: "#8c93a0" }));
}
function AccCard({ a, owner, del, edit, add }) {
  const { patchA } = useContext(CTX);
  return React.createElement("article", { className: "card" }, React.createElement("div", { className: "img", style: { cursor: "default" } }, a.img ? React.createElement("img", { src: a.img, alt: a.name }) : React.createElement(AccArt, { k: a.kind }), a.disc > 0 && React.createElement("span", { className: "badge" }, a.disc, "% OFF")), React.createElement("div", { className: "body" }, React.createElement("span", { className: "eyebrow" }, React.createElement(Ed, { v: a.kind, on: (v) => patchA(a.id, { kind: v }) })), React.createElement("h3", null, React.createElement(Ed, { v: a.name, on: (v) => patchA(a.id, { name: v }) })), React.createElement(Price, { p: a }), React.createElement("p", { style: { color: "var(--muted)", margin: "4px 0", fontSize: ".92rem" } }, React.createElement(Ed, { multi: true, v: a.desc, on: (v) => patchA(a.id, { desc: v }) })), React.createElement("div", { className: "acts" }, React.createElement(CartBtn, { cls: "sm", onAdd: () => add(a) }), React.createElement("button", { className: "btn alt sm", onClick: openCart }, React.createElement(Txt, null, "Go To Cart")), React.createElement(WABtn, { cls: "btn alt sm", label: "Contact The Boutique", msg: "Hi ! I have a query about this accessory" }), owner && React.createElement(React.Fragment, null, React.createElement("button", { className: "btn sm", onClick: () => edit(a) }, "Edit"), React.createElement("button", { className: "btn red sm", onClick: () => del(a) }, "Remove")))));
}
const Accessories = ({ accs, owner, addA, edit, del, add }) => React.createElement("div", { className: "wrap sec" }, React.createElement("span", { className: "eyebrow" }, React.createElement(Txt, null, "Care, gift and carry")), React.createElement("h2", null, React.createElement(Txt, null, "Accessories")), React.createElement("p", { className: "sub" }, React.createElement(Txt, null, "Gift boxes, watch straps, watch cloths and watch boxes, chosen to go with every SAMAY.")), owner && React.createElement("div", { className: "tags" }, React.createElement("button", { className: "btn sm", onClick: addA }, "+ Add accessory")), accs.length ? React.createElement("div", { className: "grid" }, accs.map((a) => React.createElement(AccCard, { key: a.id, a, owner, edit, del, add }))) : React.createElement("p", null, React.createElement(Txt, null, "No accessories yet. Please check back soon.")));
function Specs({ p, sz, setSz }) {
  const sizes = p.sizes && p.sizes.length ? p.sizes : [32, 35, 38];
  return React.createElement("div", { className: "sizes" }, React.createElement("span", { className: "lab" }, React.createElement(Txt, null, "Dial size")), sizes.map((n) => React.createElement("button", { key: n, type: "button", className: "chip" + (sz === n ? " on" : ""), onClick: () => setSz(n) }, n, " mm")));
}
const DEFCASES = [{ id: "steel", name: "Polished steel", hex: "#c7ccd4", add: 0 }, { id: "gold", name: "Gold tone", hex: "#d4af37", add: 0 }, { id: "rose", name: "Rose gold tone", hex: "#d9a08a", add: 0 }, { id: "black", name: "Matte black", hex: "#2b2d33", add: 0 }];
const DEFSTRAPS = [{ id: "brown", name: "Brown textured leather", hex: "#5a3b22", add: 0 }, { id: "black", name: "Black leather", hex: "#1f1f22", add: 0 }, { id: "tan", name: "Tan leather", hex: "#b88a52", add: 0 }, { id: "olive", name: "Olive green leather", hex: "#4a5a3a", add: 0 }];
function Customiser({ p, v, sz, add }) {
  const { patchP } = useContext(CTX), [ci, setCi] = useState(0), [si, setSi] = useState(0), cu = p.custom;
  if (!cu || !cu.on) return null;
  const cases = cu.cases && cu.cases.length ? cu.cases : DEFCASES, straps = cu.straps && cu.straps.length ? cu.straps : DEFSTRAPS;
  const co = cases[Math.min(ci, cases.length - 1)], so = straps[Math.min(si, straps.length - 1)], extra = (Number(co.add) || 0) + (Number(so.add) || 0), total = fp(p) + extra;
  const ren = (g, i, val) => patchP(p.id, (x) => {
    const c = x.custom || {};
    const base = g === "cases" ? c.cases && c.cases.length ? c.cases : DEFCASES : c.straps && c.straps.length ? c.straps : DEFSTRAPS;
    return { ...x, custom: { ...c, [g]: base.map((o, n) => n === i ? { ...o, name: val } : o) } };
  });
  const pick2 = { ci: co.id, si: so.id, cname: co.name, sname: so.name, add: extra };
  const msg = "Hi ! I would like a customised watch:\n" + p.name + (v ? " (" + v.name + ")" : "") + ", " + sz + " mm\nCase: " + co.name + "\nStrap: " + so.name + "\nPrice: " + inr(total) + "\n" + watchLink(p.id);
  const Group = ({ title, g, list, cur, setCur }) => React.createElement("div", { className: "cgroup" }, React.createElement("h3", { className: "serif" }, React.createElement(Txt, null, title), ": ", React.createElement("span", null, (list[Math.min(cur, list.length - 1)] || {}).name)), React.createElement("div", { className: "copts" }, list.map((o, i) => React.createElement("button", { key: o.id || i, type: "button", className: "copt" + (i === cur ? " on" : ""), "aria-pressed": i === cur, onClick: () => setCur(i) }, React.createElement("i", { style: { background: o.hex } }), React.createElement("span", null, React.createElement(Ed, { v: o.name, on: (val) => ren(g, i, val) })), Number(o.add) > 0 && React.createElement("small", null, "+", inr(Number(o.add)))))));
  return React.createElement("section", { className: "custsec", id: "customise", "aria-label": "Customise your watch" }, React.createElement("div", { className: "custprev" }, React.createElement(Watch, { c: v ? v.hex : p.color || "#1b2440", s: so.hex, cs: co.hex }), React.createElement("small", null, React.createElement(Txt, null, "Preview is an illustration. Your watch is handcrafted to the finish you choose."))), React.createElement("div", { className: "custui" }, React.createElement("span", { className: "eyebrow" }, React.createElement(Txt, null, "Make it yours")), React.createElement("h2", { className: "serif" }, React.createElement(Txt, null, "Customise your watch")), React.createElement(Group, { title: "Case", g: "cases", list: cases, cur: ci, setCur: setCi }), React.createElement(Group, { title: "Strap", g: "straps", list: straps, cur: si, setCur: setSi }), React.createElement("div", { className: "custtot" }, React.createElement("span", null, React.createElement(Txt, null, "Your price")), React.createElement("b", { className: "serif" }, inr(total)), extra > 0 && React.createElement("small", null, "(", inr(fp(p)), " + ", inr(extra), " ", React.createElement(Txt, null, "for your choices"), ")")), React.createElement("div", { className: "cta" }, React.createElement(CartBtn, { label: "Add custom watch to cart", onAdd: () => add(p, sz, v ? v.name : void 0, pick2) }), React.createElement(WABtn, { cls: "btn alt", label: "Ask about this design", msg }))));
}
const DEFWINFO = "Your SAMAY is covered against manufacturing defects from the date of purchase: 2 years on the movement and 1 year on the colour of the case. The warranty does not cover accidental damage, water entry beyond the stated water resistance, strap wear, or repairs by anyone other than SAMAY. To make a claim, message the boutique on WhatsApp with your order details and we will guide you.";
// pop-ups that should close with the phone's Back button
const POP = { stack: [], ignore: 0 };
const popOpen = (close) => {
  try {
    history.pushState({ samay: 1, pop: 1 }, "");
    POP.stack.push(close);
  } catch (e) {
  }
};
const popClose = () => {
  if (!POP.stack.length) return;
  POP.stack.pop();
  POP.ignore++;
  try {
    history.back();
  } catch (e) {
    POP.ignore--;
  }
};
function WInfo({ p }) {
  const [o, setO] = useState(false), { patchP } = useContext(CTX), sp = { ...DEFSPEC, ...p.specs || {} }, live = useRef(false);
  live.current = o;
  const open = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setO(true);
    popOpen(() => setO(false));
  };
  const close = () => {
    setO(false);
    popClose();
  };
  useEffect(() => {
    if (!o) return;
    const k = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [o]);
  useEffect(() => () => {
    if (live.current) popClose();
  }, []);
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { type: "button", className: "winfo", "aria-label": "Warranty details", title: "Warranty details", onClick: open }, "i"), o && ReactDOM.createPortal(/* @__PURE__ */ React.createElement("div", { className: "modal wmodal", onClick: (e) => {
    e.stopPropagation();
    close();
  } }, /* @__PURE__ */ React.createElement("div", { className: "panel wbig", role: "dialog", "aria-modal": "true", "aria-label": "Warranty details", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("div", { className: "whead" }, /* @__PURE__ */ React.createElement("h2", null, /* @__PURE__ */ React.createElement(Txt, null, "Warranty details")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "wx", "aria-label": "Close", onClick: close }, "✕")), /* @__PURE__ */ React.createElement("div", { className: "wbody" }, /* @__PURE__ */ React.createElement("p", { className: "wlead" }, /* @__PURE__ */ React.createElement("b", null, sp.warranty)), /* @__PURE__ */ React.createElement("p", { className: "wtext" }, /* @__PURE__ */ React.createElement(Ed, { multi: true, v: sp.warrantyInfo || DEFWINFO, on: (v) => patchP(p.id, (x) => ({ ...x, specs: { ...DEFSPEC, ...x.specs || {}, warrantyInfo: v } })) }))), /* @__PURE__ */ React.createElement("div", { className: "wfoot" }, /* @__PURE__ */ React.createElement("button", { className: "btn", type: "button", onClick: close }, "Close")))), document.body));
}
function SpecGrid({ p, sz }) {
  const { patchP } = useContext(CTX);
  const sizes = p.sizes && p.sizes.length ? p.sizes : [32, 35, 38];
  const sp = { ...DEFSPEC, ...p.specs || {} };
  const setSpec = (k, val) => patchP(p.id, (x) => ({ ...x, specs: { ...DEFSPEC, ...x.specs || {}, [k]: val } }));
  const setX = (i, k, val) => patchP(p.id, (x) => {
    const o = { ...DEFSPEC, ...x.specs || {} };
    return { ...x, specs: { ...o, extra: (o.extra || []).map((r, n) => n === i ? { ...r, [k]: val } : r) } };
  });
  const rows = [[React.createElement(Txt, null, "Movement"), React.createElement(Ed, { v: sp.movement, on: (v) => setSpec("movement", v) })], [React.createElement(Txt, null, "Case"), React.createElement(Ed, { v: sp.case, on: (v) => setSpec("case", v) })], [React.createElement(Txt, null, "Dial size"), React.createElement(React.Fragment, null, React.createElement(Txt, null, "Available in"), " ", sizes.join(" mm, "), " mm")], [React.createElement(Txt, null, "Selected size"), sz + " mm"], [React.createElement(React.Fragment, null, React.createElement(Txt, null, "Warranty"), React.createElement(WInfo, { p })), React.createElement(Ed, { v: sp.warranty, on: (v) => setSpec("warranty", v) })], ...(sp.extra || []).map((r, i) => [React.createElement(Ed, { v: r.k, on: (v) => setX(i, "k", v) }), React.createElement(Ed, { v: r.v, on: (v) => setX(i, "v", v) })])];
  return React.createElement("section", { className: "specsec", "aria-label": "Specifications" }, React.createElement("h2", { className: "spech" }, React.createElement(Txt, null, "Specifications")), React.createElement("dl", { className: "specgrid" }, rows.map(([k, v], i) => React.createElement("div", { key: i }, React.createElement("dt", null, k), React.createElement("dd", null, v)))));
}
const mixc = (h, t, a) => {
  let r;
  if (Array.isArray(h)) r = h;
  else {
    h = String(h || "#2a5d3a").replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    r = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) || 0);
  }
  const T = t === "w" ? 255 : 0;
  return "rgb(" + r.map((c) => Math.round(c + (T - c) * a)).join(",") + ")";
};
function dialColor(im) {
  const W = 120, H = Math.max(1, Math.round(120 * im.height / im.width)), c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.drawImage(im, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (d[i + 3] > 40 && (d[i] < 236 || d[i + 1] < 236 || d[i + 2] < 236)) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 - x0 < 10 || y1 - y0 < 10) {
    x0 = 0;
    x1 = W - 1;
    y0 = 0;
    y1 = H - 1;
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = (x1 - x0) / 2 * 0.85, R_ = [], G_ = [], B_ = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.hypot(x - cx, y - cy);
    if (r < R * 0.35 || r > R * 0.8) continue;
    const i = (y * W + x) * 4;
    if (d[i + 3] < 200) continue;
    R_.push(d[i]);
    G_.push(d[i + 1]);
    B_.push(d[i + 2]);
  }
  if (R_.length < 20) return null;
  const md = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  return [md(R_), md(G_), md(B_)];
}
function cutout(im) {
  const k = Math.min(1, 800 / Math.max(im.width, im.height)), W = Math.max(1, Math.round(im.width * k)), H = Math.max(1, Math.round(im.height * k)), c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.drawImage(im, 0, 0, W, H);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  const wh = (i) => Math.min(d[i], d[i + 1], d[i + 2]);
  let bs = 0, bn = 0;
  const edge = (x, y) => {
    bs += wh((y * W + x) * 4);
    bn++;
  };
  for (let x = 0; x < W; x += 4) {
    edge(x, 0);
    edge(x, H - 1);
  }
  for (let y = 0; y < H; y += 4) {
    edge(0, y);
    edge(W - 1, y);
  }
  if (bs / bn < 225) return null;
  const seen = new Uint8Array(W * H), st = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const p = y * W + x;
    if (seen[p]) return;
    if (wh(p * 4) < 225) return;
    seen[p] = 1;
    st.push(p);
  };
  for (let x = 0; x < W; x++) {
    push(x, 0);
    push(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    push(0, y);
    push(W - 1, y);
  }
  while (st.length) {
    const p = st.pop(), x = p % W, y = p / W | 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  for (let p = 0; p < W * H; p++) if (seen[p]) {
    const w = wh(p * 4);
    d[p * 4 + 3] = w >= 246 ? 0 : Math.round((246 - w) / 21 * 255);
  }
  g.putImageData(id, 0, 0);
  return c.toDataURL("image/png");
}
function ColourShowcase({ p, vs, vi, setVi }) {
  const { patchP } = useContext(CTX), n = vs.length, tx = useRef(0), [dl, setDl] = useState({}), [cu, setCu] = useState({});
  useEffect(() => {
    vs.forEach((x, i) => {
      const src = x.imgs && x.imgs[0];
      if (!src) return;
      const im = new Image();
      if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) im.crossOrigin = "anonymous";
      im.onerror = () => setCu((o) => ({ ...o, [x.id || i]: src }));
      im.onload = () => {
        try {
          const c = dialColor(im);
          if (c) setDl((o) => ({ ...o, [x.id || i]: c }));
          let u = null;
          try {
            u = cutout(im);
          } catch (e) {
          }
          setCu((o) => ({ ...o, [x.id || i]: u || src }));
        } catch (e) {
          setCu((o) => ({ ...o, [x.id || i]: src }));
        }
      };
      im.src = src;
    });
  }, [vs.map((x, i) => (x.id || i) + ":" + (x.imgs && x.imgs[0] ? x.imgs[0].length : 0)).join()]);
  const off = (i) => {
    let d = i - vi;
    if (n > 2) {
      const h = Math.floor(n / 2);
      d = (i - vi + n + h) % n - h;
    }
    return d;
  };
  const go = (d) => setVi((vi + d + n) % n);
  const rn = (i, v) => patchP(p.id, (q) => ({ ...q, variants: (q.variants || []).map((y, k) => k === i ? { ...y, name: v } : y) }));
  const Arr = ({ d }) => React.createElement("button", { type: "button", className: "sharr " + (d < 0 ? "l" : "r"), "aria-label": d < 0 ? "Previous colour" : "Next colour", onClick: () => go(d) }, React.createElement("svg", { viewBox: "0 0 24 24", width: "22", height: "22", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, React.createElement("path", { d: d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7" })));
  return React.createElement("section", { className: "showc", "aria-label": "Colour options", onTouchStart: (e) => {
    tx.current = e.touches[0].clientX;
  }, onTouchEnd: (e) => {
    const d = e.changedTouches[0].clientX - tx.current;
    if (Math.abs(d) > 45) go(d < 0 ? 1 : -1);
  } }, React.createElement("div", { className: "shbgs", "aria-hidden": "true" }, vs.map((x, i) => React.createElement("div", { key: x.id || i, className: "shbg" + (i === vi ? " on" : ""), style: { background: "radial-gradient(110% 95% at 88% 105%," + mixc(dl[x.id || i] || x.hex, "w", 0.5) + " 0%,transparent 62%),radial-gradient(80% 70% at 12% 8%," + mixc(dl[x.id || i] || x.hex, "w", 0.14) + " 0%,transparent 70%)," + mixc(dl[x.id || i] || x.hex, "k", 0.55) } }))), React.createElement("h2", { className: "shh serif" }, React.createElement(Txt, null, "Why Stop at One?")), React.createElement("div", { className: "shstage" }, vs.map((x, i) => {
    const o = off(i), a = Math.abs(o), im = x.imgs && x.imgs[0];
    return React.createElement("div", { key: x.id || i, className: "shslide" + (o === 0 ? " cur" : ""), style: { "--o": o, "--s": o === 0 ? 1 : 0.66, "--b": "0px", opacity: a === 0 ? 1 : a === 1 ? 0.34 : 0, zIndex: 10 - a, pointerEvents: a > 1 ? "none" : "auto" }, onClick: () => {
      if (o !== 0) setVi(i);
    } }, React.createElement("div", { className: "shimg" }, im ? cu[x.id || i] ? React.createElement("img", { src: cu[x.id || i], alt: p.name + " in " + x.name }) : null : React.createElement(Watch, { c: x.hex, s: p.strap })), React.createElement("div", { className: "shname serif" }, React.createElement(Ed, { v: x.name, on: (v) => rn(i, v) })));
  })), React.createElement(Arr, { d: -1 }), React.createElement(Arr, { d: 1 }), React.createElement("div", { className: "shdots" }, vs.map((x, i) => React.createElement("button", { key: x.id || i, type: "button", "aria-label": x.name, className: i === vi ? "on" : "", onClick: () => setVi(i) }))));
}
function Detail({ p, go, owner, edit, del, add }) {
  const [sz0, setSz] = useState(null), [vi0, setVi] = useState(0), { patchP, renameCol } = useContext(CTX);
  const all = p && p.sizes && p.sizes.length ? p.sizes : [32, 35, 38], sz = all.includes(sz0) ? sz0 : all[0];
  if (!p) return React.createElement("div", { className: "wrap sec" }, React.createElement("p", null, React.createElement(Txt, null, "This watch is no longer available.")), React.createElement("button", { className: "btn", onClick: () => go("shop") }, React.createElement(Txt, null, "Back to collection")));
  const vs = p.variants || [], vi = vs.length ? Math.min(vi0, vs.length - 1) : 0, v = vs[vi], cn = v ? v.name : void 0;
  const gl = v && v.imgs && v.imgs.length ? v.imgs : p.imgs && p.imgs.length ? p.imgs : p.img ? [p.img] : [];
  const setSpec = (k, val) => patchP(p.id, (x) => ({ ...x, specs: { ...DEFSPEC, ...x.specs || {}, [k]: val } }));
  const wmsg = "Hi ! I have a query about this watch\n" + p.name + (cn ? " (" + cn + ")" : "") + "\n" + watchLink(p.id);
  return React.createElement("div", { className: "wrap detailpage" }, React.createElement("div", { className: "stickycta" }, React.createElement(CartBtn, { onAdd: () => add(p, sz, cn) }), React.createElement(WABtn, { msg: wmsg })), React.createElement("div", { className: "detail" }, React.createElement("div", { className: "pic" }, p.disc > 0 && React.createElement("span", { className: "badge" }, p.disc, "% OFF"), React.createElement(Gallery, { key: p.id + "-" + vi, p, list: gl.length ? gl : null })), React.createElement("div", { className: "info" }, React.createElement("span", { className: "eyebrow", style: { display: "block" } }, React.createElement(Ed, { v: p.cat, on: (x) => renameCol(p.cat, x) }), " ", React.createElement(Txt, null, "collection")), React.createElement("h1", null, React.createElement(Ed, { v: p.name, on: (x) => patchP(p.id, { name: x }) })), React.createElement("div", { style: { margin: "6px 0 14px" } }, React.createElement(Price, { p, big: true })), React.createElement("p", { style: { color: "var(--muted)", fontSize: "1.05rem" } }, React.createElement(Ed, { multi: true, v: p.desc, on: (x) => patchP(p.id, { desc: x }) })), p.custom && p.custom.on && React.createElement("button", { type: "button", className: "btn alt sm custbtn", onClick: () => {
    const el = document.getElementById("customise");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  } }, React.createElement(Txt, null, "Customise case and strap")), vs.length > 0 && React.createElement("div", { className: "swatches" }, React.createElement("span", { className: "lab" }, React.createElement(Txt, null, "Colour"), ": ", React.createElement("b", null, v.name)), React.createElement("div", { className: "swrow" }, vs.map((x, i) => React.createElement("button", { key: x.id || i, type: "button", className: "sw" + (i === vi ? " on" : ""), "aria-label": x.name, "aria-pressed": i === vi, title: x.name, onClick: () => setVi(i) }, React.createElement("i", { style: { background: x.hex } }))))), React.createElement(Specs, { key: p.id, p, sz, setSz }), React.createElement("ul", { className: "feat" }, React.createElement("li", null, React.createElement(Txt, null, "Handcrafted with care and love in Kolkata")), React.createElement("li", null, React.createElement(Ed, { v: p.specs && p.specs.warranty || "Two-year warranty on the movement, one-year on case colour", on: (x) => setSpec("warranty", x) }), React.createElement(WInfo, { p })), React.createElement("li", null, React.createElement(Txt, null, "Presented in a SAMAY gift box")), React.createElement("li", null, React.createElement(Txt, null, "Available to view at our Kolkata boutique"))), React.createElement("div", { className: "cta" }, React.createElement(CartBtn, { onAdd: () => add(p, sz, cn) }), React.createElement(WABtn, { cls: "btn alt", msg: wmsg }), owner && React.createElement(React.Fragment, null, React.createElement("button", { className: "btn", onClick: () => edit(p) }, "Edit"), React.createElement("button", { className: "btn red", onClick: () => del(p) }, "Remove"))))), React.createElement(SpecGrid, { p, sz }), React.createElement(Customiser, { key: p.id, p, v, sz, add }), vs.length > 1 && React.createElement(ColourShowcase, { p, vs, vi, setVi }));
}
const About = () => React.createElement("div", { className: "wrap sec", style: { maxWidth: 780 } }, React.createElement("span", { className: "eyebrow" }, React.createElement(Txt, null, "Our story")), React.createElement("h2", null, React.createElement(Txt, null, "About SAMAY")), React.createElement("p", { className: "sub" }, React.createElement(Txt, null, "Samay means time. In Kolkata, it also means taking it slowly.")), React.createElement("p", null, React.createElement(Txt, null, "SAMAY began in a city that has always made time for craft: its lanes of artisans, its brass and its stories told over cha. We make watches the same way, by hand and with patience, so that each one carries a little of that spirit.")), React.createElement("p", null, React.createElement(Txt, null, "Our designs hold the essence of Kolkata, from the monsoon blues of the Hooghly to the gold of Puja evenings. They also remember the wider heritage of India, a land that has celebrated the art of measuring time for centuries.")), React.createElement("p", null, React.createElement(Txt, null, "Every watch is finished, inspected and packed by people who care about it. We stand behind our work with a two-year warranty on the movement and a one-year warranty on case colour, and we are always a message away on WhatsApp.")));
const Contact = () => React.createElement("div", { className: "wrap contact" }, React.createElement("div", null, React.createElement("span", { className: "eyebrow" }, React.createElement(Txt, null, "We’d love to hear from you")), React.createElement("h2", { style: { fontSize: "2.4rem", marginTop: 6 } }, React.createElement(Txt, null, "Contact the boutique")), React.createElement("p", { style: { color: "var(--muted)" } }, React.createElement(Txt, null, "Ask about a watch, a gift or a visit. A real person from our boutique will reply on WhatsApp.")), React.createElement(WABtn, null)), React.createElement("div", null, React.createElement("h3", { style: { fontSize: "1.6rem" } }, React.createElement(Txt, null, "SAMAY")), React.createElement("p", null, React.createElement(Txt, null, "Kolkata, West Bengal, India"), React.createElement("br", null), React.createElement(Txt, null, "WhatsApp: +91 97488 41904"), React.createElement("br", null), React.createElement(Txt, null, "Open daily, 11 am to 8 pm"))));
function HeroClock() {
  const [done, setDone] = useState(false);
  const [a, setA] = useState({ h: 29.1, m: 359.1, s: 0 });
  const [mode, setMode] = useState("still");
  const vr = useRef(null), T = useRef([]);
  const fin = () => setDone(true);
  useEffect(() => {
    const v = vr.current;
    if (v) {
      const pr = v.play();
      if (pr && pr.catch) pr.catch(fin);
    }
  }, []);
  useEffect(() => {
    if (!done) return;
    const t1 = Math.ceil((Date.now() + 1900) / 1e3) * 1e3, d = new Date(t1);
    const sod = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    const hT = sod % 43200 / 120, mT = sod % 3600 / 10, sT = sod % 60 * 6;
    let dh = ((hT - 29.1) % 360 + 360) % 360;
    if (dh > 180) dh -= 360;
    const A0 = { h: 29.1 + dh, m: 359.1 + ((mT - 359.1) % 360 + 360) % 360, s: sT };
    T.current.push(setTimeout(() => {
      setMode("sweep");
      setA(A0);
    }, 60));
    const tick = () => {
      const k = Math.max(0, Math.round((Date.now() - t1) / 1e3));
      setMode("tick");
      setA({ h: A0.h + k / 120, m: A0.m + k * 0.1, s: A0.s + k * 6 });
      T.current.push(setTimeout(tick, 1e3 - (Date.now() - t1) % 1e3 + 5));
    };
    T.current.push(setTimeout(tick, Math.max(0, t1 - Date.now())));
    return () => {
      T.current.forEach(clearTimeout);
      T.current = [];
    };
  }, [done]);
  const tr = mode === "sweep" ? "transform 1.8s cubic-bezier(.45,0,.2,1)" : "none";
  const g = (deg, k) => ({ transformOrigin: "539px 541.7px", transform: "rotate(" + deg + "deg)", transition: mode === "tick" ? k === "s" ? "transform .22s cubic-bezier(.3,1.9,.5,1)" : "transform 1s linear" : tr });
  return React.createElement("div", { className: "herowrap", role: "img", "aria-label": "SAMAY logo clock showing the current time" }, React.createElement("img", { className: "herolayer", src: CLEAN, alt: "" }), React.createElement("video", { ref: vr, className: "herolayer", src: VID, muted: true, playsInline: true, preload: "auto", style: { display: done ? "none" : "block" }, onTimeUpdate: (e) => {
    if (e.target.currentTime >= 9.5) fin();
  }, onEnded: fin }), React.createElement("svg", { className: "herolayer", viewBox: "0 0 1080 1080", style: { opacity: done ? 1 : 0 }, "aria-hidden": "true" }, React.createElement("g", { style: g(a.h, "h") }, React.createElement("line", { x1: "539", y1: "521", x2: "539", y2: "347", stroke: "#002a40", strokeWidth: "7", strokeLinecap: "round" })), React.createElement("g", { style: g(a.m, "m") }, React.createElement("line", { x1: "539", y1: "521", x2: "539", y2: "263", stroke: "#002a40", strokeWidth: "7", strokeLinecap: "round" })), React.createElement("g", { style: { ...g(a.s, "s"), opacity: mode === "still" ? 0 : 1, transitionProperty: "transform,opacity" } }, React.createElement("line", { x1: "539", y1: "517", x2: "539", y2: "262", stroke: "#b8893a", strokeWidth: "3", strokeLinecap: "round" }))));
}
function Login({ ok, close }) {
  const [v, setV] = useState(""), [e, setE] = useState(""), [n, setN] = useState(0), [lock, setLock] = useState(0), [wait, setWait] = useState(false);
  useEffect(() => {
    if (lock <= 0) return;
    const t = setTimeout(() => setLock(lock - 1), 1e3);
    return () => clearTimeout(t);
  }, [lock]);
  const go = async (ev) => {
    ev.preventDefault();
    if (lock > 0 || wait) return;
    setWait(true);
    let good = false;
    try {
      const sv = await serverAuth(v);
      good = sv === null ? await checkPass(v) : sv;
      if (sv === null && good) emit("samay-note", "Signed in, but the website server (/api) is not reachable, so edits will NOT go live yet. Finish the Vercel setup and open /api/health to check.");
    } catch (x) {
    }
    setWait(false);
    if (good) ok();
    else {
      const k = n + 1;
      setN(k);
      setV("");
      if (k >= 5) {
        setLock(30);
        setN(0);
        setE("Too many attempts.");
      } else setE("Incorrect passcode. Please try again.");
    }
  };
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("form", { className: "panel", onClick: (e2) => e2.stopPropagation(), onSubmit: go }, React.createElement("h2", null, "Owner sign in"), React.createElement("label", { htmlFor: "pw" }, "Passcode"), React.createElement("input", { id: "pw", type: "password", autoFocus: true, autoComplete: "off", value: v, onChange: (e2) => setV(e2.target.value) }), e && React.createElement("p", { className: "err" }, e, lock > 0 ? " Try again in " + lock + " s." : ""), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit", disabled: lock > 0 || wait }, wait ? "Checking…" : "Sign in"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
function shrink(file, cb, o) {
  emit("samay-crop", { file, kind: "image", cb, ...o || {} });
}
function cropVideo(file, aspect, cb) {
  emit("samay-crop", { file, kind: "video", aspect, cb });
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function ImageCrop({ job, done, cancel }) {
  const [src, setSrc] = useState(null), [nat, setNat] = useState(null), [ratio, setRatio] = useState(0), [rect, setRect] = useState(null), drag = useRef(null), im = useRef(null);
  useEffect(() => {
    const u = URL.createObjectURL(job.file);
    setSrc(u);
    return () => URL.revokeObjectURL(u);
  }, [job]);
  const maxW = Math.min(window.innerWidth - 70, 560), maxH = Math.min(window.innerHeight * 0.5, 420);
  const sc = nat ? Math.min(maxW / nat.w, maxH / nat.h) : 1, dw = nat ? nat.w * sc : 0, dh = nat ? nat.h * sc : 0;
  const fit = (r) => {
    if (!nat) return null;
    if (!r) return { x: 0, y: 0, w: dw, h: dh };
    let w = dw, h = w / r;
    if (h > dh) {
      h = dh;
      w = h * r;
    }
    return { x: (dw - w) / 2, y: (dh - h) / 2, w, h };
  };
  useEffect(() => {
    if (nat) setRect({ x: 0, y: 0, w: dw, h: dh });
  }, [nat]);
  const pickR = (r) => {
    setRatio(r);
    setRect(fit(r));
  };
  const start = (mode, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (x) {
    }
    drag.current = { mode, sx: e.clientX, sy: e.clientY, r: { ...rect } };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    let { x, y, w, h } = d.r;
    if (d.mode === "move") {
      setRect({ x: clamp(x + dx, 0, dw - w), y: clamp(y + dy, 0, dh - h), w, h });
      return;
    }
    const E = d.mode.includes("e"), S = d.mode.includes("s"), ax = E ? x : x + w, ay = S ? y : y + h, mw = E ? dw - ax : ax, mh = S ? dh - ay : ay;
    let nw = clamp(E ? w + dx : w - dx, 24, mw), nh = ratio ? nw / ratio : clamp(S ? h + dy : h - dy, 24, mh);
    if (ratio && nh > mh) {
      nh = mh;
      nw = nh * ratio;
    }
    setRect({ x: E ? ax : ax - nw, y: S ? ay : ay - nh, w: nw, h: nh });
  };
  const end = () => {
    drag.current = null;
  };
  const out = (full) => {
    const r = full ? { x: 0, y: 0, w: dw, h: dh } : rect, sx = r.x / sc, sy = r.y / sc, sw = r.w / sc, sh = r.h / sc, k = Math.min(1, (job.max || 1e3) / Math.max(sw, sh));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(sw * k));
    c.height = Math.max(1, Math.round(sh * k));
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(im.current, sx, sy, sw, sh, 0, 0, c.width, c.height);
    done(c.toDataURL("image/jpeg", job.q || 0.86));
  };
  const RT = [["Free", 0], ["Original", nat ? nat.w / nat.h : 1], ["1:1", 1], ["4:5", 0.8], ["3:4", 0.75], ["4:3", 4 / 3], ["3:2", 1.5], ["16:9", 16 / 9], ["9:16", 9 / 16]];
  return React.createElement("div", { className: "modal", style: { zIndex: 90 } }, React.createElement("div", { className: "panel cropp", onClick: (e) => e.stopPropagation() }, React.createElement("h2", null, "Crop photo"), React.createElement("p", { style: { color: "var(--muted)", margin: "0 0 10px", fontSize: ".9rem" } }, "Choose a shape, then drag the box or its corners. Any photo shape is fine, so you can also keep the whole photo."), React.createElement("div", { className: "cropratios" }, RT.map(([n, r]) => React.createElement("button", { key: n, type: "button", className: "chip" + (ratio === r && (n !== "Original" || ratio) ? " on" : ""), onClick: () => pickR(r) }, n))), React.createElement("div", { className: "cropstage" }, React.createElement("div", { className: "cropbox", style: { width: dw || "auto", height: dh || "auto" }, onPointerMove: move, onPointerUp: end, onPointerCancel: end }, src && React.createElement("img", { ref: im, src, alt: "Photo to crop", draggable: "false", onLoad: (e) => setNat({ w: e.target.naturalWidth, h: e.target.naturalHeight }), style: nat ? { width: dw, height: dh } : { maxWidth: maxW, maxHeight: maxH } }), nat && rect && React.createElement("div", { className: "croprect", style: { left: rect.x, top: rect.y, width: rect.w, height: rect.h }, onPointerDown: (e) => start("move", e) }, ["nw", "ne", "sw", "se"].map((m) => React.createElement("i", { key: m, className: "cropgrip " + m, onPointerDown: (e) => start(m, e) }))))), React.createElement("div", { className: "cta" }, React.createElement("button", { type: "button", className: "btn", disabled: !nat, onClick: () => out(false) }, "Use cropped photo"), React.createElement("button", { type: "button", className: "btn alt", disabled: !nat, onClick: () => out(true) }, "Keep whole photo"), React.createElement("button", { type: "button", className: "btn alt", onClick: cancel }, "Cancel"))));
}
function VideoCrop({ job, done, cancel }) {
  const [src, setSrc] = useState(null), [c, setC] = useState({ x: 50, y: 50, z: 1 }), [ar, setAr] = useState(job.aspect || 4 / 3), drag = useRef(null), fr = useRef(null);
  useEffect(() => {
    const u = URL.createObjectURL(job.file);
    setSrc(u);
    return () => URL.revokeObjectURL(u);
  }, [job]);
  const down = (e) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (x) {
    }
    drag.current = { sx: e.clientX, sy: e.clientY, c: { ...c } };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d || !fr.current) return;
    const r = fr.current.getBoundingClientRect();
    setC({ ...d.c, x: Math.round(clamp(d.c.x - (e.clientX - d.sx) / r.width * 100 / (d.c.z || 1), 0, 100)), y: Math.round(clamp(d.c.y - (e.clientY - d.sy) / r.height * 100 / (d.c.z || 1), 0, 100)) });
  };
  const AR = [["Banner wide", 16 / 6], ["Tile 4:3", 4 / 3], ["Square", 1], ["Portrait 9:16", 9 / 16]];
  return React.createElement("div", { className: "modal", style: { zIndex: 90 } }, React.createElement("div", { className: "panel cropp", onClick: (e) => e.stopPropagation() }, React.createElement("h2", null, "Frame video"), React.createElement("p", { style: { color: "var(--muted)", margin: "0 0 10px", fontSize: ".9rem" } }, "Drag the video to choose which part shows, and use the slider to zoom in. Your original video is kept as it is; only the framing is saved."), React.createElement("div", { className: "cropratios" }, AR.map(([n, r]) => React.createElement("button", { key: n, type: "button", className: "chip" + (Math.abs(ar - r) < 0.01 ? " on" : ""), onClick: () => setAr(r) }, n))), React.createElement("div", { className: "vframe", ref: fr, style: { aspectRatio: String(ar), maxHeight: "46vh" }, onPointerDown: down, onPointerMove: move, onPointerUp: () => {
    drag.current = null;
  }, onPointerCancel: () => {
    drag.current = null;
  } }, src && React.createElement("video", { src, autoPlay: true, muted: true, loop: true, playsInline: true, style: vstyle(c) })), React.createElement("label", { htmlFor: "vz" }, "Zoom"), React.createElement("input", { id: "vz", type: "range", min: "1", max: "3", step: "0.05", value: c.z, onChange: (e) => setC({ ...c, z: Number(e.target.value) }) }), React.createElement("div", { className: "cta" }, React.createElement("button", { type: "button", className: "btn", onClick: () => done({ crop: c }) }, "Use this framing"), React.createElement("button", { type: "button", className: "btn alt", onClick: () => done({ crop: null }) }, "Keep as is"), React.createElement("button", { type: "button", className: "btn alt", onClick: cancel }, "Cancel"))));
}
function Dialog({ d, close }) {
  const [v, setV] = useState("");
  const ok = (ev) => {
    ev.preventDefault();
    if (d.input && !v.trim()) return;
    d.ok(v.trim());
    close();
  };
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("form", { className: "panel", onClick: (e) => e.stopPropagation(), onSubmit: ok }, React.createElement("h2", null, d.title), d.msg && React.createElement("p", { style: { color: "var(--muted)" } }, d.msg), d.input && React.createElement("input", { autoFocus: true, value: v, onChange: (e) => setV(e.target.value), placeholder: d.input, "aria-label": d.input }), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn" + (d.danger ? " red" : ""), type: "submit" }, d.label || "OK"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
function ProductForm({ init, cols, acc, onSave, close }) {
  const imgsOf = (x) => x.imgs || (x.img ? [x.img] : []);
  const [f, setF] = useState(init || (acc ? { name: "", price: "", disc: 0, kind: KINDS[0], desc: "", img: "" } : { name: "", price: "", disc: 0, cat: cols[0] || "Other", desc: "", img: "", sizes: [32, 35, 38] })), [e, setE] = useState("");
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value });
  const [cs, setCs] = useState("");
  const sizes = f.sizes || [32, 35, 38];
  const addCs = () => {
    const n = Math.round(Number(cs) * 10) / 10;
    if (!(n >= 1 && n <= 1000)) {
      setE("A custom size must be a number from 1 to 1000 mm.");
      return;
    }
    setE("");
    setF((x) => {
      const s = x.sizes || [32, 35, 38];
      return s.includes(n) ? x : { ...x, sizes: [...s, n].sort((a, b) => a - b) };
    });
    setCs("");
  };
  const tog = (n) => setF((x) => {
    const s = x.sizes || [32, 35, 38];
    return { ...x, sizes: (s.includes(n) ? s.filter((v) => v !== n) : [...s, n]).sort((a, b) => a - b) };
  });
  const sell = fp({ price: f.price, disc: f.disc });
  const sp = { ...DEFSPEC, ...f.specs || {} }, ex = sp.extra || [];
  const setSp = (k, v) => setF((x) => ({ ...x, specs: { ...DEFSPEC, ...x.specs || {}, [k]: v } }));
  const setRow = (i, k, v) => setSp("extra", ex.map((r, n) => n === i ? { ...r, [k]: v } : r));
  const togCu = (on) => setF((x) => {
    const c = x.custom || {};
    return { ...x, custom: { ...c, on, cases: c.cases && c.cases.length ? c.cases : DEFCASES.map((o) => ({ ...o })), straps: c.straps && c.straps.length ? c.straps : DEFSTRAPS.map((o) => ({ ...o })) } };
  });
  const upO = (g, i, patch) => setF((x) => ({ ...x, custom: { ...x.custom, [g]: x.custom[g].map((o, n) => n === i ? { ...o, ...patch } : o) } }));
  const delO = (g, i) => setF((x) => ({ ...x, custom: { ...x.custom, [g]: x.custom[g].filter((_, n) => n !== i) } }));
  const addO = (g) => setF((x) => ({ ...x, custom: { ...x.custom, [g]: [...x.custom[g] || [], { id: "o" + Date.now(), name: "", hex: "#888888", add: 0 }] } }));
  const sub = (ev) => {
    ev.preventDefault();
    const price = Number(f.price), disc = Number(f.disc) || 0;
    if (!f.name.trim() || !(price > 0)) {
      setE("Enter a name and a price greater than 0.");
      return;
    }
    if (disc < 0 || disc > 90) {
      setE("Discount must be between 0 and 90 percent.");
      return;
    }
    if (!acc && !sizes.length) {
      setE("Choose at least one dial size.");
      return;
    }
    const base = { ...f, id: f.id || Date.now(), name: f.name.trim(), price, disc, desc: (f.desc || "").trim() || (acc ? "Made with the same care as every SAMAY watch." : "Handcrafted with care and love in Kolkata.") };
    onSave(acc ? base : { ...base, sizes, variants: (f.variants || []).map((v, i) => ({ ...v, name: (v.name || "").trim() || "Colour " + (i + 1) })), custom: f.custom && f.custom.on ? { on: true, cases: (f.custom.cases || []).filter((o) => (o.name || "").trim()).map((o) => ({ ...o, name: o.name.trim(), add: Math.max(0, Number(o.add) || 0) })), straps: (f.custom.straps || []).filter((o) => (o.name || "").trim()).map((o) => ({ ...o, name: o.name.trim(), add: Math.max(0, Number(o.add) || 0) })) } : { on: false }, specs: cleanSpecs(f.specs), color: f.color || "#1b2440", strap: f.strap || "#5a3b22" });
  };
  const opts = cols.includes(f.cat) ? cols : [...cols, f.cat];
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("form", { className: "panel", onClick: (e2) => e2.stopPropagation(), onSubmit: sub }, React.createElement("h2", null, (init ? "Edit " : "Add new ") + (acc ? "accessory" : "product")), React.createElement("label", { htmlFor: "n" }, "Name"), React.createElement("input", { id: "n", value: f.name, onChange: set("name") }), React.createElement("div", { className: "two" }, React.createElement("div", null, React.createElement("label", { htmlFor: "p" }, "Price (₹)"), React.createElement("input", { id: "p", type: "number", min: "1", value: f.price, onChange: set("price") })), React.createElement("div", null, React.createElement("label", { htmlFor: "ds" }, "Discount (%)"), React.createElement("input", { id: "ds", type: "number", min: "0", max: "90", value: f.disc, onChange: set("disc") }))), Number(f.disc) > 0 && Number(f.price) > 0 && React.createElement("p", { className: "sellp" }, "Customers pay ", inr(sell), " ", React.createElement("s", null, inr(f.price))), acc ? React.createElement(React.Fragment, null, React.createElement("label", { htmlFor: "k" }, "Type"), React.createElement("select", { id: "k", value: f.kind, onChange: set("kind") }, KINDS.map((k) => React.createElement("option", { key: k }, k)))) : React.createElement(React.Fragment, null, React.createElement("label", { htmlFor: "c" }, "Collection"), React.createElement("select", { id: "c", value: f.cat, onChange: set("cat") }, opts.map((c) => React.createElement("option", { key: c }, c))), React.createElement("label", null, "Dial sizes available"), React.createElement("div", { className: "sizes", style: { margin: 0 } }, [...new Set([32, 35, 38, ...sizes])].sort((a, b) => a - b).map((n) => React.createElement("button", { key: n, type: "button", className: "chip" + (sizes.includes(n) ? " on" : ""), "aria-pressed": sizes.includes(n), onClick: () => tog(n) }, n, " mm"))), /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { htmlFor: "csz" }, "Custom dial size (optional, 1 to 1000 mm)"), /* @__PURE__ */ React.createElement("div", { className: "csrow" }, /* @__PURE__ */ React.createElement("input", { id: "csz", type: "number", min: "1", max: "1000", step: "0.1", inputMode: "decimal", placeholder: "e.g. 42", value: cs, onChange: (ev) => setCs(ev.target.value), onKeyDown: (ev) => {
  if (ev.key === "Enter") {
    ev.preventDefault();
    addCs();
  }
} }), /* @__PURE__ */ React.createElement("button", { type: "button", className: "btn sm", onClick: addCs }, "+ Add size")), /* @__PURE__ */ React.createElement("label", null, "Suitable for (optional)"), /* @__PURE__ */ React.createElement("div", { className: "sizes gendrow", style: { margin: 0 } }, [["men", "Men"], ["women", "Women"], ["both", "Both"]].map(([k, t]) => /* @__PURE__ */ React.createElement("button", { key: k, type: "button", className: "chip" + (f.gender === k ? " on" : ""), "aria-pressed": f.gender === k, onClick: () => setF((x2) => {
  if (x2.gender === k) {
    const { gender, ...rest } = x2;
    return rest;
  }
  return { ...x2, gender: k };
}) }, t)))), React.createElement("div", { className: "specedit" }, React.createElement("label", null, "Specifications"), React.createElement("label", { htmlFor: "sm", className: "mini" }, "Movement"), React.createElement("input", { id: "sm", value: sp.movement, onChange: (e2) => setSp("movement", e2.target.value) }), React.createElement("label", { htmlFor: "sc", className: "mini" }, "Case"), React.createElement("input", { id: "sc", value: sp.case, onChange: (e2) => setSp("case", e2.target.value) }), React.createElement("label", { htmlFor: "sw", className: "mini" }, "Warranty"), React.createElement("input", { id: "sw", value: sp.warranty, onChange: (e2) => setSp("warranty", e2.target.value) }), React.createElement("label", { htmlFor: "swi", className: "mini" }, "Warranty details (shown under the (i) button)"), React.createElement("textarea", { id: "swi", rows: "3", placeholder: "Leave empty to use the standard warranty text", value: sp.warrantyInfo || "", onChange: (e2) => setSp("warrantyInfo", e2.target.value) }), ex.map((r, i) => React.createElement("div", { className: "xrow", key: i }, React.createElement("input", { placeholder: "Label, e.g. Water resistance", "aria-label": "Specification label", value: r.k, onChange: (e2) => setRow(i, "k", e2.target.value) }), React.createElement("div", { className: "xv" }, React.createElement("input", { placeholder: "Value, e.g. 50 m", "aria-label": "Specification value", value: r.v, onChange: (e2) => setRow(i, "v", e2.target.value) }), React.createElement("button", { type: "button", className: "btn red sm", "aria-label": "Remove specification", onClick: () => setSp("extra", ex.filter((_, n) => n !== i)) }, "✕")))), React.createElement("button", { type: "button", className: "btn sm", onClick: () => setSp("extra", [...ex, { k: "", v: "" }]) }, "+ Add specification"))), React.createElement("label", { htmlFor: "d" }, "Description"), React.createElement("textarea", { id: "d", rows: "3", value: f.desc, onChange: set("desc") }), !acc && React.createElement("label", { className: "chkrow favrow" }, React.createElement("input", { type: "checkbox", checked: !!f.fav, onChange: (ev) => setF((x) => ({ ...x, fav: ev.target.checked })) }), " Show in “Handcrafted favourites” on the home page"), !acc && /* @__PURE__ */ React.createElement("label", { className: "chkrow favrow" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: !!f.first, onChange: (ev) => setF((x2) => ({ ...x2, first: ev.target.checked })) }), " Show this watch first when its collection is opened"), React.createElement("label", { htmlFor: "i" }, "Photos (up to 6)"), React.createElement("input", { id: "i", type: "file", accept: "image/*", multiple: true, disabled: imgsOf(f).length >= 6, onChange: (ev) => {
    const fs = [...ev.target.files].slice(0, Math.max(0, 6 - imgsOf(f).length));
    ev.target.value = "";
    fs.forEach((fl) => shrink(fl, (d) => setF((x) => {
      const cur = imgsOf(x);
      if (cur.length >= 6) return x;
      const n = [...cur, d];
      return { ...x, imgs: n, img: n[0] };
    })));
  } }), React.createElement("div", { className: "thumbs" }, imgsOf(f).map((d, k) => React.createElement("div", { key: k, className: "th" }, React.createElement("img", { src: d, alt: "Photo " + (k + 1) }), React.createElement("button", { type: "button", "aria-label": "Remove photo", onClick: () => setF((x) => {
    const cur = imgsOf(x).filter((_, j) => j !== k);
    return { ...x, imgs: cur, img: cur[0] || "" };
  }) }, "✕"), k > 0 && React.createElement("button", { type: "button", className: "mk", "aria-label": "Make main photo", onClick: () => setF((x) => {
    const cur = [...imgsOf(x)];
    const [t] = cur.splice(k, 1);
    cur.unshift(t);
    return { ...x, imgs: cur, img: cur[0] };
  }) }, "★")))), React.createElement("small", { style: { color: "var(--muted)" } }, imgsOf(f).length, " of 6 photos. The first photo is the main picture."), !acc && React.createElement("div", { className: "specedit" }, React.createElement("label", null, "Colours (optional)"), React.createElement("p", { style: { color: "var(--muted)", fontSize: ".85rem", margin: "0 0 8px" } }, "Add every colour this watch comes in. Customers can switch colours, and a “Why Stop at One?” colour showcase appears on the watch page when there are two or more."), (f.variants || []).map((v, i) => React.createElement("div", { className: "vrow", key: v.id || i }, React.createElement("div", { className: "vtop" }, React.createElement("input", { type: "color", "aria-label": "Colour", value: v.hex || "#1f5a3a", onChange: (e2) => {
    const h = e2.target.value;
    setF((x) => ({ ...x, variants: x.variants.map((y, n) => n === i ? { ...y, hex: h } : y) }));
  } }), React.createElement("input", { placeholder: "Colour name, e.g. Rain Check Green", "aria-label": "Colour name", value: v.name, onChange: (e2) => {
    const t = e2.target.value;
    setF((x) => ({ ...x, variants: x.variants.map((y, n) => n === i ? { ...y, name: t } : y) }));
  } }), React.createElement("button", { type: "button", className: "btn red sm", "aria-label": "Remove colour", onClick: () => setF((x) => ({ ...x, variants: x.variants.filter((_, n) => n !== i) })) }, "✕")), React.createElement("input", { type: "file", accept: "image/*", multiple: true, "aria-label": "Photos for " + (v.name || "this colour"), disabled: (v.imgs || []).length >= 4, onChange: (ev) => {
    const fs = [...ev.target.files].slice(0, Math.max(0, 4 - (v.imgs || []).length));
    ev.target.value = "";
    fs.forEach((fl) => shrink(fl, (d) => setF((x) => ({ ...x, variants: x.variants.map((y, n) => n === i ? { ...y, imgs: [...y.imgs || [], d].slice(0, 4) } : y) }))));
  } }), React.createElement("div", { className: "thumbs" }, (v.imgs || []).map((d, k) => React.createElement("div", { key: k, className: "th" }, React.createElement("img", { src: d, alt: "Colour photo " + (k + 1) }), React.createElement("button", { type: "button", "aria-label": "Remove photo", onClick: () => setF((x) => ({ ...x, variants: x.variants.map((y, n) => n === i ? { ...y, imgs: y.imgs.filter((_, j) => j !== k) } : y) })) }, "✕")))), React.createElement("small", { style: { color: "var(--muted)" } }, "Up to 4 photos for this colour. Without a photo, a drawn watch in this colour is shown."))), React.createElement("button", { type: "button", className: "btn sm", onClick: () => setF((x) => ({ ...x, variants: [...x.variants || [], { id: Date.now() + Math.random(), name: "", hex: "#1f5a3a", imgs: [] }] })) }, "+ Add colour")), !acc && React.createElement("div", { className: "specedit" }, React.createElement("label", null, "Customisation (optional)"), React.createElement("label", { className: "chkrow" }, React.createElement("input", { type: "checkbox", checked: !!(f.custom && f.custom.on), onChange: (ev) => togCu(ev.target.checked) }), " Let customers choose the case and strap"), f.custom && f.custom.on && [["cases", "Case options"], ["straps", "Strap options"]].map(([g, t]) => React.createElement("div", { key: g, className: "vrow" }, React.createElement("b", null, t), (f.custom[g] || []).map((o, i) => React.createElement("div", { className: "orow", key: o.id || i }, React.createElement("input", { type: "color", "aria-label": "Colour", value: o.hex || "#888888", onChange: (ev) => upO(g, i, { hex: ev.target.value }) }), React.createElement("input", { placeholder: "Name, e.g. Gold tone", "aria-label": "Option name", value: o.name, onChange: (ev) => upO(g, i, { name: ev.target.value }) }), React.createElement("input", { type: "number", min: "0", placeholder: "Extra ₹", "aria-label": "Extra price in rupees", value: o.add, onChange: (ev) => upO(g, i, { add: ev.target.value }) }), React.createElement("button", { type: "button", className: "btn red sm", "aria-label": "Remove option", onClick: () => delO(g, i) }, "✕"))), React.createElement("button", { type: "button", className: "btn sm", onClick: () => addO(g) }, "+ Add option"))), f.custom && f.custom.on && React.createElement("small", { style: { color: "var(--muted)" } }, "“Extra ₹” is added to the watch price when a customer picks that option. Leave 0 for no extra charge.")), e && React.createElement("p", { className: "err" }, e), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit" }, init ? "Save changes" : "Add"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
const RES = (() => {
  try {
    if (sessionStorage.getItem("samay_note")) return JSON.parse(sessionStorage.getItem("samay_resume") || "null");
  } catch (e) {
  }
  return null;
})();
const RES_NOTE = (() => {
  try {
    const n = sessionStorage.getItem("samay_note");
    if (n) {
      sessionStorage.removeItem("samay_note");
      return n;
    }
  } catch (e) {
  }
  return "";
})();
const STORE = { products: load(), cols: loadCols(), accs: loadAccs(), content: pick("samay_content", EMB.content, {}), videos: pick("samay_videos", EMB.videos, {}), colMedia: pick("samay_colmedia", EMB.colMedia, {}), social: pick("samay_social", EMB.social, {}), notices: pick("samay_notices", EMB.notices, []), sections: pick("samay_sections", EMB.sections, []), bar: pick("samay_bar", EMB.bar, { text: "", hidden: false }), vcrops: pick("samay_vcrops", EMB.vcrops, {}), hero: pick("samay_hero", EMB.hero, { imgs: [] }) };
const emit = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
function buildHTML(data) {
  const g = (sel) => [...document.querySelectorAll(sel)].map((e) => e.outerHTML).join("\n");
  const main = document.getElementById("samay-main");
  if (!main) throw { code: "no_source" };
  return '<!DOCTYPE html>\n<html lang="en"><head>\n<meta charset="utf-8">\n' + g('meta[name="viewport"],meta[name="theme-color"]') + "\n<title>SAMAY – Wrist Watches, Kolkata</title>\n" + g("link[data-keep]") + "\n" + g("style[data-keep]") + '\n</head><body>\n<div id="root"></div>\n<script type="application/json" id="samay-data" data-keep>' + JSON.stringify(data).replace(/</g, "\\u003c") + "<\/script>\n" + g("script#samay-assets") + "\n" + g("script[data-keep][src]") + '\n<script id="samay-main" data-keep>' + main.textContent + "<\/script>\n</body></html>";
}
function localSave() {
  try {
    localStorage.setItem("samay_products_v2", JSON.stringify(STORE.products));
    localStorage.setItem("samay_cols", JSON.stringify(STORE.cols));
    localStorage.setItem("samay_accs", JSON.stringify(STORE.accs));
    localStorage.setItem("samay_content", JSON.stringify(STORE.content));
    localStorage.setItem("samay_videos", JSON.stringify(STORE.videos));
    localStorage.setItem("samay_colmedia", JSON.stringify(STORE.colMedia));
    localStorage.setItem("samay_social", JSON.stringify(STORE.social));
    localStorage.setItem("samay_notices", JSON.stringify(STORE.notices));
    localStorage.setItem("samay_bar", JSON.stringify(STORE.bar));
    localStorage.setItem("samay_sections", JSON.stringify(STORE.sections));
    localStorage.setItem("samay_vcrops", JSON.stringify(STORE.vcrops));
    localStorage.setItem("samay_hero", JSON.stringify(STORE.hero));
    localStorage.setItem("samay_dirty", "1");
  } catch (e) {
  }
}
let pubTimer = null, pubBusy = false;
function flush() {
  clearTimeout(pubTimer);
  pubTimer = setTimeout(doPublish, 400);
}
const UPC = /* @__PURE__ */ new Map();
const tfetch = (u, o, ms) => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 3e4);
  return fetch(u, { ...o, signal: c.signal }).finally(() => clearTimeout(t));
};
const errMsg = async (r) => {
  try {
    const j = await r.json();
    return j.error || "HTTP " + r.status;
  } catch (e) {
    return "HTTP " + r.status;
  }
};
async function toCloud(d) {
  if (UPC.has(d)) return UPC.get(d);
  const mime = d.slice(5, d.indexOf(";")), blob = await (await fetch(d)).blob();
  const r = await tfetch("/api/upload?type=" + encodeURIComponent(mime), { method: "POST", headers: { "x-owner-pass": PW(), "content-type": "application/octet-stream" }, body: blob }, 9e4);
  if (r.status === 401) throw { code: "auth" };
  if (!r.ok) throw { code: "http", status: r.status, msg: await errMsg(r) };
  const j = await r.json();
  UPC.set(d, j.url);
  return j.url;
}
async function mediaize(v) {
  if (typeof v === "string") return v.startsWith("data:") && v.length > 200 ? await toCloud(v) : v;
  if (Array.isArray(v)) {
    const o = [];
    for (const x of v) o.push(await mediaize(x));
    return o;
  }
  if (v && typeof v === "object") {
    const o = {};
    for (const k in v) o[k] = await mediaize(v[k]);
    return o;
  }
  return v;
}
async function doPublish() {
  if (pubBusy) {
    flush();
    return;
  }
  pubBusy = true;
  emit("samay-busy", true);
  try {
    if (!PW()) throw { code: "auth" };
    const body = JSON.stringify(await mediaize(STORE));
    const r = await tfetch("/api/save", { method: "POST", headers: { "content-type": "application/json", "x-owner-pass": PW() }, body }, 45e3);
    if (r.status === 401) throw { code: "auth" };
    if (!r.ok) throw { code: "http", status: r.status, msg: await errMsg(r) };
    try {
      localStorage.removeItem("samay_dirty");
    } catch (e) {
    }
    emit("samay-note", "Done! Your changes are now live for customers.");
  } catch (err) {
    localSave();
    emit("samay-note", err && err.code === "auth" ? "Not live yet: sign out, open the website with #owner and sign in again." : "Not live yet: " + (err && err.msg || (err && err.name === "AbortError" ? "the server took too long" : "the website server could not be reached")) + ". Your change is kept on this device; make any edit again to retry.");
  }
  pubBusy = false;
  emit("samay-busy", false);
}
function UserSignIn({ onSave, close }) {
  const [f, setF] = useState({ name: "", contact: "" }), [e, setE] = useState("");
  const sub = (ev) => {
    ev.preventDefault();
    const name = f.name.trim(), c = f.contact.trim();
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c) || c.replace(/\D/g, "").length >= 10;
    if (!name) {
      setE("Please enter your name.");
      return;
    }
    if (!ok) {
      setE("Enter a valid email address or phone number.");
      return;
    }
    onSave({ name, contact: c });
  };
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("form", { className: "panel", onClick: (e2) => e2.stopPropagation(), onSubmit: sub }, React.createElement("h2", null, React.createElement(Txt, null, "Sign in")), React.createElement("p", { style: { color: "var(--muted)", margin: "0 0 6px" } }, React.createElement(Txt, null, "Sign in to see SAMAY’s newest arrivals, offers and updates under the bell icon.")), React.createElement("label", { htmlFor: "un" }, React.createElement(Txt, null, "Your name")), React.createElement("input", { id: "un", autoFocus: true, autoComplete: "name", value: f.name, onChange: (e2) => setF({ ...f, name: e2.target.value }) }), React.createElement("label", { htmlFor: "uc" }, React.createElement(Txt, null, "Email or phone number")), React.createElement("input", { id: "uc", autoComplete: "email", value: f.contact, onChange: (e2) => setF({ ...f, contact: e2.target.value }) }), e && React.createElement("p", { className: "err" }, e), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit" }, "Sign in"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
function NotifPanel({ user, notices, prev, close, signOut }) {
  const [perm, setPerm] = useState(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  const ask = async () => {
    try {
      setPerm(await Notification.requestPermission());
    } catch (e) {
    }
  };
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("div", { className: "panel", onClick: (e) => e.stopPropagation(), role: "dialog", "aria-label": "Notifications" }, React.createElement("h2", null, "Hello, ", user.name), React.createElement("p", { style: { color: "var(--muted)", margin: "0 0 4px" } }, React.createElement(Txt, null, "Your latest updates from SAMAY")), notices.length ? React.createElement("ul", { className: "nlist" }, notices.map((n) => React.createElement("li", { key: n.id }, React.createElement("small", null, new Date(n.t).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), n.t > prev && React.createElement("b", { className: "newtag" }, " NEW")), React.createElement("div", null, n.text)))) : React.createElement("p", { style: { margin: "16px 0" } }, "No updates yet. We’ll post new arrivals and offers here."), perm === "default" && React.createElement("button", { className: "btn sm", style: { marginBottom: 12 }, onClick: ask }, "Alert me on this device"), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn alt", onClick: close }, "Close"), React.createElement("button", { className: "btn red", onClick: signOut }, "Sign out"))));
}
function PassGate({ onOk, close }) {
  const [v, setV] = useState(""), [e, setE] = useState(""), [n, setN] = useState(0), [lock, setLock] = useState(0), [wait, setWait] = useState(false);
  useEffect(() => {
    if (lock <= 0) return;
    const t = setTimeout(() => setLock(lock - 1), 1e3);
    return () => clearTimeout(t);
  }, [lock]);
  const go = async (ev) => {
    ev.preventDefault();
    if (lock > 0 || wait) return;
    setWait(true);
    let good = false;
    try {
      good = await checkPass(v, OWNER_KDF2);
    } catch (x) {
    }
    setWait(false);
    if (good) {
      onOk();
      close();
    } else {
      const k = n + 1;
      setN(k);
      setV("");
      if (k >= 5) {
        setLock(30);
        setN(0);
        setE("Too many attempts.");
      } else setE("Incorrect passcode. Please try again.");
    }
  };
  return React.createElement("div", { className: "modal", style: { zIndex: 75 }, onClick: close }, React.createElement("form", { className: "panel", onClick: (e2) => e2.stopPropagation(), onSubmit: go }, React.createElement("h2", null, "Confirm it’s you"), React.createElement("p", { style: { color: "var(--muted)", margin: "0 0 4px" } }, "Enter the editing passcode to change text, links and the notification bar."), React.createElement("label", { htmlFor: "pg" }, "Editing passcode"), React.createElement("input", { id: "pg", type: "password", autoFocus: true, autoComplete: "off", value: v, onChange: (e2) => setV(e2.target.value) }), e && React.createElement("p", { className: "err" }, e, lock > 0 ? " Try again in " + lock + " s." : ""), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit", disabled: lock > 0 || wait }, wait ? "Checking…" : "Continue"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
function BarForm({ init, onSave, close }) {
  const [t, setT] = useState(init.text || "");
  return React.createElement("div", { className: "modal", onClick: close }, React.createElement("form", { className: "panel", onClick: (e) => e.stopPropagation(), onSubmit: (ev) => {
    ev.preventDefault();
    onSave({ text: t.trim(), hidden: false });
  } }, React.createElement("h2", null, "Notification bar"), React.createElement("p", { style: { color: "var(--muted)", margin: "0 0 4px" } }, "This message appears just below the top bar for every visitor. Leave it empty to show the latest update automatically."), React.createElement("label", { htmlFor: "bt" }, "Message"), React.createElement("input", { id: "bt", autoFocus: true, value: t, placeholder: "e.g. Festive offer: 15% off on all watches", onChange: (e) => setT(e.target.value) }), React.createElement("div", { className: "cta" }, React.createElement("button", { className: "btn", type: "submit" }, "Save"), React.createElement("button", { type: "button", className: "btn alt", onClick: () => onSave({ text: "", hidden: true }) }, "Hide bar"), React.createElement("button", { type: "button", className: "btn alt", onClick: close }, "Cancel"))));
}
function AnnBar({ bar, notices }) {
  const [off, setOff] = useState(() => {
    try {
      return sessionStorage.getItem("samay_annx") === "1";
    } catch (e) {
      return false;
    }
  });
  if (bar.hidden || off) return null;
  const text = bar.text || notices[0] && notices[0].text || "Welcome to SAMAY. Handcrafted watches from Kolkata, made with care and love.";
  return React.createElement("div", { className: "annbar", role: "status" }, React.createElement("span", { "aria-hidden": "true" }, "🔔"), React.createElement("span", { className: "anntxt" }, text), React.createElement("button", { "aria-label": "Dismiss notification", onClick: () => {
    setOff(true);
    try {
      sessionStorage.setItem("samay_annx", "1");
    } catch (e) {
    }
  } }, "✕"));
}
function App() {
  const [page, setPage] = useState(RES ? RES.page : DEEP ? "detail" : "home"), [pid, setPid] = useState(RES ? RES.pid : DEEP), [products, setProducts] = useState(load), [cols, setCols] = useState(loadCols), [cat, setCat] = useState(RES ? RES.cat : null), [menu, setMenu] = useState(false);
  const [content, setContent] = useState(() => STORE.content), [editMode, setEditMode] = useState(() => {
    try {
      return sessionStorage.getItem("samay_edit") === "1";
    } catch (e) {
      return false;
    }
  }), [txtEd, setTxtEd] = useState(null);
  const [busy, setBusy] = useState(false), [toast, setToast] = useState(RES_NOTE);
  const [owner, setOwner] = useState(() => {
    try {
      return localStorage.getItem("samay_owner") === "1";
    } catch (e) {
      return false;
    }
  });
  const [login, setLogin] = useState(false), [form, setForm] = useState(null), [dlg, setDlg] = useState(null), [accs, setAccs] = useState(loadAccs), [accForm, setAccForm] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("samay_user") || "null");
    } catch (e) {
      return null;
    }
  }), [uForm, setUForm] = useState(false), [bell, setBell] = useState(null);
  const unread = user ? STORE.notices.filter((n) => n.t > (user.seen || 0)).length : 0;
  const pushNotice = (t) => {
    STORE.notices = [{ id: Date.now(), t: Date.now(), text: t }, ...STORE.notices].slice(0, 30);
  };
  const userIn = (u) => {
    const x = { ...u, since: Date.now(), seen: Date.now() };
    setUser(x);
    try {
      localStorage.setItem("samay_user", JSON.stringify(x));
    } catch (e) {
    }
    setUForm(false);
    setToast("Welcome, " + u.name + "! New offers and arrivals will appear under the bell.");
  };
  const userOut = () => {
    setUser(null);
    setBell(null);
    try {
      localStorage.removeItem("samay_user");
    } catch (e) {
    }
  };
  const openBell = () => {
    setBell({ prev: user.seen || 0 });
    const x = { ...user, seen: Date.now() };
    setUser(x);
    try {
      localStorage.setItem("samay_user", JSON.stringify(x));
    } catch (e) {
    }
  };
  useEffect(() => {
    if (!user) return;
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && !sessionStorage.getItem("samay_pn")) {
        const u = STORE.notices.filter((n) => n.t > (user.seen || 0));
        if (u.length) {
          sessionStorage.setItem("samay_pn", "1");
          new Notification("SAMAY", { body: u[0].text });
        }
      }
    } catch (e) {
    }
  }, []);
  const [crops, setCrops] = useState([]), [vcrops, setVcrops] = useState(STORE.vcrops || {}), [hero, setHero] = useState(STORE.hero || { imgs: [] });
  const [bar, setBar] = useState(STORE.bar), [barForm, setBarForm] = useState(false), [gate, setGate] = useState(null);
  const needPass = (fn) => setGate({ fn });
  const [sections, setSections] = useState(STORE.sections), [secForm, setSecForm] = useState(null);
  const putSec = (nl) => {
    STORE.sections = nl;
    setSections(nl);
    flush();
  };
  const secAct = { add: () => setSecForm("new"), edit: (x) => setSecForm(x), move: (i, d) => {
    const nl = [...sections], j = i + d;
    if (j < 0 || j >= nl.length) return;
    [nl[i], nl[j]] = [nl[j], nl[i]];
    putSec(nl);
  }, del: (x) => setDlg({ title: "Remove section", msg: "Remove “" + x.title + "” from the home page?", label: "Remove", danger: true, ok: () => putSec(sections.filter((y) => y.id !== x.id)) }) };
  const saveSec = (x) => {
    putSec(sections.some((y) => y.id === x.id) ? sections.map((y) => y.id === x.id ? x : y) : [...sections, x]);
    setSecForm(null);
  };
  const saveBar = (o) => {
    STORE.bar = o;
    setBar(o);
    setBarForm(false);
    flush();
  };
  const [theme, setTheme] = useState(() => {
    try {
      const t = localStorage.getItem("samay_theme");
      if (t) return t;
    } catch (e) {
    }
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("samay_theme", theme);
    } catch (e) {
    }
  }, [theme]);
  useEffect(() => {
    const b = (e) => setBusy(e.detail), n = (e) => setToast(e.detail);
    window.addEventListener("samay-busy", b);
    window.addEventListener("samay-note", n);
    return () => {
      window.removeEventListener("samay-busy", b);
      window.removeEventListener("samay-note", n);
    };
  }, []);
  useEffect(() => {
    const h = (e) => setCrops((q) => [...q, { ...e.detail, id: Date.now() + Math.random() }]);
    window.addEventListener("samay-crop", h);
    return () => window.removeEventListener("samay-crop", h);
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem("samay_resume", JSON.stringify({ page, pid, cat }));
    } catch (e) {
    }
  }, [page, pid, cat]);
  useEffect(() => {
    const pr = products.find((x) => x.id === pid);
    CUR.ref = page === "detail" && pr ? pr.name : page;
    if (owner) return;
    if (page === "detail" && pr && !SEEN.has(pr.id)) {
      SEEN.add(pr.id);
      track("product", pr.name);
    }
  }, [page, pid]);
  useEffect(() => {
    if (owner) return;
    try {
      if (!sessionStorage.getItem("samay_seen")) {
        sessionStorage.setItem("samay_seen", "1");
        track("visit", "");
      }
    } catch (e) {
    }
  }, []);
  useEffect(() => {
    const oc = () => setCartOpen(true);
    window.addEventListener("samay-opencart", oc);
    return () => window.removeEventListener("samay-opencart", oc);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 7e3);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const chk = () => {
      if (location.hash === "#owner" && !owner) setLogin(true);
    };
    chk();
    const wl = () => {
      const m = /^#watch-(\d+)$/.exec(location.hash || "");
      if (m) {
        setPid(Number(m[1]));
        setPage("detail");
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener("hashchange", wl);
    window.addEventListener("hashchange", chk);
    return () => {
      window.removeEventListener("hashchange", chk);
      window.removeEventListener("hashchange", wl);
    };
  }, [owner]);
  const pushed = useRef(false);
  const hist = useRef([]);
  useEffect(() => {
    document.documentElement.setAttribute("data-page", page);
  }, [page]);
  const go = (p, keep) => {
    if (p === "home") hist.current = [];
    else if (p !== page) {
      hist.current.push({ page, pid, cat });
      if (hist.current.length > 30) hist.current.shift();
    }
    if (p === "home" && pushed.current) {
      history.back();
      return;
    }
    if (p !== "home" && !pushed.current) {
      try {
        history.pushState({ samay: 1 }, "");
        pushed.current = true;
      } catch (e) {
      }
    }
    if (p === "shop" && !keep) setCat(null);
    setPage(p);
    setMenu(false);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    const pop = () => {
      if (POP.ignore > 0) {
        POP.ignore--;
        return;
      }
      if (POP.stack.length) {
        POP.stack.pop()();
        return;
      }
      pushed.current = false;
      setPage("home");
      setMenu(false);
      setCartOpen(false);
      setDlg(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", pop);
    if (page !== "home") {
      try {
        history.replaceState({ samay: 0 }, "");
        history.pushState({ samay: 1 }, "");
        pushed.current = true;
      } catch (e) {
      }
    }
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const goCol = (c) => {
    setCat(c);
    go("shop", true);
  };
  const back = () => {
    if (page === "shop" && cat) {
      setCat(null);
      window.scrollTo(0, 0);
      return;
    }
    const prev = hist.current.pop();
    if (!prev || prev.page === "home") {
      go(prev || page !== "detail" ? "home" : "shop", true);
      return;
    }
    setCat(prev.cat);
    setPid(prev.pid);
    setPage(prev.page);
    setMenu(false);
    window.scrollTo(0, 0);
  };
  const open = (id) => {
    setPid(id);
    go("detail");
  };
  const upd = (l) => {
    setProducts(l);
    save(l);
  };
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("samay_cart") || "[]");
    } catch (e) {
      return [];
    }
  }), [cartOpen, setCartOpen] = useState(false), [videos, setVideos] = useState(STORE.videos), [colMedia, setColMediaS] = useState(STORE.colMedia), [social, setSocial] = useState(STORE.social), [socForm, setSocForm] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem("samay_cart", JSON.stringify(cart));
    } catch (e) {
    }
  }, [cart]);
  const cartCount = cart.reduce((a, x) => a + x.q, 0);
  const add = (p, sz, cn, cu) => {
    const t = p.kind ? "a" : "w", z = t === "w" ? sz || p.sizes && p.sizes[0] || 32 : null, k = t + p.id + "-" + (z || "") + (cn ? "-" + cn : "") + (cu ? "-c" + cu.ci + "-s" + cu.si : "");
    setCart((c) => c.some((x) => x.k === k) ? c.map((x) => x.k === k ? { ...x, q: Math.min(20, x.q + 1) } : x) : [...c, { k, t, id: p.id, sz: z, cn: cn || null, cu: cu || null, q: 1 }]);
    track("cart", p.name);
    emit("samay-note", "Added to cart: " + p.name);
  };
  const setCrop = (k, c) => {
    const vc = { ...STORE.vcrops || {} };
    if (c) vc[k] = c;
    else delete vc[k];
    STORE.vcrops = vc;
    setVcrops(vc);
    flush();
  };
  const setHeroImgs = (l) => {
    const h = { ...STORE.hero || {}, imgs: l };
    STORE.hero = h;
    setHero(h);
    flush();
  };
  const setVideo = (key, data, crop) => {
    const v = { ...videos };
    if (data) v[key] = data;
    else delete v[key];
    setVideos(v);
    STORE.videos = v;
    setCrop("b:" + key, data ? crop : null);
  };
  const setColMedia = (name, kind, f) => {
    const put = (m) => {
      STORE.colMedia = m;
      setColMediaS(m);
      flush();
    };
    if (kind === "reset") {
      const m = { ...colMedia };
      delete m[name];
      put(m);
      setCrop("c:" + name, null);
      return;
    }
    if (kind === "img") {
      if (!f.type.startsWith("image/")) {
        emit("samay-note", "Please choose a picture file.");
        return;
      }
      shrink(f, (d) => put({ ...colMedia, [name]: { ...colMedia[name] || {}, img: d } }));
      return;
    }
    if (!f.type.startsWith("video/")) {
      emit("samay-note", "Please choose a video file.");
      return;
    }
    if (f.size > 4 * 1024 * 1024) {
      emit("samay-note", "That video is over 4 MB. Please choose a shorter clip.");
      return;
    }
    cropVideo(f, 4 / 3, (res) => {
      const r = new FileReader();
      r.onload = () => {
        put({ ...STORE.colMedia, [name]: { ...(STORE.colMedia || {})[name] || {}, video: r.result } });
        setCrop("c:" + name, res.crop);
      };
      r.readAsDataURL(f);
    });
  };
  const saveSocial = (f) => {
    setSocial(f);
    STORE.social = f;
    setSocForm(false);
    flush();
  };
  const updC = (l) => {
    setCols(l);
    saveCols(l);
  };
  const del = (p) => setDlg({ title: "Remove product", msg: "Remove “" + p.name + "” from the website?", label: "Remove", danger: true, ok: () => {
    upd(products.filter((x) => x.id !== p.id));
    if (page === "detail") go("shop", true);
  } });
  const addC = () => setDlg({ title: "Add collection", input: "Collection name", label: "Add", ok: (n) => {
    if (!cols.some((c) => c.toLowerCase() === n.toLowerCase())) updC([...cols, n]);
  } });
  const delC = (c) => {
    const rest = cols.filter((x) => x !== c);
    if (!rest.length) {
      emit("samay-note", "Keep at least one collection.");
      return;
    }
    const to = rest[0];
    setDlg({ title: "Remove collection", msg: "Remove the “" + c + "” collection? Its watches will move to “" + to + "”.", label: "Remove", danger: true, ok: () => {
      if (products.some((p) => p.cat === c)) upd(products.map((p) => p.cat === c ? { ...p, cat: to } : p));
      updC(rest);
      setCat(null);
    } });
  };
  const saveP = (p) => {
    const old = products.find((x) => x.id === p.id);
    if (!old) pushNotice("New arrival: " + p.name + (p.disc > 0 ? " – " + p.disc + "% off" : ""));
    else if ((p.disc || 0) > (old.disc || 0)) pushNotice("Offer: " + p.disc + "% off on " + p.name);
    upd(products.some((x) => x.id === p.id) ? products.map((x) => x.id === p.id ? p : x) : [...products, p]);
    if (!cols.includes(p.cat)) updC([...cols, p.cat]);
    setForm(null);
    if (page !== "detail") {
      setCat(p.cat);
      go("shop", true);
    }
  };
  const saveA = (a) => {
    if (!accs.some((x) => x.id === a.id)) pushNotice("New accessory: " + a.name);
    const nl = accs.some((x) => x.id === a.id) ? accs.map((x) => x.id === a.id ? a : x) : [...accs, a];
    setAccs(nl);
    saveAccs(nl);
    setAccForm(null);
  };
  const delA = (a) => setDlg({ title: "Remove accessory", msg: "Remove “" + a.name + "” from the website?", label: "Remove", danger: true, ok: () => {
    const nl = accs.filter((x) => x.id !== a.id);
    setAccs(nl);
    saveAccs(nl);
  } });
  const patchP = (id, fn) => upd(products.map((x) => x.id === id ? typeof fn === "function" ? fn(x) : { ...x, ...fn } : x));
  const patchA = (id, patch) => {
    const nl = accs.map((x) => x.id === id ? { ...x, ...patch } : x);
    setAccs(nl);
    saveAccs(nl);
  };
  const patchSec = (id, patch) => putSec(sections.map((x) => x.id === id ? { ...x, ...patch } : x));
  const renameCol = (o, n) => {
    n = (n || "").trim();
    if (!n || n === o) return;
    if (cols.some((c) => c.toLowerCase() === n.toLowerCase())) {
      emit("samay-note", "A collection with that name already exists.");
      return;
    }
    updC(cols.map((c) => c === o ? n : c));
    upd(products.map((p) => p.cat === o ? { ...p, cat: n } : p));
    if (colMedia[o]) {
      const m = { ...colMedia };
      m[n] = m[o];
      delete m[o];
      STORE.colMedia = m;
      setColMediaS(m);
    }
    if (videos[o]) {
      const v = { ...videos };
      v[n] = v[o];
      delete v[o];
      STORE.videos = v;
      setVideos(v);
    }
    const vc = { ...STORE.vcrops || {} };
    ["b:", "c:"].forEach((k) => {
      if (vc[k + o]) {
        vc[k + n] = vc[k + o];
        delete vc[k + o];
      }
    });
    STORE.vcrops = vc;
    setVcrops(vc);
    if (cat === o) setCat(n);
    flush();
  };
  const saveTxt = (d, v) => {
    const nc = { ...content };
    if (v === d || v.trim() === "") delete nc[d];
    else nc[d] = v;
    setContent(nc);
    STORE.content = nc;
    flush();
  };
  const toggleEdit = () => {
    const e = !editMode;
    setEditMode(e);
    try {
      sessionStorage.setItem("samay_edit", e ? "1" : "0");
    } catch (x) {
    }
  };
  const signIn = () => {
    setOwner(true);
    setLogin(false);
    try {
      localStorage.setItem("samay_owner", "1");
    } catch (e) {
    }
  };
  const signOut = () => {
    setOwner(false);
    try {
      localStorage.removeItem("samay_owner");
    } catch (e) {
    }
    ;
    history.replaceState(null, "", location.pathname);
  };
  const links = [["home", "Home"], ["shop", "Collections"], ["acc", "Accessories"], ["about", "Our Story"], ["contact", "Contact"]];
  const R = { owner, del, edit: (p) => setForm(p), open, add };
  return React.createElement(CTX.Provider, { value: { content, edit: owner && editMode, open: (d, v) => setTxtEd({ d, v }), field: (v, cb) => setTxtEd({ d: v, v, cb }), colMedia, setColMedia, vcrops, hero, setHeroImgs, patchP, patchA, patchSec, renameCol } }, React.createElement(React.Fragment, null, owner && React.createElement("div", { className: "ownerbar" }, "Owner mode ", React.createElement("button", { onClick: () => editMode ? toggleEdit() : needPass(toggleEdit) }, "✎ Edit text: ", editMode ? "On" : "Off"), React.createElement("button", { onClick: () => go("stats") }, "📊 Analytics"), React.createElement("button", { onClick: () => setForm("new") }, "+ Add product"), React.createElement("button", { onClick: addC }, "+ Add collection"), React.createElement("button", { onClick: () => setAccForm("new") }, "+ Add accessory"), React.createElement("button", { onClick: () => needPass(() => setSocForm(true)) }, "🔗 Social links"), React.createElement("button", { onClick: () => setDlg({ title: "Post an update", input: "Write your update for signed-in users", label: "Post", ok: (v) => {
    pushNotice(v);
    flush();
  } }) }, "📣 Post update"), React.createElement("button", { onClick: () => {
    go("home");
    setSecForm("new");
  } }, "+ Add home section"), React.createElement("button", { onClick: () => needPass(() => setBarForm(true)) }, "🔔 Notification bar"), React.createElement("button", { onClick: signOut }, "Sign out")), React.createElement("header", null, React.createElement("div", { className: "bar" }, React.createElement(Logo, { go }), React.createElement("nav", { className: menu ? "open" : "" }, links.map(([k, l]) => React.createElement("button", { key: k, className: page === k ? "on" : "", onClick: () => go(k) }, React.createElement(Txt, null, l))), React.createElement(WABtn, { cls: "btn sm", label: "Contact The Boutique" })), menu && React.createElement("div", { className: "scrim", onClick: () => setMenu(false) }), React.createElement("div", { className: "tools" }, React.createElement("button", { className: "theme userbtn" + (user ? "" : " out"), onClick: user ? openBell : () => setUForm(true), "aria-label": user ? "Notifications, " + unread + " new" : "User sign in", title: user ? "Notifications" : "User sign in" }, user ? React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, React.createElement("path", { d: "M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z" }), React.createElement("path", { d: "M10 21a2 2 0 0 0 4 0" })) : React.createElement(React.Fragment, null, React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", "aria-hidden": "true" }, React.createElement("circle", { cx: "12", cy: "8", r: "4" }), React.createElement("path", { d: "M4 21c1-4 4.5-6 8-6s7 2 8 6" })), React.createElement("span", { className: "ulabel" }, "Sign in")), unread > 0 && React.createElement("span", { className: "bdg" }, unread)), React.createElement("button", { className: "theme cartbtn", onClick: () => setCartOpen(true), "aria-label": "Open cart, " + cartCount + " items", title: "Cart" }, React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, React.createElement("path", { d: "M3 4h2l2.4 11h10.2L20 7H6.2" }), React.createElement("circle", { cx: "9", cy: "19.5", r: "1.4" }), React.createElement("circle", { cx: "17", cy: "19.5", r: "1.4" })), cartCount > 0 && React.createElement("span", { className: "bdg" }, cartCount)), React.createElement("button", { className: "theme", onClick: () => setTheme(theme === "dark" ? "light" : "dark"), "aria-label": theme === "dark" ? "Switch to day theme" : "Switch to night theme", title: theme === "dark" ? "Day mode" : "Night mode" }, theme === "dark" ? "☀" : "☾"), React.createElement("button", { className: "burger", "aria-label": "Menu", "aria-expanded": menu, onClick: () => setMenu(!menu) }, "☰")))), React.createElement(AnnBar, { bar, notices: STORE.notices }), React.createElement("main", null, page !== "home" && React.createElement("div", { className: "wrap backbar" }, React.createElement("button", { type: "button", className: "btn alt sm backbtn", onClick: back, "aria-label": "Go back" }, React.createElement("svg", { viewBox: "0 0 24 24", width: "18", height: "18", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, React.createElement("path", { d: "M15 5l-7 7 7 7" })), React.createElement(Txt, null, "Back"))), page === "home" && React.createElement(Home, { products, cols, go, goCol, sections, secAct, ...R }), page === "shop" && React.createElement(Shop, { products, cols, cat, setCat, addP: () => setForm("new"), addC, delC, videos, setVideo, ...R }), page === "detail" && React.createElement(Detail, { p: products.find((p) => p.id === pid), go, owner, edit: R.edit, del, add }), page === "acc" && React.createElement(Accessories, { accs, owner, addA: () => setAccForm("new"), edit: (a) => setAccForm(a), del: delA, add }), page === "stats" && owner && React.createElement(Stats, null), page === "about" && React.createElement(About, null), page === "contact" && React.createElement(Contact, null)), React.createElement("footer", null, React.createElement("div", { className: "wrap" }, React.createElement(Social, { social, owner, edit: () => needPass(() => setSocForm(true)) })), React.createElement("div", { className: "wrap fl" }, React.createElement("span", { className: "serif", style: { fontSize: "1.2rem", letterSpacing: ".2em", color: "var(--ink)" } }, React.createElement(Txt, null, "SAMAY")), React.createElement("span", null, React.createElement(Txt, null, "Handcrafted with care and love · KOLKATA | INDIA")), React.createElement("span", null, React.createElement(Txt, null, "© 2026 SAMAY. All rights reserved.")))), login && React.createElement(Login, { ok: signIn, close: () => setLogin(false) }), form && owner && React.createElement(ProductForm, { init: form === "new" ? null : form, cols, onSave: saveP, close: () => setForm(null) }), accForm && owner && React.createElement(ProductForm, { acc: true, init: accForm === "new" ? null : accForm, cols, onSave: saveA, close: () => setAccForm(null) }), dlg && React.createElement(Dialog, { d: dlg, close: () => setDlg(null) }), socForm && owner && React.createElement(SocialForm, { init: social, onSave: saveSocial, close: () => setSocForm(false) }), cartOpen && React.createElement(CartPanel, { cart, products, accs, setCart, close: () => setCartOpen(false) }), busy && React.createElement("div", { className: "modal", style: { zIndex: 70 } }, React.createElement("div", { className: "panel", style: { textAlign: "center" } }, React.createElement("h2", null, "Publishing…"), React.createElement("p", { style: { color: "var(--muted)" } }, "Updating the live website for your customers."))), toast && React.createElement("div", { className: "toast", role: "status", onClick: () => setToast("") }, toast), txtEd && owner && React.createElement(TxtEditor, { d: txtEd.d, v: txtEd.v, cb: txtEd.cb, onSave: saveTxt, close: () => setTxtEd(null) }), crops[0] && owner && (crops[0].kind === "video" ? React.createElement(VideoCrop, { key: crops[0].id, job: crops[0], done: (r) => {
    const j = crops[0];
    setCrops((q) => q.slice(1));
    j.cb(r);
  }, cancel: () => setCrops((q) => q.slice(1)) }) : React.createElement(ImageCrop, { key: crops[0].id, job: crops[0], done: (d) => {
    const j = crops[0];
    setCrops((q) => q.slice(1));
    j.cb(d);
  }, cancel: () => setCrops((q) => q.slice(1)) })), uForm && React.createElement(UserSignIn, { onSave: userIn, close: () => setUForm(false) }), bell && user && React.createElement(NotifPanel, { user, notices: STORE.notices, prev: bell.prev, close: () => setBell(null), signOut: userOut }), gate && React.createElement(PassGate, { onOk: gate.fn, close: () => setGate(null) }), secForm && owner && React.createElement(SectionForm, { init: secForm === "new" ? null : secForm, onSave: saveSec, close: () => setSecForm(null) }), barForm && owner && React.createElement(BarForm, { init: bar, onSave: saveBar, close: () => setBarForm(false) })));
}
const HeroClockM = React.memo(HeroClock), HeroBgM = React.memo(HeroBg);
(() => {
  if (!("IntersectionObserver" in window)) return;
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      const p = v.play();
      p && p.catch && p.catch(() => {
      });
    } else v.pause();
  }), { rootMargin: "160px" });
  const aio = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.dataset.off = e.isIntersecting ? "0" : "1";
  }), { rootMargin: "80px" });
  const cio = new IntersectionObserver((es) => {
    let k = 0;
    es.forEach((e) => {
      if (e.isIntersecting) {
        const el = e.target;
        el.style.transitionDelay = k++ * 90 + "ms";
        el.dataset.rv = "1";
        cio.unobserve(el);
        setTimeout(() => {
          el.style.transitionDelay = "";
        }, 1400);
      }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
  const seen = /* @__PURE__ */ new WeakSet();
  let q = 0;
  const scan = () => {
    q = 0;
    document.querySelectorAll("video[autoplay],.herosec,.grid>.card").forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (el.tagName === "VIDEO") vio.observe(el);
      else if (el.classList.contains("card")) {
        el.dataset.rv = "0";
        cio.observe(el);
      } else aio.observe(el);
    });
  };
  const kick = () => {
    if (!q) q = requestAnimationFrame(scan);
  };
  new MutationObserver(kick).observe(document.getElementById("root"), { childList: true, subtree: true });
  kick();
})();
ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App, null));
