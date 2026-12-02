(function () {
  "use strict";
  var H = DB.helpers, D = DB.data;
  var V = window.VIEWS = window.VIEWS || {};

  function head(title, sub, actions) {
    return '<div class="view-head" data-anim><div><h1>' + UI.esc(title) + "</h1>"
      + (sub ? "<p>" + sub + "</p>" : "") + "</div>"
      + (actions ? '<div class="view-head__actions">' + actions + "</div>" : "") + "</div>";
  }

  V["visao-geral"] = function () {
    var k = H.kpis();
    var rec = H.receitaMensal(8);
    var pend = H.pendencias();
    var ativos = H.alunosAtivos();

    var sparkAlunos = rec.map(function (r, i) { return k.alunos - (rec.length - i) * 2 + (i % 3); });
    var sparkMrr = rec.map(function (r) { return r.previsto; });

    var funil = [
      { label: "Venda ganha no Kommo", v: 38, color: "var(--info)" },
      { label: "Contrato gerado", v: 35, color: "var(--brand)" },
      { label: "Enviado ao Autentique", v: 33, color: "var(--brand-2)" },
      { label: "Assinado", v: 29, color: "var(--cherish-green)" },
      { label: "Cobranças no Asaas", v: 29, color: "var(--cherish-green)" },
      { label: "Primeira aula agendada", v: 27, color: "var(--accent)" }
    ];

    var fontes = ["kommo", "asaas", "autentique"].map(function (f) {
      var evs = D.integration_events.filter(function (e) { return e.fonte === f; });
      var err = evs.filter(function (e) { return e.status === "erro"; }).length;
      var ok = evs.length ? Math.round((evs.length - err) / evs.length * 100) : 100;
      return { fonte: f, total: evs.length, erros: err, ok: ok };
    });

    var dores = [
      { n: 1, sev: "critico", t: "Pessoa e contratação misturadas", s: "Cadastros duplicados, histórico perdido ao trocar turma", etapa: "Etapa 1" },
      { n: 2, sev: "alto", t: "Matrícula fragmentada", s: "Contrato, assinatura e cobrança conferidos em 3 a 4 ferramentas", etapa: "Etapa 2" },
      { n: 3, sev: "alto", t: "Dois relógios do contrato", s: "Fim pedagógico não bate com o fim financeiro", etapa: "Etapas 2 e 3" },
      { n: 4, sev: "alto", t: "Registro de aulas manual", s: "Aulas previstas não são geradas; folha calculada à mão", etapa: "Etapa 3" },
      { n: 5, sev: "alto", t: "Financeiro manual", s: "Asaas sem conciliação automática; sem DRE", etapa: "Etapa 4" },
      { n: 6, sev: "medio", t: "SA sem gatilhos", s: "Boas-vindas e quinzenais dependem de memória", etapa: "Etapa 5" },
      { n: 7, sev: "medio", t: "Indicadores reconstruídos à mão", s: "Churn, ticket e ocupação remontados todo mês", etapa: "Etapa 5" }
    ];

    var node = UI.el('<div class="stack">'
      + head("Visão geral", 'Núcleo de dados do <span class="marker-hl">Be You OS<i></i></span> — pessoas, contratos, aulas e dinheiro em um lugar só.',
        '<button class="btn btn--primary" data-act="simular" data-magnetic>' + UI.icon("bolt") + " Simular venda ganha</button>"
        + '<button class="btn" data-act="exportar">' + UI.icon("download") + " Exportar CSV</button>")

      + '<div class="grid g-4" data-anim>'
      + UI.kpiCard({ label: "Alunos ativos", value: k.alunos, icon: "users", tone: "brand", spark: sparkAlunos, foot: UI.trend(4.8) + "<span>vs. mês anterior</span>" })
      + UI.kpiCard({ label: "Receita recorrente", value: k.mrr, prefix: "R$ ", icon: "wallet", tone: "ok", spark: sparkMrr, foot: UI.trend(6.2) + "<span>" + k.contratos + " contratos</span>" })
      + UI.kpiCard({ label: "Inadimplência", value: k.inadimplencia * 100, suffix: "%", dec: 1, icon: "alert", tone: "danger", foot: '<span>' + k.atrasadas + " parcelas atrasadas</span>" })
      + UI.kpiCard({ label: "Ocupação das turmas", value: k.ocupacao * 100, suffix: "%", dec: 0, icon: "school", tone: "info", foot: "<span>" + k.vagas + " vagas livres</span>" })
      + "</div>"

      + '<div class="grid g-2-1" data-anim>'
      + '<div class="card" data-reveal><div class="card__head"><h3>Previsto x recebido</h3>'
      + '<span class="legend" style="margin-left:auto"><span><i style="background:var(--brand)"></i>Previsto</span><span><i style="background:var(--ok)"></i>Recebido</span></span></div>'
      + '<div id="chart-receita"></div></div>'

      + '<div class="card" data-reveal><div class="card__head"><h3>Funil da matrícula</h3></div>'
      + UI.barChart(funil.map(function (f) { return { label: f.label, v: f.v, text: f.v, color: f.color }; }), { labelW: "148px", valW: "30px" })
      + '<p style="margin:14px 0 0;font-size:12.5px;color:var(--ink-3)">Queda de 38 para 27 em novembro. 6 contratos travados sem assinatura.</p></div>'
      + "</div>"

      + '<div class="grid g-3" data-anim>'
      + '<div class="card" data-reveal><div class="card__head"><h3>Pendências do dia</h3>'
      + '<span class="chip chip--danger">' + pend.length + "</span></div>"
      + '<div id="pend-list" class="stack" style="gap:8px"></div>'
      + '<button class="btn btn--ghost btn--sm" style="margin-top:12px" data-act="ver-pend">Ver painel completo ' + UI.icon("chevronR") + "</button></div>"

      + '<div class="card" data-reveal><div class="card__head"><h3>Saúde das integrações</h3></div>'
      + fontes.map(function (f) {
        return '<div style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:11px 0;border-bottom:1px dashed var(--line)">'
          + '<div><b style="text-transform:capitalize;font-weight:640">' + f.fonte + "</b>"
          + '<div style="font-size:12px;color:var(--ink-3)">' + f.total + " eventos · " + f.erros + " com erro</div></div>"
          + UI.ring(f.ok, 46, 6, f.erros > 2 ? "var(--danger)" : "var(--ok)", '<b style="font-size:11.5px">' + f.ok + "%</b>")
          + "</div>";
      }).join("")
      + '<div class="chip chip--info" style="margin-top:12px">' + UI.icon("shield") + " Idempotência ativa em todos os webhooks</div></div>"

      + '<div class="card" data-reveal><div class="card__head"><h3>Atividade recente</h3>'
      + '<button class="btn btn--ghost btn--sm" data-act="audit">' + UI.icon("history") + " audit_log</button></div>"
      + '<div class="timeline">' + D.audit_log.slice(0, 6).map(function (a) {
        return '<div class="timeline__item"><div style="font-weight:600;font-size:13.5px">' + UI.esc(a.descricao) + "</div>"
          + '<div class="timeline__when">' + UI.esc(a.autor) + " · " + UI.quando(a.quando) + ' · <code style="font-family:var(--font-mono);font-size:11px">' + a.tabela + "</code></div></div>";
      }).join("") + "</div></div>"
      + "</div>"

      + '<div class="card" data-anim data-reveal><div class="card__head"><h3>As sete dores do diagnóstico</h3>'
      + '<span class="chip chip--brand">Etapa atual: ' + D.etapa_atual + "</span></div>"
      + '<div class="grid g-2" style="gap:0 var(--gutter)">' + dores.map(function (d2) {
        return '<div class="pain sev-' + d2.sev + '"><div class="pain__n">' + d2.n + "</div><div>"
          + "<b>" + UI.esc(d2.t) + "</b>"
          + '<div style="font-size:12.5px;color:var(--ink-3);margin-top:2px">' + UI.esc(d2.s) + "</div>"
          + '<span class="chip" style="margin-top:7px">' + d2.etapa + "</span></div></div>";
      }).join("") + "</div></div>"
      + "</div>");

    var labels = rec.map(function (r) { return r.label; });
    var series = [
      { name: "Previsto", data: rec.map(function (r) { return r.previsto; }), color: "var(--brand)" },
      { name: "Recebido", data: rec.map(function (r) { return r.recebido; }), color: "var(--ok)", fill: 0.18 }
    ];
    var cw = node.querySelector("#chart-receita");
    cw.innerHTML = UI.areaChart(series, { labels: labels, height: 236 });
    UI.wireChart(cw.querySelector(".chart-wrap"), series, labels, function (v) { return UI.money(v); });

    var pl = node.querySelector("#pend-list");
    pend.slice(0, 5).forEach(function (p) {
      var row = UI.el('<button class="mini-card" style="display:grid;grid-template-columns:auto 1fr auto;gap:11px;align-items:center;text-align:left;width:100%">'
        + '<span class="chip chip--' + p.cor + ' chip--dot"></span>'
        + "<span><b style=\"font-weight:620;font-size:13.5px\">" + UI.esc(p.titulo) + "</b>"
        + '<span style="display:block;font-size:12px;color:var(--ink-3)">' + UI.esc(H.nome(p.pessoa)) + "</span></span>"
        + '<span style="color:var(--ink-3)">' + UI.icon("chevronR") + "</span></button>");
      row.addEventListener("click", function () { App.go("pessoas", { q: H.nome(p.pessoa) }); });
      pl.appendChild(row);
    });

    node.querySelector('[data-act="simular"]').addEventListener("click", function () { App.go("matricula", { auto: 1 }); });
    node.querySelector('[data-act="ver-pend"]').addEventListener("click", function () { App.go("contratos", { tab: "pendencias" }); });
    node.querySelector('[data-act="audit"]').addEventListener("click", function () { App.auditDrawer(); });
    node.querySelector('[data-act="exportar"]').addEventListener("click", function () {
      MO.toast("CSV de pessoas, contratos e financeiro gerado", "ok");
      H.logar("export", "select", "Exportou CSV completo");
    });
    return node;
  };

  V["pessoas"] = function (params) {
    var state = { papel: "todos", q: (params && params.q) || "", modalidade: "todas", situacao: "ativos" };

    var node = UI.el('<div class="stack">'
      + head("Pessoas", "Uma pessoa, um registro, para sempre. Papéis convivem no mesmo cadastro — a mãe que estuda e paga pelos filhos é <b>uma</b> linha.",
        '<button class="btn" data-act="dup">' + UI.icon("merge") + ' Duplicidades <span class="chip chip--warn" style="margin-left:4px">' + D.duplicatas.filter(function (d) { return d.status === "pendente"; }).length + "</span></button>"
        + '<button class="btn btn--primary" data-magnetic>' + UI.icon("plus") + " Nova pessoa</button>")
      + '<div class="card" data-anim style="padding:14px 16px">'
      + '<div class="row" style="gap:12px">'
      + '<div style="position:relative;flex:1;min-width:220px">'
      + '<span style="position:absolute;left:12px;top:11px;color:var(--ink-3)">' + UI.icon("search", 17) + "</span>"
      + '<input class="input" id="q" placeholder="Buscar por nome, e-mail, CPF ou telefone" style="padding-left:38px" value="' + UI.esc(state.q) + '">'
      + "</div>"
      + '<span id="seg-papel"></span>'
      + '<select class="select" id="mod" style="width:auto;min-width:150px"><option value="todas">Todas modalidades</option>'
      + ["In Company", "Particular", "Grupo", "Kids", "Conversação"].map(function (m) { return '<option>' + m + "</option>"; }).join("") + "</select>"
      + '<span id="seg-sit"></span>'
      + '<span style="margin-left:auto;font-size:13px;color:var(--ink-3)" id="count"></span>'
      + "</div></div>"
      + '<div id="lista" data-anim></div></div>');

    node.querySelector("#seg-papel").appendChild(UI.segmented([
      { v: "todos", label: "Todos" }, { v: "aluno", label: "Alunos" },
      { v: "responsavel", label: "Responsáveis" }, { v: "pagador", label: "Pagadores" }, { v: "teacher", label: "Teachers" }
    ], 0, function (v) { state.papel = v; render(); }));

    node.querySelector("#seg-sit").appendChild(UI.segmented([
      { v: "ativos", label: "Ativos" }, { v: "todos", label: "Todos" }
    ], 0, function (v) { state.situacao = v; render(); }));

    var lista = node.querySelector("#lista");
    var qEl = node.querySelector("#q");
    var timer;
    qEl.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () { state.q = qEl.value; render(); }, 160);
    });
    node.querySelector("#mod").addEventListener("change", function () { state.modalidade = this.value; render(); });
    node.querySelector('[data-act="dup"]').addEventListener("click", function () { App.go("duplicidades"); });

    function render() {
      var q = state.q.toLowerCase().trim();
      var rows = D.pessoas.filter(function (p) {
        if (state.papel !== "todos" && !H.temPapel(p.id, state.papel)) return false;
        if (state.situacao === "ativos") {
          var any = H.papeisDe(p.id).some(function (x) { return x.ativo; });
          if (!any) return false;
        }
        if (state.modalidade !== "todas") {
          var cs = H.contratosDe(p.id);
          var ok = cs.some(function (c) { var t = H.turma(c.turma_id); return t && t.modalidade === state.modalidade; });
          if (!ok) return false;
        }
        if (q) {
          var hay = (p.nome + " " + p.email + " " + p.cpf + " " + p.telefone).toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });

      node.querySelector("#count").textContent = rows.length + " de " + D.pessoas.length + " cadastros";

      if (!rows.length) {
        lista.innerHTML = '<div class="card">' + UI.emptyState("Nenhuma pessoa encontrada com esses filtros", "search") + "</div>";
        return;
      }

      var cols = [
        { key: "nome", label: "Pessoa" },
        { key: "papeis", label: "Papéis" },
        { key: "turma", label: "Turma atual" },
        { key: "contrato", label: "Contrato" },
        { key: "saldo", label: "Saldo de aulas", w: "170px" },
        { key: "origem", label: "Origem" }
      ];

      var data = rows.slice(0, 60).map(function (p) {
        var cs = H.contratosDe(p.id).filter(function (c) { return ["ativo", "renovado"].indexOf(c.status) >= 0; });
        var c = cs[0];
        var t = c ? H.turma(c.turma_id) : null;
        var s = c ? H.saldoAulas(c.id) : null;
        var ps = H.papeisDe(p.id);
        return {
          _id: p.id,
          nome: UI.personCell(p.id, p.email),
          papeis: ps.map(function (x) {
            var lbl = { aluno: "Aluno", responsavel: "Responsável", pagador: "Pagador", teacher: "Teacher", colaborador: "Colaborador" }[x.papel];
            var cls = { aluno: "brand", responsavel: "accent", pagador: "ok", teacher: "info", colaborador: "" }[x.papel];
            return '<span class="chip ' + (cls ? "chip--" + cls : "") + '" style="opacity:' + (x.ativo ? 1 : 0.45) + '">' + lbl + "</span>";
          }).join(" ") || '<span class="chip">Sem papel</span>',
          turma: t ? '<span style="font-size:13px">' + UI.esc(t.nome) + "</span>" : "—",
          contrato: c ? UI.statusChip(c.status) + ' <span style="font-size:12px;color:var(--ink-3)">' + c.pacote + " enc.</span>" : "—",
          saldo: s ? '<span class="bar" style="display:block"><i data-grow="' + s.pct + '"></i></span>'
            + '<span style="font-size:11.5px;color:var(--ink-3)">' + s.feitos + "/" + s.total + " · restam " + s.restam + "</span>" : "—",
          origem: p.origem === "notion_legado"
            ? '<span class="chip" title="' + UI.esc(p.notion_page_id || "") + '">Notion legado</span>'
            : '<span class="chip chip--info">' + UI.esc(p.origem) + "</span>"
        };
      });

      lista.innerHTML = "";
      lista.appendChild(UI.table(cols, data, {
        maxHeight: "none",
        click: function (pid) { App.go("ficha-360", { id: pid }); }
      }));
      MO.hydrate(lista);
    }

    requestAnimationFrame(render);
    return node;
  };

  V["ficha-360"] = function (params) {
    var pid = (params && params.id) || H.alunosAtivos()[0].id;
    var p = H.pessoa(pid);
    if (!p) return UI.el('<div class="card">' + UI.emptyState("Pessoa não encontrada") + "</div>");

    var papeis = H.papeisDe(pid);
    var contratos = H.contratosDe(pid);
    var ativo = contratos.filter(function (c) { return ["ativo", "renovado"].indexOf(c.status) >= 0; })[0];
    var deps = D.responsabilidades.filter(function (r) { return r.responsavel_id === pid; });
    var resps = D.responsabilidades.filter(function (r) { return r.dependente_id === pid; });
    var freq = H.frequencia(pid, 52);
    var risco = H.riscoChurn(pid);
    var saldo = ativo ? H.saldoAulas(ativo.id) : null;
    var rel = ativo ? H.relogios(ativo.id) : null;
    var acomp = D.acompanhamentos.filter(function (a) { return a.pessoa_id === pid; }).sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    var obs = ativo ? D.obrigacoes_financeiras.filter(function (o) { return o.contrato_id === ativo.id; }) : [];

    var linha = [];
    contratos.forEach(function (c) {
      D.contrato_eventos.filter(function (e) { return e.contrato_id === c.id; }).forEach(function (e) {
        linha.push({ data: e.data, titulo: { criado: "Contrato criado", trancamento: "Contrato trancado", cancelamento: "Contrato cancelado", renovacao: "Contrato renovado" }[e.tipo] || e.tipo, nota: e.nota, autor: e.autor });
      });
    });
    acomp.forEach(function (a) { linha.push({ data: a.data, titulo: "Acompanhamento · " + a.tipo.replace(/_/g, " "), nota: a.nota, autor: a.autor }); });
    linha.push({ data: p.criado_em, titulo: "Cadastro criado", nota: "Origem: " + p.origem, autor: "Migração" });
    linha.sort(function (a, b) { return a.data < b.data ? 1 : -1; });

    var papelLbl = { aluno: ["Aluno", "brand"], responsavel: ["Responsável legal", "accent"], pagador: ["Pagador", "ok"], teacher: ["Teacher", "info"], colaborador: ["Colaborador", ""] };

    var node = UI.el('<div class="stack">'
      + '<button class="btn btn--ghost btn--sm" data-anim data-act="voltar" style="justify-self:start;width:max-content">' + UI.icon("chevronL") + " Voltar para pessoas</button>"

      + '<div class="card" data-anim style="display:grid;grid-template-columns:auto 1fr auto;gap:22px;align-items:center">'
      + UI.avatar(p.nome, "avatar--lg")
      + "<div><h1 style=\"font-size:clamp(24px,3vw,34px)\">" + UI.esc(p.nome) + "</h1>"
      + '<div class="row" style="margin-top:9px">'
      + papeis.map(function (x) {
        var l = papelLbl[x.papel] || [x.papel, ""];
        return '<span class="chip ' + (l[1] ? "chip--" + l[1] : "") + '" style="opacity:' + (x.ativo ? 1 : .45) + '">' + l[0] + (x.ativo ? "" : " (inativo)") + "</span>";
      }).join("")
      + '<span class="chip">' + UI.icon("idcard") + " " + (p.cpf || "CPF não informado") + "</span>"
      + '<span class="chip">' + UI.icon("mail") + " " + UI.esc(p.email) + "</span>"
      + '<span class="chip">' + UI.icon("phone") + " " + UI.esc(p.telefone) + "</span>"
      + '<span class="chip">' + UI.icon("cake") + " " + UI.dataBr(p.nascimento) + "</span>"
      + "</div></div>"
      + '<div style="text-align:center">' + UI.ring(100 - risco.score, 92, 9, risco.nivel === "alto" ? "var(--danger)" : risco.nivel === "medio" ? "var(--warn)" : "var(--ok)",
        '<b style="font-size:19px" class="num">' + (100 - risco.score) + '</b><span style="font-size:10px;color:var(--ink-3);display:block">saúde</span>')
      + '<div style="margin-top:8px">' + UI.statusChip(risco.nivel) + "</div></div></div>"

      + '<div class="grid g-2-1" data-anim>'
      + '<div class="stack">'

      + (ativo ? '<div class="card"><div class="card__head"><h3>Os dois relógios do contrato</h3>'
        + '<span class="chip chip--brand" style="margin-left:auto">' + UI.esc(ativo.id) + "</span></div>"
        + '<div class="clocks">'
        + '<div class="clock-row"><b>Pedagógico</b><span class="clock-bar ped"><i data-grow="' + rel.pedagogico + '" data-delay=".25"></i></span><span class="num" style="font-size:12.5px;color:var(--ink-3)">' + rel.encontros + "/" + rel.encontrosTotal + " enc.</span></div>"
        + '<div class="clock-row"><b>Financeiro</b><span class="clock-bar fin"><i data-grow="' + rel.financeiro + '" data-delay=".35"></i></span><span class="num" style="font-size:12.5px;color:var(--ink-3)">' + rel.parcelas + "/" + rel.parcelasTotal + " parc.</span></div>"
        + "</div>"
        + (Math.abs(rel.gap) >= 8
          ? '<div class="clock-gap" style="margin-top:12px">' + UI.icon("alert", 14) + " Divergência de " + Math.abs(rel.gap) + " pontos: o aluno está "
          + (rel.gap > 0 ? "consumindo aulas mais rápido do que paga" : "pagando adiantado em relação às aulas feitas") + ". Renovação deve ser antecipada.</div>"
          : '<div class="chip chip--ok" style="margin-top:12px">' + UI.icon("check", 13) + " Relógios alinhados</div>")
        + "</div>" : "")

      + '<div class="card"><div class="card__head"><h3>Frequência</h3>'
      + '<span class="legend" style="margin-left:auto"><span><i style="background:var(--brand)"></i>Presente</span><span><i style="background:var(--danger-soft);box-shadow:inset 0 0 0 1.5px var(--danger)"></i>Falta</span><span><i style="background:color-mix(in srgb,var(--brand) 55%,var(--surface-2))"></i>Justificada</span></span></div>'
      + '<div class="heat">' + freq.map(function (f) {
        return '<i data-l="' + (f.presenca === "p" ? 3 : f.presenca === "j" ? 2 : "x") + '" title="' + UI.dataBr(f.data) + '"></i>';
      }).join("") + (freq.length ? "" : "") + "</div>"
      + '<div class="row" style="margin-top:14px;gap:20px">'
      + '<div><div class="eyebrow">Presença</div><b class="num" style="font-size:20px">' + (freq.length ? Math.round(freq.filter(function (f) { return f.presenca === "p"; }).length / freq.length * 100) : 0) + "%</b></div>"
      + '<div><div class="eyebrow">Aulas no histórico</div><b class="num" style="font-size:20px">' + freq.length + "</b></div>"
      + '<div><div class="eyebrow">Faltas</div><b class="num" style="font-size:20px">' + freq.filter(function (f) { return f.presenca === "f"; }).length + "</b></div>"
      + "</div></div>"

      + '<div class="card"><div class="card__head"><h3>Contratos e ciclos</h3></div><div id="ctr"></div></div>'

      + '<div class="card"><div class="card__head"><h3>Linha do tempo</h3></div>'
      + '<div class="timeline">' + linha.slice(0, 10).map(function (l) {
        return '<div class="timeline__item"><b style="font-size:13.5px;font-weight:640">' + UI.esc(l.titulo) + "</b>"
          + '<div style="font-size:13px;color:var(--ink-2);margin-top:2px">' + UI.esc(l.nota) + "</div>"
          + '<div class="timeline__when">' + UI.dataBr(l.data) + " · " + UI.esc(l.autor) + "</div></div>";
      }).join("") + "</div></div>"

      + "</div>"

      + '<div class="stack">'
      + (saldo ? '<div class="card" style="text-align:center"><div class="card__head" style="justify-content:center"><h3>Saldo de aulas</h3></div>'
        + UI.ring(saldo.pct, 150, 13, "var(--brand)", '<b class="num" style="font-size:34px;font-family:var(--font-display)">' + saldo.restam + '</b><span style="font-size:11px;color:var(--ink-3);display:block">restantes</span>')
        + '<p style="margin:14px 0 0;font-size:13px;color:var(--ink-3)">' + saldo.feitos + " de " + saldo.total + " encontros realizados</p>"
        + '<div class="chip chip--info" style="margin-top:10px">Pacote ' + ativo.pacote + " · " + ativo.parcelas + "x " + UI.money(ativo.valor_parcela) + "</div></div>" : "")

      + '<div class="card"><div class="card__head"><h3>Risco de churn</h3></div>'
      + '<div style="font-family:var(--font-display);font-size:42px;line-height:1" class="num" data-count="' + risco.score + '" data-suffix="">0</div>'
      + '<div style="font-size:12.5px;color:var(--ink-3);margin-bottom:12px">score de risco</div>'
      + risco.motivos.map(function (m) { return '<div class="chip chip--' + (risco.nivel === "alto" ? "danger" : risco.nivel === "medio" ? "warn" : "ok") + '" style="margin:0 6px 6px 0">' + UI.esc(m) + "</div>"; }).join("")
      + '<button class="btn btn--sm" style="margin-top:10px;width:100%" data-act="sa">' + UI.icon("heart") + " Abrir ação no Kommo</button></div>"

      + ((deps.length || resps.length) ? '<div class="card"><div class="card__head"><h3>Rede de responsabilidade</h3></div>'
        + (resps.length ? '<div class="eyebrow" style="margin-bottom:8px">Responsáveis por esta pessoa</div>' + resps.map(function (r) {
          return '<button class="mini-card" data-go="' + r.responsavel_id + '" style="display:flex;gap:10px;align-items:center;width:100%;margin-bottom:8px;text-align:left">'
            + UI.avatar(H.nome(r.responsavel_id), "avatar--sm") + "<b style=\"font-weight:600;font-size:13.5px\">" + UI.esc(H.nome(r.responsavel_id)) + "</b></button>";
        }).join("") : "")
        + (deps.length ? '<div class="eyebrow" style="margin:12px 0 8px">Depende desta pessoa</div>' + deps.map(function (r) {
          return '<button class="mini-card" data-go="' + r.dependente_id + '" style="display:flex;gap:10px;align-items:center;width:100%;margin-bottom:8px;text-align:left">'
            + UI.avatar(H.nome(r.dependente_id), "avatar--sm") + "<b style=\"font-weight:600;font-size:13.5px\">" + UI.esc(H.nome(r.dependente_id)) + "</b></button>";
        }).join("") : "") + "</div>" : "")

      + (obs.length ? '<div class="card"><div class="card__head"><h3>Financeiro do contrato</h3></div>'
        + obs.map(function (o) {
          var cob = D.cobrancas.find(function (c) { return c.obrigacao_id === o.id; });
          return '<div class="stat-line"><span>' + o.parcela + "/" + o.de + ' <span style="color:var(--ink-3);font-size:12px">· venc. ' + UI.dataCurta(o.vencimento) + (cob ? " · " + cob.metodo : "") + "</span></span>"
            + "<span>" + UI.statusChip(o.status) + ' <b class="num" style="margin-left:6px">' + UI.money(o.valor) + "</b></span></div>";
        }).join("") + "</div>" : "")
      + "</div></div></div>");

    var ctr = node.querySelector("#ctr");
    if (contratos.length) {
      ctr.appendChild(UI.table([
        { key: "id", label: "Contrato" }, { key: "pacote", label: "Pacote" }, { key: "turma", label: "Turma" },
        { key: "periodo", label: "Período" }, { key: "valor", label: "Valor", align: "right" }, { key: "st", label: "Situação" }
      ], contratos.map(function (c) {
        var t = H.turma(c.turma_id);
        return {
          _id: c.id,
          id: '<code style="font-family:var(--font-mono);font-size:12px">' + c.id + "</code>",
          pacote: c.pacote + " encontros",
          turma: t ? UI.esc(t.nome) : "—",
          periodo: UI.dataCurta(c.inicio) + " → " + UI.dataCurta(c.fim_previsto),
          valor: '<b class="num">' + UI.money(c.valor_total) + "</b>",
          st: UI.statusChip(c.status) + (c.assinatura === "pendente" ? ' <span class="chip chip--warn">Sem assinatura</span>' : "")
        };
      }), { click: function (cid) { App.go("contratos", { id: cid }); } }));
    } else ctr.innerHTML = UI.emptyState("Sem contratos registrados", "file");

    node.querySelector('[data-act="voltar"]').addEventListener("click", function () { App.go("pessoas"); });
    node.querySelector('[data-act="sa"]').addEventListener("click", function () {
      MO.toast("Tarefa criada no Kommo para o time de SA", "info");
      H.logar("acompanhamentos", "insert", "Criou tarefa de SA no Kommo", null, pid);
    });
    node.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () { App.go("ficha-360", { id: b.dataset.go }); });
    });
    return node;
  };

  V["duplicidades"] = function () {
    var node = UI.el('<div class="stack">'
      + head("Revisão de duplicidades",
        "Script de migração deduplicou por CPF, e-mail e telefone. Os casos ambíguos param aqui para decisão humana — nada é mesclado automaticamente.",
        '<button class="btn" data-act="rodar">' + UI.icon("refresh") + " Rodar varredura</button>")
      + '<div class="grid g-4" data-anim>'
      + UI.kpiCard({ label: "Registros no Notion", value: 1284, icon: "database", tone: "info" })
      + UI.kpiCard({ label: "Importados", value: D.pessoas.length, icon: "users", tone: "ok" })
      + UI.kpiCard({ label: "Mesclados automaticamente", value: 37, icon: "merge", tone: "brand" })
      + UI.kpiCard({ label: "Aguardando decisão", value: D.duplicatas.filter(function (d) { return d.status === "pendente"; }).length, icon: "alert", tone: "warn" })
      + "</div>"
      + '<div id="fila" class="stack" data-anim></div></div>');

    var fila = node.querySelector("#fila");

    function render() {
      fila.innerHTML = "";
      var pend = D.duplicatas.filter(function (d) { return d.status === "pendente"; });
      if (!pend.length) {
        var done = UI.el('<div class="card">' + UI.emptyState("Fila zerada. Contagem de alunos ativos bate com o Notion.", "checkCircle") + "</div>");
        fila.appendChild(done);
        MO.pop(done);
        return;
      }
      pend.forEach(function (d, idx) {
        var a = H.pessoa(d.a_id), b = H.pessoa(d.b_id);
        if (!a || !b) return;
        function field(k, label, pa, pb) {
          var same = String(pa[k] || "").toLowerCase() === String(pb[k] || "").toLowerCase();
          return { label: label, a: pa[k] || "—", b: pb[k] || "—", same: same };
        }
        var fs = [field("nome", "Nome", a, b), field("cpf", "CPF", a, b), field("email", "E-mail", a, b),
          field("telefone", "Telefone", a, b), field("nascimento", "Nascimento", a, b)];

        function card(p, fsKey, cls) {
          return '<div class="dup-card ' + cls + '"><div class="row"><span class="chip ' + (fsKey === "a" ? "chip--ok" : "chip--warn") + '">'
            + (fsKey === "a" ? "Registro principal" : "Candidato a merge") + "</span>"
            + '<span class="chip" style="margin-left:auto">' + UI.esc(p.origem) + "</span></div>"
            + '<div class="row" style="margin-top:12px">' + UI.avatar(p.nome) + "<b>" + UI.esc(p.nome) + "</b></div>"
            + "<dl>" + fs.map(function (f) {
              var v = f[fsKey];
              return "<dt>" + f.label + "</dt><dd>" + (f.same && fsKey === "b" ? "<mark>" + UI.esc(v) + "</mark>" : UI.esc(v)) + "</dd>";
            }).join("") + "</dl>"
            + '<div style="margin-top:12px;font-size:11.5px;font-family:var(--font-mono);color:var(--ink-3)">' + UI.esc(p.notion_page_id || p.id) + "</div></div>";
        }

        var el2 = UI.el('<div class="card" data-dup="' + d.id + '">'
          + '<div class="card__head"><h3>Par ' + (idx + 1) + "</h3>"
          + '<span class="chip chip--warn">' + UI.esc(d.motivo) + "</span>"
          + '<span style="margin-left:auto" class="chip chip--brand">' + H.contratosDe(d.a_id).length + " contrato(s) no principal</span></div>"
          + '<div class="dup-pair">' + card(a, "a", "dup-a")
          + '<div class="dup-merge"><div class="dup-score">' + d.score + "%</div></div>"
          + card(b, "b", "dup-b") + "</div>"
          + '<div class="row" style="margin-top:16px;justify-content:flex-end">'
          + '<button class="btn" data-act="diferentes">' + UI.icon("x") + " São pessoas diferentes</button>"
          + '<button class="btn btn--primary" data-act="merge">' + UI.icon("merge") + " Mesclar mantendo histórico</button></div></div>");

        el2.querySelector('[data-act="merge"]').addEventListener("click", function () {
          var ca = el2.querySelector(".dup-a"), cb = el2.querySelector(".dup-b"), sc = el2.querySelector(".dup-merge");
          var tl = MO.g.timeline();
          tl.to(cb, { x: -40, opacity: 0.4, scale: 0.94, duration: 0.5, ease: "power3.inOut" })
            .to(ca, { x: 20, duration: 0.5, ease: "power3.inOut" }, "<")
            .to(sc.firstElementChild, { scale: 1.3, backgroundColor: "var(--ok-soft)", color: "var(--ok)", duration: 0.3 }, "<")
            .call(function () { MO.pulse(sc.firstElementChild); })
            .to(el2, { opacity: 0, y: -16, height: 0, marginBottom: -30, duration: 0.45, ease: "power3.in" }, "+=0.15")
            .call(function () {
              d.status = "mesclado";
              var bp = D.pessoas.findIndex(function (x) { return x.id === d.b_id; });
              if (bp >= 0) D.pessoas.splice(bp, 1);
              D.pessoa_papeis = D.pessoa_papeis.filter(function (x) { return x.pessoa_id !== d.b_id; });
              H.logar("pessoas", "merge", "Mesclou " + d.b_id + " em " + d.a_id, null, d.a_id);
              DB.save();
              MO.toast("Cadastros mesclados. Histórico preservado em audit_log.", "ok");
              App.refreshBadges();
              render();
            });
        });

        el2.querySelector('[data-act="diferentes"]').addEventListener("click", function () {
          MO.shake(el2);
          setTimeout(function () {
            MO.g.to(el2, {
              opacity: 0, y: -16, height: 0, marginBottom: -30, duration: 0.45, ease: "power3.in",
              onComplete: function () {
                d.status = "distintos";
                H.logar("pessoas", "update", "Marcou par como pessoas distintas", null, d.a_id);
                DB.save();
                MO.toast("Par marcado como pessoas distintas", "info");
                App.refreshBadges();
                render();
              }
            });
          }, 280);
        });

        fila.appendChild(el2);
      });
      MO.hydrate(fila);
      MO.enter(fila);
    }

    node.querySelector('[data-act="rodar"]').addEventListener("click", function () {
      MO.toast("Varredura concluída: 0 novos candidatos acima de 60%", "info");
    });

    requestAnimationFrame(render);
    return node;
  };
})();
