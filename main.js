const $ = (s, root = document) => root.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const anim = !calm && window.gsap;
const money = n => n.toLocaleString("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = n => Math.round(n).toLocaleString("uk-UA");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const has = id => VACANCIES.some(v => v.city === id);

/* ---------- Карта ---------- */
const BORDER = [[14.23,53.93],[14.75,54.03],[15.58,54.18],[16.2,54.27],[16.85,54.59],[17.33,54.75],[18.0,54.83],[18.34,54.83],[18.8,54.62],[18.44,54.57],[18.6,54.44],[18.95,54.36],[19.4,54.38],[19.65,54.45],[20.3,54.38],[21.4,54.32],[22.8,54.36],[23.5,54.15],[23.52,53.9],[23.9,53.15],[23.93,52.73],[23.2,52.29],[23.65,52.08],[23.6,51.5],[24.14,50.85],[23.97,50.41],[22.9,49.7],[22.7,49.15],[22.85,49.0],[22.56,49.09],[21.6,49.43],[20.9,49.3],[20.1,49.2],[19.8,49.2],[19.47,49.6],[18.85,49.52],[18.55,49.9],[18.0,50.05],[17.65,50.3],[16.9,50.45],[16.7,50.1],[16.2,50.4],[16.0,50.65],[15.2,51.0],[14.82,50.87],[15.03,51.3],[14.72,51.52],[14.6,52.0],[14.57,52.3],[14.55,52.6],[14.14,52.85],[14.44,53.25],[14.27,53.7]];
/* Нахил карти: широту стискаємо, а стовщину малюємо шарами вниз */
const TILT = .84, DEPTH = 34;
const xy = (lon, lat) => [(lon - 14.1) * 61.6, (54.85 - lat) * 100 * TILT];
const line = pts => "M" + pts.map(p => xy(...p).map(n => n.toFixed(1)).join(" ")).join("L");

const RIVERS = [
  [[18.9,49.6],[19.2,50.0],[19.94,50.05],[20.7,50.2],[21.4,50.45],[21.8,50.75],[21.95,51.4],[21.4,51.75],[21.05,52.23],[20.5,52.42],[19.7,52.55],[19.06,52.66],[18.6,53.01],[18.0,53.12],[18.4,53.35],[18.75,53.5],[18.8,54.0],[18.95,54.34]],
  [[18.2,50.05],[17.9,50.67],[17.04,51.12],[16.1,51.65],[15.6,51.98],[14.9,52.08],[14.6,52.35],[14.16,52.85],[14.4,53.1],[14.58,53.43],[14.55,53.85]],
  [[19.3,50.8],[18.75,51.6],[18.3,52.2],[17.3,52.15],[16.93,52.42],[15.9,52.7],[15.2,52.72],[14.65,52.6]]
];
const LAKES = [[21.55,53.85,14,6],[21.75,54.12,10,5],[21.2,53.75,7,4],[17.9,52.55,3,9],[16.4,53.6,6,4]];
const PEAKS = [[15.6,50.82,1],[16.0,50.68,.7],[16.55,50.42,.8],[19.1,49.62,.8],[19.5,49.62,.7],[19.9,49.33,1.35],[20.15,49.36,1.1],[20.6,49.45,.9],[21.3,49.52,.7],[22.35,49.25,1],[22.65,49.2,.8]];
const HOME = xy(23.35, 49.75);

const map = $("#map");
const path = line(BORDER) + "Z";

/* бокова стінка: багато копій контуру, нижні темніші */
let walls = "";
for (let d = DEPTH; d > 0; d -= 2) {
  const k = 1 - d / DEPTH;
  walls += `<path d="${path}" transform="translate(0 ${d})" fill="hsl(${214 - k * 6} 62% ${19 + k * 27}%)"/>`;
}

const peaks = PEAKS.map(([lon, lat, s]) => {
  const [x, y] = xy(lon, lat);
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 6L0 -20L17 6Z" fill="#9DB39A"/><path d="M0 -20L17 6L3 6Z" fill="#6E8A75"/><path d="M-6 -11L0 -20L6 -11L2 -13L0 -9L-3 -13Z" fill="#fff"/></g>`;
}).join("");

const pins = [...CITIES].sort((a, b) => b.lat - a.lat).map(c => {
  const [x, y] = xy(c.lon, c.lat);
  const left = ["bialystok", "lublin", "katowice"].includes(c.id);
  return `<g class="pin${has(c.id) ? " has" : ""}" data-city="${c.id}" tabindex="0" role="button" aria-label="${c.ua}${has(c.id) ? ", є вакансія" : ""}" transform="translate(${x} ${y})">
    <circle class="hit" cy="-18" r="34"/>
    <ellipse class="shade" rx="11" ry="5"/>
    ${has(c.id) ? `<ellipse class="pulse" rx="13" ry="7"/>` : ""}
    <g class="body"><g class="lift">
      <path class="stem" d="M0 0V-26"/>
      <circle class="dot" cy="-30" r="${has(c.id) ? 13 : 9.5}"/>
      <circle class="shine" cx="-3.5" cy="-33.5" r="${has(c.id) ? 3.6 : 2.6}"/>
      <text x="${left ? -18 : 18}" y="-23" text-anchor="${left ? "end" : "start"}">${c.pl}</text>
    </g></g>
  </g>`;
}).join("");

map.innerHTML = `
  <defs>
    <linearGradient id="top" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E6F0E8"/><stop offset="1" stop-color="#C9DCCB"/>
    </linearGradient>
    <radialGradient id="light" cx=".3" cy=".2" r=".8">
      <stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="inside"><path d="${path}"/></clipPath>
    <filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  <g class="land">
    <path d="${path}" transform="translate(10 ${DEPTH + 26})" fill="#010A18" opacity=".6" filter="url(#blur)"/>
    ${walls}
    <path d="${path}" transform="translate(0 5)" fill="#FFD700"/>
    <path d="${path}" fill="url(#top)"/>
    <g clip-path="url(#inside)">
      <path d="${path}" fill="none" stroke="#7FA488" stroke-width="22" opacity=".22"/>
      <rect x="-20" y="-20" width="660" height="540" fill="url(#light)"/>
      ${RIVERS.map(r => `<path class="river" d="${line(r)}"/>`).join("")}
      ${LAKES.map(([lon, lat, rx, ry]) => { const [x, y] = xy(lon, lat); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7DB8E8"/>`; }).join("")}
    </g>
    <path d="${path}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
    ${peaks}
  </g>
  <text class="sea" x="150" y="-6">Bałtyk</text>
  <g id="route" aria-hidden="true"></g>
  <g class="home" transform="translate(${HOME[0]} ${HOME[1]})" aria-hidden="true">
    <rect x="-17" y="-12" width="34" height="12" fill="#0057B7"/><rect x="-17" y="0" width="34" height="12" fill="#FFD700"/>
  </g>
  ${pins}`;

/* Міст-дуга з України до обраного міста */
function route(city) {
  const [x, y] = xy(city.lon, city.lat);
  const [hx, hy] = HOME;
  const rise = Math.min(190, 60 + Math.hypot(x - hx, y - hy) * .32);
  const arc = `M${hx} ${hy}Q${(x + hx) / 2} ${(y + hy) / 2 - rise} ${x} ${y}`;
  $("#route").innerHTML = `
    <path class="route-shade" d="M${hx} ${hy}L${x} ${y}"/>
    <path class="route-under" d="${arc}" pathLength="1"/>
    <path class="route-arc" d="${arc}" pathLength="1"/>`;
}

/* Карта злегка повертається за курсором */
if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const box = $(".map-box");
  box.addEventListener("pointermove", e => {
    const r = box.getBoundingClientRect();
    map.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 9 + "deg");
    map.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 8 + "deg");
  });
  box.addEventListener("pointerleave", () => { map.style.removeProperty("--rx"); map.style.removeProperty("--ry"); });
}

$("#chips").innerHTML = CITIES.map(c =>
  `<button type="button" class="chip${has(c.id) ? " has" : ""}" data-city="${c.id}" aria-pressed="false">${c.ua}</button>`).join("");

/* ---------- Повідомлення ---------- */
function message(city, v, name) {
  const who = name.trim() ? ` Мене звати ${name.trim()}.` : "";
  if (!v) return `Доброго дня, Андрію!${who} Шукаю роботу в місті ${city.pl} (${city.ua}). Які вакансії є зараз?`;
  return `Доброго дня, Андрію!${who} Мене цікавить вакансія №${v.number} «${v.title}», ${v.company}, ${v.workPlace} (${money(v.rate)} zł/год нетто). Розкажіть, будь ласка, деталі та коли можна приїхати.`;
}
function links(text) {
  const t = encodeURIComponent(text), num = CONTACT.phone.slice(1);
  return {
    wa: `https://wa.me/${num}?text=${t}`,
    tg: `https://t.me/+${num}?text=${t}`,
    vb: `viber://chat?number=%2B${num}&draft=${t}`,
    sms: `sms:${CONTACT.phone}?body=${t}`
  };
}

