(function () {
  "use strict";
  var H = DB.helpers, D = DB.data;
  var V = window.VIEWS;

  function head(title, sub, actions) {
    return '<div class="view-head" data-anim><div><h1>' + UI.esc(title) + "</h1>"
      + (sub ? "<p>" + sub + "</p>" : "") + "</div>"
      + (actions ? '<div class="view-head__actions">' + actions + "</div>" : "") + "</div>";
  }

  V["turmas"] = function () {
    var ativas = D.turmas.filter(function (t) { return t.status === "ativa"; });
    var DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

    var porMod = {};
    ativas.forEach(function (t) {
      var o = H.ocupacao(t.id);
      if (!porMod[t.modalidade]) porMod[t.modalidade] = { ocupadas: 0, cap: 0, turmas: 0 };
      porMod[t.modalidade].ocupadas += o.ocupadas;
      porMod[t.modalidade].cap += o.capacidade;
      porMod[t.modalidade].turmas++;
    });

    var capTotal = 0, ocupTotal = 0;
    ativas.forEach(function (t) { var o = H.ocupacao(t.id); capTotal += o.capacidade; ocupTotal += o.ocupadas; });

    var node = UI.el('<div class="stack">'
      + head("Turmas e horários",
        "Horários têm vigência: mudar o horário cria uma nova vigência, nunca sobrescreve. Substituição de teacher fica no histórico.",
        '<button class="btn" data-act="gerar">' + UI.icon("calendar") + " Gerar aulas previstas</button>"
        + '<button class="btn btn--primary" data-magnetic>' + UI.icon("plus") + " Nova turma</button>")

      + '<div class="grid g-4" data-anim>'
      + UI.kpiCard({ label: "Turmas ativas", value: ativas.length, icon: "school", tone: "brand" })
      + UI.kpiCard({ label: "Alunos alocados", value: ocupTotal, icon: "users", tone: "ok" })
      + UI.kpiCard({ label: "Vagas livres", value: capTotal - ocupTotal, icon: "target", tone: "info" })
      + UI.kpiCard({ label: "Ocupação média", value: capTotal ? ocupTotal / capTotal * 100 : 0, suffix: "%", icon: "trendUp", tone: "warn" })
      + "</div>"

      + '<div class="grid g-1-2" data-anim>'
      + '<div class="card" data-reveal><div class="card__head"><h3>Ocupação por modalidade</h3></div>'
      + UI.barChart(Object.keys(porMod).map(function (m) {
        var x = porMod[m];
        return { label: m, v: x.cap ? x.ocupadas / x.cap * 100 : 0, text: Math.round(x.cap ? x.ocupadas / x.cap * 100 : 0) + "%" };
      }), { labelW: "104px", valW: "42px" })
      + '<div class="legend" style="margin-top:14px">' + Object.keys(porMod).map(function (m) {
        return "<span>" + m + ": " + porMod[m].turmas + " turma(s)</span>";
      }).join("") + "</div></div>"

      + '<div class="card" data-reveal><div class="card__head"><h3>Agenda da semana</h3>'
      + '<span class="chip chip--info" style="margin-left:auto">' + D.turma_horarios.length + " horários vigentes</span></div>"
      + '<div class="week-grid" style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px">'
      + DIAS.map(function (dia) {
        var hs = D.turma_horarios.filter(function (h) { return h.dia === dia; })
          .sort(function (a, b) { return a.hora < b.hora ? -1 : 1; });
        return '<div><div class="eyebrow" style="margin-bottom:8px;text-align:center">' + dia + "</div>"
          + '<div class="lane">' + (hs.length ? hs.map(function (h) {
            var t = H.turma(h.turma_id);
            if (!t) return "";
            var o = H.ocupacao(t.id);
            return '<div class="mini-card" data-turma="' + t.id + '" style="padding:9px 10px;cursor:pointer">'
              + '<b class="num" style="font-size:12.5px;color:var(--brand)">' + h.hora + "</b>"
              + '<div style="font-size:11.5px;font-weight:600;line-height:1.3;margin-top:2px">' + UI.esc(t.modalidade + " " + t.nivel) + "</div>"
              + '<div style="font-size:10.5px;color:var(--ink-3);margin-top:3px">' + o.ocupadas + "/" + o.capacidade + " · " + UI.esc(H.nome(t.teacher_id).split(" ")[0]) + "</div></div>";
          }).join("") : '<div style="font-size:11.5px;color:var(--ink-3);text-align:center;padding:10px 0">—</div>') + "</div></div>";
      }).join("") + "</div></div></div>"

      + '<div data-anim id="tab-turmas"></div></div>');

    node.querySelector("#tab-turmas").appendChild(UI.table([
      { key: "nome", label: "Turma" }, { key: "teacher", label: "Teacher" },
      { key: "horario", label: "Horários" }, { key: "ocup", label: "Ocupação", w: "190px" },
      { key: "saldo", label: "Saldo médio" }, { key: "st", label: "Situação" }
    ], D.turmas.map(function (t) {
      var o = H.ocupacao(t.id);
      var hs = D.turma_horarios.filter(function (h) { return h.turma_id === t.id; });
      var cs = D.contratos.filter(function (c) { return c.turma_id === t.id && ["ativo", "renovado"].indexOf(c.status) >= 0; });
      var media = cs.length ? Math.round(cs.reduce(function (s, c) { return s + (c.encontros_total - c.encontros_feitos); }, 0) / cs.length) : 0;
      var subs = D.teachers_alocacao.filter(function (a) { return a.turma_id === t.id; }).length;
      return {
        _id: t.id,
        nome: "<b style=\"font-weight:640\">" + UI.esc(t.nome) + '</b><div style="font-size:12px;color:var(--ink-3)">' + t.modalidade + " · " + t.nivel + " · " + t.duracao_min + " min</div>",
        teacher: UI.personCell(t.teacher_id, subs > 1 ? subs - 1 + " substituição no histórico" : ""),
        horario: hs.map(function (h) { return '<span class="chip">' + h.dia + " " + h.hora + "</span>"; }).join(" "),
        ocup: '<span class="bar" style="display:block"><i data-grow="' + o.pct + '" style="background:' + (o.pct >= 90 ? "var(--danger)" : o.pct >= 60 ? "var(--grad-orange)" : "var(--ok)") + '"></i></span>'
          + '<span style="font-size:11.5px;color:var(--ink-3)">' + o.ocupadas + "/" + o.capacidade + " · " + o.pct + "%</span>",
        saldo: '<b class="num">' + media + "</b> <span style=\"font-size:12px;color:var(--ink-3)\">encontros</span>",
        st: UI.statusChip(t.status === "ativa" ? "ativo" : "encerrado")
      };
    }), { click: function (tid) { App.go("class-control", { turma: tid }); } }));

    node.querySelectorAll("[data-turma]").forEach(function (b) {
      b.addEventListener("click", function () { App.go("class-control", { turma: b.dataset.turma }); });
    });
    node.querySelector('[data-act="gerar"]').addEventListener("click", function () {
      var n = 0;
      ativas.forEach(function (t) { n += D.turma_horarios.filter(function (h) { return h.turma_id === t.id; }).length * 4; });
      MO.toast(n + " aulas previstas geradas respeitando o calendário letivo", "ok");
      H.logar("aulas", "insert", "Gerou " + n + " aulas previstas");
    });
    return node;
  };

  V["class-control"] = function (params) {
    var turmaId = (params && params.turma) || D.turmas.filter(function (t) { return t.status === "ativa"; })[0].id;
    var turma = H.turma(turmaId);
    var aulas = D.aulas.filter(function (a) { return a.turma_id === turmaId; }).sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    var proxima = D.aulas.filter(function (a) { return a.turma_id === turmaId && a.status === "prevista"; })
      .sort(function (a, b) { return a.data < b.data ? -1 : 1; })[0] || aulas[0];
    var membros = D.contratos.filter(function (c) { return c.turma_id === turmaId && ["ativo", "renovado", "trancado"].indexOf(c.status) >= 0; });

    var realizadas = aulas.filter(function (a) { return a.status === "realizada"; }).length;
    var previstas = aulas.filter(function (a) { return a.status === "prevista"; }).length;
    var canceladas = aulas.filter(function (a) { return a.status === "cancelada"; }).length;

    var node = UI.el('<div class="stack">'
      + head("Class Control",
        "O teacher registra em menos de 30 segundos no celular. As aulas previstas são geradas pelo calendário letivo — o saldo e a folha saem daqui.",
        '<select class="select" id="sel-turma" style="width:auto;min-width:260px">'
        + D.turmas.filter(function (t) { return t.status === "ativa"; }).map(function (t) {
          return '<option value="' + t.id + '"' + (t.id === turmaId ? " selected" : "") + ">" + UI.esc(t.nome) + "</option>";
        }).join("") + "</select>")

      + '<div class="grid g-4" data-anim>'
      + UI.kpiCard({ label: "Aulas realizadas", value: realizadas, icon: "checkCircle", tone: "ok" })
      + UI.kpiCard({ label: "Previstas à frente", value: previstas, icon: "calendar", tone: "info" })
      + UI.kpiCard({ label: "Canceladas", value: canceladas, icon: "x", tone: "danger" })
      + UI.kpiCard({ label: "Alunos na turma", value: membros.length, icon: "users", tone: "brand" })
      + "</div>"

      + '<div style="display:flex;gap:var(--gutter);align-items:flex-start;flex-wrap:wrap" data-anim>'
      + '<div class="teacher-phone" data-tilt data-tilt-strength="4">'
      + '<div class="teacher-phone__screen">'
      + '<div class="teacher-phone__top">'
      + '<div style="font-size:11px;opacity:.85;letter-spacing:.12em;text-transform:uppercase;font-weight:700">Registro de aula</div>'
      + '<div style="font-family:var(--font-display);font-size:21px;margin-top:4px">' + UI.esc(turma.modalidade + " " + turma.nivel) + "</div>"
      + '<div style="font-size:12.5px;opacity:.9;margin-top:2px">' + (proxima ? UI.dataBr(proxima.data) + " · " + proxima.hora : "—") + " · " + UI.esc(H.nome(turma.teacher_id)) + "</div>"
      + '<div style="margin-top:12px;display:flex;gap:7px;align-items:center;font-size:12px">'
      + '<span id="cron" style="font-weight:800;font-variant-numeric:tabular-nums">00:00</span><span style="opacity:.8">decorridos</span></div>'
      + "</div>"
      + '<div class="teacher-phone__body">'
      + '<div class="eyebrow" style="margin-bottom:9px">Presença</div>'
      + '<div id="att-list"></div>'
      + '<div class="field" style="margin-top:14px"><label>Conteúdo da aula</label>'
      + '<select class="select" id="conteudo"><option>Present Perfect vs Past Simple</option><option>Business small talk</option><option>Phrasal verbs — work</option><option>Conditionals 1 &amp; 2</option><option>Job interview roleplay</option></select></div>'
      + '<button class="btn btn--primary" id="salvar" style="width:100%;margin-top:14px">' + UI.icon("check") + " Salvar registro</button>"
      + '<div id="ok-state" hidden style="text-align:center;padding:26px 0">'
      + '<svg width="72" height="72" viewBox="0 0 72 72" fill="none"><circle cx="36" cy="36" r="31" stroke="var(--ok)" stroke-width="4" id="ok-ring"/>'
      + '<path d="M22 37l10 10 19-21" stroke="var(--ok)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" id="ok-check"/></svg>'
      + '<div style="font-family:var(--font-display);font-size:19px;margin-top:10px">Aula registrada</div>'
      + '<div style="font-size:12.5px;color:var(--ink-3);margin-top:4px" id="ok-time"></div></div>'
      + "</div></div></div>"

      + '<div class="stack" style="flex:1;min-width:320px">'
      + '<div class="card" data-reveal><div class="card__head"><h3>Saldo por aluno</h3></div>'
      + (membros.length ? membros.map(function (c) {
        var s = H.saldoAulas(c.id);
        return '<div style="display:grid;grid-template-columns:1fr 150px auto;gap:12px;align-items:center;padding:9px 0;border-bottom:1px dashed var(--line)">'
          + UI.personCell(c.aluno_id, "Pacote " + c.pacote)
          + '<span class="bar"><i data-grow="' + s.pct + '" style="background:' + (s.restam <= 4 ? "var(--danger)" : "var(--grad-orange)") + '"></i></span>'
          + '<b class="num" style="font-size:13px;min-width:70px;text-align:right">restam ' + s.restam + "</b></div>";
      }).join("") : UI.emptyState("Turma sem alunos vinculados"))
      + "</div>"

      + '<div class="card card--pad0" data-reveal><div style="padding:20px 20px 0"><h3>Histórico de aulas</h3></div>'
      + '<div id="hist"></div></div>'
      + "</div></div></div>");

    var attList = node.querySelector("#att-list");
    var marcados = {};
    membros.forEach(function (c) {
      var row = UI.el('<div class="att"><div style="display:flex;gap:9px;align-items:center;min-width:0">'
        + UI.avatar(H.nome(c.aluno_id), "avatar--sm")
        + '<b style="font-size:13px;font-weight:620;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + UI.esc(H.primeiro(H.nome(c.aluno_id)) + " " + H.nome(c.aluno_id).split(" ").slice(-1)[0]) + "</b></div>"
        + '<div class="att__btns">'
        + '<button class="att__b" data-v="p" title="Presente">' + UI.icon("check", 16) + "</button>"
        + '<button class="att__b" data-v="j" title="Justificada">' + UI.icon("clock", 16) + "</button>"
        + '<button class="att__b" data-v="f" title="Falta">' + UI.icon("x", 16) + "</button>"
        + "</div></div>");
      row.querySelectorAll(".att__b").forEach(function (b) {
        b.addEventListener("click", function () {
          row.querySelectorAll(".att__b").forEach(function (x) { x.classList.remove("is-on"); });
          b.classList.add("is-on");
          marcados[c.aluno_id] = b.dataset.v;
          MO.pop(b);
          if (navigator.vibrate) navigator.vibrate(8);
          var done = Object.keys(marcados).length;
          if (done === membros.length) MO.pulse(node.querySelector("#salvar"));
        });
      });
      attList.appendChild(row);
    });

    var t0 = Date.now(), cronId;
    var cron = node.querySelector("#cron");
    cronId = setInterval(function () {
      if (!document.body.contains(cron)) { clearInterval(cronId); return; }
      var s = Math.floor((Date.now() - t0) / 1000);
      cron.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }, 1000);

    node.querySelector("#salvar").addEventListener("click", function () {
      var faltando = membros.length - Object.keys(marcados).length;
      if (faltando > 0) {
        MO.shake(attList);
        MO.toast(faltando + " aluno(s) sem presença marcada", "warn");
        return;
      }
      var secs = Math.floor((Date.now() - t0) / 1000);
      clearInterval(cronId);
      var body = node.querySelector(".teacher-phone__body");
      var okState = node.querySelector("#ok-state");
      MO.g.to(body.children, {
        opacity: 0, y: -12, duration: 0.3, stagger: 0.03, ease: "power2.in",
        onComplete: function () {
          Array.prototype.forEach.call(body.children, function (c) { if (c !== okState) c.hidden = true; });
          okState.hidden = false;
          MO.g.set(okState, { opacity: 1, y: 0 });
          MO.pop(okState.querySelector("svg"));
          MO.drawPath(node.querySelector("#ok-ring"), { duration: 0.7 });
          MO.drawPath(node.querySelector("#ok-check"), { duration: 0.5, delay: 0.35 });
          node.querySelector("#ok-time").textContent = "Registrado em " + secs + " segundos · saldo atualizado";
        }
      });
      if (proxima) {
        proxima.status = "realizada";
        proxima.conteudo = node.querySelector("#conteudo").value;
        proxima.registrado_em = H.iso(DB.HOJE);
        Object.keys(marcados).forEach(function (pid) {
          D.aula_participantes.push({ aula_id: proxima.id, pessoa_id: pid, presenca: marcados[pid] });
          var c = membros.find(function (m) { return m.aluno_id === pid; });
          if (c && marcados[pid] !== "j") c.encontros_feitos = Math.min(c.encontros_total, c.encontros_feitos + 1);
        });
        H.logar("aulas", "update", "Registrou aula de " + turma.nome, null, proxima.id);
        DB.save();
      }
      MO.toast("Aula registrada em " + secs + "s. Saldo e folha atualizados.", "ok");
    });

    node.querySelector("#sel-turma").addEventListener("change", function () {
      App.go("class-control", { turma: this.value });
    });

    node.querySelector("#hist").appendChild(UI.table([
      { key: "data", label: "Data" }, { key: "hora", label: "Hora" },
      { key: "conteudo", label: "Conteúdo" }, { key: "pres", label: "Presença" }, { key: "st", label: "Situação" }
    ], aulas.slice(0, 20).map(function (a) {
      var ps = D.aula_participantes.filter(function (x) { return x.aula_id === a.id; });
      var pres = ps.filter(function (x) { return x.presenca === "p"; }).length;
      return {
        _id: a.id, data: UI.dataBr(a.data), hora: a.hora,
        conteudo: a.conteudo ? UI.esc(a.conteudo) : '<span style="color:var(--ink-3)">—</span>',
        pres: ps.length ? pres + "/" + ps.length : "—",
        st: UI.statusChip(a.status)
      };
    }), { maxHeight: "440px" }));

    return node;
  };

  V["sucesso-aluno"] = function () {
    var ativos = H.alunosAtivos();
    var scored = ativos.map(function (p) {
      var r = H.riscoChurn(p.id);
      return { p: p, r: r };
    }).sort(function (a, b) { return b.r.score - a.r.score; });

    var alto = scored.filter(function (x) { return x.r.nivel === "alto"; });
    var medio = scored.filter(function (x) { return x.r.nivel === "medio"; });
    var baixo = scored.filter(function (x) { return x.r.nivel === "baixo"; });

    var gatilhos = [
      { nome: "Boas-vindas", quando: "Antes da primeira aula", canal: "Kommo · tarefa para o SA", ativos: 4, cor: "var(--info)", on: true },
      { nome: "Quinzenal", quando: "A cada 14 dias de contrato ativo", canal: "WhatsApp pelo Kommo", ativos: 23, cor: "var(--brand)", on: true },
      { nome: "Baixa frequência", quando: "3 faltas seguidas", canal: "Tarefa + campo no Kommo", ativos: alto.length, cor: "var(--danger)", on: true },
      { nome: "Saldo acabando", quando: "Restam 4 encontros", canal: "Tarefa para o Comercial", ativos: 7, cor: "var(--warn)", on: true },
      { nome: "Parcela em atraso", quando: "5 dias após o vencimento", canal: "Cobrança + aviso ao SA", ativos: 9, cor: "var(--bold-magenta)", on: true },
      { nome: "Aniversário", quando: "No dia", canal: "Mensagem automática", ativos: 2, cor: "var(--accent)", on: false }
    ];

    function laneCards(list, cor) {
      return list.slice(0, 7).map(function (x) {
        return '<div class="mini-card" data-pessoa="' + x.p.id + '" style="cursor:pointer;border-left:3px solid ' + cor + '">'
          + '<div style="display:flex;gap:9px;align-items:center">' + UI.avatar(x.p.nome, "avatar--sm")
          + '<b style="font-size:13px;font-weight:630;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + UI.esc(x.p.nome) + "</b>"
          + '<b class="num" style="font-size:13px;color:' + cor + '">' + x.r.score + "</b></div>"
          + '<div style="font-size:11.5px;color:var(--ink-3);margin-top:6px">' + UI.esc(x.r.motivos[0]) + "</div></div>";
      }).join("") || '<div style="font-size:12.5px;color:var(--ink-3);padding:12px">Ninguém nesta faixa</div>';
    }

    var node = UI.el('<div class="stack">'
      + head("Sucesso do Aluno",
        "O sistema não substitui o Kommo: ele fornece os dados e dispara os gatilhos. O time continua conversando onde já trabalha.",
        '<button class="btn" data-act="enviar">' + UI.icon("link") + " Sincronizar com o Kommo</button>")

      + '<div class="grid g-4" data-anim>'
      + UI.kpiCard({ label: "Risco alto", value: alto.length, icon: "alert", tone: "danger" })
      + UI.kpiCard({ label: "Risco médio", value: medio.length, icon: "clock", tone: "warn" })
      + UI.kpiCard({ label: "Saudáveis", value: baixo.length, icon: "heart", tone: "ok" })
      + UI.kpiCard({ label: "Acompanhamentos no mês", value: D.acompanhamentos.filter(function (a) { return a.data >= "2026-11-01"; }).length, icon: "inbox", tone: "brand" })
      + "</div>"

      + '<div class="card" data-anim data-reveal><div class="card__head"><h3>Gatilhos automáticos</h3>'
      + '<span class="chip chip--info" style="margin-left:auto">Hoje: memória das pessoas · Depois: regras no banco</span></div>'
      + '<div class="grid g-3" style="gap:12px">' + gatilhos.map(function (g, i) {
        return '<div class="mini-card" data-trigger="' + i + '" style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center">'
          + "<div><b style=\"font-weight:640;font-size:14px\">" + UI.esc(g.nome) + "</b>"
          + '<div style="font-size:12px;color:var(--ink-3);margin-top:2px">' + UI.esc(g.quando) + "</div>"
          + '<div style="font-size:11.5px;color:var(--ink-3);margin-top:5px">' + UI.esc(g.canal) + "</div>"
          + '<span class="chip" style="margin-top:8px;background:' + g.cor + '22;color:' + g.cor + '">' + g.ativos + " na fila</span></div>"
          + '<button class="switch ' + (g.on ? "is-on" : "") + '"><i></i></button></div>';
      }).join("") + "</div></div>"

      + '<div class="grid g-3" data-anim>'
      + '<div class="card" data-reveal><div class="lane__head" style="margin-bottom:12px">' + UI.icon("alert", 15) + ' Risco alto <span class="lane__count">' + alto.length + "</span></div>"
      + '<div class="lane">' + laneCards(alto, "var(--danger)") + "</div></div>"
      + '<div class="card" data-reveal><div class="lane__head" style="margin-bottom:12px">' + UI.icon("clock", 15) + ' Risco médio <span class="lane__count">' + medio.length + "</span></div>"
      + '<div class="lane">' + laneCards(medio, "var(--warn)") + "</div></div>"
      + '<div class="card" data-reveal><div class="lane__head" style="margin-bottom:12px">' + UI.icon("heart", 15) + ' Saudáveis <span class="lane__count">' + baixo.length + "</span></div>"
      + '<div class="lane">' + laneCards(baixo, "var(--ok)") + "</div></div>"
      + "</div>"

      + '<div class="card card--pad0" data-anim data-reveal><div style="padding:20px 20px 0"><h3>Acompanhamentos registrados</h3></div><div id="aco"></div></div>'
      + "</div>");

    node.querySelector("#aco").appendChild(UI.table([
      { key: "pessoa", label: "Aluno" }, { key: "tipo", label: "Tipo" }, { key: "canal", label: "Canal" },
      { key: "nota", label: "Registro" }, { key: "autor", label: "Autor" }, { key: "data", label: "Quando" }
    ], D.acompanhamentos.sort(function (a, b) { return a.data < b.data ? 1 : -1; }).slice(0, 18).map(function (a) {
      return {
        _id: a.pessoa_id,
        pessoa: UI.personCell(a.pessoa_id),
        tipo: '<span class="chip chip--accent">' + UI.esc(a.tipo.replace(/_/g, " ")) + "</span>",
        canal: UI.esc(a.canal),
        nota: '<span style="font-size:13px;color:var(--ink-2)">' + UI.esc(a.nota) + "</span>",
        autor: UI.esc(a.autor),
        data: UI.quando(a.data)
      };
    }), { maxHeight: "520px", click: function (pid) { App.go("ficha-360", { id: pid }); } }));

    node.querySelectorAll("[data-pessoa]").forEach(function (c) {
      c.addEventListener("click", function () { App.go("ficha-360", { id: c.dataset.pessoa }); });
    });
    node.querySelectorAll(".switch").forEach(function (sw) {
      sw.addEventListener("click", function () {
        var on = sw.classList.toggle("is-on");
        MO.g.to(sw.querySelector("i"), { x: on ? 18 : 0, duration: 0.42, ease: "elastic.out(1, .62)" });
        MO.toast("Gatilho " + (on ? "ativado" : "pausado"), on ? "ok" : "info");
      });
      if (sw.classList.contains("is-on")) MO.g.set(sw.querySelector("i"), { x: 18 });
    });
    node.querySelector('[data-act="enviar"]').addEventListener("click", function () {
      MO.toast(alto.length + " tarefas criadas no Kommo para o time de SA", "ok");
      H.logar("integration_events", "insert", "Enviou " + alto.length + " tarefas ao Kommo");
    });
    return node;
  };
})();
