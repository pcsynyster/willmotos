const KEY = "willmotos_db";

const STATUS = {
  orcamento: "Orçamento",
  aprovado: "Aprovado",
  andamento: "Em serviço",
  pronto: "Pronta",
  entregue: "Entregue",
  cancelado: "Cancelado"
};
const ABERTAS = ["orcamento", "aprovado", "andamento"];
const BAIXA_ESTOQUE = ["andamento", "pronto", "entregue"];
const PAGAMENTOS = ["", "Dinheiro", "Pix", "Cartão de débito", "Cartão de crédito", "Fiado"];
const CAT_ENTRADA = ["Serviço (OS)", "Venda de peças", "Outros"];
const CAT_SAIDA = ["Compra de peças", "Aluguel", "Energia/Água", "Funcionários", "Ferramentas", "Outros"];

const DEFAULT_DB = {
  seq: 1,
  config: {
    nome: "Will Motos",
    slogan: "Serviços e Peças",
    telefone: "(84) 99491-0381",
    instagram: "@willmotos_mecanic311",
    endereco: "",
    cnpj: "",
    garantia: 90,
    termo: "Garantia válida somente para os serviços executados e peças fornecidas pela oficina. Não cobre mau uso, quedas ou intervenção de terceiros. Motos não retiradas em até 30 dias após a conclusão estarão sujeitas a taxa de permanência."
  },
  clientes: [],
  motos: [],
  pecas: [],
  ordens: [],
  caixa: []
};

let db = load();
let view = "inicio";
const ui = { busca: "", filtro: "abertas", mes: hoje().slice(0, 7) };

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d) return { ...structuredClone(DEFAULT_DB), ...d, config: { ...DEFAULT_DB.config, ...d.config } };
  } catch (e) {}
  return structuredClone(DEFAULT_DB);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("Não foi possível salvar no aparelho"); }
}

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isNaN(n) ? 0 : n; };
const brl = (v) => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pad = (n) => String(n).padStart(4, "0");
const soDigitos = (s) => String(s || "").replace(/\D/g, "");
const placaFmt = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
const iniciais = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

function hoje() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function dataBR(iso) {
  if (!iso) return "-";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}
function mesNome(ym) {
  const [y, m] = ym.split("-");
  return new Date(y, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}
function fone(s) {
  const d = soDigitos(s);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return s || "";
}
function waNumero(s) {
  let d = soDigitos(s);
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return d;
}

const cliente = (id) => db.clientes.find((c) => c.id === id);
const moto = (id) => db.motos.find((m) => m.id === id);
const peca = (id) => db.pecas.find((p) => p.id === id);
const motoNome = (m) => (m ? [m.marca, m.modelo, m.ano].filter(Boolean).join(" ") : "-");

function totaisOS(o) {
  const serv = o.servicos.reduce((s, x) => s + num(x.valor), 0);
  const pec = o.pecas.reduce((s, x) => s + num(x.qtd) * num(x.valor), 0);
  const desc = num(o.desconto);
  return { serv, pec, desc, total: Math.max(0, serv + pec - desc) };
}

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("show"), 2400);
}

function badge(st) {
  return `<span class="badge st-${st}">${STATUS[st]}</span>`;
}

const ICON = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  pdf: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M12 18v-6M9 15l3 3 3-3"/></svg>',
  wpp: '<svg viewBox="0 0 24 24"><path d="M3 21l1.7-4.9A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2-1.5 1"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

const TITULOS = { inicio: "Início", ordens: "Ordens de serviço", clientes: "Clientes", motos: "Motos", pecas: "Peças e estoque", caixa: "Caixa", config: "Ajustes" };