function setViber(href) {
  document.querySelectorAll("#barViber, .about-cta .btn-vb").forEach(a => a.href = href);
}
/* Viber не завжди підставляє чернетку, тому текст ще й копіюємо */
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="viber:"]');
  const draft = a && a.getAttribute("href").split("&draft=")[1];
  if (!draft || !navigator.clipboard) return;
  navigator.clipboard.writeText(decodeURIComponent(draft)).then(() => {
    const s = $("#status");
    if (s) s.textContent = "Текст скопійовано: якщо Viber відкрив порожній чат, вставте його.";
  }, () => {});
});

/* ---------- Вакансія ---------- */
const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;

function vacancyHTML(city, v) {
  return `
  <div class="v-head">
    <div>
      <span class="v-place">${city.pl} → ${esc(v.workPlace.split(",")[0])}</span>
      <h2>${esc(v.title)}</h2>
      <p class="v-company">Вакансія №${v.number} · ${esc(v.company)} · ${esc(v.workPlace)}. Житло: ${esc(v.livePlace)}</p>
    </div>
    <div class="pay"><b>${money(v.rate)} zł</b><span>за годину нетто, гарантована ставка<br>студентам ${money(v.rateStudent)} zł</span></div>
  </div>
  <p class="lead">${esc(v.lead)}</p>
  <ul class="tags">${v.highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
  <div class="gallery">${v.photos.map(p => `<button type="button" data-photo="${p.src}" aria-label="Збільшити фото: ${esc(p.alt)}"><img src="${p.src}" alt="${esc(p.alt)}" width="1200" height="896" loading="lazy"></button>`).join("")}</div>
  <div class="cols">
    <div class="box"><h3>Що ви робитимете</h3>${list(v.duties)}</div>
    <div class="box"><h3>Графік</h3>${list(v.schedule)}</div>
    <div class="box"><h3>Житло та доїзд</h3>${list(v.living)}</div>
    <div class="box"><h3>Вимоги</h3>${list(v.requirements)}</div>
    <div class="box"><h3>Оформлення та умови</h3>${list(v.extra)}</div>
  </div>
  <div class="calc">
    <div>
      <h3>Скільки вийде за місяць</h3>
      <label for="hours">Годин на місяць: <b id="hoursVal">200</b></label>
      <input id="hours" type="range" min="160" max="260" step="4" value="200">
      <p class="note">Орієнтовний розрахунок за ставкою ${money(v.rate)} zł мінус житло ${v.housing} zł. Кількість годин залежить від графіка змін.</p>
    </div>
    <div><span>Приблизно на руки</span><output id="sum" for="hours"></output></div>
  </div>
  ${contactHTML()}`;
}

