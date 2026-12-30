
const CONFIG = {
  whatsapp: "554288021983",                         
  phoneLabel: "(42) 8802-1983",
  instagram: "barbeariasawa",
  address: "R. Luiz Damaso Santos Lima, 646 - São Mateus do Sul, PR, 83900-000"
};
const SERVICES = [
  { id: "corte",   side: "A", name: "Corte clássico",  min: 40, price: 45, desc: "Tesoura e máquina, finalizado na navalha." },
  { id: "degrade", side: "A", name: "Degradê",         min: 45, price: 50, desc: "Transição limpa do zero ao comprimento que você pedir." },
  { id: "infantil",side: "A", name: "Corte infantil",  min: 30, price: 40, desc: "Para os pequenos, com paciência." },
  { id: "pigment", side: "A", name: "Pigmentação",     min: 30, price: 35, desc: "Cobre falhas e dá volume visual ao corte." },
  { id: "pezinho", side: "A", name: "Pezinho",         min: 15, price: 15, desc: "Contorno e acabamento entre um corte e outro." },
  { id: "barba",   side: "B", name: "Barba completa",  min: 30, price: 35, desc: "Toalha quente, navalha e hidratação." },
  { id: "aparar",  side: "B", name: "Aparar barba",    min: 20, price: 25, desc: "Alinha, define o contorno e mantém o desenho." },
  { id: "sobr",    side: "B", name: "Sobrancelha",     min: 15, price: 15, desc: "Na navalha, sem exagero." },
  { id: "combo",   side: "B", name: "Corte + barba",   min: 70, price: 72, desc: "Os dois em sequência, por menos que separados.", bonus: true }
];

const BARBERS = [
  { id: "kelvin",   name: "Kelvin" },
  { id: "outro",    name: "..." },   
  { id: "qualquer", name: "Sem preferência" }
];
const HOURS = { 0: null, 1: null, 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [8, 17] }; 
const $ = (s, r = document) => r.querySelector(s);
const brl = n => "R$ " + n.toLocaleString("pt-BR");
const pad = n => String(n).padStart(2, "0");
const hhmm = m => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
const DAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const state = { sel: new Set(["corte"]), day: null, time: null, barber: null };

function waLink(text) {
  return CONFIG.whatsapp
    ? "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text)
    : "https://www.instagram.com/" + CONFIG.instagram + "/";
}

/* faixa de texto */
(function () {
  const items = ["Corte", "Barba", "Navalha", "Toalha quente", "Pezinho", "Sobrancelha", "Pigmentação", "Vinil"];
  const html = items.map(t => "<span>" + t + "</span>").join("");
  $("#run").innerHTML = html + html;
})();

/* tracklist */
function renderTracks() {
  ["A", "B"].forEach(side => {
    const list = SERVICES.filter(s => s.side === side);
    $("#side-" + side.toLowerCase()).innerHTML = list.map((s, i) => {
      const on = state.sel.has(s.id);
      return '<div class="track' + (on ? " on" : "") + (s.bonus ? " bonus" : "") + '">' +
        '<span class="n">' + pad(i + 1) + '</span>' +
        '<span class="name">' + s.name + '</span>' +
        '<span class="desc">' + s.desc + '</span>' +
        '<span class="dur">' + s.min + ' min</span>' +
        '<span class="price">' + brl(s.price) + '</span>' +
        '<button type="button" class="add" data-id="' + s.id + '" aria-pressed="' + on + '">' + (on ? "Na lista ✓" : "Adicionar") + '</button>' +
        '</div>';
    }).join("");
  });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-id]");
  if (!b) return;
  const id = b.dataset.id;
  state.sel.has(id) ? state.sel.delete(id) : state.sel.add(id);
  renderTracks(); renderSvcChips(); renderTicket();
});

function renderSvcChips() {
  $("#svc-chips").innerHTML = SERVICES.map(s =>
    '<button type="button" class="chip" data-id="' + s.id + '" aria-pressed="' + state.sel.has(s.id) + '">' + s.name + '<small>' + brl(s.price) + ' · ' + s.min + ' min</small></button>'
  ).join("");
}
const barberName = () => {
  const b = BARBERS.find(x => x.id === state.barber);
  return b ? b.name : null;
};
function renderBarbers() {
  $("#barber-chips").innerHTML = BARBERS.map(b =>
    '<button type="button" class="chip" data-barber="' + b.id + '" aria-pressed="' + (state.barber === b.id) + '">' + b.name + '</button>'
  ).join("");
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-barber]");
  if (!b) return;
  state.barber = b.dataset.barber;
  renderBarbers(); renderTicket();
});

/* dias e horários */
function buildDays() {
  const now = new Date(), out = [];
  for (let i = 0; i < 21 && out.length < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const h = HOURS[d.getDay()];
    if (!h) continue;
    const slots = [];
    for (let m = h[0] * 60; m <= h[1] * 60 - 60; m += 30) {
      if (i === 0 && m <= now.getHours() * 60 + now.getMinutes() + 30) continue;
      slots.push(m);
    }
    if (slots.length) out.push({ d, slots, i });
  }
  return out;
}
const days = buildDays();
const dayName = (x) => x.i === 0 ? "Hoje" : x.i === 1 ? "Amanhã" : DAYS[x.d.getDay()].slice(0, 3);
const dayDate = (x) => pad(x.d.getDate()) + "/" + pad(x.d.getMonth() + 1);
const dayFull = (x) => x.i === 0 ? "hoje" : x.i === 1 ? "amanhã" : DAYS[x.d.getDay()].toLowerCase() + " (" + dayDate(x) + ")";