function go(v) {
  view = v;
  ui.busca = "";
  $$("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
  $("#viewTitle").textContent = TITULOS[v];
  render();
  window.scrollTo(0, 0);
}

function render() {
  const fn = { inicio: vInicio, ordens: vOrdens, clientes: vClientes, motos: vMotos, pecas: vPecas, caixa: vCaixa, config: vConfig }[view];
  $("#content").innerHTML = fn();
  const busca = $("#busca");
  if (busca) {
    busca.value = ui.busca;
    busca.addEventListener("input", (e) => {
      ui.busca = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const b = $("#busca");
      b.focus();
      b.setSelectionRange(pos, pos);
    });
  }
}

function osItem(o) {
  const c = cliente(o.clienteId);
  const m = moto(o.motoId);
  const t = totaisOS(o);
  const pago = o.status !== "orcamento" && o.status !== "cancelado"
    ? (o.pago ? '<span class="pay-ok">Pago</span>' : '<span class="pay-no">A receber</span>')
    : "";
  return `<div class="item" data-os="${o.id}">
    <div class="item-main">
      <div class="item-title"><span class="os-num">#${pad(o.num)}</span> ${esc(c?.nome || "Cliente removido")} ${m?.placa ? `<span class="plate">${esc(m.placa)}</span>` : ""}</div>
      <div class="item-sub">${esc(motoNome(m))} · Entrada ${dataBR(o.entrada)}${o.defeito ? " · " + esc(o.defeito) : ""}</div>
    </div>
    <div class="item-end">${badge(o.status)}<strong>${brl(t.total)}</strong>${pago}</div>
  </div>`;
}

function vInicio() {
  const mes = hoje().slice(0, 7);
  const abertas = db.ordens.filter((o) => ABERTAS.includes(o.status));
  const prontas = db.ordens.filter((o) => o.status === "pronto");
  const lanc = db.caixa.filter((l) => l.data.startsWith(mes));
  const ent = lanc.filter((l) => l.tipo === "entrada").reduce((s, l) => s + l.valor, 0);
  const sai = lanc.filter((l) => l.tipo === "saida").reduce((s, l) => s + l.valor, 0);
  const receber = db.ordens.filter((o) => ["pronto", "entregue"].includes(o.status) && !o.pago);
  const baixo = db.pecas.filter((p) => num(p.estoque) <= num(p.minimo));
  const ativas = [...abertas, ...prontas].sort((a, b) => b.num - a.num);

  return `
  <div class="stats">
    <div class="stat" style="--c:var(--yellow)"><small>OS em aberto</small><strong>${abertas.length}</strong></div>
    <div class="stat" style="--c:var(--green)"><small>Prontas p/ entrega</small><strong>${prontas.length}</strong></div>
    <div class="stat" style="--c:var(--blue)"><small>Entradas no mês</small><strong>${brl(ent)}</strong></div>
    <div class="stat" style="--c:${ent - sai >= 0 ? "var(--green)" : "var(--red)"}"><small>Saldo do mês</small><strong>${brl(ent - sai)}</strong></div>
  </div>
  <div class="cols-2">
    <div>
      <div class="section-head"><h3>Motos na oficina</h3><button class="btn btn-sm" data-go="ordens">Ver todas</button></div>
      <div class="list">${ativas.length ? ativas.map(osItem).join("") : '<div class="empty">Nenhuma moto na oficina agora.<br>Toque em <b>Nova OS</b> para abrir uma ordem.</div>'}</div>
    </div>
    <div>
      <div class="card" style="margin-bottom:16px">
        <div class="section-head" style="margin-top:0"><h3>A receber</h3><strong>${brl(receber.reduce((s, o) => s + totaisOS(o).total, 0))}</strong></div>
        ${receber.length ? receber.map((o) => `<div class="alert-row" data-os="${o.id}" style="cursor:pointer"><span>#${pad(o.num)} · ${esc(cliente(o.clienteId)?.nome || "-")}</span><b>${brl(totaisOS(o).total)}</b></div>`).join("") : '<div class="hint">Nada pendente.</div>'}
      </div>
      <div class="card">
        <div class="section-head" style="margin-top:0"><h3>Estoque baixo</h3></div>
        ${baixo.length ? baixo.map((p) => `<div class="alert-row" data-peca="${p.id}" style="cursor:pointer"><span>${esc(p.nome)}</span><span class="low">${num(p.estoque)} un.</span></div>`).join("") : '<div class="hint">Estoque em dia.</div>'}
      </div>
    </div>
  </div>`;
}

function vOrdens() {
  const q = ui.busca.toLowerCase().trim();
  const filtros = { abertas: "Na oficina", todas: "Todas", ...STATUS };
  let lista = db.ordens.slice().sort((a, b) => b.num - a.num);
  if (ui.filtro === "abertas") lista = lista.filter((o) => [...ABERTAS, "pronto"].includes(o.status));
  else if (ui.filtro !== "todas") lista = lista.filter((o) => o.status === ui.filtro);
  if (q) {
    lista = lista.filter((o) => {
      const c = cliente(o.clienteId), m = moto(o.motoId);
      return [pad(o.num), c?.nome, c?.telefone, m?.placa, m?.modelo, m?.marca, o.defeito].join(" ").toLowerCase().includes(q);
    });
  }
  return `
  <div class="toolbar"><input id="busca" class="search" placeholder="Buscar por nº, cliente, placa ou modelo"></div>
  <div class="chips">${Object.entries(filtros).map(([k, v]) => `<button class="chip ${ui.filtro === k ? "active" : ""}" data-filtro="${k}">${v}</button>`).join("")}</div>
  <div class="list">${lista.length ? lista.map(osItem).join("") : '<div class="empty">Nenhuma ordem encontrada.</div>'}</div>`;
}

function vClientes() {
  const q = ui.busca.toLowerCase().trim();
  let lista = db.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  if (q) lista = lista.filter((c) => {
    const placas = db.motos.filter((m) => m.clienteId === c.id).map((m) => m.placa).join(" ");
    return [c.nome, c.telefone, c.cpf, placas].join(" ").toLowerCase().includes(q);
  });
  return `
  <div class="toolbar"><input id="busca" class="search" placeholder="Buscar por nome, telefone ou placa"><button class="btn btn-primary" data-act="novo-cliente">${ICON.plus}Cliente</button></div>
  <div class="list">${lista.length ? lista.map((c) => {
    const motos = db.motos.filter((m) => m.clienteId === c.id);
    return `<div class="item" data-cliente="${c.id}">
      <div class="avatar">${esc(iniciais(c.nome))}</div>
      <div class="item-main"><div class="item-title">${esc(c.nome)}</div><div class="item-sub">${esc(fone(c.telefone))}${motos.length ? " · " + motos.map((m) => esc(m.modelo || m.placa)).join(", ") : ""}</div></div>
      <div class="item-end">${motos.map((m) => m.placa ? `<span class="plate">${esc(m.placa)}</span>` : "").join(" ")}</div>
    </div>`;
  }).join("") : '<div class="empty">Nenhum cliente cadastrado.</div>'}</div>`;
}

function vMotos() {
  const q = ui.busca.toLowerCase().trim();
  let lista = db.motos.slice().sort((a, b) => (a.placa || "").localeCompare(b.placa || ""));
  if (q) lista = lista.filter((m) => [m.placa, m.marca, m.modelo, m.cor, cliente(m.clienteId)?.nome].join(" ").toLowerCase().includes(q));
  return `
  <div class="toolbar"><input id="busca" class="search" placeholder="Buscar por placa, modelo ou dono"><button class="btn btn-primary" data-act="nova-moto">${ICON.plus}Moto</button></div>
  <div class="list">${lista.length ? lista.map((m) => {
    const qtd = db.ordens.filter((o) => o.motoId === m.id).length;
    return `<div class="item" data-moto="${m.id}">
      <div class="item-main"><div class="item-title">${m.placa ? `<span class="plate">${esc(m.placa)}</span>` : ""} ${esc(motoNome(m))}</div>
      <div class="item-sub">${esc(cliente(m.clienteId)?.nome || "Sem dono")}${m.cor ? " · " + esc(m.cor) : ""} · ${num(m.km).toLocaleString("pt-BR")} km</div></div>
      <div class="item-end"><small class="hint">${qtd} OS</small></div>
    </div>`;
  }).join("") : '<div class="empty">Nenhuma moto cadastrada.</div>'}</div>`;
}

function vPecas() {
  const q = ui.busca.toLowerCase().trim();
  let lista = db.pecas.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  if (q) lista = lista.filter((p) => [p.nome, p.codigo].join(" ").toLowerCase().includes(q));
  const valorEstoque = db.pecas.reduce((s, p) => s + num(p.custo || p.preco) * Math.max(0, num(p.estoque)), 0);
  return `
  <div class="toolbar"><input id="busca" class="search" placeholder="Buscar peça ou código"><button class="btn btn-primary" data-act="nova-peca">${ICON.plus}Peça</button></div>
  <div class="hint" style="margin:-6px 0 14px">${db.pecas.length} peças cadastradas · Estoque avaliado em ${brl(valorEstoque)}</div>
  <div class="list">${lista.length ? lista.map((p) => {
    const baixo = num(p.estoque) <= num(p.minimo);
    return `<div class="item" data-peca="${p.id}">
      <div class="item-main"><div class="item-title">${esc(p.nome)}</div><div class="item-sub">${p.codigo ? "Cód. " + esc(p.codigo) + " · " : ""}Venda ${brl(num(p.preco))}${num(p.custo) ? " · Custo " + brl(num(p.custo)) : ""}</div></div>
      <div class="item-end"><strong class="${baixo ? "low" : ""}">${num(p.estoque)}</strong><small class="hint">em estoque</small></div>
    </div>`;
  }).join("") : '<div class="empty">Nenhuma peça cadastrada.<br>Cadastre as peças que você vende para puxar o preço direto na OS e controlar o estoque.</div>'}</div>`;
}

function vCaixa() {
  const lanc = db.caixa.filter((l) => l.data.startsWith(ui.mes)).sort((a, b) => b.data.localeCompare(a.data));
  const ent = lanc.filter((l) => l.tipo === "entrada").reduce((s, l) => s + l.valor, 0);
  const sai = lanc.filter((l) => l.tipo === "saida").reduce((s, l) => s + l.valor, 0);
  return `
  <div class="toolbar">
    <input type="month" id="mesCaixa" value="${ui.mes}" style="max-width:200px">
    <button class="btn btn-primary" data-act="lanc-entrada">${ICON.plus}Entrada</button>
    <button class="btn" data-act="lanc-saida">${ICON.plus}Saída</button>
    <button class="btn" data-act="relatorio">${ICON.pdf}Relatório do mês</button>
  </div>
  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat" style="--c:var(--green)"><small>Entradas</small><strong class="money-in">${brl(ent)}</strong></div>
    <div class="stat" style="--c:var(--red)"><small>Saídas</small><strong class="money-out">${brl(sai)}</strong></div>
    <div class="stat" style="--c:var(--blue)"><small>Saldo</small><strong>${brl(ent - sai)}</strong></div>
  </div>
  <div class="list">${lanc.length ? lanc.map((l) => `<div class="item" data-lanc="${l.id}">
      <div class="item-main"><div class="item-title">${esc(l.desc)}</div><div class="item-sub">${dataBR(l.data)} · ${esc(l.cat || "")}${l.pagamento ? " · " + esc(l.pagamento) : ""}</div></div>
      <div class="item-end"><strong class="${l.tipo === "entrada" ? "money-in" : "money-out"}">${l.tipo === "entrada" ? "+" : "-"} ${brl(l.valor)}</strong></div>
    </div>`).join("") : `<div class="empty">Nenhum lançamento em ${mesNome(ui.mes)}.<br>Ao marcar uma OS como paga, a entrada é lançada aqui sozinha.</div>`}</div>`;
}

function vConfig() {
  const c = db.config;
  return `
  <div class="card" style="max-width:720px;margin-bottom:16px">
    <div class="section-head" style="margin-top:0"><h3>Dados da oficina</h3></div>
    <p class="hint" style="margin:-6px 0 14px">Esses dados aparecem no cabeçalho do PDF e nas mensagens do WhatsApp.</p>
    <div class="grid-2">
      <div class="field"><label>Nome</label><input id="cfNome" value="${esc(c.nome)}"></div>
      <div class="field"><label>Slogan</label><input id="cfSlogan" value="${esc(c.slogan)}"></div>
      <div class="field"><label>Telefone / WhatsApp</label><input id="cfTel" value="${esc(c.telefone)}"></div>
      <div class="field"><label>Instagram</label><input id="cfInsta" value="${esc(c.instagram)}"></div>
      <div class="field"><label>Endereço</label><input id="cfEnd" value="${esc(c.endereco)}"></div>
      <div class="field"><label>CNPJ / CPF</label><input id="cfCnpj" value="${esc(c.cnpj)}"></div>
      <div class="field"><label>Garantia padrão (dias)</label><input id="cfGar" type="number" min="0" value="${esc(c.garantia)}"></div>
    </div>
    <div class="field"><label>Termos que saem no rodapé do PDF</label><textarea id="cfTermo" rows="4">${esc(c.termo)}</textarea></div>
    <button class="btn btn-primary" data-act="salvar-config">Salvar dados</button>
  </div>
  <div class="card" style="max-width:720px">
    <div class="section-head" style="margin-top:0"><h3>Backup</h3></div>
    <p class="hint" style="margin:-6px 0 14px">Os dados ficam salvos neste aparelho. Faça backup com frequência e guarde o arquivo no Drive ou no WhatsApp.</p>
    <div class="row-inline" style="flex-wrap:wrap">
      <button class="btn" data-act="exportar">Baixar backup</button>
      <label class="btn" style="margin:0;text-transform:none;letter-spacing:0;font-size:15px;color:var(--text)">Restaurar backup<input type="file" id="importar" accept=".json,application/json" hidden></label>
    </div>
    <p class="hint" style="margin-top:14px">${db.clientes.length} clientes · ${db.motos.length} motos · ${db.ordens.length} ordens · ${db.pecas.length} peças</p>
  </div>`;
}

let modalOnClose = null;
function openModal(title, body, foot, wide = false) {
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = body;
  $("#modalFoot").innerHTML = foot;
  $("#modalBox").classList.toggle("wide", wide);
  $("#modal").classList.remove("hidden");
  $("#modalBody").scrollTop = 0;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  $("#modal").classList.add("hidden");
  document.body.style.overflow = "";
  if (modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); }
}

function clienteOptions(sel) {
  return `<option value="">Selecione o cliente</option><option value="__novo">+ Cadastrar novo cliente</option>` +
    db.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.nome)}${c.telefone ? " · " + esc(fone(c.telefone)) : ""}</option>`).join("");
}
function motoOptions(cid, sel) {
  const motos = db.motos.filter((m) => m.clienteId === cid);
  return `<option value="">Selecione a moto</option><option value="__nova">+ Cadastrar nova moto</option>` +
    motos.map((m) => `<option value="${m.id}" ${m.id === sel ? "selected" : ""}>${esc(m.placa || "Sem placa")} · ${esc(motoNome(m))}</option>`).join("");
}