function contactHTML() {
  return `
  <div class="contact" id="contact">
    <div>
      <h2>Напишіть про цю вакансію</h2>
      <p>Повідомлення вже готове. Допишіть своє ім'я та оберіть, чим надіслати.</p>
      <label class="field">Ваше ім'я<input id="name" autocomplete="given-name"></label>
      <label class="field">Текст повідомлення<textarea id="msg"></textarea></label>
    </div>
    <div class="send">
      <a class="btn btn-vb" id="vb">Написати у Viber</a>
      <a class="btn btn-wa" id="wa" target="_blank" rel="noopener">Написати у WhatsApp</a>
      <a class="btn btn-tg" id="tg" target="_blank" rel="noopener">Написати в Telegram</a>
      <a class="btn" id="sms">Надіслати SMS</a>
      <a class="btn btn-call" href="tel:${CONTACT.phone}">Подзвонити ${CONTACT.phoneText}</a>
      <button type="button" class="btn btn-copy" id="copy">Скопіювати текст</button>
      <p class="status" id="status" role="status">Якщо Viber відкрив порожній чат, скопіюйте текст і вставте.</p>
    </div>
  </div>`;
}

function emptyHTML(city) {
  const l = links(message(city, null, ""));
  return `
  <div class="empty" id="contact">
    <h2>${city.ua}: вакансій на сайті поки немає</h2>
    <p>Напишіть Андрію, що шукаєте роботу в місті ${city.pl}. Повідомлення вже складене за вас.</p>
    <div class="btns">
      <a class="btn btn-wa" href="${l.wa}" target="_blank" rel="noopener">Написати у WhatsApp</a>
      <a class="btn btn-main" href="${l.tg}" target="_blank" rel="noopener">Написати в Telegram</a>
      <a class="btn btn-line" href="${l.vb}">Viber</a>
      <a class="btn btn-call" href="tel:${CONTACT.phone}">Подзвонити</a>
    </div>
  </div>`;
}