function renderDays() {
  $("#day-chips").innerHTML = days.map((x, k) =>
    '<button type="button" class="chip" data-day="' + k + '" aria-pressed="' + (state.day === k) + '">' + dayName(x) + '<small>' + dayDate(x) + '</small></button>'
  ).join("") || '<span class="none">Sem horários disponíveis nos próximos dias.</span>';
}
function renderTimes() {
  const el = $("#time-chips");
  if (state.day === null) { el.innerHTML = '<span class="none">Escolha um dia primeiro.</span>'; return; }
  el.innerHTML = days[state.day].slots.map(m =>
    '<button type="button" class="chip" data-time="' + m + '" aria-pressed="' + (state.time === m) + '">' + hhmm(m) + '</button>'
  ).join("");
}
document.addEventListener("click", e => {
  const d = e.target.closest("[data-day]");
  if (d) { state.day = +d.dataset.day; state.time = null; renderDays(); renderTimes(); renderTicket(); return; }
  const t = e.target.closest("[data-time]");
  if (t) { state.time = +t.dataset.time; renderTimes(); renderTicket(); }
});
$("#nome").addEventListener("input", renderTicket);

/* pedido */
function currentMessage() {
  const list = SERVICES.filter(s => state.sel.has(s.id)).map(s => s.name);
  const nome = $("#nome").value.trim();
  let txt = "Olá, Sawa! Quero agendar";
  txt += list.length ? ": " + list.join(" + ") : " um horário";
      if (state.barber === "qualquer") txt += " (sem preferência de barbeiro)";
  else if (barberName()) txt += " com " + barberName();
  if (state.day !== null && state.time !== null) txt += ", " + dayFull(days[state.day]) + " às " + hhmm(state.time);
  txt += ".";
  if (nome) txt += " Meu nome é " + nome + ".";
  return txt;
}
function renderTicket() {
  const list = SERVICES.filter(s => state.sel.has(s.id));
  $("#t-list").innerHTML = list.length
    ? list.map(s => "<li><span>" + s.name + "</span><span>" + brl(s.price) + "</span></li>").join("")
    : '<li class="empty">Adicione ao menos um serviço.</li>';
      if (barberName()) $("#t-list").insertAdjacentHTML("beforeend", '<li><span>Barbeiro</span><span>' + barberName() + '</span></li>');
  $("#t-total").textContent = brl(list.reduce((a, s) => a + s.price, 0));
  $("#t-dur").textContent = list.reduce((a, s) => a + s.min, 0) + " min no total";
    const ready = state.day !== null && state.time !== null && state.barber !== null && list.length > 0;
  $("#t-when").textContent = state.day !== null && state.time !== null
    ? DAYS[days[state.day].d.getDay()] + ", " + dayDate(days[state.day]) + " · " + hhmm(state.time)
    : "Escolha dia e horário";
  const msg = currentMessage();
  $("#msg").textContent = msg;
  const send = $("#send");
  send.href = waLink(msg);
  send.textContent = CONFIG.whatsapp ? "Enviar pelo WhatsApp" : "Abrir o Instagram";
  send.setAttribute("aria-disabled", String(!ready));
  $("#send-note").textContent = CONFIG.whatsapp
    ? "A barbearia confirma o horário pelo WhatsApp."
    : "Copie a mensagem e envie no direct do Instagram para a barbearia confirmar.";
}
$("#copy").addEventListener("click", async e => {
  const btn = e.currentTarget, old = btn.textContent;
  try {
    await navigator.clipboard.writeText($("#msg").textContent);
    btn.textContent = "Copiado";
  } catch (err) {
    const r = document.createRange(); r.selectNodeContents($("#msg"));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    btn.textContent = "Selecionado, copie o texto";
  }
  setTimeout(() => { btn.textContent = old; }, 1800);
});

/* horários e contato */
function renderHours() {
  const today = new Date().getDay();
  $("#hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
    const h = HOURS[d];
    return '<li' + (d === today ? ' aria-current="date"' : '') + '><span>' + DAYS[d] + '</span><span' + (h ? '' : ' class="closed"') + '>' + (h ? pad(h[0]) + ":00 às " + pad(h[1]) + ":00" : "Fechado") + '</span></li>';
  }).join("");
  const now = new Date(), h = HOURS[now.getDay()], cur = now.getHours() * 60 + now.getMinutes();
  const open = !!h && cur >= h[0] * 60 && cur < h[1] * 60;
  const st = $("#status");
  st.classList.toggle("on", open);
  $("#status-text").textContent = open ? "Aberto agora · até " + pad(h[1]) + ":00" : "Fechado agora";
}
$("#c-addr").textContent = CONFIG.address;
$("#c-phone").textContent = CONFIG.phoneLabel;
$("#c-ig").textContent = "@" + CONFIG.instagram;
$("#c-ig").href = "https://www.instagram.com/" + CONFIG.instagram + "/";
$("#c-handle").textContent = "@" + CONFIG.instagram;
$("#f-ig").textContent = "@" + CONFIG.instagram;
$("#float").href = waLink("Olá, Sawa! Quero agendar um horário.");
document.querySelectorAll("[data-plan]").forEach(a => { a.href = waLink("Olá, Sawa! Tenho interesse no " + a.dataset.plan + "."); });

renderTracks(); renderSvcChips(); renderBarbers(); renderDays(); renderTimes(); renderTicket(); renderHours();