function motoFields(m = {}, prefix = "m") {
  return `
    <div class="grid-3">
      <div class="field"><label>Placa</label><input id="${prefix}Placa" value="${esc(m.placa)}" placeholder="ABC1D23" style="text-transform:uppercase" maxlength="8"></div>
      <div class="field"><label>Marca</label><input id="${prefix}Marca" value="${esc(m.marca)}" list="listaMarcas" placeholder="Honda"></div>
      <div class="field"><label>Modelo</label><input id="${prefix}Modelo" value="${esc(m.modelo)}" placeholder="CG 160 Titan"></div>
      <div class="field"><label>Ano</label><input id="${prefix}Ano" value="${esc(m.ano)}" inputmode="numeric" placeholder="2022"></div>
      <div class="field"><label>Cor</label><input id="${prefix}Cor" value="${esc(m.cor)}" placeholder="Vermelha"></div>
      <div class="field"><label>Quilometragem</label><input id="${prefix}Km" value="${m.km ?? ""}" inputmode="numeric" placeholder="25000"></div>
    </div>
    <div class="field"><label>Chassi (opcional)</label><input id="${prefix}Chassi" value="${esc(m.chassi)}"></div>
    <datalist id="listaMarcas"><option>Honda</option><option>Yamaha</option><option>Suzuki</option><option>Kawasaki</option><option>BMW</option><option>Shineray</option><option>Haojue</option><option>Dafra</option><option>Royal Enfield</option><option>Triumph</option><option>Mottu</option></datalist>`;
}
function readMoto(prefix = "m") {
  return {
    placa: placaFmt($(`#${prefix}Placa`).value),
    marca: $(`#${prefix}Marca`).value.trim(),
    modelo: $(`#${prefix}Modelo`).value.trim(),
    ano: $(`#${prefix}Ano`).value.trim(),
    cor: $(`#${prefix}Cor`).value.trim(),
    km: num(soDigitos($(`#${prefix}Km`).value)),
    chassi: $(`#${prefix}Chassi`).value.trim().toUpperCase()
  };
}
function clienteFields(c = {}, prefix = "c") {
  return `
    <div class="grid-2">
      <div class="field"><label>Nome</label><input id="${prefix}Nome" value="${esc(c.nome)}" placeholder="Nome do cliente"></div>
      <div class="field"><label>Telefone / WhatsApp</label><input id="${prefix}Tel" value="${esc(c.telefone)}" inputmode="tel" placeholder="(84) 99999-9999"></div>
    </div>`;
}

function placaDuplicada(placa, ignoreId) {
  return placa && db.motos.some((m) => m.placa === placa && m.id !== ignoreId);
}

