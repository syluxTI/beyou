(function () {
  "use strict";

  var ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    merge: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    sign: '<path d="M3 17c3.5 0 3.5-10 7-10s3.5 10 7 10 3.5-4 4-4"/><path d="M2 21h20"/>',
    school: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><circle cx="17" cy="13" r="1.4"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.3 3-5.5A5.5 5.5 0 0 0 12 5a5.5 5.5 0 0 0-10 3.5C2 10.7 3.5 12.5 5 14l7 7z"/>',
    plug: '<path d="M9 2v6M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
    map: '<path d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    trendUp: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    trendDown: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    chevronR: '<path d="m9 18 6-6-6-6"/>',
    chevronL: '<path d="m15 18-6-6 6-6"/>',
    chevronD: '<path d="m6 9 6 6 6-6"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    panel: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v5h-5"/>',
    play: '<path d="m6 4 14 8-14 8z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    history: '<path d="M3 12a9 9 0 1 0 2.6-6.4"/><path d="M3 4v5h5"/><path d="M12 8v4.5l3 1.8"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 7 10 6 10-6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    idcard: '<rect x="2" y="4" width="20" height="16" rx="3"/><circle cx="9" cy="11" r="2.4"/><path d="M5 17c.7-1.6 2.2-2.4 4-2.4s3.3.8 4 2.4M15 9h4M15 13h3"/>',
    cake: '<path d="M4 20h16v-6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3z"/><path d="M12 11V7M8 11V8M16 11V8"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'
  };

  function narrow() { return window.innerWidth < 760; }

  function icon(name, size) {
    var p = ICONS[name] || ICONS.grid;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
      + (size ? ' width="' + size + '" height="' + size + '"' : "") + '>' + p + "</svg>";
  }

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function frag(html) {
    var t = document.createElement("template");
    t.innerHTML = html;
    return t.content;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  var BRL2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function money(v, cents) { return (cents ? BRL2 : BRL).format(v || 0); }
  function pct(v, dec) { return (v * 100).toFixed(dec == null ? 1 : dec).replace(".", ",") + "%"; }
  function dataBr(s) {
    if (!s) return "—";
    var p = String(s).slice(0, 10).split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
  }
  function dataCurta(s) {
    if (!s) return "—";
    var p = String(s).slice(0, 10).split("-");
    var m = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    return p[2] + " " + m[parseInt(p[1], 10) - 1];
  }
  function quando(s) {
    if (!s) return "—";
    var d = new Date(s.length <= 10 ? s + "T12:00:00" : s);
    var diff = Math.floor((DB.HOJE - d) / 86400000);
    if (diff <= 0) return "hoje";
    if (diff === 1) return "ontem";
    if (diff < 7) return "há " + diff + " dias";
    if (diff < 30) return "há " + Math.floor(diff / 7) + " sem";
    return dataCurta(s);
  }

  function ring(pct, size, stroke, color, center) {
    size = size || 96; stroke = stroke || 9;
    var r = (size - stroke) / 2;
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px">'
      + '<svg width="' + size + '" height="' + size + '">'
      + '<circle class="ring__track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '"/>'
      + '<circle class="ring__fill" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '"'
      + (color ? ' style="stroke:' + color + '"' : "") + ' data-ring="' + pct + '"/>'
      + "</svg>"
      + '<div class="ring__center">' + (center || "") + "</div></div>";
  }

  function areaChart(series, opts) {
    opts = opts || {};
    var nw = narrow();
    var w = nw ? 430 : 760, h = opts.height || 220, pad = { t: 16, r: 10, b: 28, l: nw ? 34 : 46 };
    var fs = nw ? 13 : 10.5;
    var vals = [];
    series.forEach(function (s) { s.data.forEach(function (d) { vals.push(d); }); });
    var max = Math.max.apply(null, vals) * 1.12 || 1;
    var n = series[0].data.length;
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    function X(i) { return pad.l + (n <= 1 ? iw / 2 : i / (n - 1) * iw); }
    function Y(v) { return pad.t + ih - (v / max) * ih; }

    function smooth(data) {
      var p = "M" + X(0) + " " + Y(data[0]);
      for (var i = 0; i < data.length - 1; i++) {
        var x0 = X(i), y0 = Y(data[i]), x1 = X(i + 1), y1 = Y(data[i + 1]);
        var cx = (x0 + x1) / 2;
        p += " C" + cx + " " + y0 + "," + cx + " " + y1 + "," + x1 + " " + y1;
      }
      return p;
    }

    var gridLines = "";
    for (var k = 0; k <= 3; k++) {
      var y = pad.t + (ih / 3) * k;
      gridLines += '<line x1="' + pad.l + '" y1="' + y + '" x2="' + (w - pad.r) + '" y2="' + y + '" stroke="var(--line)" stroke-dasharray="3 5"/>';
      gridLines += '<text x="' + (pad.l - 7) + '" y="' + (y + 4) + '" text-anchor="end" font-size="' + fs + '" fill="var(--ink-3)">'
        + (max * (1 - k / 3) >= 1000 ? Math.round(max * (1 - k / 3) / 1000) + "k" : Math.round(max * (1 - k / 3))) + "</text>";
    }

    var labels = "";
    var skip = nw && (opts.labels || []).length > 7 ? 2 : 1;
    (opts.labels || []).forEach(function (l, i) {
      if (i % skip !== 0 && i !== (opts.labels.length - 1)) return;
      labels += '<text x="' + X(i) + '" y="' + (h - 7) + '" text-anchor="middle" font-size="' + fs + '" fill="var(--ink-3)">' + esc(l) + "</text>";
    });

    var defs = "", body = "", dots = "";
    series.forEach(function (s, si) {
      var gid = "ag" + si + "_" + Math.random().toString(36).slice(2, 7);
      defs += '<linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">'
        + '<stop offset="0%" stop-color="' + s.color + '" stop-opacity="' + (s.fill == null ? 0.26 : s.fill) + '"/>'
        + '<stop offset="100%" stop-color="' + s.color + '" stop-opacity="0"/></linearGradient>';
      var line = smooth(s.data);
      var area = line + " L" + X(n - 1) + " " + (pad.t + ih) + " L" + X(0) + " " + (pad.t + ih) + " Z";
      body += '<path d="' + area + '" fill="url(#' + gid + ')" data-area data-delay="' + (0.3 + si * 0.1) + '"/>';
      body += '<path d="' + line + '" fill="none" stroke="' + s.color + '" stroke-width="' + (s.width || 2.6) + '" stroke-linecap="round" stroke-linejoin="round"'
        + (s.dash ? ' stroke-dasharray="' + s.dash + '"' : ' data-draw data-delay="' + (0.15 + si * 0.12) + '"') + "/>";
      s.data.forEach(function (v, i) {
        dots += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3.4" fill="var(--surface-raised)" stroke="' + s.color + '" stroke-width="2.2" opacity="0" class="pt" data-si="' + si + '" data-i="' + i + '"/>';
      });
    });

    var hit = "";
    for (var i2 = 0; i2 < n; i2++) {
      hit += '<rect class="hit" x="' + (X(i2) - iw / n / 2) + '" y="' + pad.t + '" width="' + (iw / n) + '" height="' + ih + '" fill="transparent" data-i="' + i2 + '"/>';
    }

    return '<div class="chart-wrap"><svg viewBox="0 0 ' + w + " " + h + '" style="width:100%;height:auto;display:block;overflow:visible">'
      + "<defs>" + defs + "</defs>" + gridLines + body + dots + labels + hit + "</svg><div class=\"chart-tip\"></div></div>";
  }

  function wireChart(wrap, series, labels, fmt) {
    if (!wrap) return;
    var tip = wrap.querySelector(".chart-tip");
    var pts = wrap.querySelectorAll(".pt");
    wrap.querySelectorAll(".hit").forEach(function (r) {
      var show = function () {
        var i = parseInt(r.dataset.i, 10);
        var lines = series.map(function (s) {
          return '<span style="color:' + s.color + '">●</span> ' + s.name + " " + (fmt ? fmt(s.data[i]) : s.data[i]);
        }).join("<br>");
        tip.innerHTML = "<b>" + (labels[i] || "") + "</b><br>" + lines;
        var box = wrap.getBoundingClientRect();
        var rb = r.getBoundingClientRect();
        var active = wrap.querySelector('.pt[data-si="0"][data-i="' + i + '"]');
        var cy = active ? active.getBoundingClientRect().top - box.top : box.height / 2;
        tip.style.left = (rb.left - box.left + rb.width / 2) + "px";
        tip.style.top = cy + "px";
        MO.g.to(tip, { opacity: 1, duration: 0.18 });
        pts.forEach(function (p) {
          MO.g.to(p, { opacity: parseInt(p.dataset.i, 10) === i ? 1 : 0, scale: parseInt(p.dataset.i, 10) === i ? 1.25 : 1, duration: 0.22, transformOrigin: "center" });
        });
      };
      r.addEventListener("pointerenter", show);
      r.addEventListener("pointerdown", show);
    });
    wrap.addEventListener("pointerleave", function () {
      MO.g.to(tip, { opacity: 0, duration: 0.2 });
      MO.g.to(pts, { opacity: 0, duration: 0.2 });
    });
  }

  function barChart(data, opts) {
    opts = opts || {};
    var max = Math.max.apply(null, data.map(function (d) { return d.v; })) || 1;
    var rows = data.map(function (d) {
      var p = Math.round(d.v / max * 100);
      return '<div style="display:grid;grid-template-columns:' + (opts.labelW && !narrow() ? opts.labelW : (narrow() ? "88px" : "116px")) + ' 1fr auto;gap:10px;align-items:center;padding:7px 0">'
        + '<span style="font-size:13px;color:var(--ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(d.label) + "</span>"
        + '<span class="bar"><i data-grow="' + p + '" data-delay="' + (0.15 + 0.05 * data.indexOf(d)) + '"' + (d.color ? ' style="background:' + d.color + '"' : "") + "></i></span>"
        + '<b class="num" style="font-size:13px;min-width:' + (narrow() ? "44px" : (opts.valW || "56px")) + ';text-align:right">' + esc(d.text || d.v) + "</b></div>";
    }).join("");
    return '<div>' + rows + "</div>";
  }

  function columnChart(data, opts) {
    opts = opts || {};
    var h = opts.height || 150;
    var max = Math.max.apply(null, data.map(function (d) { return d.v; })) || 1;
    var cols = data.map(function (d) {
      var hh = Math.max(3, Math.round(d.v / max * h));
      return '<div style="display:flex;flex-direction:column;align-items:center;gap:7px;flex:1;min-width:0">'
        + '<div style="height:' + h + 'px;display:flex;align-items:flex-end;width:100%;justify-content:center">'
        + '<i title="' + esc(d.text || d.v) + '" style="display:block;width:100%;max-width:34px;height:' + hh + 'px;border-radius:7px 7px 3px 3px;background:' + (d.color || "var(--grad-orange)") + '"></i></div>'
        + '<span style="font-size:10.5px;color:var(--ink-3);white-space:nowrap">' + esc(d.label) + "</span></div>";
    }).join("");
    return '<div data-barset data-delay="' + (opts.delay || 0.2) + '" style="display:flex;gap:6px;align-items:flex-end">' + cols + "</div>";
  }

  function sparkline(data, color) {
    var w = 200, h = 46;
    var max = Math.max.apply(null, data) || 1, min = Math.min.apply(null, data);
    var rng = max - min || 1;
    var pts = data.map(function (v, i) {
      return (i / (data.length - 1) * w) + " " + (h - ((v - min) / rng) * (h - 8) - 4);
    });
    var line = "M" + pts.join(" L");
    var area = line + " L" + w + " " + h + " L0 " + h + " Z";
    var gid = "sp" + Math.random().toString(36).slice(2, 8);
    return '<svg class="kpi__spark" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none">'
      + '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="' + color + '" stop-opacity=".3"/><stop offset="100%" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>'
      + '<path d="' + area + '" fill="url(#' + gid + ')" data-area data-delay=".45"/>'
      + '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2" vector-effect="non-scaling-stroke" data-draw data-delay=".3" data-dur="1.1"/></svg>';
  }

  function donut(parts, size) {
    size = size || 150;
    var total = parts.reduce(function (s, p) { return s + p.v; }, 0) || 1;
    var r = size / 2 - 14, cx = size / 2, cy = size / 2;
    var acc = 0, segs = "";
    parts.forEach(function (p, i) {
      var frac = p.v / total;
      var c = 2 * Math.PI * r;
      segs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="16"'
        + ' stroke-dasharray="' + (frac * c) + " " + c + '" stroke-dashoffset="' + (-acc * c) + '" stroke-linecap="butt"'
        + ' class="donut-seg" style="opacity:0" data-di="' + i + '"/>';
      acc += frac;
    });
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '" style="transform:rotate(-90deg)">'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="var(--surface-2)" stroke-width="16"/>' + segs + "</svg>";
  }

  function avatar(nome, cls, color) {
    var ini = DB.helpers.iniciais(nome || "?");
    var style = color ? ' style="background:' + color + '22;color:' + color + '"' : "";
    return '<span class="avatar ' + (cls || "") + '"' + style + ">" + ini + "</span>";
  }

  function personCell(pid, sub) {
    var p = DB.helpers.pessoa(pid);
    if (!p) return "—";
    return '<span class="person-cell">' + avatar(p.nome, "avatar--sm")
      + "<span><b>" + esc(p.nome) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</span></span>";
  }

  function statusChip(status) {
    var map = {
      ativo: ["ok", "Ativo"], renovado: ["ok", "Renovado"], trancado: ["warn", "Trancado"],
      cancelado: ["danger", "Cancelado"], encerrado: ["", "Encerrado"],
      paga: ["ok", "Paga"], aberta: ["", "Aberta"], atrasada: ["danger", "Atrasada"], cancelada: ["", "Cancelada"],
      assinado: ["ok", "Assinado"], pendente: ["warn", "Pendente"],
      realizada: ["ok", "Realizada"], prevista: ["info", "Prevista"],
      processado: ["ok", "Processado"], erro: ["danger", "Erro"],
      RECEIVED: ["ok", "Recebido"], OVERDUE: ["danger", "Vencido"], PENDING: ["", "Aguardando"],
      alto: ["danger", "Risco alto"], medio: ["warn", "Risco médio"], baixo: ["ok", "Risco baixo"]
    };
    var m = map[status] || ["", status];
    return '<span class="chip chip--dot ' + (m[0] ? "chip--" + m[0] : "") + '">' + esc(m[1]) + "</span>";
  }

  function table(cols, rows, opts) {
    opts = opts || {};
    var head = "<tr>" + cols.map(function (c) {
      return "<th" + (c.w ? ' style="width:' + c.w + '"' : "") + (c.align ? ' style="text-align:' + c.align + '"' : "") + ">" + esc(c.label) + "</th>";
    }).join("") + "</tr>";
    var body = rows.map(function (r, i) {
      return '<tr data-row="' + i + '"' + (opts.click ? ' class="is-clickable"' : "") + (r._id ? ' data-id="' + esc(r._id) + '"' : "") + ">"
        + cols.map(function (c) {
          return "<td" + (c.align ? ' style="text-align:' + c.align + '"' : "") + ">" + (typeof r[c.key] === "undefined" ? "—" : r[c.key]) + "</td>";
        }).join("") + "</tr>";
    }).join("");
    var minW = narrow() && cols.length > 2 ? ';min-width:' + Math.min(cols.length * 132, 880) + 'px' : "";
    var node = el('<div class="card card--pad0" style="overflow:auto;max-height:' + (opts.maxHeight || "none") + '"><table class="table" style="width:100%' + minW + '"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>");
    if (opts.click) {
      node.querySelectorAll("tbody tr").forEach(function (tr) {
        tr.addEventListener("click", function () { opts.click(tr.dataset.id, tr); });
      });
    }
    var trs = node.querySelectorAll("tbody tr");
    if (trs.length) {
      MO.g.fromTo(trs, { opacity: 0, y: 10 }, {
        opacity: 1, y: 0, duration: MO.dur(0.55), ease: "power3.out",
        stagger: MO.reduce ? 0 : { each: 0.022, from: "start" }, delay: 0.1
      });
    }
    return node;
  }

  function kpiCard(cfg) {
    var tone = cfg.tone || "brand";
    var colorVar = "var(--" + tone + ")";
    var softVar = "var(--" + tone + "-soft)";
    return '<div class="card kpi is-hoverable" data-anim data-tilt data-tilt-strength="5">'
      + '<div class="kpi__top"><span class="kpi__icon" style="background:' + softVar + ';color:' + colorVar + '">' + icon(cfg.icon) + "</span>"
      + '<span class="kpi__label">' + esc(cfg.label) + "</span></div>"
      + '<div class="kpi__value" data-count="' + cfg.value + '" data-prefix="' + (cfg.prefix || "") + '" data-suffix="' + (cfg.suffix || "") + '" data-dec="' + (cfg.dec || 0) + '" data-delay="' + (cfg.delay || 0.15) + '">0</div>'
      + (cfg.foot ? '<div class="kpi__foot">' + cfg.foot + "</div>" : "")
      + (cfg.spark ? sparkline(cfg.spark, colorVar) : "") + "</div>";
  }

  function trend(v, invert) {
    var up = v >= 0;
    var good = invert ? !up : up;
    return '<span class="trend ' + (good ? "up" : "down") + '">' + icon(up ? "trendUp" : "trendDown")
      + " " + (up ? "+" : "") + v.toFixed(1).replace(".", ",") + "%</span>";
  }

  function emptyState(msg, ic) {
    return '<div class="empty">' + icon(ic || "inbox") + "<p>" + esc(msg) + "</p></div>";
  }

  function segmented(items, active, onChange) {
    var node = el('<div class="seg"><i class="seg__thumb"></i>'
      + items.map(function (it, i) {
        return '<button data-v="' + esc(it.v) + '" class="' + (i === active ? "is-active" : "") + '">' + esc(it.label) + "</button>";
      }).join("") + "</div>");
    var btns = node.querySelectorAll("button");
    var thumb = node.querySelector(".seg__thumb");
    requestAnimationFrame(function () { MO.moveThumb(thumb, btns[active], true); });
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        MO.moveThumb(thumb, b);
        onChange(b.dataset.v, i);
      });
    });
    return node;
  }

  function tabs(items, active, onChange) {
    var node = el('<div class="tabs">'
      + items.map(function (it, i) { return '<button data-v="' + esc(it.v) + '" class="' + (i === active ? "is-active" : "") + '">' + esc(it.label) + "</button>"; }).join("")
      + '<i class="tabs__ink"></i></div>');
    var btns = node.querySelectorAll("button");
    var ink = node.querySelector(".tabs__ink");
    requestAnimationFrame(function () { MO.moveInk(ink, btns[active], true); });
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        MO.moveInk(ink, b);
        onChange(b.dataset.v);
      });
    });
    return node;
  }

  function modal(title, bodyHtml, foot) {
    var node = el('<div class="modal" role="dialog" aria-modal="true">'
      + '<div class="modal__head"><h3>' + esc(title) + "</h3></div>"
      + '<div class="modal__body">' + bodyHtml + "</div>"
      + (foot ? '<div class="modal__foot">' + foot + "</div>" : "") + "</div>");
    var close = MO.openOverlay(node, "modal");
    MO.hydrate(node);
    return { node: node, close: close };
  }

  function drawer(title, bodyHtml) {
    var node = el('<aside class="drawer">'
      + '<div class="drawer__head"><h3 style="flex:1">' + esc(title) + '</h3><button class="icon-btn" data-close>' + icon("x") + "</button></div>"
      + '<div class="drawer__body">' + bodyHtml + "</div></aside>");
    var close = MO.openOverlay(node, "drawer");
    MO.hydrate(node);
    return { node: node, close: close };
  }

  window.UI = {
    icon: icon, el: el, frag: frag, esc: esc, money: money, pct: pct,
    dataBr: dataBr, dataCurta: dataCurta, quando: quando,
    ring: ring, areaChart: areaChart, wireChart: wireChart, barChart: barChart,
    columnChart: columnChart, sparkline: sparkline, donut: donut,
    avatar: avatar, personCell: personCell, statusChip: statusChip,
    table: table, kpiCard: kpiCard, trend: trend, emptyState: emptyState,
    segmented: segmented, tabs: tabs, modal: modal, drawer: drawer
  };
})();
