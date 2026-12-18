const KEY = "willmotos_db";

const STATUS = {
  orcamento: "Orçamento",
  aprovado: "Aprovado",
  andamento: "Em serviço",
  pronto: "Pronta",
  entregue: "Entregue",
  cancelado: "Cancelado"
};
const COR_ST = { orcamento: "var(--ambar)", aprovado: "var(--cor)", andamento: "#a855f7", pronto: "var(--verde)", entregue: "var(--sub)", cancelado: "var(--coral)" };
const ABERTAS = ["orcamento", "aprovado", "andamento"];
const BAIXA_ESTOQUE = ["andamento", "pronto", "entregue"];
const PAGAMENTOS = ["", "Pix", "Dinheiro", "Cartão de débito", "Cartão de crédito", "Fiado"];
const CAT_ENTRADA = ["Serviço (OS)", "Venda de peças", "Outros"];
const CAT_SAIDA = ["Compra de peças", "Aluguel", "Energia/Água", "Funcionários", "Ferramentas", "Outros"];
const MARCAS = ["Honda", "Yamaha", "Suzuki", "Kawasaki", "BMW", "Shineray", "Haojue", "Dafra", "Royal Enfield", "Triumph", "Mottu"];

const ic = {
  mais: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  lupa: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  os: '<svg viewBox="0 0 24 24"><path d="M7 3h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2-3 2V5a2 2 0 0 1 2-2zM9 8h6M9 12h6M9 16h3"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
  user: '<svg viewBox="0 0 24 24"><path d="M20 21v-1a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v1"/><circle cx="12" cy="8" r="4"/></svg>',
  moto: '<svg viewBox="0 0 24 24"><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="M5 17l4-7h5l3 7M14 10l-1.5-4H16M9 10H6"/></svg>',
  caixa: '<svg viewBox="0 0 24 24"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
  pdf: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M12 18v-6M9 15l3 3 3-3"/></svg>',
  zap: '<svg viewBox="0 0 24 24"><path d="M3 21l1.7-4.9A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2-1.5 1"/></svg>',
  lixo: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  esq: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
  dir: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/></svg>'
};

const PADRAO = {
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

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { let s = String(v ?? "").trim(); if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); const n = parseFloat(s); return isNaN(n) ? 0 : n; };
const brl = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtNum = (v) => (v ? Number(v).toFixed(2).replace(".", ",") : "");
const pad = (n) => String(n).padStart(4, "0");
const z = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const hoje = () => iso(new Date());
const deISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const dataLonga = (d) => cap(d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));
const dataBR = (s) => (s ? s.slice(0, 10).split("-").reverse().join("/") : "-");
const nomeMes = (m) => deISO(m + "-01").toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
const mesNome = nomeMes;
const soDigitos = (s) => String(s || "").replace(/\D/g, "");
const placaFmt = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
const iniciais = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
const opts = (lista, sel, vazio = "") => lista.map((o) => `<option value="${esc(o)}" ${o === sel ? "selected" : ""}>${esc(o || vazio)}</option>`).join("");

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

function carregar() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d) return { ...structuredClone(PADRAO), ...d, config: { ...PADRAO.config, ...d.config } };
  } catch (e) {}
  return structuredClone(PADRAO);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("Não foi possível salvar no aparelho"); }
}

let db = carregar();
const ui = { view: sessionStorage.getItem("wm-view") || "inicio", busca: "", filtro: "oficina", mes: hoje().slice(0, 7) };

const cliente = (id) => db.clientes.find((c) => c.id === id);
const moto = (id) => db.motos.find((m) => m.id === id);
const peca = (id) => db.pecas.find((p) => p.id === id);
const motoNome = (m) => (m ? [m.marca, m.modelo, m.ano].filter(Boolean).join(" ") : "-");
const placa = (p) => (p ? `<span class="placa"><span>${esc(p)}</span></span>` : "");
const badge = (st) => `<span class="badge st-${st}">${STATUS[st]}</span>`;

function totaisOS(o) {
  const serv = o.servicos.reduce((s, x) => s + num(x.valor), 0);
  const pec = o.pecas.reduce((s, x) => s + num(x.qtd) * num(x.valor), 0);
  const desc = num(o.desconto);
  return { serv, pec, desc, total: Math.max(0, serv + pec - desc) };
}
function totaisMes(m) {
  const l = db.caixa.filter((x) => x.data.startsWith(m));
  const e = l.filter((x) => x.tipo === "entrada").reduce((s, x) => s + x.valor, 0);
  const s = l.filter((x) => x.tipo === "saida").reduce((s2, x) => s2 + x.valor, 0);
  return { l, e, s, saldo: e - s };
}

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("on"), 2400);
}

const vazio = (txt, acao, rotulo) =>
  `<div class="vazio">${txt}${acao ? `<button class="btn prim peq" data-acao="${acao}">${ic.mais} ${rotulo}</button>` : ""}</div>`;

function cardOS(o) {
  const c = cliente(o.clienteId), m = moto(o.motoId);
  const t = totaisOS(o);
  const pg = ["orcamento", "cancelado"].includes(o.status) ? "" : o.pago ? '<span class="pg ok">Pago</span>' : '<span class="pg no">A receber</span>';
  return `<button class="os" style="--c:${COR_ST[o.status]}" data-acao="ver-os" data-id="${o.id}">
    <div class="os-l1"><span class="os-num">OS #${pad(o.num)}</span>${badge(o.status)}</div>
    <div class="os-l2"><div><strong>${esc(c?.nome || "Cliente removido")}</strong><span>${esc(motoNome(m))}</span></div><b>${brl(t.total)}</b></div>
    <div class="os-l3">${placa(m?.placa)}<span>Entrada ${dataBR(o.entrada).slice(0, 5)}</span>${pg}</div>
  </button>`;
}