function abrirOS(id, preset = {}) {
  const novo = !id;
  const o = novo
    ? { id: uid(), num: db.seq, clienteId: preset.clienteId || "", motoId: preset.motoId || "", km: "", entrada: hoje(), previsao: "", defeito: "", obsEntrada: "", servicos: [{ desc: "", valor: "" }], pecas: [], realizado: "", desconto: "", status: "orcamento", pagamento: "", pago: false, garantia: db.config.garantia, baixaEstoque: false }
    : structuredClone(db.ordens.find((x) => x.id === id));
  if (novo && o.motoId) o.km = moto(o.motoId)?.km || "";

  const body = `
    <div class="grid-2">
      <div class="field"><label>Status</label><select id="oStatus">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
      <div class="field"><label>Buscar pela placa</label><input id="oBuscaPlaca" placeholder="Digite a placa para puxar cliente e moto" style="text-transform:uppercase" maxlength="8"></div>
    </div>

    <div class="block">
      <div class="block-title"><h4>Cliente</h4></div>
      <div class="field" style="margin-bottom:0"><select id="oCliente">${clienteOptions(o.clienteId)}</select></div>
      <div id="novoCliente" class="hidden" style="margin-top:12px">${clienteFields({}, "nc")}</div>
    </div>

    <div class="block">
      <div class="block-title"><h4>Moto</h4></div>
      <div class="field" style="margin-bottom:0"><select id="oMoto">${motoOptions(o.clienteId, o.motoId)}</select></div>
      <div id="novaMoto" class="hidden" style="margin-top:12px">${motoFields({}, "nm")}</div>
      <div class="grid-3" style="margin-top:12px">
        <div class="field"><label>KM na entrada</label><input id="oKm" value="${o.km ?? ""}" inputmode="numeric"></div>
        <div class="field"><label>Data de entrada</label><input id="oEntrada" type="date" value="${o.entrada}"></div>
        <div class="field"><label>Previsão de entrega</label><input id="oPrevisao" type="date" value="${o.previsao || ""}"></div>
      </div>
      <div class="field"><label>Defeito / reclamação do cliente</label><textarea id="oDefeito" rows="2" placeholder="Ex: barulho no motor, freio traseiro fraco">${esc(o.defeito)}</textarea></div>
      <div class="field" style="margin-bottom:0"><label>Observações de entrada</label><input id="oObsEntrada" value="${esc(o.obsEntrada)}" placeholder="Ex: retrovisor quebrado, sem chave reserva, tanque na reserva"></div>
    </div>

    <div class="block">
      <div class="block-title"><h4>Serviços (mão de obra)</h4><button class="btn btn-sm" data-add="serv">${ICON.plus}Serviço</button></div>
      <div class="line serv line-head"><span>Descrição</span><span>Valor</span><span></span></div>
      <div class="lines" id="linhasServ"></div>
    </div>

    <div class="block">
      <div class="block-title"><h4>Peças</h4><button class="btn btn-sm" data-add="peca">${ICON.plus}Peça</button></div>
      <div class="line peca line-head"><span>Peça</span><span>Qtd</span><span>Valor un.</span><span></span></div>
      <div class="lines" id="linhasPeca"></div>
      <datalist id="listaPecas">${db.pecas.map((p) => `<option value="${esc(p.nome)}">${brl(num(p.preco))} · estoque ${num(p.estoque)}</option>`).join("")}</datalist>
      <p class="hint">Peças cadastradas puxam o preço sozinhas e dão baixa no estoque quando a OS entra em serviço.</p>
    </div>

    <div class="block">
      <div class="block-title"><h4>O que foi feito</h4></div>
      <textarea id="oRealizado" rows="3" placeholder="Descreva o serviço executado, o que foi trocado e recomendações para o cliente">${esc(o.realizado)}</textarea>
    </div>

    <div class="block">
      <div class="grid-3">
        <div class="field"><label>Desconto (R$)</label><input id="oDesconto" value="${o.desconto ?? ""}" inputmode="decimal" placeholder="0,00"></div>
        <div class="field"><label>Forma de pagamento</label><select id="oPagamento">${PAGAMENTOS.map((p) => `<option value="${p}" ${o.pagamento === p ? "selected" : ""}>${p || "Não definida"}</option>`).join("")}</select></div>
        <div class="field"><label>Garantia (dias)</label><input id="oGarantia" type="number" min="0" value="${o.garantia ?? ""}"></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
        <label class="check"><input type="checkbox" id="oPago" ${o.pago ? "checked" : ""}> Pagamento recebido (lança no caixa)</label>
        <div class="totals" id="oTotais"></div>
      </div>
    </div>`;

  const foot = `
    ${novo ? "" : `<button class="btn btn-danger" data-act="excluir-os">${ICON.trash}Excluir</button>`}
    <span class="spacer"></span>
    <button class="btn" data-act="os-pdf">${ICON.pdf}PDF</button>
    <button class="btn btn-wpp" data-act="os-wpp">${ICON.wpp}WhatsApp</button>
    <button class="btn btn-primary" data-act="salvar-os">Salvar</button>`;

  openModal(novo ? `Nova OS #${pad(o.num)}` : `OS #${pad(o.num)}`, body, foot, true);

  const linhaServ = (s) => `<div class="line serv"><input class="sDesc" value="${esc(s.desc)}" placeholder="Ex: Troca de óleo e filtro"><input class="sValor" value="${s.valor ?? ""}" inputmode="decimal" placeholder="0,00"><button class="icon-btn" data-rm>${ICON.x}</button></div>`;
  const linhaPeca = (p) => `<div class="line peca" data-peca-id="${p.pecaId || ""}"><input class="pDesc" value="${esc(p.desc)}" list="listaPecas" placeholder="Ex: Kit relação"><input class="pQtd" value="${p.qtd ?? 1}" inputmode="decimal"><input class="pValor" value="${p.valor ?? ""}" inputmode="decimal" placeholder="0,00"><button class="icon-btn" data-rm>${ICON.x}</button></div>`;
  $("#linhasServ").innerHTML = o.servicos.map(linhaServ).join("");
  $("#linhasPeca").innerHTML = o.pecas.map(linhaPeca).join("");

  const coletar = () => {
    o.status = $("#oStatus").value;
    o.km = soDigitos($("#oKm").value);
    o.entrada = $("#oEntrada").value || hoje();
    o.previsao = $("#oPrevisao").value;
    o.defeito = $("#oDefeito").value.trim();
    o.obsEntrada = $("#oObsEntrada").value.trim();
    o.servicos = $$("#linhasServ .line").map((l) => ({ desc: $(".sDesc", l).value.trim(), valor: num($(".sValor", l).value) })).filter((s) => s.desc || s.valor);
    o.pecas = $$("#linhasPeca .line").map((l) => ({ pecaId: l.dataset.pecaId || "", desc: $(".pDesc", l).value.trim(), qtd: num($(".pQtd", l).value) || 1, valor: num($(".pValor", l).value) })).filter((p) => p.desc);
    o.realizado = $("#oRealizado").value.trim();
    o.desconto = num($("#oDesconto").value);
    o.pagamento = $("#oPagamento").value;
    o.garantia = $("#oGarantia").value;
    o.pago = $("#oPago").checked;
  };

  const atualizarTotais = () => {
    coletar();
    const t = totaisOS(o);
    $("#oTotais").innerHTML = `<div><span>Serviços</span><span>${brl(t.serv)}</span></div><div><span>Peças</span><span>${brl(t.pec)}</span></div>${t.desc ? `<div><span>Desconto</span><span>- ${brl(t.desc)}</span></div>` : ""}<div class="grand"><span>Total</span><span>${brl(t.total)}</span></div>`;
  };
  atualizarTotais();

  const body$ = $("#modalBody");
  body$.oninput = (e) => {
    if (e.target.classList.contains("pDesc")) {
      const linha = e.target.closest(".line");
      const p = db.pecas.find((x) => x.nome.toLowerCase() === e.target.value.trim().toLowerCase());
      linha.dataset.pecaId = p ? p.id : "";
      if (p && !$(".pValor", linha).value) $(".pValor", linha).value = String(num(p.preco)).replace(".", ",");
    }
    if (e.target.id === "oBuscaPlaca") {
      const pl = placaFmt(e.target.value);
      const m = pl.length >= 7 && db.motos.find((x) => x.placa === pl);
      if (m) {
        $("#oCliente").innerHTML = clienteOptions(m.clienteId);
        $("#oMoto").innerHTML = motoOptions(m.clienteId, m.id);
        $("#oKm").value = m.km || "";
        $("#novoCliente").classList.add("hidden");
        $("#novaMoto").classList.add("hidden");
        toast(`${cliente(m.clienteId)?.nome || "Moto"} encontrado`);
      }
    }
    atualizarTotais();
  };
  body$.onchange = (e) => {
    if (e.target.id === "oCliente") {
      const v = e.target.value;
      $("#novoCliente").classList.toggle("hidden", v !== "__novo");
      $("#oMoto").innerHTML = motoOptions(v === "__novo" ? "" : v, "");
      const motos = db.motos.filter((m) => m.clienteId === v);
      if (motos.length === 1) { $("#oMoto").value = motos[0].id; $("#oKm").value = motos[0].km || ""; }
      $("#novaMoto").classList.toggle("hidden", !(v === "__novo" || (v && !motos.length)));
      if (v === "__novo" || (v && !motos.length)) $("#oMoto").value = "__nova";
    }
    if (e.target.id === "oMoto") {
      $("#novaMoto").classList.toggle("hidden", e.target.value !== "__nova");
      const m = moto(e.target.value);
      if (m) $("#oKm").value = m.km || "";
    }
    if (e.target.id === "oStatus" && e.target.value === "entregue" && !$("#oPago").checked) toast("Lembre de marcar se o pagamento foi recebido");
    atualizarTotais();
  };
  body$.onclick = (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const alvo = add.dataset.add === "serv" ? $("#linhasServ") : $("#linhasPeca");
      alvo.insertAdjacentHTML("beforeend", add.dataset.add === "serv" ? linhaServ({ desc: "", valor: "" }) : linhaPeca({ desc: "", qtd: 1, valor: "" }));
      $$("input", alvo.lastElementChild)[0].focus();
    }
    const rm = e.target.closest("[data-rm]");
    if (rm) { rm.closest(".line").remove(); atualizarTotais(); }
  };

  const salvar = () => {
    coletar();
    let cid = $("#oCliente").value;
    let mid = $("#oMoto").value;
    let novoC = null, novaM = null;
    if (cid === "__novo") {
      const nome = $("#ncNome").value.trim();
      if (!nome) { toast("Informe o nome do cliente"); $("#ncNome").focus(); return null; }
      novoC = { id: uid(), nome, telefone: $("#ncTel").value.trim(), cpf: "", endereco: "", obs: "", criado: hoje() };
      cid = novoC.id;
    }
    if (!cid) { toast("Selecione o cliente"); return null; }
    if (mid === "__nova") {
      const dados = readMoto("nm");
      if (!dados.placa && !dados.modelo) { toast("Informe a placa ou o modelo da moto"); $("#nmPlaca").focus(); return null; }
      if (placaDuplicada(dados.placa)) { toast("Essa placa já está cadastrada"); return null; }
      novaM = { id: uid(), clienteId: cid, ...dados, obs: "" };
      if (!o.km && novaM.km) o.km = String(novaM.km);
      mid = novaM.id;
    }
    if (!mid) { toast("Selecione a moto"); return null; }
    if (novoC) db.clientes.push(novoC);
    if (novaM) db.motos.push(novaM);
    if (novoC || novaM) {
      $("#oCliente").innerHTML = clienteOptions(cid);
      $("#oMoto").innerHTML = motoOptions(cid, mid);
      $("#novoCliente").classList.add("hidden");
      $("#novaMoto").classList.add("hidden");
      $("#oKm").value = o.km || "";
    }
    o.clienteId = cid;
    o.motoId = mid;

    const m = moto(mid);
    if (m && num(o.km) > num(m.km)) m.km = num(o.km);

    const antigo = db.ordens.find((x) => x.id === o.id);
    if (antigo?.baixaEstoque) moverEstoque(antigo.pecas, +1);
    o.baixaEstoque = BAIXA_ESTOQUE.includes(o.status);
    if (o.baixaEstoque) moverEstoque(o.pecas, -1);

    sincronizarCaixa(o);
    o.atualizado = new Date().toISOString();
    if (antigo) Object.assign(antigo, o);
    else { o.criado = o.atualizado; db.ordens.push(o); db.seq = Math.max(db.seq, o.num) + 1; }
    save();
    return db.ordens.find((x) => x.id === o.id);
  };

  $("#modalFoot").onclick = async (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    if (act === "salvar-os") {
      if (salvar()) { closeModal(); render(); toast("Ordem salva"); }
    }
    if (act === "os-pdf") {
      const s = salvar();
      if (s) { render(); baixarPDF(s); }
    }
    if (act === "os-wpp") {
      const s = salvar();
      if (s) { render(); enviarWhatsApp(s); }
    }
    if (act === "excluir-os") {
      if (!confirm(`Excluir a OS #${pad(o.num)}? Essa ação não pode ser desfeita.`)) return;
      const a = db.ordens.find((x) => x.id === o.id);
      if (a?.baixaEstoque) moverEstoque(a.pecas, +1);
      db.caixa = db.caixa.filter((l) => l.osId !== o.id);
      db.ordens = db.ordens.filter((x) => x.id !== o.id);
      save(); closeModal(); render(); toast("OS excluída");
    }
  };
}