function bindVacancy(city, v) {
  const hours = $("#hours"), name = $("#name"), msg = $("#msg");
  const calc = () => {
    $("#hoursVal").textContent = hours.value;
    $("#sum").textContent = whole(hours.value * v.rate - v.housing) + " zł";
  };
  const update = () => {
    const l = links(msg.value);
    for (const k in l) $("#" + k).href = l[k];
    setViber(l.vb);
  };
  hours.addEventListener("input", calc);
  name.addEventListener("input", () => { msg.value = message(city, v, name.value); update(); });
  msg.addEventListener("input", update);
  msg.value = message(city, v, "");
  calc(); update();

  $("#copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(msg.value); $("#status").textContent = "Текст скопійовано."; }
    catch { msg.select(); $("#status").textContent = "Текст виділено, скопіюйте його вручну."; }
  });
}

function select(id, scroll) {
  const city = CITIES.find(c => c.id === id);
  if (!city) return;
  const found = VACANCIES.filter(v => v.city === id);
  const box = $("#vacancy");
  // Кожна вакансія отримує свій блок; форма повідомлення — для першої в місті
  box.innerHTML = found.length ? vacancyHTML(city, found[0]) : emptyHTML(city);
  if (found.length) bindVacancy(city, found[0]);
  else setViber(links(message(city, null, "")).vb);

  document.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.city === id));
  document.querySelectorAll(".pin").forEach(p => p.classList.toggle("active", p.dataset.city === id));
  route(city);
  history.replaceState(null, "", "#" + id);

  if (scroll) {
    box.scrollIntoView();
    box.focus({ preventScroll: true });
    if (anim) gsap.from(box.children, { y: 28, opacity: 0, duration: .6, ease: "power3.out", stagger: .07, clearProps: "all" });
  }
}

/* Фото, якого ще немає, не показуємо битою рамкою */
document.addEventListener("error", e => {
  if (e.target.tagName !== "IMG") return;
  const gallery = e.target.closest(".gallery");
  e.target.closest("button")?.remove();
  if (gallery && !gallery.children.length) gallery.remove();
}, true);

/* ---------- Події ---------- */
document.addEventListener("click", e => {
  const pin = e.target.closest("[data-city]");
  if (pin) return select(pin.dataset.city, true);

  const photo = e.target.closest("[data-photo]");
  if (photo) {
    const img = $("#lightbox img");
    img.src = photo.dataset.photo;
    img.alt = photo.querySelector("img").alt;
    return $("#lightbox").showModal();
  }
  if (e.target.closest("#lightbox")) $("#lightbox").close();
});
map.addEventListener("keydown", e => {
  const pin = e.target.closest(".pin");
  if (pin && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(pin.dataset.city, true); }
});

const start = location.hash.slice(1);
select(CITIES.some(c => c.id === start) ? start : "gdansk", false);

/* ---------- Один вступний рух: міста з'являються на карті ---------- */
if (anim) {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from(".hero-text > *", { y: 24, opacity: 0, duration: .7, stagger: .1 })
    .from(".land", { opacity: 0, scale: .94, transformOrigin: "50% 50%", duration: .8 }, 0.1)
    .from(".pin .body", { y: -60, opacity: 0, duration: .55, ease: "back.out(1.6)", stagger: .05 }, "-=.35");
}