function vInicio() {
  const agora = new Date();
  const h = agora.getHours();
  const saud = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  const mes = hoje().slice(0, 7);
  const t = totaisMes(mes);
  const naOficina = db.ordens.filter((o) => [...ABERTAS, "pronto"].includes(o.status)).sort((a, b) => b.num - a.num);
  const prontas = naOficina.filter((o) => o.status === "pronto").length;
  const receber = db.ordens.filter((o) => ["pronto", "entregue"].includes(o.status) && !o.pago);
  const baixo = db.pecas.filter((p) => num(p.estoque) <= num(p.minimo));
  const pct = t.e + t.s ? (t.e / (t.e + t.s)) * 100 : 0;
  return `
    <section class="hero"><p class="sub">${dataLonga(agora)}</p><h1>${saud}!</h1></section>
    <div class="stats">
      <div class="stat az"><span>Na oficina</span><strong>${naOficina.length}</strong><small>${naOficina.length ? `${naOficina.length - prontas} em aberto` : "Nenhuma moto"}</small></div>
      <div class="stat ent"><span>Prontas</span><strong>${prontas}</strong><small>Para entregar</small></div>
    </div>
    <div class="saldo-card">
      <span>Saldo de ${nomeMes(mes)}</span>
      <strong>${brl(t.saldo)}</strong>
      <div class="barra"><i style="width:${pct}%"></i></div>
      <div class="legenda"><span>Entrou ${brl(t.e)}</span><span>Saiu ${brl(t.s)}</span></div>
    </div>
    <div class="atalhos">
      <button data-acao="nova-os">${ic.os}Nova OS</button>
      <button data-acao="nova-ent">${ic.up}Lançar entrada</button>
      <button data-acao="nova-sai">${ic.down}Lançar gasto</button>
    </div>
    <h2 class="titulo">Motos na oficina <button data-acao="ir" data-view="ordens">Ver todas</button></h2>
    ${naOficina.length ? `<div class="lista">${naOficina.map(cardOS).join("")}</div>` : vazio("Nenhuma moto na oficina agora.", "nova-os", "Abrir OS")}
    ${receber.length ? `<h2 class="titulo">A receber <span style="color:var(--coral);text-transform:none;letter-spacing:0">${brl(receber.reduce((s, o) => s + totaisOS(o).total, 0))}</span></h2>
      <div class="mini">${receber.map((o) => `<button data-acao="ver-os" data-id="${o.id}"><div>OS #${pad(o.num)} · ${esc(cliente(o.clienteId)?.nome || "-")}<span>${esc(moto(o.motoId)?.placa || "")} ${STATUS[o.status]}</span></div><b>${brl(totaisOS(o).total)}</b></button>`).join("")}</div>` : ""}
    ${baixo.length ? `<h2 class="titulo">Estoque baixo <button data-acao="ir" data-view="estoque">Ver peças</button></h2>
      <div class="mini">${baixo.map((p) => `<button data-acao="ver-peca" data-id="${p.id}"><div>${esc(p.nome)}<span>Avisar com ${num(p.minimo)}</span></div><b class="baixo">${num(p.estoque)} un.</b></button>`).join("")}</div>` : ""}
  `;
}

function filtrarOrdens() {
  const q = ui.busca.toLowerCase().trim();
  let lista = db.ordens.slice().sort((a, b) => b.num - a.num);
  if (ui.filtro === "oficina") lista = lista.filter((o) => [...ABERTAS, "pronto"].includes(o.status));
  else if (ui.filtro === "receber") lista = lista.filter((o) => ["pronto", "entregue"].includes(o.status) && !o.pago);
  else if (ui.filtro !== "todas") lista = lista.filter((o) => o.status === ui.filtro);
  if (q) lista = lista.filter((o) => {
    const c = cliente(o.clienteId), m = moto(o.motoId);
    return [pad(o.num), c?.nome, c?.telefone, m?.placa, m?.modelo, m?.marca, o.defeito].join(" ").toLowerCase().includes(q);
  });
  return lista.length ? lista.map(cardOS).join("") : vazio(q ? "Nenhuma ordem encontrada." : "Nenhuma ordem aqui.", q ? "" : "nova-os", "Nova OS");
}
function vOrdens() {
  const f = { oficina: "Na oficina", receber: "A receber", todas: "Todas", orcamento: "Orçamentos", entregue: "Entregues", cancelado: "Canceladas" };
  return `
    <div class="busca">${ic.lupa}<input id="busca" placeholder="Buscar nº, cliente ou placa" value="${esc(ui.busca)}" autocomplete="off"></div>
    <div class="filtros">${Object.entries(f).map(([k, v]) => `<button class="chip ${ui.filtro === k ? "ativo" : ""}" data-acao="filtro" data-f="${k}">${v}</button>`).join("")}</div>
    <div class="lista" id="lista">${filtrarOrdens()}</div>`;
}

function filtrarClientes() {
  const q = ui.busca.toLowerCase().trim();
  let lista = db.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  if (q) lista = lista.filter((c) => [c.nome, c.telefone, ...db.motos.filter((m) => m.clienteId === c.id).map((m) => `${m.placa} ${m.modelo}`)].join(" ").toLowerCase().includes(q));
  if (!lista.length) return vazio(q ? "Nenhum cliente encontrado." : "Nenhum cliente cadastrado ainda.", q ? "" : "novo-cliente", "Cadastrar cliente");
  return lista.map((c) => {
    const motos = db.motos.filter((m) => m.clienteId === c.id);
    return `<button class="item" data-acao="ver-cliente" data-id="${c.id}">
      <div class="item-av">${esc(iniciais(c.nome))}</div>
      <div class="item-info"><strong>${esc(c.nome)}</strong><span>${esc(fone(c.telefone) || "Sem telefone")}${motos.length ? " · " + motos.map((m) => esc(m.modelo || "Moto")).join(", ") : ""}</span></div>
      <div class="placas">${motos.slice(0, 2).map((m) => placa(m.placa)).join("")}</div>
    </button>`;
  }).join("");
}
function vClientes() {
  return `
    <div class="busca">${ic.lupa}<input id="busca" placeholder="Buscar nome, telefone ou placa" value="${esc(ui.busca)}" autocomplete="off"></div>
    <p class="dica" style="margin:-4px 4px 12px">${db.clientes.length} clientes · ${db.motos.length} motos cadastradas</p>
    <div class="lista" id="lista">${filtrarClientes()}</div>`;
}

function filtrarPecas() {
  const q = ui.busca.toLowerCase().trim();
  let lista = db.pecas.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  if (q) lista = lista.filter((p) => [p.nome, p.codigo].join(" ").toLowerCase().includes(q));
  if (!lista.length) return vazio(q ? "Nenhuma peça encontrada." : "Cadastre as peças que você vende. Na OS o preço vem sozinho e o estoque baixa automático.", q ? "" : "nova-peca", "Cadastrar peça");
  return lista.map((p) => {
    const baixo = num(p.estoque) <= num(p.minimo);
    return `<button class="item" data-acao="ver-peca" data-id="${p.id}">
      <div class="item-info"><strong>${esc(p.nome)}</strong><span>${p.codigo ? "Cód. " + esc(p.codigo) + " · " : ""}${brl(num(p.preco))}</span></div>
      <div class="item-dir"><strong class="${baixo ? "baixo" : ""}">${num(p.estoque)}</strong><small>em estoque</small></div>
    </button>`;
  }).join("");
}
function vEstoque() {
  const valor = db.pecas.reduce((s, p) => s + num(p.custo || p.preco) * Math.max(0, num(p.estoque)), 0);
  const baixo = db.pecas.filter((p) => num(p.estoque) <= num(p.minimo)).length;
  return `
    <div class="stats" style="margin-bottom:14px">
      <div class="stat"><span>Peças</span><strong>${db.pecas.length}</strong><small>Estoque ${brl(valor)}</small></div>
      <div class="stat ${baixo ? "sai" : "ent"}"><span>Estoque baixo</span><strong>${baixo}</strong><small>${baixo ? "Hora de repor" : "Tudo em dia"}</small></div>
    </div>
    <div class="busca">${ic.lupa}<input id="busca" placeholder="Buscar peça ou código" value="${esc(ui.busca)}" autocomplete="off"></div>
    <div class="lista" id="lista">${filtrarPecas()}</div>`;
}