function moverEstoque(linhas, sinal) {
  linhas.forEach((l) => {
    const p = l.pecaId && peca(l.pecaId);
    if (p) p.estoque = num(p.estoque) + sinal * num(l.qtd);
  });
}

function sincronizarCaixa(o) {
  const existente = db.caixa.find((l) => l.osId === o.id);
  const valido = o.pago && o.status !== "cancelado" && o.status !== "orcamento";
  if (!valido) {
    if (existente) db.caixa = db.caixa.filter((l) => l !== existente);
    return;
  }
  const c = cliente(o.clienteId), m = moto(o.motoId);
  const dados = { tipo: "entrada", desc: `OS #${pad(o.num)} · ${c?.nome || ""}${m?.placa ? " · " + m.placa : ""}`, valor: totaisOS(o).total, cat: "Serviço (OS)", pagamento: o.pagamento, osId: o.id };
  if (existente) Object.assign(existente, dados);
  else db.caixa.push({ id: uid(), data: hoje(), ...dados });
}

function abrirCliente(id) {
  const novo = !id;
  const c = novo ? { id: uid(), nome: "", telefone: "", cpf: "", endereco: "", obs: "" } : cliente(id);
  const motos = db.motos.filter((m) => m.clienteId === c.id);
  const ordens = db.ordens.filter((o) => o.clienteId === c.id).sort((a, b) => b.num - a.num);
  const gasto = ordens.filter((o) => o.pago).reduce((s, o) => s + totaisOS(o).total, 0);
  const body = `
    ${clienteFields(c)}
    <div class="grid-2">
      <div class="field"><label>CPF (opcional)</label><input id="cCpf" value="${esc(c.cpf)}" inputmode="numeric"></div>
      <div class="field"><label>Endereço (opcional)</label><input id="cEnd" value="${esc(c.endereco)}"></div>
    </div>
    <div class="field"><label>Observações</label><textarea id="cObs" rows="2">${esc(c.obs)}</textarea></div>
    ${novo ? `<div class="block"><div class="block-title"><h4>Moto do cliente (opcional)</h4></div>${motoFields({}, "nm")}</div>` : `
    <div class="section-head"><h3>Motos</h3><button class="btn btn-sm" data-act="add-moto">${ICON.plus}Moto</button></div>
    <div class="list" style="margin-bottom:18px">${motos.length ? motos.map((m) => `<div class="item" data-moto="${m.id}"><div class="item-main"><div class="item-title">${m.placa ? `<span class="plate">${esc(m.placa)}</span>` : ""} ${esc(motoNome(m))}</div><div class="item-sub">${esc(m.cor || "")} · ${num(m.km).toLocaleString("pt-BR")} km</div></div><button class="btn btn-sm" data-nova-os="${m.id}">Nova OS</button></div>`).join("") : '<div class="hint">Nenhuma moto.</div>'}</div>
    <div class="section-head"><h3>Histórico</h3><span class="hint">${ordens.length} OS · ${brl(gasto)} pagos</span></div>
    <div class="list">${ordens.length ? ordens.map(osItem).join("") : '<div class="hint">Nenhuma ordem ainda.</div>'}</div>`}`;
  const foot = `
    ${novo ? "" : `<button class="btn btn-danger" data-act="excluir">${ICON.trash}Excluir</button>`}
    <span class="spacer"></span>
    ${!novo && c.telefone ? `<a class="btn btn-wpp" href="https://wa.me/${waNumero(c.telefone)}" target="_blank" rel="noopener">${ICON.wpp}Conversar</a>` : ""}
    <button class="btn btn-primary" data-act="salvar">Salvar</button>`;
  openModal(novo ? "Novo cliente" : c.nome, body, foot, !novo);

  $("#modalBody").onclick = (e) => {
    const nos = e.target.closest("[data-nova-os]");
    if (nos) { e.stopPropagation(); closeModal(); abrirOS(null, { clienteId: c.id, motoId: nos.dataset.novaOs }); return; }
    if (e.target.closest('[data-act="add-moto"]')) { closeModal(); abrirMoto(null, c.id); return; }
    const mt = e.target.closest("[data-moto]");
    if (mt) { closeModal(); abrirMoto(mt.dataset.moto); return; }
    const os = e.target.closest("[data-os]");
    if (os) { closeModal(); abrirOS(os.dataset.os); }
  };
  $("#modalBody").oninput = null;
  $("#modalBody").onchange = null;
  $("#modalFoot").onclick = (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "salvar") {
      const nome = $("#cNome").value.trim();
      if (!nome) { toast("Informe o nome"); return; }
      Object.assign(c, { nome, telefone: $("#cTel").value.trim(), cpf: $("#cCpf").value.trim(), endereco: $("#cEnd").value.trim(), obs: $("#cObs").value.trim() });
      if (novo) {
        const dm = readMoto("nm");
        if (dm.placa || dm.modelo) {
          if (placaDuplicada(dm.placa)) { toast("Essa placa já está cadastrada"); return; }
          db.motos.push({ id: uid(), clienteId: c.id, ...dm, obs: "" });
        }
        c.criado = hoje();
        db.clientes.push(c);
      }
      save(); closeModal(); render(); toast("Cliente salvo");
    }
    if (act === "excluir") {
      if (ordens.length) { toast("Esse cliente tem ordens de serviço e não pode ser excluído"); return; }
      if (!confirm(`Excluir ${c.nome} e as motos dele?`)) return;
      db.motos = db.motos.filter((m) => m.clienteId !== c.id);
      db.clientes = db.clientes.filter((x) => x.id !== c.id);
      save(); closeModal(); render(); toast("Cliente excluído");
    }
  };
}

