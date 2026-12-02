(function () {
  "use strict";
  var H = DB.helpers, D = DB.data;
  var V = window.VIEWS;

  function head(title, sub, actions) {
    return '<div class="view-head" data-anim><div><h1>' + UI.esc(title) + "</h1>"
      + (sub ? "<p>" + sub + "</p>" : "") + "</div>"
      + (actions ? '<div class="view-head__actions">' + actions + "</div>" : "") + "</div>";
  }

  var PASSOS = [
    { t: "Webhook do Kommo", d: "Etapa “Venda ganha” dispara o webhook; o payload é gravado em integration_events com chave de idempotência.", m: "POST /kommo-webhook", ms: 210 },
    { t: "Validação do payload", d: "Campos obrigatórios, CPF válido, pacote existente na tabela de configuração e turma com vaga.", m: "validate()", ms: 90 },
    { t: "Localiza ou cria pessoas", d: "Aluno, contratante e pagador resolvidos por CPF, e-mail e telefone. Nada de cadastro duplicado.", m: "upsert pessoas", ms: 320 },
    { t: "Gera o contrato", d: "Motor de contratos portado do sandbox — regras preservadas, não reescritas.", m: "insert contratos", ms: 260 },
    { t: "Vincula à turma", d: "vinculos_turma com data de início; a vaga é reservada na mesma transação.", m: "insert vinculos_turma", ms: 110 },
    { t: "Envia ao Autentique", d: "Documento gerado e enviado para assinatura; o webhook de retorno muda o status do contrato.", m: "POST /autentique", ms: 640 },
    { t: "Cria cliente e cobranças no Asaas", d: "Uma cobrança por obrigação, com externalReference = id da obrigação. Duplicidade fica impossível.", m: "POST /asaas ×6", ms: 880 },
    { t: "Abre pendências do Administrativo", d: "Sem assinatura, sem pagamento e dados faltando entram no painel, não no e-mail de alguém.", m: "upsert pendencias", ms: 70 },
    { t: "Gatilho de boas-vindas para o SA", d: "Tarefa criada no Kommo antes da primeira aula.", m: "POST /kommo/tasks", ms: 180 },
    { t: "Matrícula concluída", d: "Venda ganha virou contrato assinado, cobranças criadas e aluno em turma — sem conferir em 4 ferramentas.", m: "commit", ms: 60 }
  ];

  V["matricula"] = function (params) {
    var auto = params && params.auto;
    var rodando = false;

    var node = UI.el('<div class="stack">'
      + head("Matrícula automatizada",
        "A dor número 2: hoje a venda vira dados no Notion, mas contrato, assinatura e cobrança são manuais e conferidos em três ou quatro ferramentas. Aqui é um fluxo só, idempotente.",
        '<button class="btn" data-act="falha">' + UI.icon("alert") + " Simular payload inválido</button>"
        + '<button class="btn btn--primary" data-act="run" data-magnetic>' + UI.icon("bolt") + " Simular venda ganha</button>")

      + '<div class="grid g-2-1" data-anim>'
      + '<div class="card"><div class="card__head"><h3>Fluxo da venda ganha</h3>'
      + '<span class="chip chip--info" style="margin-left:auto" id="tempo">Tempo total: —</span></div>'
      + '<div class="flow" id="flow">' + PASSOS.map(function (p, i) {
        return '<div class="flow__step" data-step="' + i + '">'
          + '<div class="flow__dot">' + (i + 1) + "</div>"
          + '<div><div class="flow__title">' + UI.esc(p.t) + '</div><div class="flow__desc">' + UI.esc(p.d) + "</div></div>"
          + '<div class="flow__meta">' + UI.esc(p.m) + "</div></div>";
      }).join("") + "</div></div>"

      + '<div class="stack">'
      + '<div class="card"><div class="card__head"><h3>Payload recebido</h3></div>'
      + '<pre id="payload" style="font-family:var(--font-mono);font-size:11.5px;line-height:1.65;background:var(--surface);padding:14px;border-radius:var(--r-sm);overflow:auto;max-height:260px;margin:0;color:var(--ink-2)"></pre>'
      + '<div class="chip chip--brand" style="margin-top:12px">' + UI.icon("shield", 13) + ' <span id="idem">idempotency_key</span></div></div>'

      + '<div class="card"><div class="card__head"><h3>O que o fluxo evita</h3></div>'
      + ["Cobrança duplicada no Asaas (externalReference único)",
        "Cadastro duplicado por CPF, e-mail ou telefone",
        "Contrato sem assinatura esquecido em uma aba",
        "Aluno em turma sem vaga",
        "Boas-vindas dependendo da memória de alguém"].map(function (x) {
        return '<div class="stat-line"><span style="display:flex;gap:9px;align-items:flex-start"><span style="color:var(--ok);flex:none;margin-top:2px">' + UI.icon("check", 15) + "</span>" + UI.esc(x) + "</span></div>";
      }).join("") + "</div>"
      + '<div class="card" style="background:var(--brand-soft);border-color:transparent">'
      + '<div class="eyebrow">Critério de saída da Etapa 2</div>'
      + '<p style="margin:8px 0 0;font-size:14px;color:var(--ink-2)">20 matrículas reais seguidas sem retrabalho manual e Make desligado para esse fluxo.</p>'
      + '<div class="bar" style="margin-top:12px"><i data-grow="65"></i></div>'
      + '<div style="font-size:12.5px;color:var(--ink-3);margin-top:7px">13 de 20 matrículas sem intervenção</div></div>'
      + "</div></div>"

      + '<div class="card card--pad0" data-anim><div style="padding:20px 20px 0;display:flex;align-items:center;gap:12px"><h3>Eventos de integração do fluxo</h3>'
      + '<span class="chip chip--ok" style="margin-left:auto" id="ev-count">0 eventos nesta sessão</span></div><div id="ev-log"></div></div>'
      + "</div>");

    var nomes = ["Marina Costa Peçanha", "Leonel Vidigal Rocha", "Bianca Toledo Serra", "Rafaela Nunes Sampaio", "Otávio Brandão Luz"];
    var pacote = [22, 44, 66][Math.floor(Math.random() * 3)];
    var atual = {
      nome: nomes[Math.floor(Math.random() * nomes.length)],
      cpf: "472.118.903-" + String(Math.floor(Math.random() * 90) + 10),
      email: "novo.aluno@gmail.com",
      pacote: pacote,
      parcelas: pacote === 22 ? 3 : pacote === 44 ? 6 : 9,
      valor: pacote === 22 ? 390 : pacote === 44 ? 440 : 490,
      turma: H.turma(D.turmas.filter(function (t) { return t.status === "ativa"; })[0].id).nome,
      key: "kommo:" + Math.random().toString(36).slice(2, 12)
    };

    function pintaPayload(invalido) {
      var obj = {
        event: "lead.won",
        lead_id: 48211 + Math.floor(Math.random() * 400),
        pipeline: "Comercial Be You",
        aluno: { nome: atual.nome, cpf: invalido ? "" : atual.cpf, email: atual.email, telefone: "(11) 98812-4410" },
        pagador: { mesmo_que_aluno: true },
        produto: { pacote: invalido ? 33 : atual.pacote, parcelas: atual.parcelas, valor_parcela: atual.valor },
        turma_desejada: atual.turma,
        vendedor: "Rafael (Comercial)"
      };
      node.querySelector("#payload").textContent = JSON.stringify(obj, null, 2);
      node.querySelector("#idem").textContent = atual.key;
    }
    pintaPayload(false);

    var evLog = node.querySelector("#ev-log");
    var sessao = [];
    function renderLog() {
      evLog.innerHTML = "";
      if (!sessao.length) { evLog.innerHTML = UI.emptyState("Rode a simulação para ver os eventos gravados", "plug"); return; }
      evLog.appendChild(UI.table([
        { key: "hora", label: "Recebido" }, { key: "fonte", label: "Fonte" }, { key: "tipo", label: "Evento" },
        { key: "key", label: "idempotency_key" }, { key: "ms", label: "Duração", align: "right" }, { key: "st", label: "Status" }
      ], sessao.map(function (e) {
        return {
          hora: e.hora, fonte: '<span class="chip chip--info" style="text-transform:capitalize">' + e.fonte + "</span>",
          tipo: '<code style="font-family:var(--font-mono);font-size:12px">' + UI.esc(e.tipo) + "</code>",
          key: '<code style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3)">' + UI.esc(e.key) + "</code>",
          ms: '<span class="num">' + e.ms + " ms</span>",
          st: UI.statusChip(e.status)
        };
      })));
      node.querySelector("#ev-count").textContent = sessao.length + " eventos nesta sessão";
    }
    renderLog();

    function reset() {
      node.querySelectorAll(".flow__step").forEach(function (s, i) {
        s.className = "flow__step";
        s.querySelector(".flow__dot").innerHTML = i + 1;
      });
      node.querySelector("#tempo").textContent = "Tempo total: —";
    }

    function run(invalido) {
      if (rodando) return;
      rodando = true;
      reset();
      pintaPayload(invalido);
      var total = 0;
      var tl = MO.g.timeline({ onComplete: function () { rodando = false; } });
      var steps = node.querySelectorAll(".flow__step");

      PASSOS.forEach(function (p, i) {
        var step = steps[i];
        var dot = step.querySelector(".flow__dot");
        var falha = invalido && i === 1;
        tl.call(function () {
          step.classList.add("is-active");
          MO.pulse(dot);
          step.scrollIntoView({ block: "nearest", behavior: "smooth" });
        })
          .to(step, { duration: MO.reduce ? 0.01 : Math.max(0.22, p.ms / 1400) })
          .call(function () {
            step.classList.remove("is-active");
            if (falha) {
              step.classList.add("is-error");
              dot.innerHTML = UI.icon("alert", 16);
              MO.shake(step);
            } else {
              step.classList.add("is-done");
              dot.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
              MO.checkmark(dot.querySelector("path"));
            }
            total += p.ms;
            node.querySelector("#tempo").textContent = "Tempo total: " + total + " ms";
            var fonte = i === 0 ? "kommo" : i === 5 ? "autentique" : i === 6 ? "asaas" : i === 8 ? "kommo" : "beyou_os";
            sessao.unshift({
              hora: new Date().toTimeString().slice(0, 8), fonte: fonte, tipo: p.m,
              key: atual.key + ":" + i, ms: p.ms, status: falha ? "erro" : "processado"
            });
            renderLog();
          });
        if (falha) {
          tl.call(function () {
            MO.toast("Validação falhou: CPF ausente e pacote 33 inexistente. Pendência criada e tarefa enviada ao vendedor no Kommo.", "danger");
            for (var j = i + 1; j < steps.length; j++) steps[j].style.opacity = "0.35";
            rodando = false;
          });
          tl.call(function () {}, null, "+=0.1");
          return false;
        }
      });

      if (!invalido) {
        tl.call(function () {
          var el = node.querySelector('[data-step="9"]');
          MO.g.fromTo(el, { backgroundColor: "rgba(48,189,18,0)" }, { backgroundColor: "var(--ok-soft)", duration: 0.5, yoyo: true, repeat: 1 });
          MO.toast("Matrícula concluída em " + total + " ms · " + atual.parcelas + " cobranças criadas sem duplicidade", "ok");
          H.logar("contratos", "insert", "Criou contrato via webhook do Kommo (" + atual.nome + ")");
          node.querySelector("#tempo").className = "chip chip--ok";
          atual.key = "kommo:" + Math.random().toString(36).slice(2, 12);
        });
      }
    }

    node.querySelector('[data-act="run"]').addEventListener("click", function () { run(false); });
    node.querySelector('[data-act="falha"]').addEventListener("click", function () {
      node.querySelectorAll(".flow__step").forEach(function (s) { s.style.opacity = ""; });
      run(true);
    });

    if (auto) setTimeout(function () { run(false); }, 700);
    return node;
  };

  V["contratos"] = function (params) {
    var state = { tab: (params && params.tab) || "todos" };
    var pend = H.pendencias();

    var node = UI.el('<div class="stack">'
      + head("Contratos e pendências",
        "O contrato é a entidade central: ciclos encadeados, eventos registrados e dois relógios visíveis lado a lado.",
        '<button class="btn" data-act="evento">' + UI.icon("file") + " Registrar evento</button>"
        + '<button class="btn btn--primary" data-magnetic>' + UI.icon("plus") + " Novo contrato</button>")
      + '<div id="tabs" data-anim></div>'
      + '<div id="body" data-anim></div></div>');

    var body = node.querySelector("#body");
    node.querySelector("#tabs").appendChild(UI.tabs([
      { v: "todos", label: "Todos os contratos" },
      { v: "pendencias", label: "Pendências (" + pend.length + ")" },
      { v: "relogios", label: "Divergência dos relógios" },
      { v: "eventos", label: "Eventos de contrato" }
    ], ["todos", "pendencias", "relogios", "eventos"].indexOf(state.tab), function (v) { state.tab = v; render(); }));

    function render() {
      body.innerHTML = "";
      if (state.tab === "todos") {
        body.appendChild(UI.table([
          { key: "id", label: "Contrato" }, { key: "aluno", label: "Aluno" }, { key: "pagador", label: "Pagador" },
          { key: "pacote", label: "Pacote" }, { key: "valor", label: "Valor", align: "right" },
          { key: "ass", label: "Assinatura" }, { key: "st", label: "Situação" }
        ], D.contratos.slice(0, 50).map(function (c) {
          return {
            _id: c.aluno_id,
            id: '<code style="font-family:var(--font-mono);font-size:12px">' + c.id + "</code>",
            aluno: UI.personCell(c.aluno_id),
            pagador: c.pagador_id === c.aluno_id ? '<span style="color:var(--ink-3);font-size:13px">o próprio aluno</span>' : UI.personCell(c.pagador_id),
            pacote: c.pacote + " enc. · " + c.parcelas + "x",
            valor: '<b class="num">' + UI.money(c.valor_total) + "</b>",
            ass: UI.statusChip(c.assinatura),
            st: UI.statusChip(c.status)
          };
        }), { click: function (pid) { App.go("ficha-360", { id: pid }); } }));
      } else if (state.tab === "pendencias") {
        var grupos = { assinatura: [], pagamento: [], dados: [], duplicidade: [] };
        pend.forEach(function (p) { if (grupos[p.tipo]) grupos[p.tipo].push(p); });
        var titulos = { assinatura: ["Sem assinatura", "warn"], pagamento: ["Sem pagamento", "danger"], dados: ["Dados faltando", "info"], duplicidade: ["Possível duplicidade", "accent"] };
        var wrap = UI.el('<div class="grid g-4" style="align-items:start"></div>');
        Object.keys(grupos).forEach(function (k) {
          var col = UI.el('<div class="card" data-reveal><div class="lane__head" style="margin-bottom:12px">'
            + '<span class="chip chip--' + titulos[k][1] + ' chip--dot">' + titulos[k][0] + '</span><span class="lane__count">' + grupos[k].length + "</span></div>"
            + '<div class="lane">' + (grupos[k].length ? grupos[k].slice(0, 8).map(function (p) {
              return '<div class="mini-card" data-p="' + p.pessoa + '" style="cursor:pointer">'
                + '<b style="font-size:13px;font-weight:630">' + UI.esc(p.titulo) + "</b>"
                + '<div style="font-size:12px;color:var(--ink-3);margin-top:3px">' + UI.esc(H.nome(p.pessoa)) + "</div>"
                + '<div style="font-size:11px;color:var(--ink-3);margin-top:5px">desde ' + UI.dataCurta(p.desde) + "</div></div>";
            }).join("") : '<div style="font-size:12.5px;color:var(--ink-3);padding:10px">Nada pendente</div>') + "</div></div>");
          wrap.appendChild(col);
        });
        body.appendChild(wrap);
        wrap.querySelectorAll("[data-p]").forEach(function (c) {
          c.addEventListener("click", function () { App.go("ficha-360", { id: c.dataset.p }); });
        });
      } else if (state.tab === "relogios") {
        var divs = D.contratos.filter(function (c) { return ["ativo", "renovado"].indexOf(c.status) >= 0; })
          .map(function (c) { return { c: c, r: H.relogios(c.id) }; })
          .filter(function (x) { return x.r && Math.abs(x.r.gap) >= 10; })
          .sort(function (a, b) { return Math.abs(b.r.gap) - Math.abs(a.r.gap); })
          .slice(0, 12);

        var intro = UI.el('<div class="card" style="background:var(--warn-soft);border-color:transparent;margin-bottom:var(--gutter)">'
          + '<div class="row"><span style="color:var(--warn)">' + UI.icon("alert") + "</span>"
          + "<div><b>Dor 3 — os dois relógios do contrato</b>"
          + '<p style="margin:4px 0 0;font-size:13.5px;color:var(--ink-2)">O fim pedagógico (22, 44 ou 66 encontros) não bate com o fim financeiro (3, 6 ou 9 parcelas). '
          + "Quando o aluno consome aulas mais rápido do que paga, a renovação chega tarde e a receita escorre. "
          + "<b>" + divs.length + " contratos</b> estão com divergência acima de 10 pontos agora.</p></div></div></div>");
        body.appendChild(intro);

        var list = UI.el('<div class="grid g-2"></div>');
        divs.forEach(function (x, i) {
          list.appendChild(UI.el('<div class="card" data-reveal>'
            + '<div class="card__head"><h3 style="font-size:15px">' + UI.esc(H.nome(x.c.aluno_id)) + "</h3>"
            + '<span class="chip chip--brand" style="margin-left:auto">' + x.c.id + "</span></div>"
            + '<div class="clocks">'
            + '<div class="clock-row"><b>Pedagógico</b><span class="clock-bar ped"><i data-grow="' + x.r.pedagogico + '" data-delay="' + (0.2 + i * 0.04) + '"></i></span><span class="num" style="font-size:12.5px;color:var(--ink-3)">' + x.r.encontros + "/" + x.r.encontrosTotal + "</span></div>"
            + '<div class="clock-row"><b>Financeiro</b><span class="clock-bar fin"><i data-grow="' + x.r.financeiro + '" data-delay="' + (0.26 + i * 0.04) + '"></i></span><span class="num" style="font-size:12.5px;color:var(--ink-3)">' + x.r.parcelas + "/" + x.r.parcelasTotal + "</span></div>"
            + "</div>"
            + '<div class="clock-gap" style="margin-top:12px">' + (x.r.gap > 0 ? "Consome " + x.r.gap + " pontos mais rápido do que paga — antecipar renovação" : "Paga " + Math.abs(x.r.gap) + " pontos adiantado — saldo de aulas acumulado") + "</div></div>"));
        });
        body.appendChild(list);
      } else {
        body.appendChild(UI.table([
          { key: "data", label: "Data" }, { key: "tipo", label: "Evento" }, { key: "contrato", label: "Contrato" },
          { key: "aluno", label: "Aluno" }, { key: "nota", label: "Observação" }, { key: "autor", label: "Autor" }
        ], D.contrato_eventos.sort(function (a, b) { return a.data < b.data ? 1 : -1; }).slice(0, 30).map(function (e) {
          var c = D.contratos.find(function (x) { return x.id === e.contrato_id; });
          var cores = { criado: "ok", trancamento: "warn", cancelamento: "danger", renovacao: "brand" };
          return {
            _id: c ? c.aluno_id : "",
            data: UI.dataBr(e.data),
            tipo: '<span class="chip chip--' + (cores[e.tipo] || "") + '">' + UI.esc(e.tipo) + "</span>",
            contrato: '<code style="font-family:var(--font-mono);font-size:12px">' + e.contrato_id + "</code>",
            aluno: c ? UI.personCell(c.aluno_id) : "—",
            nota: '<span style="font-size:13px;color:var(--ink-2)">' + UI.esc(e.nota) + "</span>",
            autor: UI.esc(e.autor)
          };
        }), { maxHeight: "600px", click: function (pid) { if (pid) App.go("ficha-360", { id: pid }); } }));
      }
      MO.hydrate(body);
      MO.enter(body);
    }

    node.querySelector('[data-act="evento"]').addEventListener("click", function () {
      var m = UI.modal("Registrar evento de contrato",
        '<div class="stack" style="gap:14px">'
        + '<div class="field"><label>Tipo de evento</label><select class="select" id="ev-tipo">'
        + '<option value="trancamento">Trancamento</option><option value="retorno">Retorno</option>'
        + '<option value="cancelamento">Cancelamento (com acerto financeiro)</option><option value="renovacao">Renovação</option>'
        + '<option value="alteracao">Alteração de turma</option></select></div>'
        + '<div class="field"><label>Contrato</label><select class="select" id="ev-ctr">'
        + D.contratos.filter(function (c) { return c.status === "ativo"; }).slice(0, 25).map(function (c) {
          return '<option value="' + c.id + '">' + c.id + " · " + UI.esc(H.nome(c.aluno_id)) + "</option>";
        }).join("") + "</select></div>"
        + '<div class="field"><label>Observação</label><input class="input" id="ev-nota" placeholder="O que motivou o evento"></div>'
        + '<div class="card" style="background:var(--info-soft);border-color:transparent;padding:14px"><div style="font-size:13px;color:var(--ink-2)">'
        + "O acerto financeiro é calculado pelo sistema: encontros consumidos × valor unitário, comparado com o que já foi pago.</div></div></div>",
        '<button class="btn" data-close>Cancelar</button><button class="btn btn--primary" id="ev-ok">Registrar evento</button>');
      m.node.querySelector("#ev-ok").addEventListener("click", function () {
        var tipo = m.node.querySelector("#ev-tipo").value;
        var cid = m.node.querySelector("#ev-ctr").value;
        D.contrato_eventos.unshift({
          id: "evt_" + Date.now().toString(36), contrato_id: cid, tipo: tipo,
          data: H.iso(DB.HOJE), autor: App.session.nome, nota: m.node.querySelector("#ev-nota").value || "Registrado pelo Administrativo"
        });
        H.logar("contrato_eventos", "insert", "Registrou " + tipo + " em " + cid);
        DB.save();
        m.close();
        MO.toast("Evento registrado com acerto financeiro calculado", "ok");
        render();
      });
    });

    requestAnimationFrame(render);
    return node;
  };

  V["financeiro"] = function () {
    var comp = "2026-11";
    var rec = H.receitaMensal(10);
    var d = H.dre(comp);
    var folha = H.folhaTeachers(comp);
    var atrasadas = D.obrigacoes_financeiras.filter(function (o) { return o.status === "atrasada"; });
    var naoConc = D.cobrancas.filter(function (c) { return c.status === "RECEIVED" && !c.conciliada; });

    var metodos = {};
    D.cobrancas.filter(function (c) { return c.status === "RECEIVED"; }).forEach(function (c) {
      metodos[c.metodo] = (metodos[c.metodo] || 0) + c.valor;
    });
    var mcores = { PIX: "var(--cherish-green)", BOLETO: "var(--brand)", CREDIT_CARD: "var(--true-turquoise)" };

    var node = UI.el('<div class="stack">'
      + head("Financeiro",
        "Competência, vencimento e recebimento separados. Conciliação automática com o Asaas e DRE que não depende de ninguém montar planilha.",
        '<button class="btn" data-act="concil">' + UI.icon("refresh") + " Conciliar Asaas</button>"
        + '<button class="btn" data-act="folha">' + UI.icon("wallet") + " Fechar folha</button>")

      + '<div class="grid g-4" data-anim>'
      + UI.kpiCard({ label: "Receita de novembro", value: d.receita, prefix: "R$ ", icon: "wallet", tone: "brand", spark: rec.map(function (r) { return r.previsto; }) })
      + UI.kpiCard({ label: "Recebido", value: d.recebido, prefix: "R$ ", icon: "checkCircle", tone: "ok", spark: rec.map(function (r) { return r.recebido; }) })
      + UI.kpiCard({ label: "Em atraso", value: atrasadas.reduce(function (s, o) { return s + o.valor; }, 0), prefix: "R$ ", icon: "alert", tone: "danger", foot: "<span>" + atrasadas.length + " parcelas</span>" })
      + UI.kpiCard({ label: "Resultado", value: d.resultado, prefix: "R$ ", icon: "trendUp", tone: d.resultado >= 0 ? "ok" : "danger", foot: "<span>margem " + UI.pct(d.margem) + "</span>" })
      + "</div>"

      + '<div class="grid g-2-1" data-anim>'
      + '<div class="card" data-reveal><div class="card__head"><h3>Competência x recebimento</h3>'
      + '<span class="legend" style="margin-left:auto"><span><i style="background:var(--brand)"></i>Competência</span><span><i style="background:var(--ok)"></i>Recebido</span></span></div>'
      + '<div id="chart-fin"></div></div>'

      + '<div class="card" data-reveal><div class="card__head"><h3>DRE simplificado · nov/2026</h3></div>'
      + '<div class="stat-line"><span>Receita de serviços</span><b class="num">' + UI.money(d.receita) + "</b></div>"
      + '<div class="stat-line"><span>Folha de teachers</span><b class="num" style="color:var(--danger)">−' + UI.money(d.folha) + "</b></div>"
      + '<div class="stat-line"><span>Comissões (4,5%)</span><b class="num" style="color:var(--danger)">−' + UI.money(d.comissoes) + "</b></div>"
      + '<div class="stat-line"><span>Ferramentas</span><b class="num" style="color:var(--danger)">−' + UI.money(d.ferramentas) + "</b></div>"
      + '<div class="stat-line"><span>Estrutura</span><b class="num" style="color:var(--danger)">−' + UI.money(d.estrutura) + "</b></div>"
      + '<div class="stat-line total"><span>Resultado</span><b class="num" style="color:' + (d.resultado >= 0 ? "var(--ok)" : "var(--danger)") + '">' + UI.money(d.resultado) + "</b></div>"
      + '<div class="bar" style="margin-top:14px"><i data-grow="' + Math.max(0, Math.round(d.margem * 100)) + '" style="background:var(--cherish-green)"></i></div>'
      + '<div style="font-size:12.5px;color:var(--ink-3);margin-top:7px">Margem de ' + UI.pct(d.margem) + " no mês</div></div>"
      + "</div>"

      + '<div class="grid g-3" data-anim>'
      + '<div class="card" data-reveal><div class="card__head"><h3>Folha dos teachers</h3>'
      + '<span class="chip chip--brand" style="margin-left:auto">' + UI.money(d.folha) + "</span></div>"
      + (folha.length ? folha.map(function (f) {
        return '<div style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:9px 0;border-bottom:1px dashed var(--line)">'
          + UI.personCell(f.teacher_id, f.aulas + " aulas · " + f.horas.toFixed(1).replace(".", ",") + " h")
          + '<b class="num">' + UI.money(f.valor) + "</b></div>";
      }).join("") : UI.emptyState("Sem aulas realizadas na competência"))
      + '<div class="chip chip--info" style="margin-top:12px">Calculada a partir das aulas, não à mão</div></div>'

      + '<div class="card" data-reveal><div class="card__head"><h3>Recebimento por método</h3></div>'
      + '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">'
      + UI.donut(Object.keys(metodos).map(function (m) { return { v: metodos[m], color: mcores[m] || "var(--ink-3)" }; }), 148)
      + '<div style="flex:1;min-width:120px">' + Object.keys(metodos).map(function (m) {
        return '<div class="stat-line"><span><i style="width:10px;height:10px;border-radius:3px;display:inline-block;background:' + (mcores[m] || "") + ';margin-right:7px"></i>' + m + "</span><b class=\"num\">" + UI.money(metodos[m]) + "</b></div>";
      }).join("") + "</div></div></div>"

      + '<div class="card" data-reveal><div class="card__head"><h3>Conciliação</h3>'
      + '<span class="chip ' + (naoConc.length ? "chip--warn" : "chip--ok") + '" style="margin-left:auto">' + naoConc.length + " pendente(s)</span></div>"
      + '<div style="text-align:center;padding:10px 0">'
      + UI.ring(Math.round((D.cobrancas.length - naoConc.length) / D.cobrancas.length * 100), 136, 13, "var(--ok)",
        '<b class="num" style="font-size:28px;font-family:var(--font-display)" data-count="' + Math.round((D.cobrancas.length - naoConc.length) / D.cobrancas.length * 100) + '" data-suffix="%">0</b>'
        + '<span style="font-size:10.5px;color:var(--ink-3);display:block">conciliado</span>')
      + "</div>"
      + '<p style="font-size:13px;color:var(--ink-3);margin:10px 0 0;text-align:center">' + D.cobrancas.length + " cobranças com externalReference único. Duplicidade impossível por construção.</p></div>"
      + "</div>"

      + '<div class="card card--pad0" data-anim><div style="padding:20px 20px 0"><h3>Obrigações financeiras</h3></div><div id="obr"></div></div>'
      + "</div>");

    var labels = rec.map(function (r) { return r.label; });
    var series = [
      { name: "Competência", data: rec.map(function (r) { return r.previsto; }), color: "var(--brand)" },
      { name: "Recebido", data: rec.map(function (r) { return r.recebido; }), color: "var(--ok)", fill: 0.2 }
    ];
    var cw = node.querySelector("#chart-fin");
    cw.innerHTML = UI.areaChart(series, { labels: labels, height: 250 });
    UI.wireChart(cw.querySelector(".chart-wrap"), series, labels, function (v) { return UI.money(v); });

    var obs = D.obrigacoes_financeiras.filter(function (o) { return o.status !== "cancelada"; })
      .sort(function (a, b) { return a.vencimento < b.vencimento ? 1 : -1; }).slice(0, 40);
    node.querySelector("#obr").appendChild(UI.table([
      { key: "pagador", label: "Pagador" }, { key: "comp", label: "Competência" }, { key: "venc", label: "Vencimento" },
      { key: "parcela", label: "Parcela" }, { key: "valor", label: "Valor", align: "right" },
      { key: "asaas", label: "Asaas" }, { key: "st", label: "Status" }
    ], obs.map(function (o) {
      var cob = D.cobrancas.find(function (c) { return c.obrigacao_id === o.id; });
      return {
        _id: o.pagador_id,
        pagador: UI.personCell(o.pagador_id),
        comp: o.competencia, venc: UI.dataBr(o.vencimento),
        parcela: o.parcela + "/" + o.de,
        valor: '<b class="num">' + UI.money(o.valor) + "</b>",
        asaas: cob ? '<code style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3)">' + cob.asaas_id + "</code> " + (cob.conciliada ? '<span class="chip chip--ok">conciliada</span>' : "") : "—",
        st: UI.statusChip(o.status)
      };
    }), { maxHeight: "560px", click: function (pid) { App.go("ficha-360", { id: pid }); } }));

    node.querySelector('[data-act="concil"]').addEventListener("click", function () {
      naoConc.forEach(function (c) { c.conciliada = true; });
      DB.save();
      H.logar("cobrancas", "update", "Conciliou " + naoConc.length + " cobranças do Asaas");
      MO.toast(naoConc.length + " cobranças conciliadas automaticamente", "ok");
      App.go("financeiro");
    });
    node.querySelector('[data-act="folha"]').addEventListener("click", function () {
      MO.toast("Folha de nov/2026 fechada: " + UI.money(d.folha) + " para " + folha.length + " teachers", "ok");
      H.logar("folha_teachers", "insert", "Fechou folha de nov/2026");
    });
    return node;
  };

  V["integracoes"] = function () {
    var state = { fonte: "todas" };
    var node = UI.el('<div class="stack">'
      + head("Integrações",
        "Webhooks nativos em Edge Functions com idempotência. O Make continua só onde ainda alimenta o Notion, e é desligado fluxo a fluxo.",
        '<button class="btn" data-act="reprocessar">' + UI.icon("refresh") + " Reprocessar com erro</button>")

      + '<div class="grid g-3" data-anim>'
      + [{ f: "kommo", t: "Kommo", d: "CRM e canal humano do SA. Recebe venda ganha; devolve campos e tarefas.", ic: "target" },
        { f: "asaas", t: "Asaas", d: "Fonte oficial da cobrança. externalReference = id da obrigação.", ic: "wallet" },
        { f: "autentique", t: "Autentique", d: "Assinatura do contrato. O webhook de retorno muda o status.", ic: "sign" }].map(function (s) {
        var evs = D.integration_events.filter(function (e) { return e.fonte === s.f; });
        var err = evs.filter(function (e) { return e.status === "erro"; }).length;
        var ok = evs.length ? Math.round((evs.length - err) / evs.length * 100) : 100;
        return '<div class="card is-hoverable" data-tilt><div class="card__head">'
          + '<span class="kpi__icon" style="background:var(--brand-soft);color:var(--brand)">' + UI.icon(s.ic) + "</span>"
          + "<h3>" + s.t + "</h3>"
          + '<span class="chip ' + (err ? "chip--danger" : "chip--ok") + '" style="margin-left:auto">' + (err ? err + " erros" : "saudável") + "</span></div>"
          + '<p style="font-size:13px;color:var(--ink-3);margin:0 0 14px">' + s.d + "</p>"
          + '<div class="row" style="gap:18px"><div><div class="eyebrow">Eventos</div><b class="num" style="font-size:19px" data-count="' + evs.length + '">0</b></div>'
          + '<div><div class="eyebrow">Sucesso</div><b class="num" style="font-size:19px" data-count="' + ok + '" data-suffix="%">0</b></div>'
          + '<div style="margin-left:auto">' + UI.ring(ok, 54, 7, err ? "var(--warn)" : "var(--ok)", "") + "</div></div></div>";
      }).join("") + "</div>"

      + '<div class="card" data-anim><div class="card__head"><h3>Desligamento do Make</h3>'
      + '<span class="chip chip--warn" style="margin-left:auto">fluxo a fluxo, nunca de uma vez</span></div>'
      + UI.barChart([
        { label: "Venda ganha → Notion", v: 100, text: "desligado", color: "var(--ok)" },
        { label: "Asaas → Notion", v: 100, text: "desligado", color: "var(--ok)" },
        { label: "Autentique → Notion", v: 60, text: "em corrida paralela", color: "var(--warn)" },
        { label: "Class Control → Notion", v: 20, text: "ativo", color: "var(--danger)" },
        { label: "Financeiro → Notion", v: 10, text: "ativo", color: "var(--danger)" }
      ], { labelW: "176px", valW: "130px" }) + "</div>"

      + '<div class="card" data-anim style="padding:16px"><div class="row"><span id="seg-fonte"></span>'
      + '<span style="margin-left:auto;font-size:13px;color:var(--ink-3)" id="ic"></span></div></div>'
      + '<div id="ev" data-anim></div></div>');

    node.querySelector("#seg-fonte").appendChild(UI.segmented([
      { v: "todas", label: "Todas" }, { v: "kommo", label: "Kommo" }, { v: "asaas", label: "Asaas" },
      { v: "autentique", label: "Autentique" }, { v: "erro", label: "Só erros" }
    ], 0, function (v) { state.fonte = v; render(); }));

    var ev = node.querySelector("#ev");
    function render() {
      var rows = D.integration_events.filter(function (e) {
        if (state.fonte === "todas") return true;
        if (state.fonte === "erro") return e.status === "erro";
        return e.fonte === state.fonte;
      }).sort(function (a, b) { return a.recebido_em < b.recebido_em ? 1 : -1; });
      node.querySelector("#ic").textContent = rows.length + " eventos";
      ev.innerHTML = "";
      ev.appendChild(UI.table([
        { key: "recebido", label: "Recebido" }, { key: "fonte", label: "Fonte" }, { key: "tipo", label: "Evento" },
        { key: "key", label: "idempotency_key" }, { key: "tent", label: "Tentativas", align: "center" },
        { key: "ms", label: "Duração", align: "right" }, { key: "st", label: "Status" }
      ], rows.map(function (e) {
        return {
          _id: e.id,
          recebido: UI.esc(e.recebido_em.replace("T", " ")),
          fonte: '<span class="chip chip--info" style="text-transform:capitalize">' + e.fonte + "</span>",
          tipo: '<code style="font-family:var(--font-mono);font-size:12px">' + UI.esc(e.tipo) + "</code>"
            + (e.erro ? '<div style="font-size:11.5px;color:var(--danger);margin-top:3px">' + UI.esc(e.erro) + "</div>" : ""),
          key: '<code style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3)">' + UI.esc(e.idempotency_key) + "</code>",
          tent: e.tentativas > 1 ? '<span class="chip chip--warn">' + e.tentativas + "</span>" : e.tentativas,
          ms: '<span class="num">' + e.duracao_ms + " ms</span>",
          st: UI.statusChip(e.status)
        };
      }), { maxHeight: "600px" }));
      MO.hydrate(ev);
    }
    node.querySelector('[data-act="reprocessar"]').addEventListener("click", function () {
      var erros = D.integration_events.filter(function (e) { return e.status === "erro"; });
      erros.forEach(function (e) { if (Math.random() > 0.3) { e.status = "processado"; e.erro = null; e.tentativas++; } });
      DB.save();
      H.logar("integration_events", "update", "Reprocessou " + erros.length + " eventos com erro");
      MO.toast(erros.length + " eventos reprocessados com a mesma chave de idempotência", "ok");
      render();
      App.refreshBadges();
    });
    requestAnimationFrame(render);
    return node;
  };

  V["roadmap"] = function () {
    var etapas = [
      { n: 0, t: "Imersão e acordo", p: "2 a 3 semanas", st: "concluida",
        itens: ["Kick-off com fundadores", "Termo da permuta e propriedade do código", "Acordo de tratamento de dados (LGPD)", "Export das 15 databases do Notion", "Shadowing do Administrativo e do Pedagógico"],
        gate: "Relatório de saúde dos dados + modelo validado" },
      { n: 1, t: "Núcleo e ficha 360", p: "4 a 6 semanas", st: "concluida",
        itens: ["Schema, RLS por papel e trigger de auditoria", "Migração com deduplicação", "Tela de revisão de duplicidades", "Ficha 360 do aluno", "Login individual com perfis"],
        gate: "Contagem de alunos ativos bate com o Notion e o Administrativo usa a ficha por 2 semanas" },
      { n: 2, t: "Matrícula, contratos e cobrança", p: "6 a 8 semanas", st: "atual",
        itens: ["Webhook do Kommo com idempotência", "Motor de contratos portado do sandbox", "Autentique para assinatura", "Asaas com externalReference único", "Painel de pendências", "Eventos: trancar, retomar, cancelar, renovar"],
        gate: "20 matrículas reais seguidas sem retrabalho e Make desligado para esse fluxo" },
      { n: 3, t: "Class Control 2.0", p: "5 a 7 semanas", st: "proxima",
        itens: ["Geração de aulas previstas pelo calendário letivo", "Registro do teacher em até 30 s no celular", "Saldo de aulas e reposições", "Base para folha e rentabilidade"],
        gate: "Folha de um mês fechada sem planilha paralela" },
      { n: 4, t: "Financeiro 2.0", p: "6 a 8 semanas", st: "proxima",
        itens: ["Conciliação automática do Asaas", "Competência x vencimento x recebimento", "Despesas e comissões", "DRE por mês e por turma"],
        gate: "DRE do mês fechado no sistema e aceito pelos fundadores" },
      { n: 5, t: "SA e inteligência", p: "5 a 7 semanas", st: "futura",
        itens: ["Gatilhos de boas-vindas, quinzenais e baixa frequência", "Score de risco de churn", "Acompanhamentos", "Dashboards de churn, ticket, ocupação e rentabilidade"],
        gate: "Indicadores do mês saem prontos, sem remontagem manual" },
      { n: 6, t: "Expansão", p: "a definir", st: "futura",
        itens: ["Banco de Professores, Treinamento, Reuniões e Mentoria", "Portal do aluno", "App do teacher", "Reavaliar o que sobrou no Notion"],
        gate: "Backlog priorizado pelos fundadores" }
    ];

    var migracao = [
      { db: "Alunos", destino: "pessoas, pessoa_papeis, responsabilidades", quando: "Fim da Etapa 1", st: "ok" },
      { db: "Turmas, Teachers, Calendário Letivo", destino: "turmas, turma_horarios, teachers_alocacao, calendario_letivo", quando: "Fim da Etapa 1", st: "ok" },
      { db: "Contratos", destino: "contratos, contrato_eventos, vinculos_turma", quando: "Fim da Etapa 2", st: "agora" },
      { db: "Class Control", destino: "aulas, aula_participantes", quando: "Fim da Etapa 3", st: "espera" },
      { db: "Financeiro", destino: "obrigacoes_financeiras, lancamentos, folha_teachers", quando: "Fim da Etapa 4", st: "espera" },
      { db: "Acompanhamentos", destino: "acompanhamentos", quando: "Etapa 5", st: "espera" },
      { db: "Banco de Professores, Treinamento, Reuniões, Mentoria, Be You OS", destino: "ficam no Notion", quando: "Reavaliar na Etapa 6", st: "fica" }
    ];

    var riscos = [
      ["Permuta perde prioridade frente a projetos pagos", "Agenda fixa semanal e anexos com prazo"],
      ["Escopo cresce (15 databases, 9 ideias futuras)", "Backlog único priorizado pelos fundadores a cada etapa"],
      ["Dados do Notion piores que o esperado", "Relatório de saúde na Etapa 0 antes de estimar o resto"],
      ["Time não adota o sistema", "Cada etapa termina com uso real e critério de saída medido"],
      ["Dependência de uma pessoa só na BRL", "Documentação no repositório e dois devs com acesso"],
      ["Cobrança duplicada ou errada no Asaas", "Idempotência, sandbox do Asaas e aprovação manual nos 20 primeiros contratos"]
    ];

    var node = UI.el('<div class="stack">'
      + head("Roadmap",
        "Sete etapas com gates. Cada etapa termina com algo em uso e só avança quando o critério de saída é cumprido — até a Etapa 5 são de 7 a 9 meses com 1 a 2 devs.",
        '<span class="chip chip--brand">Etapa atual: ' + D.etapa_atual + " · Matrícula</span>")

      + '<div class="card" data-anim style="padding:22px"><div class="card__head"><h3>Progresso das etapas</h3></div>'
      + '<div style="display:flex;gap:6px;align-items:center">' + etapas.map(function (e) {
        var cor = e.st === "concluida" ? "var(--ok)" : e.st === "atual" ? "var(--grad-orange)" : "var(--surface-2)";
        return '<div style="flex:1"><div class="bar" style="height:10px"><i data-grow="100" data-delay="' + (0.15 + e.n * 0.07) + '" style="background:' + cor + '"></i></div>'
          + '<div style="font-size:11px;color:var(--ink-3);margin-top:7px;text-align:center">Etapa ' + e.n + "</div></div>";
      }).join("") + "</div></div>"

      + '<div class="roadmap" data-anim>' + etapas.map(function (e) {
        var chip = { concluida: ["ok", "Concluída"], atual: ["brand", "Em execução"], proxima: ["info", "Próxima"], futura: ["", "Planejada"] }[e.st];
        return '<div class="stage ' + (e.st === "atual" ? "is-now" : "") + '">'
          + '<div class="card" style="height:100%;' + (e.st === "atual" ? "border-color:var(--brand);box-shadow:var(--shadow-brand)" : "") + '" data-tilt data-tilt-strength="4">'
          + '<div class="stage__n">' + e.n + "</div>"
          + '<h3 style="font-size:19px;margin-top:6px">' + UI.esc(e.t) + "</h3>"
          + '<div class="row" style="margin-top:9px"><span class="chip chip--' + chip[0] + '">' + chip[1] + '</span><span class="chip">' + e.p + "</span></div>"
          + '<div style="margin-top:14px">' + e.itens.map(function (i) {
            return '<div style="display:flex;gap:9px;align-items:flex-start;font-size:13px;color:var(--ink-2);padding:5px 0">'
              + '<span style="color:' + (e.st === "concluida" ? "var(--ok)" : "var(--ink-3)") + ';flex:none;margin-top:2px">' + UI.icon(e.st === "concluida" ? "check" : "chevronR", 14) + "</span>"
              + UI.esc(i) + "</div>";
          }).join("") + "</div>"
          + '<div class="gate"><b>Gate</b>' + UI.esc(e.gate) + "</div></div></div>";
      }).join("") + "</div>"

      + '<div class="grid g-2" data-anim>'
      + '<div class="card card--pad0" data-reveal><div style="padding:20px 20px 0"><h3>Saída do Notion, módulo a módulo</h3>'
      + '<p style="font-size:13px;color:var(--ink-3);margin:6px 0 0">Cada módulo novo vira fonte de verdade no dia em que entra em produção; aquele pedaço do Notion passa a ser só leitura.</p></div>'
      + '<div id="mig"></div></div>'

      + '<div class="card" data-reveal><div class="card__head"><h3>Riscos e mitigação</h3></div>'
      + riscos.map(function (r) {
        return '<div style="padding:11px 0;border-bottom:1px dashed var(--line)">'
          + '<div style="display:flex;gap:9px;align-items:flex-start"><span style="color:var(--warn);flex:none;margin-top:1px">' + UI.icon("alert", 15) + "</span>"
          + "<b style=\"font-weight:620;font-size:13.5px\">" + UI.esc(r[0]) + "</b></div>"
          + '<div style="display:flex;gap:9px;align-items:flex-start;margin-top:6px;margin-left:24px"><span style="color:var(--ok);flex:none;margin-top:1px">' + UI.icon("shield", 15) + "</span>"
          + '<span style="font-size:13px;color:var(--ink-3)">' + UI.esc(r[1]) + "</span></div></div>";
      }).join("") + "</div>"
      + "</div>"

      + '<div class="card" data-anim data-reveal style="background:var(--grad-warm);border-color:transparent;color:#2A1409">'
      + '<div class="eyebrow" style="color:#2A1409;opacity:.7">Antes de codar</div>'
      + '<h2 style="font-size:clamp(22px,2.6vw,32px);margin-top:8px;max-width:28ch">Fechar escopo da permuta, propriedade do código e papel de operador LGPD.</h2>'
      + '<p style="margin:12px 0 0;max-width:62ch;font-size:14.5px">Tudo nasce em contas da Be You — GitHub, Supabase, domínio e Google Cloud — com a BRL como colaboradora. '
      + "Se a parceria acabar, a Be You leva código, banco e histórico sem depender de ninguém.</p></div>"
      + "</div>");

    node.querySelector("#mig").appendChild(UI.table([
      { key: "db", label: "Database do Notion" }, { key: "destino", label: "Destino no Be You OS" },
      { key: "quando", label: "Quando sai" }, { key: "st", label: "" }
    ], migracao.map(function (m) {
      var chips = { ok: '<span class="chip chip--ok">migrado</span>', agora: '<span class="chip chip--brand">em corrida paralela</span>', espera: '<span class="chip">aguardando etapa</span>', fica: '<span class="chip chip--info">fica no Notion</span>' };
      return {
        db: "<b style=\"font-weight:620\">" + UI.esc(m.db) + "</b>",
        destino: '<code style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3)">' + UI.esc(m.destino) + "</code>",
        quando: UI.esc(m.quando), st: chips[m.st]
      };
    })));

    return node;
  };
})();