function vCaixa() {
  const t = totaisMes(ui.mes);
  const lanc = t.l.slice().sort((a, b) => b.data.localeCompare(a.data));
  const pct = t.e + t.s ? (t.e / (t.e + t.s)) * 100 : 0;
  return `
    <div class="nav-periodo">
      <button class="seta" data-acao="mes" data-d="-1" aria-label="Mês anterior">${ic.esq}</button>
      <strong>${cap(nomeMes(ui.mes))}</strong>
      <button class="seta" data-acao="mes" data-d="1" aria-label="Próximo mês">${ic.dir}</button>
    </div>
    <div class="stats">
      <div class="stat ent"><span>Entradas</span><strong>${brl(t.e)}</strong><small>${t.l.filter((l) => l.tipo === "entrada").length} lançamento(s)</small></div>
      <div class="stat sai"><span>Saídas</span><strong>${brl(t.s)}</strong><small>${t.l.filter((l) => l.tipo === "saida").length} lançamento(s)</small></div>
    </div>
    <div class="saldo-card">
      <span>Saldo do mês</span>
      <strong>${brl(t.saldo)}</strong>
      <div class="barra"><i style="width:${pct}%"></i></div>
      <div class="legenda"><span>${t.l.length ? `${t.l.length} lançamentos` : "Sem lançamentos"}</span></div>
    </div>
    <div class="acoes-linha">
      <button class="btn" data-acao="nova-ent" style="color:var(--verde)">${ic.up}Entrada</button>
      <button class="btn" data-acao="nova-sai" style="color:var(--coral)">${ic.down}Saída</button>
    </div>
    <button class="btn cheio" style="margin-top:8px;color:#8db8ff" data-acao="relatorio">${ic.pdf}Relatório de ${nomeMes(ui.mes).split(" ")[0]} em PDF</button>
    <h2 class="titulo">Lançamentos</h2>
    ${lanc.length ? `<div class="lista">${lanc.map((l) => `<button class="item" data-acao="ver-lanc" data-id="${l.id}">
        <div class="item-info"><strong>${esc(l.desc)}</strong><span>${dataBR(l.data).slice(0, 5)} · ${esc(l.cat || "")}${l.pagamento ? " · " + esc(l.pagamento) : ""}</span></div>
        <div class="item-dir"><strong style="color:var(${l.tipo === "entrada" ? "--verde" : "--coral"})">${l.tipo === "entrada" ? "+" : "-"} ${brl(l.valor)}</strong></div></button>`).join("")}</div>
      <p class="dica">Ao marcar uma OS como paga, a entrada cai aqui sozinha.</p>` : vazio(`Nenhum lançamento em ${nomeMes(ui.mes)}. Ao marcar uma OS como paga, a entrada cai aqui sozinha.`)}
  `;
}

function vAjustes() {
  const c = db.config;
  return `
    <section class="hero"><h1>Ajustes</h1><p class="sub">Dados que saem no PDF e nas mensagens</p></section>
    <form class="form" id="formConfig">
      <div class="linha2">
        <div class="campo"><label>Nome da oficina</label><input name="nome" value="${esc(c.nome)}"></div>
        <div class="campo"><label>Slogan</label><input name="slogan" value="${esc(c.slogan)}"></div>
      </div>
      <div class="linha2">
        <div class="campo"><label>WhatsApp</label><input name="telefone" value="${esc(c.telefone)}" inputmode="tel"></div>
        <div class="campo"><label>Instagram</label><input name="instagram" value="${esc(c.instagram)}"></div>
      </div>
      <div class="campo"><label>Endereço</label><input name="endereco" value="${esc(c.endereco)}" placeholder="Rua, número, bairro - cidade"></div>
      <div class="linha2">
        <div class="campo"><label>CNPJ / CPF</label><input name="cnpj" value="${esc(c.cnpj)}"></div>
        <div class="campo"><label>Garantia padrão (dias)</label><input name="garantia" type="number" min="0" value="${esc(c.garantia)}"></div>
      </div>
      <div class="campo"><label>Termos no rodapé do PDF</label><textarea name="termo" rows="4">${esc(c.termo)}</textarea></div>
      <button class="btn prim cheio">Salvar dados</button>
    </form>
    <h2 class="titulo">Backup</h2>
    <div class="painel">
      <p>Os dados ficam salvos <b>neste aparelho</b>. Faça backup toda semana e guarde o arquivo no Drive ou no WhatsApp.</p>
      <div class="painel-item"><div>Baixar backup<span>${db.clientes.length} clientes · ${db.motos.length} motos · ${db.ordens.length} ordens</span></div><button class="btn peq" data-acao="exportar">Baixar</button></div>
      <div class="painel-item"><div>Restaurar backup<span>Substitui os dados atuais</span></div><button class="btn peq" data-acao="importar">Escolher</button></div>
    </div>
  `;
}

const VIEWS = { inicio: vInicio, ordens: vOrdens, clientes: vClientes, estoque: vEstoque, caixa: vCaixa, ajustes: vAjustes };
const SUB = { inicio: "Oficina e caixa", ordens: "Ordens de serviço", clientes: "Clientes e motos", estoque: "Peças e estoque", caixa: "Entradas e saídas", ajustes: "Ajustes" };
const FILTRO_LISTA = { ordens: filtrarOrdens, clientes: filtrarClientes, estoque: filtrarPecas };

function render() {
  if (!VIEWS[ui.view]) ui.view = "inicio";
  $$(".nav button").forEach((b) => b.classList.toggle("ativo", b.dataset.view === ui.view));
  $("#topoSub").textContent = SUB[ui.view];
  const m = $("#main");
  m.innerHTML = VIEWS[ui.view]();
  m.style.animation = "none"; m.offsetHeight; m.style.animation = "";
  $("#fab").hidden = ui.view === "ajustes";
  sessionStorage.setItem("wm-view", ui.view);
}
function ir(view) {
  if (view !== ui.view) ui.busca = "";
  ui.view = view;
  render();
  window.scrollTo({ top: 0 });
}