function abrirMoto(id, clienteId) {
  const novo = !id;
  const m = novo ? { id: uid(), clienteId: clienteId || "" } : moto(id);
  const ordens = db.ordens.filter((o) => o.motoId === m.id).sort((a, b) => b.num - a.num);
  const body = `
    <div class="field"><label>Dono</label><select id="mDono"><option value="">Selecione o cliente</option>${db.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => `<option value="${c.id}" ${c.id === m.clienteId ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></div>
    ${motoFields(m)}
    <div class="field"><label>Observações</label><textarea id="mObs" rows="2">${esc(m.obs)}</textarea></div>
    ${novo ? "" : `<div class="section-head"><h3>Histórico da moto</h3></div><div class="list">${ordens.length ? ordens.map((o) => `<div class="item" data-os="${o.id}"><div class="item-main"><div class="item-title"><span class="os-num">#${pad(o.num)}</span> ${dataBR(o.entrada)} · ${num(o.km).toLocaleString("pt-BR")} km</div><div class="item-sub">${esc(o.servicos.map((s) => s.desc).join(", ") || o.defeito || "-")}</div></div><div class="item-end">${badge(o.status)}<strong>${brl(totaisOS(o).total)}</strong></div></div>`).join("") : '<div class="hint">Nenhum serviço ainda.</div>'}</div>`}`;
  const foot = `
    ${novo ? "" : `<button class="btn btn-danger" data-act="excluir">${ICON.trash}Excluir</button>`}
    <span class="spacer"></span>
    ${novo ? "" : `<button class="btn" data-act="nova-os">Nova OS</button>`}
    <button class="btn btn-primary" data-act="salvar">Salvar</button>`;
  openModal(novo ? "Nova moto" : (m.placa || motoNome(m)), body, foot);
  if (!db.clientes.length) toast("Cadastre um cliente primeiro");

  $("#modalBody").onclick = (e) => {
    const os = e.target.closest("[data-os]");
    if (os) { closeModal(); abrirOS(os.dataset.os); }
  };
  $("#modalBody").oninput = null;
  $("#modalBody").onchange = null;
  $("#modalFoot").onclick = (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "salvar") {
      const dono = $("#mDono").value;
      if (!dono) { toast("Selecione o dono da moto"); return; }
      const dados = readMoto();
      if (!dados.placa && !dados.modelo) { toast("Informe a placa ou o modelo"); return; }
      if (placaDuplicada(dados.placa, m.id)) { toast("Essa placa já está cadastrada"); return; }
      Object.assign(m, dados, { clienteId: dono, obs: $("#mObs").value.trim() });
      if (novo) db.motos.push(m);
      save(); closeModal(); render(); toast("Moto salva");
    }
    if (act === "nova-os") { closeModal(); abrirOS(null, { clienteId: m.clienteId, motoId: m.id }); }
    if (act === "excluir") {
      if (ordens.length) { toast("Essa moto tem ordens de serviço e não pode ser excluída"); return; }
      if (!confirm("Excluir essa moto?")) return;
      db.motos = db.motos.filter((x) => x.id !== m.id);
      save(); closeModal(); render(); toast("Moto excluída");
    }
  };
}

function abrirPeca(id) {
  const novo = !id;
  const p = novo ? { id: uid(), nome: "", codigo: "", custo: "", preco: "", estoque: 0, minimo: 1 } : peca(id);
  const body = `
    <div class="field"><label>Nome da peça</label><input id="pNome" value="${esc(p.nome)}" placeholder="Ex: Óleo 10W30 1L"></div>
    <div class="grid-2 keep">
      <div class="field"><label>Código (opcional)</label><input id="pCod" value="${esc(p.codigo)}"></div>
      <div class="field"><label>Preço de venda</label><input id="pPreco" value="${p.preco !== "" ? String(num(p.preco)).replace(".", ",") : ""}" inputmode="decimal" placeholder="0,00"></div>
      <div class="field"><label>Custo (opcional)</label><input id="pCusto" value="${p.custo !== "" ? String(num(p.custo)).replace(".", ",") : ""}" inputmode="decimal" placeholder="0,00"></div>
      <div class="field"><label>Em estoque</label><input id="pEst" value="${num(p.estoque)}" inputmode="decimal"></div>
      <div class="field"><label>Avisar quando chegar a</label><input id="pMin" value="${num(p.minimo)}" inputmode="decimal"></div>
    </div>`;
  const foot = `${novo ? "" : `<button class="btn btn-danger" data-act="excluir">${ICON.trash}Excluir</button>`}<span class="spacer"></span><button class="btn btn-primary" data-act="salvar">Salvar</button>`;
  openModal(novo ? "Nova peça" : p.nome, body, foot);
  $("#modalBody").onclick = $("#modalBody").oninput = $("#modalBody").onchange = null;
  $("#modalFoot").onclick = (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "salvar") {
      const nome = $("#pNome").value.trim();
      if (!nome) { toast("Informe o nome da peça"); return; }
      Object.assign(p, { nome, codigo: $("#pCod").value.trim(), preco: num($("#pPreco").value), custo: num($("#pCusto").value), estoque: num($("#pEst").value), minimo: num($("#pMin").value) });
      if (novo) db.pecas.push(p);
      save(); closeModal(); render(); toast("Peça salva");
    }
    if (act === "excluir") {
      if (!confirm(`Excluir ${p.nome}?`)) return;
      db.pecas = db.pecas.filter((x) => x.id !== p.id);
      save(); closeModal(); render(); toast("Peça excluída");
    }
  };
}

