(function () {
  "use strict";
  var H = DB.helpers, D = DB.data;

  var NAV = [
    { group: "Núcleo" },
    { id: "visao-geral", label: "Visão geral", icon: "grid" },
    { id: "pessoas", label: "Pessoas", icon: "users" },
    { id: "duplicidades", label: "Duplicidades", icon: "merge", badge: "dup" },
    { group: "Operação" },
    { id: "turmas", label: "Turmas e horários", icon: "school" },
    { id: "class-control", label: "Class Control", icon: "calendar" },
    { id: "sucesso-aluno", label: "Sucesso do Aluno", icon: "heart", badge: "risco" },
    { group: "Comercial e dinheiro" },
    { id: "matricula", label: "Matrícula", icon: "bolt" },
    { id: "contratos", label: "Contratos", icon: "file", badge: "pend" },
    { id: "financeiro", label: "Financeiro", icon: "wallet" },
    { group: "Plataforma" },
    { id: "integracoes", label: "Integrações", icon: "plug", badge: "erro" },
    { id: "roadmap", label: "Roadmap", icon: "map" }
  ];

  var TITULOS = {};
  NAV.forEach(function (n) { if (n.id) TITULOS[n.id] = n.label; });
  TITULOS["ficha-360"] = "Ficha 360";

  var PERFIS = [
    { id: "fundador", nome: "Luciana Prado", papel: "Fundadora", acesso: "*", cor: "var(--brand)" },
    { id: "admin", nome: "Camila Rezende", papel: "Administrativo", cor: "var(--cherish-green)",
      acesso: ["visao-geral", "pessoas", "ficha-360", "duplicidades", "turmas", "matricula", "contratos", "financeiro", "integracoes"] },
    { id: "teacher", nome: "Megan O'Sullivan", papel: "Teacher", cor: "var(--true-turquoise)",
      acesso: ["visao-geral", "class-control", "turmas"] },
    { id: "sa", nome: "Tales Monteiro", papel: "Sucesso do Aluno", cor: "var(--inviting-lilac)",
      acesso: ["visao-geral", "pessoas", "ficha-360", "sucesso-aluno", "turmas"] },
    { id: "comercial", nome: "Rafael Nunes", papel: "Comercial", cor: "var(--bold-magenta)",
      acesso: ["visao-geral", "pessoas", "ficha-360", "matricula", "contratos", "turmas"] }
  ];

  var MOB_PREF = ["visao-geral", "pessoas", "class-control", "turmas", "financeiro", "matricula", "contratos", "sucesso-aluno", "integracoes", "roadmap"];
  function isMobile() { return window.matchMedia("(max-width: 900px)").matches; }

  var App = window.App = {
    session: null, atual: null, mini: false, hero: null,

    boot: function () {
      var host = document.createElement("div");
      host.innerHTML = window.BY_SPRITE || "";
      if (host.firstElementChild) document.body.insertBefore(host.firstElementChild, document.body.firstChild);
      document.querySelectorAll("#by-logo .by-flag, #by-flag path").forEach(function (n) { n.setAttribute("fill", "#FF6100"); });
      document.querySelectorAll("#by-logo .by-word").forEach(function (n) { n.setAttribute("fill", "#FFFFF0"); });

      var theme = localStorage.getItem("beyou-os.theme");
      if (theme) document.documentElement.setAttribute("data-theme", theme);

      var gl = document.getElementById("gl");
      if (window.BYGL && BYGL.ok) {
        BYGL.initBackground(gl);
        MO.g.to(gl, { opacity: 1, duration: 1.4, delay: 0.3, ease: "power2.out" });
        var bg = BYGL.bg();
        if (bg) bg.setDark(document.documentElement.getAttribute("data-theme") === "dark");
      }

      var saved = sessionStorage.getItem("beyou-os.perfil");
      if (saved) {
        var p = PERFIS.find(function (x) { return x.id === saved; });
        if (p) { App.session = p; App.renderShell(); App.go(location.hash.slice(1) || "visao-geral"); return; }
      }
      App.renderAuth();
    },

    renderAuth: function () {
      var app = document.getElementById("app");
      app.innerHTML = '<div class="screen auth">'
        + '<div class="auth__stage"><canvas id="hero"></canvas>'
        + '<div class="auth__tagline"><h2>Be bold,<br>be true, Be You.</h2>'
        + "<p>Um banco relacional, integrações idempotentes e permissões reais no lugar de quinze databases espalhadas.</p></div></div>"
        + '<div class="auth__panel"><div>'
        + '<svg class="auth__logo logo-mark" viewBox="0 0 490 300"><use href="#by-logo"/></svg>'
        + '<div class="eyebrow" data-a>Be You OS · protótipo navegável</div>'
        + '<h1 class="display" data-a style="margin-top:10px">Entre com<br>o seu papel.</h1>'
        + '<p data-a style="color:var(--ink-3);margin-top:14px;max-width:46ch">As permissões são por função — RLS no banco, não só na tela. '
        + "Escolha um perfil para ver o sistema exatamente como aquela pessoa vê.</p>"
        + '<div class="profile-list" id="perfis"></div>'
        + '<p data-a style="font-size:12.5px;color:var(--ink-3);margin-top:20px">Dados fictícios guardados no localStorage deste navegador.</p>'
        + "</div></div></div>";

      var list = document.getElementById("perfis");
      PERFIS.forEach(function (p) {
        var b = UI.el('<button class="profile" data-a>'
          + '<span class="profile__av" style="background:' + p.cor + '1f;color:' + p.cor + '">' + H.iniciais(p.nome) + "</span>"
          + '<span><span class="profile__name">' + UI.esc(p.nome) + '</span><span class="profile__role">' + UI.esc(p.papel) + " · "
          + (p.acesso === "*" ? "acesso total" : p.acesso.length + " módulos") + "</span></span>"
          + '<span class="profile__go">' + UI.icon("chevronR") + "</span></button>");
        b.addEventListener("click", function () { App.login(p); });
        list.appendChild(b);
      });

      MO.hydrate(app);
      var items = app.querySelectorAll("[data-a]");
      MO.g.set(items, { opacity: 0, y: 24 });
      MO.g.to(items, { opacity: 1, y: 0, duration: MO.dur(0.9), ease: "expo.out", stagger: 0.06, delay: 0.25 });
      MO.g.fromTo(".auth__logo", { opacity: 0, y: 18, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: MO.dur(1), ease: "expo.out" });
      MO.g.fromTo(".auth__tagline h2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: MO.dur(1.1), ease: "expo.out", delay: 0.5 });
      MO.g.fromTo(".auth__tagline p", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: MO.dur(1), ease: "expo.out", delay: 0.68 });

      var heroCv = document.getElementById("hero");
      if (window.BYGL && BYGL.ok && heroCv && heroCv.clientWidth > 40) App.hero = BYGL.initHero(heroCv);
    },

    login: function (p) {
      App.session = p;
      sessionStorage.setItem("beyou-os.perfil", p.id);
      var done = function () { App.renderShell(); App.go("visao-geral"); };
      var panel = document.querySelector(".auth__panel");
      if (App.hero) App.hero.exit(function () {});
      MO.g.to(panel.children, { opacity: 0, y: -20, duration: MO.dur(0.4), stagger: 0.03, ease: "power2.in" });
      MO.g.to(".auth", {
        opacity: 0, scale: 1.03, filter: "blur(10px)", duration: MO.dur(0.5), delay: 0.2, ease: "power2.in",
        onComplete: function () { if (App.hero) App.hero.dispose(); App.hero = null; done(); }
      });
    },

    logout: function () {
      sessionStorage.removeItem("beyou-os.perfil");
      App.session = null;
      MO.g.to("#app", {
        opacity: 0, scale: 0.98, duration: MO.dur(0.35), ease: "power2.in",
        onComplete: function () {
          App.renderAuth();
          MO.g.fromTo("#app", { opacity: 0, scale: 1.02 }, { opacity: 1, scale: 1, duration: MO.dur(0.5), ease: "power3.out" });
        }
      });
    },

    pode: function (id) {
      if (!App.session) return false;
      if (App.session.acesso === "*") return true;
      return App.session.acesso.indexOf(id) >= 0;
    },

    renderShell: function () {
      var s = App.session;
      var app = document.getElementById("app");
      app.innerHTML = '<div class="screen shell' + (App.mini ? " is-mini" : "") + '" id="shell">'
        + '<aside class="rail">'
        + '<div class="rail__top"><svg class="rail__logo logo-mark" viewBox="0 0 490 300"><use href="#by-logo"/></svg>'
        + '<button class="rail__collapse" id="collapse" title="Recolher menu">' + UI.icon("panel") + "</button>"
        + '<button class="rail__close" id="nav-close" aria-label="Fechar menu">' + UI.icon("x", 18) + "</button></div>"
        + '<div class="rail__scroll" id="nav"><i class="nav-pill"></i></div>'
        + '<div class="rail__foot"><button class="rail__user" id="user">'
        + '<span class="profile__av" style="width:34px;height:34px;border-radius:11px;font-size:12px;background:' + s.cor + '1f;color:' + s.cor + '">' + H.iniciais(s.nome) + "</span>"
        + '<span style="min-width:0"><span class="profile__name" style="font-size:13.5px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + UI.esc(s.nome) + "</span>"
        + '<span class="profile__role" style="font-size:11.5px">' + UI.esc(s.papel) + "</span></span>"
        + '<span style="color:var(--ink-3)">' + UI.icon("logout", 16) + "</span></button></div>"
        + "</aside>"
        + '<main class="main">'
        + '<header class="topbar">'
        + '<button class="icon-btn topbar__menu" id="nav-toggle" aria-label="Abrir menu">' + UI.icon("menu") + "</button>"
        + '<div class="crumbs"><span>Be You OS</span>' + UI.icon("chevronR", 13) + '<b id="crumb">Visão geral</b></div>'
        + '<div class="topbar__spacer"></div>'
        + '<button class="kbd-search" id="search">' + UI.icon("search", 16) + "<span>Buscar ou executar…</span><kbd>Ctrl K</kbd></button>"
        + '<button class="icon-btn" id="bell" title="Pendências">' + UI.icon("bell") + '<i class="icon-btn__dot"></i></button>'
        + '<button class="icon-btn" id="audit" title="audit_log">' + UI.icon("history") + "</button>"
        + '<button class="icon-btn" id="theme" title="Tema">' + UI.icon("sun") + "</button>"
        + "</header>"
        + '<div class="view-scroll"><div class="view" id="view"></div></div>'
        + "</main>"
        + '<div class="nav-scrim" id="nav-scrim"></div>'
        + '<nav class="mobnav" id="mobnav"></nav>'
        + "</div>";

      var nav = document.getElementById("nav");
      NAV.forEach(function (n) {
        if (n.group) { nav.appendChild(UI.el('<div class="rail__group eyebrow">' + n.group + "</div>")); return; }
        var permit = App.pode(n.id);
        var b = UI.el('<button class="nav-item' + (permit ? "" : " is-locked") + '" data-id="' + n.id + '" title="' + UI.esc(n.label) + '">'
          + UI.icon(n.icon) + '<span class="nav-item__label">' + UI.esc(n.label) + "</span>"
          + (n.badge ? '<span class="nav-item__badge" data-badge="' + n.badge + '" hidden>0</span>' : "<span></span>") + "</button>");
        b.addEventListener("click", function () {
          if (!permit) {
            MO.shake(b);
            MO.toast("RLS: o papel " + s.papel + " não tem acesso a " + n.label, "warn");
            return;
          }
          App.go(n.id);
        });
        nav.appendChild(b);
      });

      var mob = document.getElementById("mobnav");
      var mobItems = MOB_PREF.filter(function (id) { return App.pode(id); }).slice(0, 4).map(function (id) {
        return NAV.filter(function (n) { return n.id === id; })[0];
      });
      mobItems.forEach(function (n) {
        var b = UI.el('<button data-mob="' + n.id + '">' + UI.icon(n.icon)
          + (n.badge ? '<span class="mobnav__badge" data-badge="' + n.badge + '" hidden>0</span>' : "")
          + "<span>" + UI.esc(n.label.split(" ")[0]) + "</span></button>");
        b.addEventListener("click", function () { App.go(n.id); });
        mob.appendChild(b);
      });
      var more = UI.el('<button data-mob="__menu">' + UI.icon("menu") + "<span>Menu</span></button>");
      more.addEventListener("click", function () { App.nav(true); });
      mob.appendChild(more);

      document.getElementById("nav-toggle").addEventListener("click", function () { App.nav(); });
      document.getElementById("nav-close").addEventListener("click", function () { App.nav(false); });
      document.getElementById("nav-scrim").addEventListener("click", function () { App.nav(false); });

      document.getElementById("collapse").addEventListener("click", function () {
        App.mini = !App.mini;
        document.getElementById("shell").classList.toggle("is-mini", App.mini);
        setTimeout(function () { App.syncPill(); }, 360);
      });
      document.getElementById("user").addEventListener("click", function () {
        var m = UI.modal("Trocar de perfil",
          '<p style="color:var(--ink-3);margin:0 0 16px;font-size:14px">As permissões vêm do papel da pessoa, aplicadas por RLS no Supabase. Troque para ver o mesmo sistema por outros olhos.</p>'
          + '<div class="profile-list">' + PERFIS.map(function (p) {
            return '<button class="profile" data-perfil="' + p.id + '">'
              + '<span class="profile__av" style="background:' + p.cor + '1f;color:' + p.cor + '">' + H.iniciais(p.nome) + "</span>"
              + '<span><span class="profile__name">' + UI.esc(p.nome) + '</span><span class="profile__role">' + UI.esc(p.papel) + "</span></span>"
              + '<span class="profile__go">' + (p.id === s.id ? UI.icon("check") : UI.icon("chevronR")) + "</span></button>";
          }).join("") + "</div>",
          '<button class="btn btn--danger" id="sair">' + UI.icon("logout") + ' Sair</button><button class="btn" data-close>Fechar</button>');
        m.node.querySelectorAll("[data-perfil]").forEach(function (b) {
          b.addEventListener("click", function () {
            var p = PERFIS.find(function (x) { return x.id === b.dataset.perfil; });
            m.close();
            App.session = p;
            sessionStorage.setItem("beyou-os.perfil", p.id);
            App.renderShell();
            App.go(App.pode(App.atual) ? App.atual : "visao-geral");
            MO.toast("Agora você vê o sistema como " + p.papel, "info");
          });
        });
        m.node.querySelector("#sair").addEventListener("click", function () { m.close(); App.logout(); });
      });
      document.getElementById("theme").addEventListener("click", function (e) { App.toggleTheme(e.currentTarget); });
      document.getElementById("search").addEventListener("click", function () { App.palette(); });
      document.getElementById("audit").addEventListener("click", function () { App.auditDrawer(); });
      document.getElementById("bell").addEventListener("click", function () { App.pendDrawer(); });

      App.paintThemeIcon();
      App.refreshBadges();
      MO.hydrate(app);

      if (!isMobile()) MO.g.fromTo(".rail", { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: MO.dur(0.7), ease: "expo.out" });
      MO.g.fromTo(".topbar", { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: MO.dur(0.6), ease: "expo.out", delay: 0.1 });
      MO.g.fromTo(".nav-item", { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: MO.dur(0.5), ease: "power3.out", stagger: 0.025, delay: 0.15 });
    },

    nav: function (v) {
      var sh = document.getElementById("shell");
      if (!sh) return;
      var on = v == null ? !sh.classList.contains("nav-open") : !!v;
      sh.classList.toggle("nav-open", on);
      if (on) setTimeout(function () { App.syncPill(); }, 360);
    },

    syncPill: function () {
      var pill = document.querySelector(".nav-pill");
      var act = document.querySelector(".nav-item.is-active");
      if (pill && act) MO.movePill(pill, act);
    },

    refreshBadges: function () {
      var k = H.kpis();
      var vals = { dup: k.duplicatas, pend: H.pendencias().filter(function (p) { return p.tipo !== "duplicidade"; }).length, erro: k.erros, risco: k.risco };
      document.querySelectorAll("[data-badge]").forEach(function (b) {
        var v = vals[b.dataset.badge] || 0;
        b.hidden = !v;
        if (v && b.textContent !== String(v)) { b.textContent = v; MO.pop(b); }
      });
      var dot = document.querySelector(".icon-btn__dot");
      if (dot) dot.style.display = H.pendencias().length ? "" : "none";
    },

    go: function (id, params) {
      if (!window.VIEWS[id]) id = "visao-geral";
      if (!App.pode(id)) {
        MO.toast("Sem acesso a esse módulo no papel atual", "warn");
        id = "visao-geral";
      }
      App.atual = id;
      location.hash = id;
      var view = document.getElementById("view");
      if (!view) return;

      document.querySelectorAll(".nav-item").forEach(function (b) {
        b.classList.toggle("is-active", b.dataset.id === id || (id === "ficha-360" && b.dataset.id === "pessoas"));
      });
      document.querySelectorAll("[data-mob]").forEach(function (b) {
        b.classList.toggle("is-active", b.dataset.mob === id || (id === "ficha-360" && b.dataset.mob === "pessoas"));
      });
      App.nav(false);
      requestAnimationFrame(function () { App.syncPill(); });

      var crumb = document.getElementById("crumb");
      if (crumb) {
        var txt = TITULOS[id] || id;
        if (crumb.textContent !== txt) {
          MO.g.fromTo(crumb, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: MO.dur(0.35), ease: "power3.out" });
          crumb.textContent = txt;
        }
      }

      MO.swap(view, function () {
        try { return window.VIEWS[id](params || {}); }
        catch (e) {
          console.error(e);
          return UI.el('<div class="card">' + UI.emptyState("Não foi possível montar esta tela: " + e.message, "alert") + "</div>");
        }
      });
      App.refreshBadges();
      var bg = window.BYGL && BYGL.bg();
      if (bg) bg.setAmp(id === "visao-geral" || id === "roadmap" ? 1 : 0.55);
    },

    toggleTheme: function (origin) {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      MO.themeSwap(origin, function () {
        if (dark) document.documentElement.removeAttribute("data-theme");
        else document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("beyou-os.theme", dark ? "light" : "dark");
        App.paintThemeIcon();
        var bg = window.BYGL && BYGL.bg();
        if (bg) bg.setDark(!dark);
      });
    },

    paintThemeIcon: function () {
      var b = document.getElementById("theme");
      if (!b) return;
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      b.innerHTML = UI.icon(dark ? "moon" : "sun");
      MO.g.fromTo(b.firstElementChild, { rotate: -90, opacity: 0, scale: 0.6 },
        { rotate: 0, opacity: 1, scale: 1, duration: MO.dur(0.6), ease: "elastic.out(1, .6)" });
    },

    auditDrawer: function () {
      UI.drawer("audit_log · trilha imutável",
        '<p style="color:var(--ink-3);font-size:13.5px;margin:0 0 18px">Toda alteração guarda quem, quando e o antes/depois. Alimentado por triggers em todas as tabelas operacionais.</p>'
        + '<div class="timeline">' + D.audit_log.slice(0, 30).map(function (a) {
          return '<div class="timeline__item"><b style="font-size:13.5px;font-weight:640">' + UI.esc(a.descricao) + "</b>"
            + '<div class="timeline__when">' + UI.esc(a.autor) + " · " + UI.quando(a.quando)
            + ' · <code style="font-family:var(--font-mono);font-size:11px">' + a.tabela + " · " + a.acao + "</code></div></div>";
        }).join("") + "</div>");
    },

    pendDrawer: function () {
      var pend = H.pendencias();
      var d = UI.drawer("Pendências · " + pend.length,
        '<p style="color:var(--ink-3);font-size:13.5px;margin:0 0 18px">Sem assinatura, sem pagamento, dados faltando e duplicidades. No painel, não no e-mail de alguém.</p>'
        + (pend.length ? pend.slice(0, 30).map(function (p) {
          return '<button class="mini-card" data-p="' + p.pessoa + '" style="display:grid;grid-template-columns:auto 1fr auto;gap:11px;align-items:center;width:100%;text-align:left;margin-bottom:9px">'
            + '<span class="chip chip--' + p.cor + ' chip--dot"></span>'
            + "<span><b style=\"font-size:13.5px;font-weight:630\">" + UI.esc(p.titulo) + "</b>"
            + '<span style="display:block;font-size:12px;color:var(--ink-3)">' + UI.esc(H.nome(p.pessoa)) + " · desde " + UI.dataCurta(p.desde) + "</span></span>"
            + '<span style="color:var(--ink-3)">' + UI.icon("chevronR", 16) + "</span></button>";
        }).join("") : UI.emptyState("Nada pendente", "checkCircle")));
      d.node.querySelectorAll("[data-p]").forEach(function (b) {
        b.addEventListener("click", function () { d.close(); App.go("ficha-360", { id: b.dataset.p }); });
      });
    },

    palette: function () {
      var cmds = [];
      NAV.forEach(function (n) {
        if (!n.id) return;
        cmds.push({ icon: n.icon, label: n.label, hint: "Módulo", run: function () { App.go(n.id); }, locked: !App.pode(n.id) });
      });
      cmds.push({ icon: "bolt", label: "Simular venda ganha do Kommo", hint: "Ação", run: function () { App.go("matricula", { auto: 1 }); }, locked: !App.pode("matricula") });
      cmds.push({ icon: "history", label: "Abrir audit_log", hint: "Ação", run: function () { App.auditDrawer(); } });
      cmds.push({ icon: "bell", label: "Ver pendências", hint: "Ação", run: function () { App.pendDrawer(); } });
      cmds.push({ icon: "sun", label: "Alternar tema", hint: "Ação", run: function () { App.toggleTheme(document.getElementById("theme")); } });
      cmds.push({ icon: "refresh", label: "Regerar dados de demonstração", hint: "Ação", run: function () { DB.rebuild(); App.go(App.atual); MO.toast("Base de demonstração regerada", "ok"); } });
      cmds.push({ icon: "logout", label: "Trocar de perfil / sair", hint: "Conta", run: function () { App.logout(); } });
      H.alunosAtivos().slice(0, 40).forEach(function (p) {
        cmds.push({ icon: "user", label: p.nome, hint: "Pessoa", run: function () { App.go("ficha-360", { id: p.id }); }, locked: !App.pode("ficha-360") });
      });

      var node = UI.el('<div class="palette"><input class="palette__input" placeholder="Buscar módulo, pessoa ou ação…" autofocus>'
        + '<div class="palette__list"></div></div>');
      var input = node.querySelector(".palette__input");
      var list = node.querySelector(".palette__list");
      var sel = 0, shown = [];

      function paint() {
        var q = input.value.toLowerCase().trim();
        shown = cmds.filter(function (c) { return !q || c.label.toLowerCase().indexOf(q) >= 0 || c.hint.toLowerCase().indexOf(q) >= 0; }).slice(0, 12);
        sel = 0;
        list.innerHTML = shown.map(function (c, i) {
          return '<button class="palette__item' + (i === 0 ? " is-sel" : "") + '" data-i="' + i + '">'
            + '<span style="color:var(--ink-3)">' + UI.icon(c.icon, 17) + "</span>"
            + "<span>" + UI.esc(c.label) + (c.locked ? ' <span class="chip chip--warn" style="margin-left:6px">sem acesso</span>' : "") + "</span>"
            + "<small>" + UI.esc(c.hint) + "</small></button>";
        }).join("") || '<div class="empty" style="padding:28px">Nada encontrado</div>';
        list.querySelectorAll(".palette__item").forEach(function (b) {
          b.addEventListener("click", function () { exec(parseInt(b.dataset.i, 10)); });
        });
        MO.g.fromTo(list.children, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: MO.dur(0.3), stagger: 0.015, ease: "power2.out" });
      }
      function exec(i) {
        var c = shown[i];
        if (!c) return;
        if (c.locked) { MO.toast("Sem acesso nesse papel", "warn"); return; }
        close();
        setTimeout(function () { c.run(); }, 90);
      }
      function move(d) {
        var items = list.querySelectorAll(".palette__item");
        if (!items.length) return;
        items[sel].classList.remove("is-sel");
        sel = (sel + d + items.length) % items.length;
        items[sel].classList.add("is-sel");
        items[sel].scrollIntoView({ block: "nearest" });
      }
      input.addEventListener("input", paint);
      input.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
        else if (e.key === "Enter") { e.preventDefault(); exec(sel); }
      });
      var close = MO.openOverlay(node, "palette");
      paint();
      setTimeout(function () { input.focus(); }, 60);
    }
  };

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (App.session && !document.querySelector(".palette")) App.palette();
    }
  });

  window.addEventListener("hashchange", function () {
    var id = location.hash.slice(1);
    if (App.session && id && id !== App.atual) App.go(id);
  });

  var rzT;
  window.addEventListener("resize", function () {
    clearTimeout(rzT);
    rzT = setTimeout(function () { App.syncPill(); }, 140);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", App.boot);
  else App.boot();
})();