function abrir(html) {
  $("#sheet-corpo").innerHTML = html;
  $("#sheet").classList.add("aberto");
  $("#sheet").setAttribute("aria-hidden", "false");
  document.body.classList.add("travado");
  $(".sheet-painel").scrollTop = 0;
}
function fechar() {
  $("#sheet").classList.remove("aberto");
  $("#sheet").setAttribute("aria-hidden", "true");
  document.body.classList.remove("travado");
}
const cab = (t) => `<h2>${t}<button type="button" class="x" data-acao="fechar" aria-label="Fechar">${ic.x}</button></h2>`;

function menuAdicionar() {
  const it = (acao, icone, t, s) => `<button data-acao="${acao}">${icone}<div><strong>${t}</strong><span>${s}</span></div></button>`;
  abrir(`${cab("Adicionar")}<div class="menu-add">
    ${it("nova-os", ic.os, "Ordem de serviço", "Moto que chegou na oficina")}
    ${it("novo-cliente", ic.user, "Cliente", "Cadastrar cliente e moto")}
    ${it("nova-peca", ic.caixa, "Peça", "Cadastrar no estoque")}
    ${it("nova-ent", ic.up, "Entrada", "Venda de balcão ou outro valor")}
    ${it("nova-sai", ic.down, "Saída", "Compra de peças, contas, gastos")}
  </div>`);
}