function abrirLancamento(id, tipo) {
  const novo = !id;
  const l = novo ? { id: uid(), tipo, desc: "", valor: "", data: hoje(), cat: "", pagamento: "" } : db.caixa.find((x) => x.id === id);
  if (!novo && l.osId) {
    const o = db.ordens.find((x) => x.id === l.osId);
    if (o) { abrirOS(o.id); toast("Esse valor vem da OS. Edite por aqui."); return; }
  }
  const cats = l.tipo === "entrada" ? CAT_ENTRADA : CAT_SAIDA;
  const body = `
    <div class="field"><label>Descrição</label><input id="lDesc" value="${esc(l.desc)}" placeholder="${l.tipo === "entrada" ? "Ex: Venda de capacete" : "Ex: Compra de pneus no fornecedor"}"></div>
    <div class="grid-2 keep">
      <div class="field"><label>Valor</label><input id="lValor" value="${l.valor !== "" ? String(l.valor).replace(".", ",") : ""}" inputmode="decimal" placeholder="0,00"></div>
      <div class="field"><label>Data</label><input id="lData" type="date" value="${l.data}"></div>
      <div class="field"><label>Categoria</label><select id="lCat">${cats.map((c) => `<option ${l.cat === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
      <div class="field"><label>Pagamento</label><select id="lPag">${PAGAMENTOS.map((p) => `<option value="${p}" ${l.pagamento === p ? "selected" : ""}>${p || "-"}</option>`).join("")}</select></div>
    </div>`;
  const foot = `${novo ? "" : `<button class="btn btn-danger" data-act="excluir">${ICON.trash}Excluir</button>`}<span class="spacer"></span><button class="btn btn-primary" data-act="salvar">Salvar</button>`;
  openModal(l.tipo === "entrada" ? "Entrada" : "Saída", body, foot);
  $("#modalBody").onclick = $("#modalBody").oninput = $("#modalBody").onchange = null;
  $("#modalFoot").onclick = (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "salvar") {
      const desc = $("#lDesc").value.trim(), valor = num($("#lValor").value);
      if (!desc || !valor) { toast("Preencha descrição e valor"); return; }
      Object.assign(l, { desc, valor, data: $("#lData").value || hoje(), cat: $("#lCat").value, pagamento: $("#lPag").value });
      if (novo) db.caixa.push(l);
      ui.mes = l.data.slice(0, 7);
      save(); closeModal(); render(); toast("Lançamento salvo");
    }
    if (act === "excluir") {
      if (!confirm("Excluir esse lançamento?")) return;
      db.caixa = db.caixa.filter((x) => x.id !== l.id);
      save(); closeModal(); render();
    }
  };
}

const PDF_AZUL = [30, 64, 175];
const PDF_ESCURO = [17, 20, 28];
const PDF_CINZA = [110, 116, 130];

function pdfCabecalho(doc, titulo, subtitulo) {
  const cfg = db.config;
  const W = doc.internal.pageSize.getWidth();
  doc.setFillColor(...PDF_ESCURO);
  doc.rect(0, 0, W, 40, "F");
  try { doc.addImage(LOGO_DATA, "JPEG", 12, 4, 43, 32); } catch (e) {}
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(cfg.nome.toUpperCase(), W - 12, 13, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const info = [cfg.slogan, [cfg.telefone, cfg.instagram].filter(Boolean).join("  |  "), cfg.endereco, cfg.cnpj ? "CNPJ/CPF: " + cfg.cnpj : ""].filter(Boolean);
  info.forEach((t, i) => doc.text(t, W - 12, 19 + i * 4.6, { align: "right" }));
  doc.setFillColor(...PDF_AZUL);
  doc.rect(0, 40, W, 11, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(titulo, 12, 47.3);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(subtitulo, W - 12, 47.3, { align: "right" });
  doc.setTextColor(...PDF_ESCURO);
  return 60;
}

function pdfQuebra(doc, y, precisa) {
  if (y + precisa > doc.internal.pageSize.getHeight() - 16) { doc.addPage(); return 16; }
  return y;
}

function pdfSecao(doc, y, titulo) {
  const W = doc.internal.pageSize.getWidth();
  y = pdfQuebra(doc, y, 14);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...PDF_AZUL);
  doc.text(titulo.toUpperCase(), 12, y);
  doc.setDrawColor(...PDF_AZUL);
  doc.setLineWidth(0.4);
  doc.line(12, y + 1.6, W - 12, y + 1.6);
  doc.setTextColor(...PDF_ESCURO);
  return y + 7;
}


function pdfTabela(doc, y, colunas, linhas) {
  const W = doc.internal.pageSize.getWidth();
  const larg = W - 24;
  doc.setFillColor(238, 241, 247);
  doc.rect(12, y - 4.5, larg, 7, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...PDF_CINZA);
  let x = 12;
  colunas.forEach((c) => {
    const tx = c.align === "right" ? x + c.w * larg - 2 : x + 2;
    doc.text(c.t, tx, y, { align: c.align || "left" });
    x += c.w * larg;
  });
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...PDF_ESCURO);
  linhas.forEach((ln) => {
    const quebrado = doc.splitTextToSize(String(ln[0]), colunas[0].w * larg - 4);
    const h = quebrado.length * 4.4 + 2.6;
    y = pdfQuebra(doc, y, h);
    let x2 = 12;
    ln.forEach((cel, i) => {
      const c = colunas[i];
      if (i === 0) doc.text(quebrado, x2 + 2, y);
      else doc.text(String(cel), c.align === "right" ? x2 + c.w * larg - 2 : x2 + 2, y, { align: c.align || "left" });
      x2 += c.w * larg;
    });
    doc.setDrawColor(225, 229, 236);
    doc.setLineWidth(0.2);
    doc.line(12, y + h - 3.6, W - 12, y + h - 3.6);
    y += h;
  });
  return y + 2;
}

function pdfTexto(doc, y, texto) {
  const W = doc.internal.pageSize.getWidth();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const linhas = doc.splitTextToSize(texto, W - 24);
  linhas.forEach((l) => { y = pdfQuebra(doc, y, 5); doc.text(l, 12, y); y += 4.6; });
  return y + 2;
}

function gerarPDF(o) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const c = cliente(o.clienteId) || {}, m = moto(o.motoId) || {};
  const t = totaisOS(o);
  const ehOrc = o.status === "orcamento";
  let y = pdfCabecalho(doc, `${ehOrc ? "ORÇAMENTO" : "ORDEM DE SERVIÇO"} Nº ${pad(o.num)}`, `Entrada: ${dataBR(o.entrada)}${o.previsao ? "   Previsão: " + dataBR(o.previsao) : ""}   Status: ${STATUS[o.status]}`);

  const boxW = (W - 30) / 2;
  const caixaInfo = (x, titulo, pares) => {
    doc.setDrawColor(220, 224, 232);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y - 5, boxW, 31, 2, 2, "S");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...PDF_AZUL);
    doc.text(titulo, x + 4, y);
    pares.forEach(([k, v], i) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(...PDF_CINZA);
      doc.text(k, x + 4, y + 6 + i * 5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...PDF_ESCURO);
      doc.text(String(v || "-"), x + 24, y + 6 + i * 5);
    });
  };
  caixaInfo(12, "CLIENTE", [["Nome", c.nome], ["Telefone", fone(c.telefone)], ["CPF", c.cpf], ["Endereço", (c.endereco || "").slice(0, 40)]]);
  caixaInfo(18 + boxW, "MOTO", [["Moto", motoNome(m)], ["Placa", m.placa], ["Cor", m.cor], ["KM", o.km ? num(o.km).toLocaleString("pt-BR") + " km" : "-"]]);
  y += 36;

  if (o.defeito || o.obsEntrada) {
    y = pdfSecao(doc, y, "Defeito relatado");
    y = pdfTexto(doc, y, [o.defeito, o.obsEntrada ? "Obs. de entrada: " + o.obsEntrada : ""].filter(Boolean).join("\n"));
  }
  if (o.servicos.length) {
    y = pdfSecao(doc, y, "Serviços");
    y = pdfTabela(doc, y, [{ t: "Descrição", w: 0.78 }, { t: "Valor", w: 0.22, align: "right" }], o.servicos.map((s) => [s.desc, brl(num(s.valor))]));
  }
  if (o.pecas.length) {
    y = pdfSecao(doc, y, "Peças");
    y = pdfTabela(doc, y, [{ t: "Peça", w: 0.52 }, { t: "Qtd", w: 0.1, align: "right" }, { t: "Valor un.", w: 0.18, align: "right" }, { t: "Subtotal", w: 0.2, align: "right" }],
      o.pecas.map((p) => [p.desc, String(num(p.qtd)).replace(".", ","), brl(num(p.valor)), brl(num(p.qtd) * num(p.valor))]));
  }
  if (o.realizado) {
    y = pdfSecao(doc, y, "Serviço realizado");
    y = pdfTexto(doc, y, o.realizado);
  }

  y = pdfQuebra(doc, y, 36);
  const tx = W - 12, lx = W - 82;
  doc.setFontSize(10);
  [["Serviços", brl(t.serv)], ["Peças", brl(t.pec)], ...(t.desc ? [["Desconto", "- " + brl(t.desc)]] : [])].forEach(([k, v]) => {
    doc.setFont("helvetica", "normal"); doc.setTextColor(...PDF_CINZA); doc.text(k, lx, y);
    doc.setTextColor(...PDF_ESCURO); doc.text(v, tx, y, { align: "right" });
    y += 5.5;
  });
  doc.setFillColor(...PDF_ESCURO);
  doc.roundedRect(lx - 4, y - 3, 74, 11, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("TOTAL", lx, y + 4.3);
  doc.text(brl(t.total), tx - 2, y + 4.3, { align: "right" });
  doc.setTextColor(...PDF_ESCURO);

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  const pagY = y - 11;
  if (o.pagamento) doc.text(`Pagamento: ${o.pagamento}${o.pago ? " (pago)" : ""}`, 12, pagY);
  if (!ehOrc && num(o.garantia)) doc.text(`Garantia: ${num(o.garantia)} dias a partir da entrega`, 12, pagY + 5.5);
  if (ehOrc) doc.text("Orçamento válido por 7 dias.", 12, pagY + 5.5);
  y += 18;

  if (db.config.termo) {
    y = pdfQuebra(doc, y, 20);
    doc.setFontSize(8);
    doc.setTextColor(...PDF_CINZA);
    const termo = doc.splitTextToSize(db.config.termo, W - 24);
    doc.text(termo, 12, y);
    y += termo.length * 3.6 + 2;
  }

  if (y + 16 > doc.internal.pageSize.getHeight() - 12) { doc.addPage(); y = 16; }
  y += 10;
  doc.setDrawColor(...PDF_CINZA);
  doc.setLineWidth(0.3);
  doc.line(12, y, 92, y);
  doc.line(W - 92, y, W - 12, y);
  doc.setFontSize(8.5);
  doc.setTextColor(...PDF_CINZA);
  doc.text("Assinatura do cliente", 52, y + 4.5, { align: "center" });
  doc.text(db.config.nome, W - 52, y + 4.5, { align: "center" });

  pdfRodape(doc);
  return doc;
}

function pdfRodape(doc) {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(...PDF_CINZA);
    doc.text(`${db.config.nome} · ${db.config.telefone}`, 12, H - 8);
    doc.text(`Página ${i} de ${n}`, W - 12, H - 8, { align: "right" });
  }
}

function nomeArquivo(o) {
  const m = moto(o.motoId);
  return `${o.status === "orcamento" ? "Orcamento" : "OS"}-${pad(o.num)}${m?.placa ? "-" + m.placa : ""}.pdf`;
}

function baixarPDF(o) {
  gerarPDF(o).save(nomeArquivo(o));
  toast("PDF gerado");
}

function textoWhatsApp(o) {
  const c = cliente(o.clienteId) || {}, m = moto(o.motoId) || {};
  const t = totaisOS(o);
  const ehOrc = o.status === "orcamento";
  const primeiro = (c.nome || "").split(" ")[0];
  const l = [];
  l.push(`Olá${primeiro ? ", " + primeiro : ""}! Aqui é da *${db.config.nome}*.`);
  l.push("");
  l.push(`*${ehOrc ? "ORÇAMENTO" : "ORDEM DE SERVIÇO"} Nº ${pad(o.num)}*`);
  l.push(`Moto: ${motoNome(m)}${m.placa ? " | Placa " + m.placa : ""}`);
  if (o.km) l.push(`KM: ${num(o.km).toLocaleString("pt-BR")}`);
  if (o.status !== "orcamento") l.push(`Status: ${STATUS[o.status]}`);
  if (o.servicos.length) {
    l.push("", "*Serviços*");
    o.servicos.forEach((s) => l.push(`• ${s.desc} — ${brl(num(s.valor))}`));
  }
  if (o.pecas.length) {
    l.push("", "*Peças*");
    o.pecas.forEach((p) => l.push(`• ${num(p.qtd) !== 1 ? String(num(p.qtd)).replace(".", ",") + "x " : ""}${p.desc} — ${brl(num(p.qtd) * num(p.valor))}`));
  }
  if (o.realizado) l.push("", "*O que foi feito*", o.realizado);
  l.push("");
  if (t.desc) l.push(`Desconto: - ${brl(t.desc)}`);
  l.push(`*TOTAL: ${brl(t.total)}*`);
  if (ehOrc) l.push("", "Podemos dar andamento ao serviço? É só responder por aqui.");
  else if (o.status === "pronto") l.push("", "Sua moto já está pronta para retirada.");
  return l.join("\n");
}

async function enviarWhatsApp(o) {
  const c = cliente(o.clienteId);
  const texto = textoWhatsApp(o);
  const doc = gerarPDF(o);
  const arquivo = new File([doc.output("blob")], nomeArquivo(o), { type: "application/pdf" });
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (mobile && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], text: texto });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  if (!c?.telefone) { toast("Cliente sem telefone cadastrado"); return; }
  doc.save(nomeArquivo(o));
  window.open(`https://wa.me/${waNumero(c.telefone)}?text=${encodeURIComponent(texto)}`, "_blank");
  toast("PDF baixado. Anexe ele na conversa que abriu.");
}

function relatorioMes() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const lanc = db.caixa.filter((l) => l.data.startsWith(ui.mes)).sort((a, b) => a.data.localeCompare(b.data));
  const ent = lanc.filter((l) => l.tipo === "entrada").reduce((s, l) => s + l.valor, 0);
  const sai = lanc.filter((l) => l.tipo === "saida").reduce((s, l) => s + l.valor, 0);
  const osMes = db.ordens.filter((o) => (o.entrada || "").startsWith(ui.mes) && o.status !== "cancelado");
  let y = pdfCabecalho(doc, "RELATÓRIO DO MÊS", mesNome(ui.mes).replace(/^./, (s) => s.toUpperCase()));
  const W = doc.internal.pageSize.getWidth();
  const cards = [["Entradas", ent], ["Saídas", sai], ["Saldo", ent - sai]];
  const cw = (W - 24 - 12) / 3;
  cards.forEach(([k, v], i) => {
    const x = 12 + i * (cw + 6);
    doc.setFillColor(244, 246, 250);
    doc.roundedRect(x, y - 5, cw, 18, 2, 2, "F");
    doc.setFontSize(8.5); doc.setFont("helvetica", "bold"); doc.setTextColor(...PDF_CINZA);
    doc.text(k.toUpperCase(), x + 4, y);
    doc.setFontSize(14); doc.setTextColor(...(i === 1 ? [200, 30, 45] : i === 0 ? [22, 130, 60] : PDF_ESCURO));
    doc.text(brl(v), x + 4, y + 8);
  });
  y += 22;
  doc.setTextColor(...PDF_ESCURO);
  doc.setFontSize(9.5); doc.setFont("helvetica", "normal");
  doc.text(`Ordens abertas no mês: ${osMes.length}   |   Entregues: ${osMes.filter((o) => o.status === "entregue").length}`, 12, y);
  y += 9;
  y = pdfSecao(doc, y, "Lançamentos");
  y = pdfTabela(doc, y, [{ t: "Descrição", w: 0.46 }, { t: "Data", w: 0.14 }, { t: "Categoria", w: 0.2 }, { t: "Valor", w: 0.2, align: "right" }],
    lanc.map((l) => [l.desc, dataBR(l.data), l.cat || "-", (l.tipo === "entrada" ? "+ " : "- ") + brl(l.valor)]));
  if (!lanc.length) pdfTexto(doc, y, "Nenhum lançamento no período.");
  pdfRodape(doc);
  doc.save(`Relatorio-${ui.mes}.pdf`);
  toast("Relatório gerado");
}

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) { closeModal(); return; }
  if (e.target.closest("#modal")) return;

  const nav = e.target.closest("#nav [data-view]");
  if (nav) return go(nav.dataset.view);
  const g = e.target.closest("[data-go]");
  if (g) return go(g.dataset.go);
  const f = e.target.closest("[data-filtro]");
  if (f) { ui.filtro = f.dataset.filtro; return render(); }

  const os = e.target.closest("[data-os]");
  if (os) return abrirOS(os.dataset.os);
  const cl = e.target.closest("[data-cliente]");
  if (cl) return abrirCliente(cl.dataset.cliente);
  const mt = e.target.closest("[data-moto]");
  if (mt) return abrirMoto(mt.dataset.moto);
  const pc = e.target.closest("[data-peca]");
  if (pc) return abrirPeca(pc.dataset.peca);
  const lc = e.target.closest("[data-lanc]");
  if (lc) return abrirLancamento(lc.dataset.lanc);

  const act = e.target.closest("[data-act]")?.dataset.act;
  if (act === "novo-cliente") abrirCliente();
  if (act === "nova-moto") abrirMoto();
  if (act === "nova-peca") abrirPeca();
  if (act === "lanc-entrada") abrirLancamento(null, "entrada");
  if (act === "lanc-saida") abrirLancamento(null, "saida");
  if (act === "relatorio") relatorioMes();
  if (act === "salvar-config") {
    Object.assign(db.config, {
      nome: $("#cfNome").value.trim() || "Will Motos", slogan: $("#cfSlogan").value.trim(), telefone: $("#cfTel").value.trim(),
      instagram: $("#cfInsta").value.trim(), endereco: $("#cfEnd").value.trim(), cnpj: $("#cfCnpj").value.trim(),
      garantia: num($("#cfGar").value), termo: $("#cfTermo").value.trim()
    });
    save(); toast("Dados salvos");
  }
  if (act === "exportar") {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `backup-willmotos-${hoje()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id === "mesCaixa") { ui.mes = e.target.value || hoje().slice(0, 7); render(); }
  if (e.target.id === "importar") {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d.ordens || !d.clientes) throw 0;
        if (!confirm("Restaurar esse backup? Os dados atuais serão substituídos.")) return;
        db = { ...structuredClone(DEFAULT_DB), ...d, config: { ...DEFAULT_DB.config, ...d.config } };
        save(); render(); toast("Backup restaurado");
      } catch (err) { toast("Arquivo de backup inválido"); }
    };
    r.readAsText(file);
  }
});

document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").classList.contains("hidden")) closeModal(); });

$("#btnNovaOS").addEventListener("click", () => abrirOS());
$("#btnEntrar").addEventListener("click", () => {
  sessionStorage.setItem("wm_in", "1");
  $("#splash").classList.add("hidden");
  $("#app").classList.remove("hidden");
});
if (sessionStorage.getItem("wm_in")) { $("#splash").classList.add("hidden"); $("#app").classList.remove("hidden"); }

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

render();
