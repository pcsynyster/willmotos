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

function relatorioMes(mes) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const lanc = db.caixa.filter((l) => l.data.startsWith(mes)).sort((a, b) => a.data.localeCompare(b.data));
  const ent = lanc.filter((l) => l.tipo === "entrada").reduce((s, l) => s + l.valor, 0);
  const sai = lanc.filter((l) => l.tipo === "saida").reduce((s, l) => s + l.valor, 0);
  const osMes = db.ordens.filter((o) => (o.entrada || "").startsWith(mes) && o.status !== "cancelado");
  let y = pdfCabecalho(doc, "RELATÓRIO DO MÊS", mesNome(mes).replace(/^./, (s) => s.toUpperCase()));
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
  doc.save(`Relatorio-${mes}.pdf`);
  toast("Relatório gerado");
}