function clienteOpts(sel) {
  return `<option value="">Selecione o cliente</option><option value="__novo">+ Cliente novo</option>` +
    db.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.nome)}</option>`).join("");
}
function motoOpts(cid, sel) {
  return `<option value="">Selecione a moto</option><option value="__nova">+ Moto nova</option>` +
    db.motos.filter((m) => m.clienteId === cid).map((m) => `<option value="${m.id}" ${m.id === sel ? "selected" : ""}>${esc(m.placa || "Sem placa")} · ${esc(motoNome(m))}</option>`).join("");
}
function camposMoto(m = {}, p = "") {
  return `
    <div class="linha2">
      <div class="campo"><label>Placa</label><input name="${p}placa" value="${esc(m.placa)}" placeholder="ABC1D23" maxlength="8" style="text-transform:uppercase"></div>
      <div class="campo"><label>Marca</label><input name="${p}marca" value="${esc(m.marca)}" list="listaMarcas" placeholder="Honda"></div>
    </div>
    <div class="linha2">
      <div class="campo"><label>Modelo</label><input name="${p}modelo" value="${esc(m.modelo)}" placeholder="CG 160 Titan"></div>
      <div class="campo"><label>Ano</label><input name="${p}ano" value="${esc(m.ano)}" inputmode="numeric" placeholder="2022"></div>
    </div>
    <div class="linha2">
      <div class="campo"><label>Cor</label><input name="${p}cor" value="${esc(m.cor)}" placeholder="Vermelha"></div>
      <div class="campo"><label>Quilometragem</label><input name="${p}km" value="${m.km || ""}" inputmode="numeric" placeholder="25000"></div>
    </div>
    <datalist id="listaMarcas">${MARCAS.map((x) => `<option>${x}</option>`).join("")}</datalist>`;
}
function lerMoto(f, p = "") {
  return {
    placa: placaFmt(f[p + "placa"].value),
    marca: f[p + "marca"].value.trim(),
    modelo: f[p + "modelo"].value.trim(),
    ano: f[p + "ano"].value.trim(),
    cor: f[p + "cor"].value.trim(),
    km: num(soDigitos(f[p + "km"].value))
  };
}
const placaDuplicada = (pl, ignorar) => pl && db.motos.some((m) => m.placa === pl && m.id !== ignorar);

const linhaServ = (s = {}) => `<div class="linha-it serv"><input class="sDesc" value="${esc(s.desc)}" placeholder="Ex: Troca de óleo"><input class="sValor" value="${fmtNum(s.valor)}" inputmode="decimal" placeholder="R$ 0,00"><button type="button" class="rm" data-rm aria-label="Remover">${ic.x}</button></div>`;
const linhaPeca = (p = {}) => `<div class="linha-it peca" data-peca-id="${p.pecaId || ""}"><input class="pDesc" value="${esc(p.desc)}" list="listaPecas" placeholder="Peça"><input class="pQtd" value="${p.qtd ? String(p.qtd).replace(".", ",") : 1}" inputmode="decimal"><input class="pValor" value="${fmtNum(p.valor)}" inputmode="decimal" placeholder="R$ 0,00"><button type="button" class="rm" data-rm aria-label="Remover">${ic.x}</button></div>`;

function formOS(id, preset = {}) {
  const novo = !id;
  const o = novo
    ? { id: uid(), num: db.seq, clienteId: preset.clienteId || "", motoId: preset.motoId || "", km: "", entrada: hoje(), previsao: "", defeito: "", obsEntrada: "", servicos: [{}], pecas: [], realizado: "", desconto: 0, status: "orcamento", pagamento: "", pago: false, garantia: db.config.garantia, baixaEstoque: false }
    : structuredClone(db.ordens.find((x) => x.id === id));
  if (novo && o.motoId) o.km = moto(o.motoId)?.km || "";

  abrir(`${cab(novo ? `Nova OS #${pad(o.num)}` : `OS #${pad(o.num)}`)}
  <form class="form" id="fOS" autocomplete="off">
    <div class="campo"><label>Situação</label>
      <div class="status-pick seis">${Object.entries(STATUS).map(([k, v]) => `<label><input type="radio" name="status" value="${k}" ${o.status === k ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>
    </div>

    <div class="grupo">
      <div class="grupo-tit"><h4>Cliente e moto</h4></div>
      <div class="campo"><label>Buscar pela placa</label><input name="buscaPlaca" placeholder="Digite a placa de quem já é cliente" maxlength="8" style="text-transform:uppercase"></div>
      <div class="campo"><label>Cliente</label><select name="cliente">${clienteOpts(o.clienteId)}</select></div>
      <div id="novoCliente" class="form" hidden>
        <div class="linha2">
          <div class="campo"><label>Nome</label><input name="ncNome" placeholder="Nome do cliente"></div>
          <div class="campo"><label>WhatsApp</label><input name="ncTel" inputmode="tel" placeholder="(84) 9 0000-0000"></div>
        </div>
      </div>
      <div class="campo"><label>Moto</label><select name="moto">${motoOpts(o.clienteId, o.motoId)}</select></div>
      <div id="novaMoto" class="form" hidden>${camposMoto({}, "nm")}</div>
      <div class="linha2">
        <div class="campo"><label>KM na entrada</label><input name="km" value="${o.km || ""}" inputmode="numeric"></div>
        <div class="campo"><label>Entrada</label><input name="entrada" type="date" value="${o.entrada}"></div>
      </div>
      <div class="campo"><label>Previsão de entrega</label><input name="previsao" type="date" value="${o.previsao || ""}"></div>
      <div class="campo"><label>Defeito / o que o cliente reclamou</label><textarea name="defeito" rows="2" placeholder="Ex: barulho no motor, freio fraco">${esc(o.defeito)}</textarea></div>
      <div class="campo"><label>Observações de entrada</label><input name="obsEntrada" value="${esc(o.obsEntrada)}" placeholder="Ex: retrovisor quebrado, tanque na reserva"></div>
    </div>

    <div class="grupo">
      <div class="grupo-tit"><h4>Serviços</h4><button type="button" data-add="serv">${ic.mais}Serviço</button></div>
      <div class="linhas" id="linhasServ">${o.servicos.map(linhaServ).join("")}</div>
    </div>

    <div class="grupo">
      <div class="grupo-tit"><h4>Peças</h4><button type="button" data-add="peca">${ic.mais}Peça</button></div>
      <div class="linhas" id="linhasPeca">${o.pecas.length ? o.pecas.map(linhaPeca).join("") : ""}</div>
      <p class="linhas-vazio" id="pecasVazio" ${o.pecas.length ? "hidden" : ""}>Nenhuma peça. Peças do estoque puxam o preço sozinhas.</p>
      <datalist id="listaPecas">${db.pecas.map((p) => `<option value="${esc(p.nome)}">${brl(num(p.preco))} · ${num(p.estoque)} em estoque</option>`).join("")}</datalist>
    </div>

    <div class="campo"><label>O que foi feito</label><textarea name="realizado" rows="3" placeholder="Serviço executado, peças trocadas e recomendações">${esc(o.realizado)}</textarea></div>

    <div class="linha2">
      <div class="campo"><label>Desconto</label><div class="valor-in"><span>R$</span><input name="desconto" value="${fmtNum(o.desconto)}" inputmode="decimal" placeholder="0,00"></div></div>
      <div class="campo"><label>Garantia (dias)</label><input name="garantia" type="number" min="0" value="${o.garantia ?? ""}"></div>
    </div>
    <div class="linha2">
      <div class="campo"><label>Pagamento</label><select name="pagamento">${opts(PAGAMENTOS, o.pagamento, "Não definido")}</select></div>
      <div class="campo" style="justify-content:flex-end"><label class="check" style="min-height:47px"><input type="checkbox" name="pago" ${o.pago ? "checked" : ""}>Já foi pago</label></div>
    </div>
    <p class="aviso">Marcando como pago, o valor entra no caixa sozinho.</p>

    <div class="totais" id="totais"></div>

    <div class="acoes-os">
      <button class="btn prim cheio2" data-os="salvar">Salvar</button>
      <button type="button" class="btn" data-os="pdf">${ic.pdf}PDF</button>
      <button type="button" class="btn zap" data-os="zap">${ic.zap}WhatsApp</button>
      ${novo ? "" : `<button type="button" class="btn perigo cheio2" data-os="excluir">${ic.lixo}Excluir OS</button>`}
    </div>
  </form>`);

  const f = $("#fOS");

  const coletar = () => {
    o.status = f.status.value;
    o.km = soDigitos(f.km.value);
    o.entrada = f.entrada.value || hoje();
    o.previsao = f.previsao.value;
    o.defeito = f.defeito.value.trim();
    o.obsEntrada = f.obsEntrada.value.trim();
    o.servicos = $$("#linhasServ .linha-it").map((l) => ({ desc: $(".sDesc", l).value.trim(), valor: num($(".sValor", l).value) })).filter((s) => s.desc || s.valor);
    o.pecas = $$("#linhasPeca .linha-it").map((l) => ({ pecaId: l.dataset.pecaId || "", desc: $(".pDesc", l).value.trim(), qtd: num($(".pQtd", l).value) || 1, valor: num($(".pValor", l).value) })).filter((p) => p.desc);
    o.realizado = f.realizado.value.trim();
    o.desconto = num(f.desconto.value);
    o.pagamento = f.pagamento.value;
    o.garantia = f.garantia.value;
    o.pago = f.pago.checked;
  };
  const atualizar = () => {
    coletar();
    const t = totaisOS(o);
    $("#totais").innerHTML = `<div><span>Serviços</span><b>${brl(t.serv)}</b></div><div><span>Peças</span><b>${brl(t.pec)}</b></div>${t.desc ? `<div><span>Desconto</span><b>- ${brl(t.desc)}</b></div>` : ""}<div class="total"><span>Total</span><b>${brl(t.total)}</b></div>`;
    $("#pecasVazio").hidden = !!$("#linhasPeca .linha-it");
  };
  const mostrarNovos = () => {
    const c = f.cliente.value, m = f.moto.value;
    $("#novoCliente").hidden = c !== "__novo";
    $("#novaMoto").hidden = m !== "__nova";
  };
  atualizar();

  f.addEventListener("input", (e) => {
    if (e.target.classList.contains("pDesc")) {
      const linha = e.target.closest(".linha-it");
      const p = db.pecas.find((x) => x.nome.toLowerCase() === e.target.value.trim().toLowerCase());
      linha.dataset.pecaId = p ? p.id : "";
      if (p && !$(".pValor", linha).value) $(".pValor", linha).value = fmtNum(num(p.preco));
    }
    if (e.target.name === "buscaPlaca") {
      const pl = placaFmt(e.target.value);
      const m = pl.length === 7 && db.motos.find((x) => x.placa === pl);
      if (m) {
        f.cliente.innerHTML = clienteOpts(m.clienteId);
        f.moto.innerHTML = motoOpts(m.clienteId, m.id);
        f.km.value = m.km || "";
        mostrarNovos();
        toast(`${cliente(m.clienteId)?.nome || "Cliente"} encontrado`);
      }
    }
    atualizar();
  });
  f.addEventListener("change", (e) => {
    if (e.target.name === "cliente") {
      const v = e.target.value;
      const motos = db.motos.filter((m) => m.clienteId === v);
      f.moto.innerHTML = motoOpts(v === "__novo" ? "" : v, "");
      if (motos.length === 1) { f.moto.value = motos[0].id; f.km.value = motos[0].km || ""; }
      else if (v === "__novo" || (v && !motos.length)) f.moto.value = "__nova";
    }
    if (e.target.name === "moto") { const m = moto(e.target.value); if (m) f.km.value = m.km || ""; }
    if (e.target.name === "status" && e.target.value === "entregue" && !f.pago.checked) toast("Lembre de marcar se já foi pago");
    mostrarNovos();
    atualizar();
  });
  mostrarNovos();

  f.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const alvo = add.dataset.add === "serv" ? $("#linhasServ") : $("#linhasPeca");
      alvo.insertAdjacentHTML("beforeend", add.dataset.add === "serv" ? linhaServ() : linhaPeca());
      $("input", alvo.lastElementChild).focus();
      atualizar();
    }
    const rm = e.target.closest("[data-rm]");
    if (rm) { rm.closest(".linha-it").remove(); atualizar(); }
  });

  const salvarOS = () => {
    coletar();
    let cid = f.cliente.value, mid = f.moto.value, novoC = null, novaM = null;
    if (cid === "__novo") {
      const nome = f.ncNome.value.trim();
      if (!nome) { toast("Informe o nome do cliente"); f.ncNome.focus(); return null; }
      novoC = { id: uid(), nome, telefone: f.ncTel.value.trim(), cpf: "", endereco: "", obs: "", criado: hoje() };
      cid = novoC.id;
    }
    if (!cid) { toast("Selecione o cliente"); return null; }
    if (mid === "__nova") {
      const d = lerMoto(f, "nm");
      if (!d.placa && !d.modelo) { toast("Informe a placa ou o modelo da moto"); f.nmplaca.focus(); return null; }
      if (placaDuplicada(d.placa)) { toast("Essa placa já está cadastrada"); return null; }
      novaM = { id: uid(), clienteId: cid, ...d, chassi: "", obs: "" };
      if (!o.km && novaM.km) o.km = String(novaM.km);
      mid = novaM.id;
    }
    if (!mid) { toast("Selecione a moto"); return null; }
    if (novoC) db.clientes.push(novoC);
    if (novaM) db.motos.push(novaM);
    if (novoC || novaM) {
      f.cliente.innerHTML = clienteOpts(cid);
      f.moto.innerHTML = motoOpts(cid, mid);
      f.km.value = o.km || "";
      mostrarNovos();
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
    render();
    return db.ordens.find((x) => x.id === o.id);
  };

  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (salvarOS()) { fechar(); toast("Ordem salva"); }
  });
  f.addEventListener("click", (e) => {
    const b = e.target.closest("[data-os]");
    if (!b || b.dataset.os === "salvar") return;
    if (b.dataset.os === "pdf") { const s = salvarOS(); if (s) baixarPDF(s); }
    if (b.dataset.os === "zap") { const s = salvarOS(); if (s) enviarWhatsApp(s); }
    if (b.dataset.os === "excluir") {
      if (!confirm(`Excluir a OS #${pad(o.num)}? Não dá para desfazer.`)) return;
      const a = db.ordens.find((x) => x.id === o.id);
      if (a?.baixaEstoque) moverEstoque(a.pecas, +1);
      db.caixa = db.caixa.filter((l) => l.osId !== o.id);
      db.ordens = db.ordens.filter((x) => x.id !== o.id);
      save(); render(); fechar(); toast("OS excluída");
    }
  });
}

