(function () {
  "use strict";

  var KEY = "beyou-os.v1";
  var SEED_VERSION = 7;

  var rndState = 20261201;
  function rnd() {
    rndState = (rndState * 1664525 + 1013904223) % 4294967296;
    return rndState / 4294967296;
  }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function chance(p) { return rnd() < p; }
  function id(prefix, n) { return prefix + "_" + String(n).padStart(4, "0"); }

  var HOJE = new Date(2026, 11, 2);

  function d(y, m, day) { return new Date(y, m - 1, day); }
  function iso(dt) { return dt.toISOString().slice(0, 10); }
  function addDays(dt, n) { var x = new Date(dt.getTime()); x.setDate(x.getDate() + n); return x; }
  function addMonths(dt, n) { var x = new Date(dt.getTime()); x.setMonth(x.getMonth() + n); return x; }

  var NOMES = [
    "Ana Beatriz Carvalho", "Rafael Nunes Prado", "Juliana Mendes Rocha", "Lucas Ferreira Lima",
    "Mariana Souza Teixeira", "Pedro Henrique Almeida", "Camila Rezende Barbosa", "Thiago Moreira Pinto",
    "Larissa Queiroz Martins", "Bruno Castro Oliveira", "Fernanda Aguiar Dias", "Gustavo Pereira Ramos",
    "Isabela Monteiro Cruz", "Vinicius Tavares Gomes", "Patrícia Lopes Siqueira", "André Luiz Fontes",
    "Natália Campos Ribeiro", "Felipe Antunes Duarte", "Carolina Vieira Sales", "Marcelo Brandão Neves",
    "Beatriz Nogueira Pires", "Diego Sampaio Correia", "Amanda Freitas Macedo", "Rodrigo Peixoto Lemos",
    "Letícia Barros Cardoso", "Eduardo Vasconcelos Melo", "Priscila Andrade Moura", "Caio Bittencourt Ávila",
    "Renata Guimarães Farias", "Leonardo Cunha Batista", "Sofia Marques Bezerra", "Henrique Dantas Xavier",
    "Gabriela Pacheco Amaral", "Matheus Figueiredo Reis", "Tatiane Coelho Varela", "Otávio Simões Bastos",
    "Elaine Cristina Fogaça", "Ricardo Salgado Pontes", "Vanessa Leite Camargo", "Fábio Serrano Lacerda",
    "Clarice Bomfim Rangel", "Murilo Estrela Pimentel", "Débora Sanches Valente", "Ígor Resende Caminha",
    "Helena Ourique Portela", "Samuel Andrade Trindade", "Yasmin Galvão Perdigão", "Arthur Belchior Pedrosa",
    "Milena Chaves Albuquerque", "Nicolas Barreto Linhares", "Alice Fontoura Guedes", "Theo Villas-Bôas Nery",
    "Cecília Mangabeira Luz", "Benício Alencar Drummond", "Laura Pontes Bulhões", "Davi Lucca Serra Negra",
    "Manuela Tamborim Veloso", "Joaquim Peixe Boi Alves", "Heloísa Caminha Sarmento", "Anthony Gil Maciel"
  ];

  var TEACHERS = [
    "Megan O'Sullivan", "Carlos Eduardo Ventura", "Priya Raghavan", "Marina Esteves Gallo",
    "Daniel Okonkwo", "Beatriz Holanda Cruz", "James Whitfield", "Luana Sacramento Dias"
  ];

  var MODALIDADES = ["In Company", "Particular", "Grupo", "Kids", "Conversação"];
  var NIVEIS = ["A1", "A2", "B1", "B2", "C1"];
  var PACOTES = [22, 44, 66];

  function primeiro(n) { return n.split(" ")[0]; }
  function iniciais(n) {
    var p = n.replace(/[^A-Za-zÀ-ÿ ]/g, "").split(" ").filter(Boolean);
    return ((p[0] || "?")[0] + (p[p.length - 1] || "")[0] || "").toUpperCase();
  }
  function slugMail(n) {
    return n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).join(".");
  }
  function cpf(n) {
    var s = "";
    for (var i = 0; i < 11; i++) s += Math.floor(rnd() * 10);
    return s.slice(0, 3) + "." + s.slice(3, 6) + "." + s.slice(6, 9) + "-" + s.slice(9);
  }
  function fone() { return "(11) 9" + int(1000, 9999) + "-" + int(1000, 9999); }

  function build() {
    rndState = 20261201;

    var pessoas = [], papeis = [], responsabilidades = [];
    var pid = 0;

    var dominios = ["gmail.com", "outlook.com", "hotmail.com", "yahoo.com.br", "icloud.com"];

    TEACHERS.forEach(function (nome) {
      pid++;
      pessoas.push({
        id: id("pes", pid), nome: nome, cpf: cpf(), email: slugMail(nome) + "@beyouschool.com.br",
        telefone: fone(), nascimento: iso(d(int(1982, 1996), int(1, 12), int(1, 28))),
        origem: "beyou_os", notion_page_id: null, criado_em: iso(d(2024, int(1, 12), int(1, 28)))
      });
      papeis.push({ pessoa_id: id("pes", pid), papel: "teacher", ativo: true, desde: "2024-02-01" });
      if (chance(0.3)) papeis.push({ pessoa_id: id("pes", pid), papel: "colaborador", ativo: true, desde: "2024-02-01" });
    });
    var teacherIds = pessoas.map(function (p) { return p.id; });

    NOMES.forEach(function (nome, i) {
      pid++;
      var idade = chance(0.22) ? int(7, 16) : int(18, 58);
      pessoas.push({
        id: id("pes", pid), nome: nome, cpf: idade >= 18 ? cpf() : "",
        email: slugMail(nome) + "@" + pick(dominios), telefone: fone(),
        nascimento: iso(d(2026 - idade, int(1, 12), int(1, 28))),
        origem: chance(0.74) ? "notion_legado" : "kommo",
        notion_page_id: chance(0.74) ? "ntn-" + Math.floor(rnd() * 1e9).toString(16) : null,
        criado_em: iso(addDays(HOJE, -int(20, 900))),
        _menor: idade < 18, _idade: idade
      });
    });

    var alunos = pessoas.slice(TEACHERS.length);
    alunos.forEach(function (p) { papeis.push({ pessoa_id: p.id, papel: "aluno", ativo: chance(0.84), desde: p.criado_em }); });

    var adultos = alunos.filter(function (p) { return !p._menor; });
    alunos.filter(function (p) { return p._menor; }).forEach(function (m) {
      var resp = pick(adultos);
      responsabilidades.push({ responsavel_id: resp.id, dependente_id: m.id, tipo: "responsavel_legal" });
      if (!papeis.some(function (x) { return x.pessoa_id === resp.id && x.papel === "responsavel"; }))
        papeis.push({ pessoa_id: resp.id, papel: "responsavel", ativo: true, desde: m.criado_em });
      if (!papeis.some(function (x) { return x.pessoa_id === resp.id && x.papel === "pagador"; }))
        papeis.push({ pessoa_id: resp.id, papel: "pagador", ativo: true, desde: m.criado_em });
    });
    adultos.forEach(function (p) {
      if (!papeis.some(function (x) { return x.pessoa_id === p.id && x.papel === "pagador"; }) && chance(0.8))
        papeis.push({ pessoa_id: p.id, papel: "pagador", ativo: true, desde: p.criado_em });
    });

    var turmas = [], horarios = [], alocacoes = [];
    var DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    for (var t = 1; t <= 16; t++) {
      var mod = pick(MODALIDADES);
      var niv = pick(NIVEIS);
      var cap = mod === "Particular" ? 1 : mod === "In Company" ? int(6, 10) : int(4, 8);
      var tid = id("tur", t);
      var teacher = pick(teacherIds);
      turmas.push({
        id: tid, nome: mod + " " + niv + " · " + pick(["Manhã", "Tarde", "Noite"]) + " " + String.fromCharCode(64 + t),
        modalidade: mod, nivel: niv, duracao_min: mod === "Kids" ? 50 : 60,
        capacidade: cap, status: chance(0.9) ? "ativa" : "encerrada",
        teacher_id: teacher, criado_em: iso(addDays(HOJE, -int(60, 700)))
      });
      var ndias = mod === "Particular" ? 1 : int(1, 2);
      var usados = [];
      for (var k = 0; k < ndias; k++) {
        var dia; do { dia = pick(DIAS); } while (usados.indexOf(dia) >= 0);
        usados.push(dia);
        horarios.push({ turma_id: tid, dia: dia, hora: pick(["07:00", "08:00", "09:00", "12:00", "14:00", "18:30", "19:00", "20:00"]), vigencia_inicio: iso(addDays(HOJE, -int(60, 400))), vigencia_fim: null });
      }
      alocacoes.push({ turma_id: tid, teacher_id: teacher, inicio: iso(addDays(HOJE, -int(60, 500))), fim: null });
      if (chance(0.25)) {
        var ant = pick(teacherIds);
        if (ant !== teacher) alocacoes.push({ turma_id: tid, teacher_id: ant, inicio: iso(addDays(HOJE, -int(520, 760))), fim: iso(addDays(HOJE, -int(62, 500))) });
      }
    }

    var contratos = [], eventos = [], vinculos = [], obrigacoes = [], cobrancas = [];
    var cid = 0, oid = 0, cbid = 0, evid = 0;
    var ativos = alunos.filter(function (p) { return papeis.some(function (x) { return x.pessoa_id === p.id && x.papel === "aluno" && x.ativo; }); });

    ativos.forEach(function (aluno, i) {
      cid++;
      var pacote = pick(PACOTES);
      var parcelas = pacote === 22 ? 3 : pacote === 44 ? 6 : 9;
      var mensal = pacote === 22 ? int(340, 430) : pacote === 44 ? int(390, 490) : int(430, 560);
      var inicio = addDays(HOJE, -int(20, 420));
      var turma = pick(turmas.filter(function (x) { return x.status === "ativa"; }));
      var resp = responsabilidades.find(function (r) { return r.dependente_id === aluno.id; });
      var pagador = resp ? resp.responsavel_id : aluno.id;
      var feitos = Math.min(pacote, Math.max(0, Math.round((HOJE - inicio) / (1000 * 60 * 60 * 24 * 7) * (pacote === 22 ? 1 : pacote === 44 ? 2 : 2))));
      var status = "ativo";
      if (feitos >= pacote) status = chance(0.55) ? "renovado" : "encerrado";
      if (chance(0.07)) status = "trancado";
      if (chance(0.05)) status = "cancelado";
      var assin = status === "ativo" && chance(0.12) ? "pendente" : "assinado";

      var contrato = {
        id: id("ctr", cid), aluno_id: aluno.id, contratante_id: pagador, pagador_id: pagador,
        turma_id: turma.id, pacote: pacote, parcelas: parcelas, valor_parcela: mensal,
        valor_total: mensal * parcelas, ciclo: 1, contrato_anterior: null,
        inicio: iso(inicio), fim_previsto: iso(addMonths(inicio, parcelas)),
        encontros_total: pacote, encontros_feitos: feitos,
        status: status, assinatura: assin,
        autentique_id: assin === "assinado" ? "aut_" + Math.floor(rnd() * 1e8).toString(36) : null,
        origem: aluno.origem, criado_em: iso(inicio)
      };
      contratos.push(contrato);
      vinculos.push({ contrato_id: contrato.id, turma_id: turma.id, inicio: iso(inicio), fim: null });

      evid++;
      eventos.push({ id: id("evt", evid), contrato_id: contrato.id, tipo: "criado", data: iso(inicio), autor: "Sistema", nota: "Contrato gerado a partir da venda ganha no Kommo" });
      if (status === "trancado") { evid++; eventos.push({ id: id("evt", evid), contrato_id: contrato.id, tipo: "trancamento", data: iso(addDays(HOJE, -int(5, 60))), autor: "Administrativo", nota: "Trancamento solicitado pelo responsável" }); }
      if (status === "cancelado") { evid++; eventos.push({ id: id("evt", evid), contrato_id: contrato.id, tipo: "cancelamento", data: iso(addDays(HOJE, -int(5, 90))), autor: "Administrativo", nota: "Cancelamento com acerto financeiro calculado" }); }
      if (status === "renovado") { evid++; eventos.push({ id: id("evt", evid), contrato_id: contrato.id, tipo: "renovacao", data: iso(addDays(HOJE, -int(2, 40))), autor: "Comercial", nota: "Renovação encadeada ao ciclo seguinte" }); }

      for (var p = 0; p < parcelas; p++) {
        oid++;
        var venc = addMonths(inicio, p);
        var comp = iso(venc).slice(0, 7);
        var venceu = venc < HOJE;
        var st = "aberta";
        if (venceu) st = chance(0.88) ? "paga" : "atrasada";
        if (status === "cancelado" && p > 1) st = "cancelada";
        var ob = {
          id: id("obr", oid), contrato_id: contrato.id, pagador_id: pagador,
          competencia: comp, vencimento: iso(venc), valor: mensal, status: st, parcela: p + 1, de: parcelas
        };
        obrigacoes.push(ob);
        if (st !== "cancelada") {
          cbid++;
          cobrancas.push({
            id: id("cob", cbid), obrigacao_id: ob.id, asaas_id: "pay_" + Math.floor(rnd() * 1e10).toString(36),
            external_reference: ob.id, valor: mensal,
            status: st === "paga" ? "RECEIVED" : st === "atrasada" ? "OVERDUE" : "PENDING",
            pago_em: st === "paga" ? iso(addDays(venc, -int(0, 4))) : null,
            metodo: pick(["PIX", "BOLETO", "CREDIT_CARD"]), conciliada: st === "paga" ? chance(0.93) : false
          });
        }
      }
    });

    var aulas = [], participantes = [];
    var aid = 0;
    turmas.filter(function (t) { return t.status === "ativa"; }).forEach(function (turma) {
      var hs = horarios.filter(function (h) { return h.turma_id === turma.id; });
      var membros = contratos.filter(function (c) { return c.turma_id === turma.id && ["ativo", "renovado", "trancado"].indexOf(c.status) >= 0; });
      for (var w = -10; w <= 4; w++) {
        hs.forEach(function (h) {
          var dt = addDays(HOJE, w * 7 + (DIAS.indexOf(h.dia) - ((HOJE.getDay() + 6) % 7)));
          aid++;
          var passada = dt < HOJE;
          var st = passada ? (chance(0.94) ? "realizada" : "cancelada") : "prevista";
          var aula = {
            id: id("aul", aid), turma_id: turma.id, teacher_id: turma.teacher_id,
            data: iso(dt), hora: h.hora, status: st,
            conteudo: st === "realizada" ? pick(["Present Perfect vs Past Simple", "Business small talk", "Phrasal verbs — work", "Listening: podcast review", "Conditionals 1 & 2", "Pronunciation lab", "Reported speech", "Job interview roleplay"]) : "",
            registrado_em: st === "realizada" ? iso(dt) : null
          };
          aulas.push(aula);
          if (st === "realizada") {
            membros.forEach(function (c) {
              participantes.push({ aula_id: aula.id, pessoa_id: c.aluno_id, contrato_id: c.id, presenca: chance(0.86) ? "p" : chance(0.5) ? "f" : "j" });
            });
          }
        });
      }
    });

    var acompanhamentos = [];
    var acid = 0;
    ativos.forEach(function (a) {
      var n = int(0, 3);
      for (var i = 0; i < n; i++) {
        acid++;
        acompanhamentos.push({
          id: id("aco", acid), pessoa_id: a.id,
          tipo: pick(["boas_vindas", "quinzenal", "baixa_frequencia", "risco_churn", "feedback_teacher"]),
          data: iso(addDays(HOJE, -int(1, 120))), autor: pick(["SA · Bruna", "SA · Tales", "Coordenação"]),
          canal: pick(["WhatsApp", "Ligação", "Presencial"]),
          nota: pick([
            "Aluno pediu mais foco em conversação para reunião com cliente de fora.",
            "Retomou após viagem; combinamos reposição na semana seguinte.",
            "Responsável sinalizou dificuldade de horário; avaliar troca de turma.",
            "Muito satisfeito com o teacher atual; elogiou o material.",
            "Três faltas seguidas; enviamos áudio e agendamos conversa."
          ])
        });
      }
    });

    var fontes = ["kommo", "asaas", "autentique"];
    var tipos = {
      kommo: ["lead.won", "lead.updated", "task.created"],
      asaas: ["PAYMENT_RECEIVED", "PAYMENT_OVERDUE", "PAYMENT_CREATED"],
      autentique: ["document.signed", "document.viewed", "document.created"]
    };
    var integ = [];
    for (var e = 1; e <= 48; e++) {
      var f = pick(fontes);
      var st = chance(0.84) ? "processado" : chance(0.6) ? "erro" : "pendente";
      integ.push({
        id: id("int", e), fonte: f, tipo: pick(tipos[f]),
        idempotency_key: f + ":" + Math.floor(rnd() * 1e12).toString(36),
        status: st, tentativas: st === "erro" ? int(2, 5) : 1,
        recebido_em: iso(addDays(HOJE, -int(0, 14))) + "T" + String(int(7, 21)).padStart(2, "0") + ":" + String(int(0, 59)).padStart(2, "0"),
        erro: st === "erro" ? pick(["CPF ausente no payload", "Pacote inexistente na tabela de configuração", "Turma sem vaga disponível", "Timeout ao chamar a API do Asaas"]) : null,
        duracao_ms: int(90, 1800)
      });
    }

    var audit = [];
    var acoes = [
      ["pessoas", "update", "Alterou telefone"], ["contratos", "insert", "Criou contrato"],
      ["obrigacoes_financeiras", "update", "Marcou parcela como paga"], ["aulas", "update", "Registrou aula"],
      ["pessoa_papeis", "insert", "Adicionou papel pagador"], ["contrato_eventos", "insert", "Registrou trancamento"],
      ["turmas", "update", "Alterou capacidade da turma"], ["pessoas", "merge", "Mesclou cadastros duplicados"]
    ];
    for (var al = 1; al <= 36; al++) {
      var a = pick(acoes);
      audit.push({
        id: id("aud", al), tabela: a[0], acao: a[1], descricao: a[2],
        autor: pick(["Camila (Administrativo)", "Tales (SA)", "Bruna (Coordenação)", "Sistema", "Rafael (Comercial)"]),
        quando: iso(addDays(HOJE, -int(0, 9))) + "T" + String(int(8, 20)).padStart(2, "0") + ":" + String(int(0, 59)).padStart(2, "0"),
        registro: pick(pessoas).id
      });
    }
    audit.sort(function (x, y) { return x.quando < y.quando ? 1 : -1; });

    var duplicatas = [];
    var dupPares = [
      { campos: ["nome", "telefone"], score: 94, motivo: "Nome quase idêntico e mesmo telefone" },
      { campos: ["email"], score: 88, motivo: "Mesmo e-mail em dois cadastros" },
      { campos: ["nome", "nascimento"], score: 76, motivo: "Mesmo nome e data de nascimento" },
      { campos: ["telefone"], score: 71, motivo: "Mesmo telefone, nomes diferentes (possível família)" },
      { campos: ["nome"], score: 64, motivo: "Nome com grafia alternativa" }
    ];
    dupPares.forEach(function (dp, i) {
      var base = alunos[i * 3 + 1];
      var dupId = id("pes", pid + i + 1);
      var variacao = base.nome.replace(/ .*? /, " ");
      pessoas.push({
        id: dupId, nome: i % 2 ? variacao : base.nome.toUpperCase(),
        cpf: i < 2 ? "" : base.cpf, email: dp.campos.indexOf("email") >= 0 ? base.email : slugMail(base.nome) + i + "@gmail.com",
        telefone: dp.campos.indexOf("telefone") >= 0 ? base.telefone : fone(),
        nascimento: dp.campos.indexOf("nascimento") >= 0 ? base.nascimento : iso(d(int(1985, 2010), int(1, 12), int(1, 28))),
        origem: "notion_legado", notion_page_id: "ntn-" + Math.floor(rnd() * 1e9).toString(16),
        criado_em: iso(addDays(HOJE, -int(200, 800))), _menor: false
      });
      papeis.push({ pessoa_id: dupId, papel: "aluno", ativo: false, desde: "2025-01-01" });
      duplicatas.push({
        id: id("dup", i + 1), a_id: base.id, b_id: dupId,
        score: dp.score, campos: dp.campos, motivo: dp.motivo, status: "pendente"
      });
    });

    var db = {
      _v: SEED_VERSION,
      _criado: new Date().toISOString(),
      pessoas: pessoas, pessoa_papeis: papeis, responsabilidades: responsabilidades,
      turmas: turmas, turma_horarios: horarios, teachers_alocacao: alocacoes,
      contratos: contratos, contrato_eventos: eventos, vinculos_turma: vinculos,
      obrigacoes_financeiras: obrigacoes, cobrancas: cobrancas,
      aulas: aulas, aula_participantes: participantes,
      acompanhamentos: acompanhamentos, integration_events: integ, audit_log: audit,
      duplicatas: duplicatas,
      calendario_letivo: [
        { data: "2026-12-25", tipo: "feriado", nome: "Natal" },
        { data: "2027-01-01", tipo: "feriado", nome: "Ano Novo" },
        { data: "2026-12-21", tipo: "recesso", nome: "Recesso de fim de ano (início)" },
        { data: "2027-01-05", tipo: "recesso", nome: "Recesso de fim de ano (fim)" }
      ],
      config: {
        pacotes: [
          { encontros: 22, parcelas: 3, nome: "Trimestral" },
          { encontros: 44, parcelas: 6, nome: "Semestral" },
          { encontros: 66, parcelas: 9, nome: "Anual" }
        ],
        remuneracao: [
          { modalidade: "In Company", hora: 78 }, { modalidade: "Particular", hora: 92 },
          { modalidade: "Grupo", hora: 72 }, { modalidade: "Kids", hora: 68 }, { modalidade: "Conversação", hora: 70 }
        ],
        reposicao: { janela_dias: 30, limite_por_ciclo: 2 }
      },
      etapa_atual: 2
    };
    return db;
  }

  var db = null;
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) { db = JSON.parse(raw); if (db._v !== SEED_VERSION) db = null; }
  } catch (e) { db = null; }
  if (!db) { db = build(); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }

  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    }, 120);
  }

  function pessoa(pid) { return db.pessoas.find(function (p) { return p.id === pid; }); }
  function nome(pid) { var p = pessoa(pid); return p ? p.nome : "—"; }
  function turma(tid) { return db.turmas.find(function (t) { return t.id === tid; }); }
  function papeisDe(pid) { return db.pessoa_papeis.filter(function (x) { return x.pessoa_id === pid; }); }
  function temPapel(pid, papel) { return db.pessoa_papeis.some(function (x) { return x.pessoa_id === pid && x.papel === papel && x.ativo; }); }
  function contratosDe(pid) { return db.contratos.filter(function (c) { return c.aluno_id === pid; }); }

  function alunosAtivos() {
    return db.pessoas.filter(function (p) { return temPapel(p.id, "aluno"); });
  }

  function ocupacao(tid) {
    var t = turma(tid);
    var n = db.contratos.filter(function (c) { return c.turma_id === tid && ["ativo", "renovado"].indexOf(c.status) >= 0; }).length;
    return { ocupadas: n, capacidade: t ? t.capacidade : 0, pct: t && t.capacidade ? Math.min(100, Math.round(n / t.capacidade * 100)) : 0 };
  }

  function saldoAulas(contratoId) {
    var c = db.contratos.find(function (x) { return x.id === contratoId; });
    if (!c) return { feitos: 0, total: 0, restam: 0, pct: 0 };
    var feitos = Math.min(c.encontros_feitos, c.encontros_total);
    return { feitos: feitos, total: c.encontros_total, restam: c.encontros_total - feitos, pct: Math.round(feitos / c.encontros_total * 100) };
  }

  function relogios(contratoId) {
    var c = db.contratos.find(function (x) { return x.id === contratoId; });
    if (!c) return null;
    var obs = db.obrigacoes_financeiras.filter(function (o) { return o.contrato_id === c.id; });
    var pagas = obs.filter(function (o) { return o.status === "paga"; }).length;
    var ped = Math.round(Math.min(c.encontros_feitos, c.encontros_total) / c.encontros_total * 100);
    var fin = obs.length ? Math.round(pagas / obs.length * 100) : 0;
    return { pedagogico: ped, financeiro: fin, gap: ped - fin, encontros: c.encontros_feitos, encontrosTotal: c.encontros_total, parcelas: pagas, parcelasTotal: obs.length };
  }

  function frequencia(pid, limite) {
    var parts = db.aula_participantes.filter(function (x) { return x.pessoa_id === pid; });
    var aulasMap = {};
    db.aulas.forEach(function (a) { aulasMap[a.id] = a; });
    parts.sort(function (a, b) {
      var x = aulasMap[a.aula_id], y = aulasMap[b.aula_id];
      return (x && y) ? (x.data < y.data ? -1 : 1) : 0;
    });
    var out = parts.map(function (p) { return { data: aulasMap[p.aula_id] ? aulasMap[p.aula_id].data : "", presenca: p.presenca }; });
    return limite ? out.slice(-limite) : out;
  }

  function riscoChurn(pid) {
    var f = frequencia(pid, 8);
    if (!f.length) return { score: 10, nivel: "baixo", motivos: ["Sem histórico de aulas"] };
    var faltas = f.filter(function (x) { return x.presenca === "f"; }).length;
    var seq = 0, maxSeq = 0;
    f.forEach(function (x) { if (x.presenca === "f") { seq++; maxSeq = Math.max(maxSeq, seq); } else seq = 0; });
    var ctr = contratosDe(pid);
    var atrasos = 0;
    ctr.forEach(function (c) {
      atrasos += db.obrigacoes_financeiras.filter(function (o) { return o.contrato_id === c.id && o.status === "atrasada"; }).length;
    });
    var acomp = db.acompanhamentos.filter(function (a) { return a.pessoa_id === pid; }).length;
    var score = Math.min(100, faltas * 9 + maxSeq * 13 + atrasos * 16 + (acomp === 0 ? 12 : 0));
    var motivos = [];
    if (maxSeq >= 3) motivos.push(maxSeq + " faltas seguidas");
    else if (faltas >= 2) motivos.push(faltas + " faltas nas últimas 8 aulas");
    if (atrasos) motivos.push(atrasos + " parcela(s) em atraso");
    if (acomp === 0) motivos.push("Nenhum acompanhamento registrado");
    if (!motivos.length) motivos.push("Frequência e pagamentos em dia");
    return { score: score, nivel: score >= 55 ? "alto" : score >= 28 ? "medio" : "baixo", motivos: motivos };
  }

  function pendencias() {
    var out = [];
    db.contratos.forEach(function (c) {
      if (c.status !== "ativo") return;
      if (c.assinatura === "pendente") out.push({ tipo: "assinatura", contrato: c, titulo: "Contrato sem assinatura", pessoa: c.aluno_id, cor: "warn", desde: c.inicio });
    });
    db.obrigacoes_financeiras.filter(function (o) { return o.status === "atrasada"; }).forEach(function (o) {
      out.push({ tipo: "pagamento", obrigacao: o, titulo: "Parcela " + o.parcela + "/" + o.de + " em atraso", pessoa: o.pagador_id, cor: "danger", desde: o.vencimento });
    });
    db.pessoas.forEach(function (p) {
      if (!temPapel(p.id, "aluno")) return;
      if (!p.cpf && !p._menor) out.push({ tipo: "dados", pessoaObj: p, titulo: "Cadastro sem CPF", pessoa: p.id, cor: "info", desde: p.criado_em });
    });
    db.duplicatas.filter(function (d2) { return d2.status === "pendente"; }).forEach(function (d2) {
      out.push({ tipo: "duplicidade", dup: d2, titulo: "Possível duplicidade (" + d2.score + "%)", pessoa: d2.a_id, cor: "warn", desde: "2026-11-20" });
    });
    return out.sort(function (a, b) { return a.desde < b.desde ? -1 : 1; });
  }

  function receitaMensal(meses) {
    var out = [];
    for (var i = meses - 1; i >= 0; i--) {
      var dt = addMonths(HOJE, -i);
      var comp = iso(dt).slice(0, 7);
      var obs = db.obrigacoes_financeiras.filter(function (o) { return o.competencia === comp && o.status !== "cancelada"; });
      var prev = obs.reduce(function (s, o) { return s + o.valor; }, 0);
      var receb = obs.filter(function (o) { return o.status === "paga"; }).reduce(function (s, o) { return s + o.valor; }, 0);
      out.push({ competencia: comp, previsto: prev, recebido: receb, label: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][dt.getMonth()] });
    }
    return out;
  }

  function folhaTeachers(comp) {
    var rem = {};
    db.config.remuneracao.forEach(function (r) { rem[r.modalidade] = r.hora; });
    var map = {};
    db.aulas.filter(function (a) { return a.status === "realizada" && a.data.slice(0, 7) === comp; }).forEach(function (a) {
      var t = turma(a.turma_id);
      if (!t) return;
      if (!map[a.teacher_id]) map[a.teacher_id] = { teacher_id: a.teacher_id, aulas: 0, horas: 0, valor: 0 };
      var h = t.duracao_min / 60;
      map[a.teacher_id].aulas++;
      map[a.teacher_id].horas += h;
      map[a.teacher_id].valor += h * (rem[t.modalidade] || 70);
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.valor - a.valor; });
  }

  function dre(comp) {
    var obs = db.obrigacoes_financeiras.filter(function (o) { return o.competencia === comp && o.status !== "cancelada"; });
    var receita = obs.reduce(function (s, o) { return s + o.valor; }, 0);
    var recebido = obs.filter(function (o) { return o.status === "paga"; }).reduce(function (s, o) { return s + o.valor; }, 0);
    var folha = folhaTeachers(comp).reduce(function (s, f) { return s + f.valor; }, 0);
    var comissoes = receita * 0.045;
    var ferramentas = 2180;
    var estrutura = 7400;
    var custos = folha + comissoes + ferramentas + estrutura;
    return { receita: receita, recebido: recebido, folha: folha, comissoes: comissoes, ferramentas: ferramentas, estrutura: estrutura, custos: custos, resultado: receita - custos, margem: receita ? (receita - custos) / receita : 0 };
  }

  function kpis() {
    var ativos = alunosAtivos();
    var ctrAtivos = db.contratos.filter(function (c) { return ["ativo", "renovado"].indexOf(c.status) >= 0; });
    var mrr = ctrAtivos.reduce(function (s, c) { return s + c.valor_parcela; }, 0);
    var atrasadas = db.obrigacoes_financeiras.filter(function (o) { return o.status === "atrasada"; });
    var aVencer = db.obrigacoes_financeiras.filter(function (o) { return o.status !== "cancelada"; });
    var inad = aVencer.length ? atrasadas.length / aVencer.length : 0;
    var capTotal = 0, ocup = 0;
    db.turmas.filter(function (t) { return t.status === "ativa"; }).forEach(function (t) {
      var o = ocupacao(t.id); capTotal += o.capacidade; ocup += o.ocupadas;
    });
    var semana = db.aulas.filter(function (a) {
      var dt = new Date(a.data + "T12:00:00");
      var diff = (dt - HOJE) / 86400000;
      return diff >= -1 && diff <= 6;
    });
    var risco = ativos.filter(function (p) { return riscoChurn(p.id).nivel === "alto"; }).length;
    return {
      alunos: ativos.length,
      contratos: ctrAtivos.length,
      mrr: mrr,
      inadimplencia: inad,
      atrasadas: atrasadas.length,
      ocupacao: capTotal ? ocup / capTotal : 0,
      vagas: capTotal - ocup,
      aulasSemana: semana.length,
      aulasPrevistas: semana.filter(function (a) { return a.status === "prevista"; }).length,
      risco: risco,
      pendencias: pendencias().length,
      duplicatas: db.duplicatas.filter(function (d2) { return d2.status === "pendente"; }).length,
      erros: db.integration_events.filter(function (e) { return e.status === "erro"; }).length
    };
  }

  function logar(tabela, acao, descricao, autor, registro) {
    db.audit_log.unshift({
      id: "aud_" + Date.now().toString(36),
      tabela: tabela, acao: acao, descricao: descricao,
      autor: autor || (window.BY && window.BY.session ? window.BY.session.nome : "Sistema"),
      quando: new Date().toISOString().slice(0, 16), registro: registro || ""
    });
    if (db.audit_log.length > 200) db.audit_log.length = 200;
    save();
  }

  window.DB = {
    KEY: KEY, HOJE: HOJE, data: db, save: save,
    reset: function () { localStorage.removeItem(KEY); location.reload(); },
    rebuild: function () { db = build(); window.DB.data = db; save(); },
    helpers: {
      pessoa: pessoa, nome: nome, turma: turma, papeisDe: papeisDe, temPapel: temPapel,
      contratosDe: contratosDe, alunosAtivos: alunosAtivos, ocupacao: ocupacao,
      saldoAulas: saldoAulas, relogios: relogios, frequencia: frequencia, riscoChurn: riscoChurn,
      pendencias: pendencias, receitaMensal: receitaMensal, folhaTeachers: folhaTeachers,
      dre: dre, kpis: kpis, logar: logar, iniciais: iniciais, primeiro: primeiro,
      iso: iso, addDays: addDays, addMonths: addMonths
    }
  };
})();