function moverEstoque(linhas, sinal) {
  linhas.forEach((l) => {
    const p = l.pecaId && peca(l.pecaId);
    if (p) p.estoque = num(p.estoque) + sinal * num(l.qtd);
  });
}

function sincronizarCaixa(o) {
  const existente = db.caixa.find((l) => l.osId === o.id);
  const valido = o.pago && !["cancelado", "orcamento"].includes(o.status);
  if (!valido) {
    if (existente) db.caixa = db.caixa.filter((l) => l !== existente);
    return;
  }
  const c = cliente(o.clienteId), m = moto(o.motoId);
  const dados = { tipo: "entrada", desc: `OS #${pad(o.num)} · ${c?.nome || ""}${m?.placa ? " · " + m.placa : ""}`, valor: totaisOS(o).total, cat: "Serviço (OS)", pagamento: o.pagamento, osId: o.id };
  if (existente) Object.assign(existente, dados);
  else db.caixa.push({ id: uid(), data: hoje(), ...dados });
}

function verCliente(id) {
  const c = cliente(id);
  const motos = db.motos.filter((m) => m.clienteId === id);
  const ordens = db.ordens.filter((o) => o.clienteId === id).sort((a, b) => b.num - a.num);
  const pago = ordens.filter((o) => o.pago).reduce((s, o) => s + totaisOS(o).total, 0);
  abrir(`${cab(esc(c.nome))}
    <div class="detalhe">
      <div><span>WhatsApp</span><b>${esc(fone(c.telefone) || "-")}</b></div>
      ${c.cpf ? `<div><span>CPF</span><b>${esc(c.cpf)}</b></div>` : ""}
      ${c.endereco ? `<div><span>Endereço</span><b>${esc(c.endereco)}</b></div>` : ""}
      <div><span>Serviços</span><b>${ordens.length} OS · ${brl(pago)} pagos</b></div>
      ${c.obs ? `<div><span>Obs.</span><b>${esc(c.obs)}</b></div>` : ""}
    </div>
    <div class="acoes-sheet"><div class="duas">
      ${c.telefone ? `<a class="btn zap" href="https://wa.me/${waNumero(c.telefone)}" target="_blank" rel="noopener">${ic.zap}Conversar</a>` : ""}
      <button class="btn" data-acao="editar-cliente" data-id="${c.id}">${ic.edit}Editar</button>
    </div></div>
    <div class="titulo">Motos <button data-acao="nova-moto" data-id="${c.id}">+ Moto</button></div>
    <div class="lista">${motos.length ? motos.map((m) => `<button class="item" data-acao="ver-moto" data-id="${m.id}">
      <div class="item-info"><strong>${esc(motoNome(m))}</strong><span>${esc(m.cor || "")}${m.cor ? " · " : ""}${num(m.km).toLocaleString("pt-BR")} km</span></div>
      <div class="item-dir">${placa(m.placa)}<small>${db.ordens.filter((o) => o.motoId === m.id).length} OS</small></div></button>`).join("") : vazio("Nenhuma moto cadastrada.", "nova-moto", "Cadastrar moto").replace('data-acao="nova-moto"', `data-acao="nova-moto" data-id="${c.id}"`)}</div>
    <button class="btn prim cheio" style="margin-top:12px" data-acao="nova-os-cliente" data-id="${c.id}">${ic.os}Abrir OS para ${esc(c.nome.split(" ")[0])}</button>
    ${ordens.length ? `<div class="titulo">Histórico</div><div class="lista">${ordens.map(cardOS).join("")}</div>` : ""}
  `);
}

function formCliente(id) {
  const novo = !id;
  const c = novo ? { nome: "", telefone: "", cpf: "", endereco: "", obs: "" } : cliente(id);
  abrir(`${cab(novo ? "Novo cliente" : "Editar cliente")}
  <form class="form" id="fCli" autocomplete="off">
    <div class="campo"><label>Nome</label><input name="nome" value="${esc(c.nome)}" placeholder="Nome do cliente" required></div>
    <div class="linha2">
      <div class="campo"><label>WhatsApp</label><input name="telefone" value="${esc(c.telefone)}" inputmode="tel" placeholder="(84) 9 0000-0000"></div>
      <div class="campo"><label>CPF (opcional)</label><input name="cpf" value="${esc(c.cpf)}" inputmode="numeric"></div>
    </div>
    <div class="campo"><label>Endereço (opcional)</label><input name="endereco" value="${esc(c.endereco)}"></div>
    <div class="campo"><label>Observação</label><textarea name="obs" rows="2">${esc(c.obs)}</textarea></div>
    ${novo ? `<div class="titulo" style="margin:10px 0 0">Moto do cliente (opcional)</div>${camposMoto({}, "m")}` : ""}
    <button class="btn prim cheio">Salvar</button>
    ${novo ? "" : `<button type="button" class="btn perigo cheio" data-excluir>${ic.lixo}Excluir cliente</button>`}
  </form>`);
  const f = $("#fCli");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const dados = { nome: f.nome.value.trim(), telefone: f.telefone.value.trim(), cpf: f.cpf.value.trim(), endereco: f.endereco.value.trim(), obs: f.obs.value.trim() };
    if (!dados.nome) return toast("Informe o nome");
    if (novo) {
      const nc = { id: uid(), ...dados, criado: hoje() };
      const dm = lerMoto(f, "m");
      if (dm.placa || dm.modelo) {
        if (placaDuplicada(dm.placa)) return toast("Essa placa já está cadastrada");
        db.motos.push({ id: uid(), clienteId: nc.id, ...dm, chassi: "", obs: "" });
      }
      db.clientes.push(nc);
      save(); render(); verCliente(nc.id); toast("Cliente cadastrado");
    } else {
      Object.assign(c, dados);
      save(); render(); verCliente(c.id); toast("Cliente salvo");
    }
  });
  f.querySelector("[data-excluir]")?.addEventListener("click", () => {
    if (db.ordens.some((o) => o.clienteId === c.id)) return toast("Cliente com OS não pode ser excluído");
    if (!confirm(`Excluir ${c.nome} e as motos dele?`)) return;
    db.motos = db.motos.filter((m) => m.clienteId !== c.id);
    db.clientes = db.clientes.filter((x) => x.id !== c.id);
    save(); render(); fechar(); toast("Cliente excluído");
  });
}

function formMoto(id, clienteId) {
  const novo = !id;
  const m = novo ? { clienteId: clienteId || "" } : moto(id);
  const ordens = novo ? [] : db.ordens.filter((o) => o.motoId === m.id).sort((a, b) => b.num - a.num);
  abrir(`${cab(novo ? "Nova moto" : esc(m.placa || motoNome(m)))}
  <form class="form" id="fMoto" autocomplete="off">
    <div class="campo"><label>Dono</label><select name="dono"><option value="">Selecione o cliente</option>${db.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => `<option value="${c.id}" ${c.id === m.clienteId ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></div>
    ${camposMoto(m)}
    <div class="campo"><label>Chassi (opcional)</label><input name="chassi" value="${esc(m.chassi)}" style="text-transform:uppercase"></div>
    <button class="btn prim cheio">Salvar moto</button>
    ${novo ? "" : `<div class="duas" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <button type="button" class="btn" data-acao="nova-os-moto" data-id="${m.id}">${ic.os}Nova OS</button>
      <button type="button" class="btn perigo" data-excluir>${ic.lixo}Excluir</button></div>`}
  </form>
  ${ordens.length ? `<div class="titulo">Histórico da moto</div><div class="lista">${ordens.map(cardOS).join("")}</div>` : ""}`);
  const f = $("#fMoto");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!f.dono.value) return toast("Selecione o dono da moto");
    const d = lerMoto(f);
    if (!d.placa && !d.modelo) return toast("Informe a placa ou o modelo");
    if (placaDuplicada(d.placa, m.id)) return toast("Essa placa já está cadastrada");
    Object.assign(m, d, { clienteId: f.dono.value, chassi: f.chassi.value.trim().toUpperCase() });
    if (novo) { m.id = uid(); m.obs = ""; db.motos.push(m); }
    save(); render(); verCliente(m.clienteId); toast("Moto salva");
  });
  f.querySelector("[data-excluir]")?.addEventListener("click", () => {
    if (ordens.length) return toast("Moto com OS não pode ser excluída");
    if (!confirm("Excluir essa moto?")) return;
    db.motos = db.motos.filter((x) => x.id !== m.id);
    save(); render(); verCliente(m.clienteId); toast("Moto excluída");
  });
}

function formPeca(id) {
  const novo = !id;
  const p = novo ? { nome: "", codigo: "", custo: 0, preco: 0, estoque: 0, minimo: 1 } : peca(id);
  abrir(`${cab(novo ? "Nova peça" : "Editar peça")}
  <form class="form" id="fPeca" autocomplete="off">
    <div class="campo"><label>Nome da peça</label><input name="nome" value="${esc(p.nome)}" placeholder="Ex: Óleo 10W30 1L" required></div>
    <div class="linha2">
      <div class="campo"><label>Preço de venda</label><div class="valor-in"><span>R$</span><input name="preco" value="${fmtNum(p.preco)}" inputmode="decimal" placeholder="0,00"></div></div>
      <div class="campo"><label>Custo (opcional)</label><div class="valor-in"><span>R$</span><input name="custo" value="${fmtNum(p.custo)}" inputmode="decimal" placeholder="0,00"></div></div>
    </div>
    <div class="linha2">
      <div class="campo"><label>Em estoque</label><input name="estoque" value="${num(p.estoque)}" inputmode="decimal"></div>
      <div class="campo"><label>Avisar quando chegar a</label><input name="minimo" value="${num(p.minimo)}" inputmode="decimal"></div>
    </div>
    <div class="campo"><label>Código (opcional)</label><input name="codigo" value="${esc(p.codigo)}"></div>
    <button class="btn prim cheio">Salvar peça</button>
    ${novo ? "" : `<button type="button" class="btn perigo cheio" data-excluir>${ic.lixo}Excluir peça</button>`}
  </form>`);
  const f = $("#fPeca");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = { nome: f.nome.value.trim(), codigo: f.codigo.value.trim(), preco: num(f.preco.value), custo: num(f.custo.value), estoque: num(f.estoque.value), minimo: num(f.minimo.value) };
    if (!d.nome) return toast("Informe o nome da peça");
    if (novo) db.pecas.push({ id: uid(), ...d }); else Object.assign(p, d);
    save(); render(); fechar(); toast("Peça salva");
  });
  f.querySelector("[data-excluir]")?.addEventListener("click", () => {
    if (!confirm(`Excluir ${p.nome}?`)) return;
    db.pecas = db.pecas.filter((x) => x.id !== p.id);
    save(); render(); fechar(); toast("Peça excluída");
  });
}

function formLanc(id, tipo) {
  const novo = !id;
  const l = novo ? { tipo, desc: "", valor: 0, data: hoje(), cat: "", pagamento: "Pix" } : db.caixa.find((x) => x.id === id);
  if (!novo && l.osId && db.ordens.some((o) => o.id === l.osId)) { formOS(l.osId); toast("Esse valor vem da OS"); return; }
  const render2 = (t) => `${cab(novo ? "Novo lançamento" : "Editar lançamento")}
  <form class="form" id="fLanc" autocomplete="off">
    <div class="tipo-toggle">
      <label><input type="radio" name="tipo" value="entrada" ${t === "entrada" ? "checked" : ""}><span class="e">${ic.up}Entrada</span></label>
      <label><input type="radio" name="tipo" value="saida" ${t === "saida" ? "checked" : ""}><span class="s">${ic.down}Saída</span></label>
    </div>
    <div class="campo"><label>Descrição</label><input name="desc" value="${esc(l.desc)}" placeholder="${t === "entrada" ? "Ex: Venda de capacete" : "Ex: Compra de pneus"}"></div>
    <div class="linha2">
      <div class="campo"><label>Valor</label><div class="valor-in"><span>R$</span><input name="valor" value="${fmtNum(l.valor)}" inputmode="decimal" placeholder="0,00"></div></div>
      <div class="campo"><label>Data</label><input name="data" type="date" value="${l.data}"></div>
    </div>
    <div class="linha2">
      <div class="campo"><label>Categoria</label><select name="cat">${opts(t === "entrada" ? CAT_ENTRADA : CAT_SAIDA, l.cat)}</select></div>
      <div class="campo"><label>Pagamento</label><select name="pagamento">${opts(PAGAMENTOS, l.pagamento, "-")}</select></div>
    </div>
    <button class="btn prim cheio">Salvar</button>
    ${novo ? "" : `<button type="button" class="btn perigo cheio" data-excluir>${ic.lixo}Excluir lançamento</button>`}
  </form>`;
  const montar = (t) => {
    abrir(render2(t));
    const f = $("#fLanc");
    $$("[name=tipo]", f).forEach((r) => r.addEventListener("change", () => { l.desc = f.desc.value; l.valor = num(f.valor.value); montar(r.value); }));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = { tipo: f.tipo.value, desc: f.desc.value.trim(), valor: num(f.valor.value), data: f.data.value || hoje(), cat: f.cat.value, pagamento: f.pagamento.value };
      if (!d.desc || !d.valor) return toast("Preencha descrição e valor");
      if (novo) db.caixa.push({ id: uid(), ...d }); else Object.assign(l, d);
      ui.mes = d.data.slice(0, 7);
      save(); render(); fechar(); toast("Lançamento salvo");
    });
    f.querySelector("[data-excluir]")?.addEventListener("click", () => {
      if (!confirm("Excluir esse lançamento?")) return;
      db.caixa = db.caixa.filter((x) => x.id !== l.id);
      save(); render(); fechar();
    });
  };
  montar(l.tipo);
}

function exportar() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `backup-willmotos-${hoje()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function importar(arquivo) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d.ordens || !d.clientes) throw 0;
      if (!confirm("Restaurar esse backup? Os dados atuais serão substituídos.")) return;
      db = { ...structuredClone(PADRAO), ...d, config: { ...PADRAO.config, ...d.config } };
      save(); render(); toast("Backup restaurado");
    } catch (e) { toast("Arquivo de backup inválido"); }
  };
  r.readAsText(arquivo);
}

const acoes = {
  fechar,
  ir: (b) => ir(b.dataset.view),
  ajustes: () => ir("ajustes"),
  filtro: (b) => { ui.filtro = b.dataset.f; render(); },
  mes: (b) => { const d = deISO(ui.mes + "-01"); d.setMonth(d.getMonth() + Number(b.dataset.d)); ui.mes = iso(d).slice(0, 7); render(); },
  "nova-os": () => formOS(),
  "nova-os-cliente": (b) => { const ms = db.motos.filter((m) => m.clienteId === b.dataset.id); formOS(null, { clienteId: b.dataset.id, motoId: ms.length === 1 ? ms[0].id : "" }); },
  "nova-os-moto": (b) => { const m = moto(b.dataset.id); formOS(null, { clienteId: m.clienteId, motoId: m.id }); },
  "ver-os": (b) => formOS(b.dataset.id),
  "novo-cliente": () => formCliente(),
  "ver-cliente": (b) => verCliente(b.dataset.id),
  "editar-cliente": (b) => formCliente(b.dataset.id),
  "nova-moto": (b) => formMoto(null, b.dataset.id),
  "ver-moto": (b) => formMoto(b.dataset.id),
  "nova-peca": () => formPeca(),
  "ver-peca": (b) => formPeca(b.dataset.id),
  "nova-ent": () => formLanc(null, "entrada"),
  "nova-sai": () => formLanc(null, "saida"),
  "ver-lanc": (b) => formLanc(b.dataset.id),
  relatorio: () => relatorioMes(ui.mes),
  exportar,
  importar: () => $("#arquivo-backup").click()
};

document.addEventListener("click", (e) => {
  const nav = e.target.closest(".nav button");
  if (nav) return ir(nav.dataset.view);
  const b = e.target.closest("[data-acao]");
  if (b && acoes[b.dataset.acao]) { e.preventDefault(); acoes[b.dataset.acao](b); }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "busca" && FILTRO_LISTA[ui.view]) {
    ui.busca = e.target.value;
    $("#lista").innerHTML = FILTRO_LISTA[ui.view]();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "formConfig") return;
  e.preventDefault();
  const f = e.target;
  Object.assign(db.config, {
    nome: f.nome.value.trim() || "Will Motos", slogan: f.slogan.value.trim(), telefone: f.telefone.value.trim(),
    instagram: f.instagram.value.trim(), endereco: f.endereco.value.trim(), cnpj: f.cnpj.value.trim(),
    garantia: num(f.garantia.value), termo: f.termo.value.trim()
  });
  save(); toast("Dados salvos");
});
$("#fab").addEventListener("click", () => {
  if (ui.view === "clientes") return formCliente();
  if (ui.view === "estoque") return formPeca();
  if (ui.view === "caixa") return formLanc(null, "entrada");
  if (ui.view === "ordens") return formOS();
  menuAdicionar();
});
$("#arquivo-backup").addEventListener("change", (e) => { if (e.target.files[0]) importar(e.target.files[0]); e.target.value = ""; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });

render();
setTimeout(() => $("#carregando").classList.add("saindo"), sessionStorage.getItem("wm-in") ? 0 : 1700);
sessionStorage.setItem("wm-in", "1");

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
