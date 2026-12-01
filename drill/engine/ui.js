/* Recall Drill UI. Reads window.DRILL_CONTENT and window.DrillEngine. Exam-agnostic. */
(function () {
  "use strict";
  var C = window.DRILL_CONTENT, E = new window.DrillEngine(C), O = E.o;
  var LET = "ABCDEFGHIJ";
  var rng = Math.random;
  var app = document.getElementById("app");
  var state, view = { name: "home" }, ui = null, timer = null, modal = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function topicName(id) { return (E.topicById[id] || {}).name || id; }
  var PALETTE = ["#e4572e", "#8e44ad", "#f2a541", "#2e86de", "#16a085", "#c0392b", "#d63384", "#27ae60", "#6c5ce7", "#0097a7", "#e67e22", "#1abc9c", "#3867d6", "#b33771"];
  var COLORFUL = (C.settings || {}).theme === "colorful";
  function topicColor(id) { var t = E.topicById[id]; return (t && t.color) || PALETTE[(t ? t.order : 0) % PALETTE.length]; }
  function vis(cid) { var k = E.conceptById[cid]; return k && k.visual && window.DrillVisuals ? window.DrillVisuals.render(k.visual, topicColor(k.topic)) : ""; }
  function fmtName(t) { return { bowtie: "Bow tie", mc: "Multiple choice", sata: "Select all that apply", tf: "True or false", order: "Put in order", match: "Matching", calc: "Dosage calculation" }[t]; }
  function tagName(t) { return { pretest: "Pre-test", weak: "Weak topic", missed: "Rested miss", "new": "New", fill: "Review", followup: "Follow-up on a miss", lastpass: "Last pass", custom: "Practice" }[t] || ""; }
  function chip(r) { return '<span class="chip ' + (r === "Not rated" ? "none" : esc(r)) + '">' + esc(r) + "</span>"; }
  function daysLeft() { var d = Math.ceil((Date.parse(C.exam.date + "T08:00:00") - Date.now()) / 864e5); return d > 1 ? d + " days to the exam" : d === 1 ? "Exam tomorrow" : d === 0 ? "Exam today" : "Exam date passed"; }

  /* ---------------- storage: claude.ai account (db) with a device copy ---------------- */
  var store = (function () {
    var KEY = "recall-drill:" + C.exam.id, ref = null, status = "Saved on this device", kind = "", t = null, busy = false, again = false;
    function readLocal() { try { var s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
    function writeLocal() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
    function parse(d) { try { return d && d.json ? JSON.parse(d.json) : null; } catch (e) { return null; } }
    function paint() { var el = document.getElementById("sync"); if (el) { el.className = "sync " + kind; el.innerHTML = "<i></i>" + esc(status); } }
    function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej({ code: "timeout" }); }, ms); })]); }
    function push() {
      if (!ref) return;
      if (busy) { again = true; return; }
      busy = true;
      ref.set({ json: JSON.stringify(state), updatedAt: state.updatedAt || Date.now(), exam: C.exam.id }).then(function () {
        status = "Synced to your claude.ai account"; kind = "cloud";
      }, function (e) {
        status = e && e.code === "quota_exceeded" ? "Account storage is full. Saving on this device." : "Sync paused. Saving on this device."; kind = "warn";
      }).then(function () { busy = false; paint(); if (again) { again = false; push(); } });
    }
    return {
      load: readLocal,
      save: function () { state.updatedAt = Date.now(); writeLocal(); clearTimeout(t); t = setTimeout(push, 400); },
      paint: paint,
      connect: function () {
        if (!window.claude || !window.claude.use) { status = "Saved on this device only"; paint(); return Promise.resolve(); }
        status = "Connecting to your claude.ai account…"; paint();
        return Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function (r) {
          var db = r[0], user = r[1];
          if (!db || !user) { status = "Saved on this device only. Sign in on claude.ai to sync."; kind = "warn"; paint(); return; }
          return user.id().then(function (uid) {
            if (!uid) { status = "Saved on this device only. Sign in on claude.ai to sync."; kind = "warn"; paint(); return; }
            ref = db.doc("data/users/" + uid + "/" + C.exam.id);
            return withTimeout(ref.get(), 10000).then(function (snap) {
              if (snap && snap.exists) { var remote = parse(snap.data()); if (remote) state = E.merge(state, remote); writeLocal(); }
              status = "Synced to your claude.ai account"; kind = "cloud"; push(); paint();
              if (view.name !== "q") render();
            });
          });
        }).catch(function () { status = "Sync unavailable. Saving on this device."; kind = "warn"; paint(); });
      },
      refresh: function () {
        if (!ref) return;
        withTimeout(ref.get(), 10000).then(function (snap) {
          if (!snap || !snap.exists) return;
          var remote = parse(snap.data()); if (!remote) return;
          state = E.merge(state, remote); writeLocal();
          if (view.name !== "q") render();
        }).catch(function () { });
      }
    };
  })();

  /* ---------------- shell ---------------- */
  function shell(inner) {
    var onHome = view.name === "home";
    var stripe = COLORFUL ? '<div class="stripe" aria-hidden="true">' + C.topics.map(function (t) { return '<i style="background:' + topicColor(t.id) + '"></i>'; }).join("") + "</div>" : "";
    return '<header class="top">' + stripe + '<div class="top-in">' +
      '<div class="brand"><b>' + esc(C.exam.title) + ' drill</b><span>' + esc(daysLeft()) + " · " + esc(C.exam.date) + "</span></div>" +
      '<span id="sync" class="sync"><i></i></span>' +
      '<button class="btn small' + (onHome ? " on" : "") + '" data-act="home"' + (onHome ? ' aria-current="page"' : "") + ">Main screen</button>" +
      "</div></header><main><div class=\"col\">" + inner + "</div></main>" + (modal ? modal : "");
  }
  function render() {
    clearInterval(timer); timer = null;
    var html;
    if (view.name === "home") html = homeView();
    else if (view.name === "q") html = questionView();
    else if (view.name === "summary") html = summaryView();
    else if (view.name === "fix") html = fixView();
    else if (view.name === "sources") html = sourcesView();
    else if (view.name === "practice") html = practiceView();
    app.innerHTML = shell(html);
    store.paint();
    if (view.name === "q") afterQuestionRender();
  }
  function go(name, extra) { view = Object.assign({ name: name }, extra || {}); modal = null; render(); window.scrollTo(0, 0); }

  /* ---------------- home ---------------- */
  function homeView() {
    var st = E.stats(state), s = state.session, h = [];
    h.push('<section><h1>Pharm drill</h1><p class="muted">' + esc(C.course || "") + " " + esc(st.total) + " questions from your slides and study guide. Recall first, then check.</p></section>");
    if (s && E.currentQid(s)) {
      h.push('<section class="panel resume"><div class="label">In progress</div><h2>' + esc(s.label) + "</h2><p>Question " + (s.answers.length + 1) + " of about " + s.queue.length + ". Saved on every answer, so you can pick it up on any device.</p>" +
        '<div class="row"><button class="btn primary" data-act="resume">Resume session</button><button class="btn ghost" data-act="discard">Discard it</button></div></section>');
    }
    h.push('<div class="stats">' +
      '<div class="stat"><b>' + st.practiced + "/" + st.total + "</b><span>practiced</span></div>" +
      '<div class="stat"><b>' + st.solid + "</b><span>Solid</span></div>" +
      '<div class="stat"><b>' + st.missed + "</b><span>open misses</span></div>" +
      '<div class="stat"><b>' + st.starred + "</b><span>starred</span></div></div>");
    var pre = state.pretest;
    h.push('<section><h2>Start here</h2><div class="grid2">' +
      '<button class="btn choice-card' + (pre ? "" : " primary") + '" data-act="pretest"><span>' + (pre ? "Retake pre-test" : "Take the pre-test") + "</span><small>" + (C.topics.length * O.pretestPerTopic) + " questions, " + O.pretestPerTopic + " from every topic, mixed." + (pre ? " Last taken " + new Date(pre.at).toLocaleDateString() + "." : " Rates each topic Strong, Okay, or Weak.") + "</small></button>" +
      '<button class="btn choice-card" data-act="fix"><span>Fix my misses</span><small>' + E.missesByConcept(state).length + " concepts with misses, grouped by the mistake you keep making.</small></button>" +
      "</div></section>");
    var p30 = E.buildPlan(state, 30, Engine_rng(1), Date.now()), p45 = E.buildPlan(state, 45, Engine_rng(2), Date.now());
    function mixLine(p) { return p.mix.weak + " weak-topic · " + p.mix.missed + " rested misses · " + p.mix["new"] + " new" + (p.mix.fill ? " · " + p.mix.fill + " review" : ""); }
    h.push('<section><h2>Timed plans</h2><p class="muted">About half from your weak topics, a third rested misses, the rest new. Never the same topic twice in a row.</p><div class="grid2">' +
      '<button class="btn choice-card" data-act="plan" data-min="30"><span>30-minute plan</span><small>' + p30.queue.length + " questions: " + mixLine(p30) + "</small></button>" +
      '<button class="btn choice-card" data-act="plan" data-min="45"><span>45-minute plan</span><small>' + p45.queue.length + " questions: " + mixLine(p45) + "</small></button>" +
      "</div></section>");
    var hy = E.hyIds().length;
    h.push('<section><h2>Last pass</h2><p class="muted">' + esc(C.lastPassSources || "") + " Shakiest first.</p><div class=\"grid2\">" +
      '<button class="btn choice-card" data-act="lastpass" data-which="all"><span>All ' + hy + "</span><small>Every highest-yield question.</small></button>" +
      '<button class="btn choice-card" data-act="lastpass" data-which="weakest"><span>Just the ' + Math.min(O.lastPassWeakest, hy) + " weakest</span><small>Your shakiest highest-yield questions.</small></button>" +
      '</div><div class="row"><button class="btn" data-act="practice">Practice with filters</button><button class="btn ghost" data-act="sources">Where each topic came from</button></div></section>');
    // topic table
    var rows = C.topics.map(function (t, i) {
      var r = E.topicRating(state, t.id), ids = E.qsByTopic[t.id];
      var prac = ids.filter(function (id) { return E.practiced(state, id); }).length, solid = ids.filter(function (id) { return E.isSolid(state, id); }).length;
      var pr = state.pretest && state.pretest.results[t.id];
      return "<tr><td class=\"n\">" + (i + 1) + "</td><td>" + (COLORFUL ? '<span class="dot" style="background:' + topicColor(t.id) + '"></span>' : "") + esc(t.name) + (C.thin && C.thin[t.id] ? ' <span class="muted" title="' + esc(C.thin[t.id]) + '">· thin</span>' : "") + "</td><td>" + chip(r.rating) + "</td><td class=\"n\">" + (r.pct == null ? "—" : r.pct + "%") + "</td><td class=\"n\">" + (pr ? pr.pct + "%" : "—") + "</td><td class=\"n\">" + prac + "/" + ids.length + "</td><td class=\"n\">" + solid + "</td></tr>";
    }).join("");
    h.push('<section><h2>Topics</h2><p class="muted">Live rating uses your last ' + O.ratingWindow + " answers in the topic. Strong 80%+, Okay 60–79%, Weak under 60%. Solid = the full question right the last two times, at least " + O.solidGapHours + " hours apart.</p>" +
      '<div class="tablewrap"><table><thead><tr><th>#</th><th>Topic</th><th>Rating</th><th>Live</th><th>Pre-test</th><th>Practiced</th><th>Solid</th></tr></thead><tbody>' + rows + "</tbody></table></div></section>");
    return h.join("");
  }
  function Engine_rng(seed) { return window.DrillEngine.mulberry32(seed + Math.floor(Date.now() / 6e4)); }

  /* ---------------- practice filters ---------------- */
  function practiceView() {
    var f = view.f || { missed: false, starred: false, lastPass: false, never: false, topics: [] };
    view.f = f;
    var n = E.filterIds(state, f).length;
    var checks = [["missed", "Only missed"], ["starred", "Only starred"], ["lastPass", "Last pass"], ["never", "Never practiced"]].map(function (x) {
      return '<label><input type="checkbox" id="f-' + x[0] + '" data-filter="' + x[0] + '"' + (f[x[0]] ? " checked" : "") + "> " + x[1] + "</label>";
    }).join("");
    var topics = C.topics.map(function (t) {
      return '<label><input type="checkbox" id="t-' + t.id + '" data-topicf="' + t.id + '"' + (f.topics.indexOf(t.id) >= 0 ? " checked" : "") + "> " + esc(t.name) + "</label>";
    }).join("");
    return '<section><h1>Practice with filters</h1><p class="muted">Filters combine. Leave topics unticked for all topics. Filtered practice ignores rest times, so you can drill misses right now.</p></section>' +
      '<section><h3>Show</h3><div class="checks">' + checks + "</div></section>" +
      '<section><h3>Topics</h3><div class="checks">' + topics + "</div></section>" +
      '<section class="panel"><p><b class="num">' + n + "</b> questions match.</p><div class=\"row\">" +
      '<button class="btn primary" data-act="startfilter" data-limit="20"' + (n ? "" : " disabled") + ">Start " + Math.min(20, n) + "</button>" +
      (n > 20 ? '<button class="btn" data-act="startfilter" data-limit="0">Start all ' + n + "</button>" : "") + "</div></section>";
  }

  /* ---------------- question ---------------- */
  function sess() { return state.session; }
  function curQ() { var s = sess(); var id = s && E.currentQid(s); return id ? E.qById[id] : null; }
  function ensureDisplay() {
    var s = sess(), id = E.currentQid(s);
    if (!s.display || s.display.qid !== id) { s.display = E.present(id, state, rng); store.save(); }
    if (!ui || ui.qid !== id) {
      var think = (s.display.type === "tf" || s.display.type === "calc") ? 0 : O.thinkSeconds;
      ui = { qid: id, bt: { center: null, left: [], right: [] }, sel: null, multi: {}, orderNow: s.display.order ? s.display.order.slice() : null, match: {}, calc: "", guessed: false, graded: null, think: think };
    }
  }
  function questionView() {
    var s = sess(), q = curQ();
    if (!q) return summaryView();
    ensureDisplay();
    var d = s.display, entry = s.queue[s.pos], st = E.peek(state, q.id);
    var answered = s.answers.length, total = Math.max(s.queue.length, answered + 1);
    var h = [];
    h.push('<section><div class="qhead"><span class="label">' + esc(s.label) + " · question " + (answered + 1) + " of " + total + "</span>" + (entry.tag ? '<span class="chip tag">' + esc(tagName(entry.tag)) + "</span>" : "") + "</div>" +
      '<div class="progress"><i style="width:' + Math.round(answered / total * 100) + '%"></i></div></section>');
    h.push('<section class="panel qcard" style="--tc:' + topicColor(q.topic) + '"><div class="qhead"><span class="label topic">' + esc(topicName(q.topic)) + '</span><span class="fmt">' + esc(fmtName(q.type)) + "</span></div>" +
      '<p class="stem">' + esc(q.stem) + "</p>" + answerArea(q, d) +
      '<div class="tools">' +
      '<button class="btn small star' + (st.star ? " on" : "") + '" data-act="star" aria-pressed="' + !!st.star + '">' + (st.star ? "★ Starred" : "☆ Star") + "</button>" +
      '<button class="btn small' + (ui.guessed ? " on" : "") + '" data-act="guess" aria-pressed="' + ui.guessed + '"' + (ui.graded ? " disabled" : "") + ">I guessed</button>" +
      '<button class="btn small" data-act="sofar">Check my answers so far</button>' +
      '<button class="btn small" data-act="submit">Submit session</button>' +
      "</div></section>");
    if (ui.graded) h.push(feedback(q, d, ui.graded));
    return h.join("");
  }
  function hidden() { return ui.think > 0 && !ui.graded; }
  function answerArea(q, d) {
    if (hidden()) {
      return '<div class="think" id="think"><span class="label">Think first</span><span class="count" id="think-n">' + ui.think + "</span>" +
        '<div class="bar"><i id="think-bar" style="width:' + Math.round((1 - ui.think / O.thinkSeconds) * 100) + '%"></i></div>' +
        "<p>Answer it in your head before the choices appear.</p></div>";
    }
    var g = ui.graded, res = g && g.res, out = [];
    if (q.type === "bowtie") {
      var colHtml = function (col, orderArr) {
        var spec = q[col], pick = col === "center" ? 1 : spec.pick, chosen = col === "center" ? (ui.bt.center == null ? [] : [ui.bt.center]) : ui.bt[col];
        var o = ['<div class="bt-col bt-' + col + '"><div class="bt-h"><span class="label">' + esc(spec.label) + '</span><span class="fmt">Pick ' + pick + "</span></div>"];
        orderArr.forEach(function (oi, pos) {
          var op = spec.o[oi], sel = chosen.indexOf(oi) >= 0, cls = "opt";
          if (g) { if (op.ok) cls += " right"; else if (sel) cls += " wrong"; } else if (sel) cls += " sel";
          o.push('<button class="' + cls + '" data-act="btpick" data-col="' + col + '" data-i="' + oi + '"' + (g ? " disabled" : "") + ' aria-pressed="' + sel + '"><span class="let">' + LET[pos] + '</span><span class="txt">' + esc(op.t) + "</span></button>");
        });
        o.push("</div>");
        return o.join("");
      };
      out.push('<div class="bowtie">' + colHtml("left", d.left) + colHtml("center", d.center) + colHtml("right", d.right) + "</div>");
      var ready = ui.bt.center != null && ui.bt.left.length === q.left.pick && ui.bt.right.length === q.right.pick;
      if (!g) out.push('<div class="row"><button class="btn primary" data-act="check"' + (ready ? "" : " disabled") + ">Check bow tie</button></div>");
      return out.join("");
    }
    if (q.type === "mc" || q.type === "sata") {
      out.push('<div class="opts" role="' + (q.type === "mc" ? "radiogroup" : "group") + '">');
      d.order.forEach(function (oi, pos) {
        var o = q.o[oi], sel = q.type === "mc" ? ui.sel === oi : !!ui.multi[oi], cls = "opt";
        if (g) { if (o.ok) cls += " right"; else if (sel) cls += " wrong"; } else if (sel) cls += " sel";
        out.push('<button class="' + cls + '" data-act="pick" data-i="' + oi + '"' + (g ? " disabled" : "") + ' aria-pressed="' + sel + '"><span class="let">' + LET[pos] + '</span><span class="txt">' + esc(o.t) + "</span></button>");
      });
      out.push("</div>");
      if (!g) out.push('<div class="row"><button class="btn primary" data-act="check"' + ((q.type === "mc" ? ui.sel != null : Object.keys(ui.multi).some(function (k) { return ui.multi[k]; })) ? "" : " disabled") + ">Check answer</button></div>");
    } else if (q.type === "tf") {
      out.push('<div class="opts">');
      [true, false].forEach(function (v) {
        var cls = "opt"; if (g) { if (v === q.a) cls += " right"; else if (ui.sel === v) cls += " wrong"; }
        out.push('<button class="' + cls + '" data-act="tf" data-v="' + v + '"' + (g ? " disabled" : "") + '><span class="let">' + (v ? "T" : "F") + '</span><span class="txt">' + (v ? "True" : "False") + "</span></button>");
      });
      out.push("</div>");
    } else if (q.type === "order") {
      out.push('<p class="fmt">Use the arrows to put the steps in order, top to bottom.</p><div class="orderlist">');
      ui.orderNow.forEach(function (ii, pos) {
        var cls = "orderitem"; if (g) cls += ii === pos ? " right" : " wrong";
        out.push('<div class="' + cls + '"><span class="pos">' + (pos + 1) + '</span><span class="txt">' + esc(q.items[ii].t) + "</span>" +
          (g ? "" : '<button class="btn small" data-act="up" data-p="' + pos + '" aria-label="Move up"' + (pos ? "" : " disabled") + ">▲</button><button class=\"btn small\" data-act=\"down\" data-p=\"" + pos + '" aria-label="Move down"' + (pos < ui.orderNow.length - 1 ? "" : " disabled") + ">▼</button>") + "</div>");
      });
      out.push("</div>");
      if (!g) out.push('<div class="row"><button class="btn primary" data-act="check">Check order</button></div>');
    } else if (q.type === "match") {
      out.push('<div class="rightkey"><span class="label">Choices</span>' + d.right.map(function (ri, k) { return "<span><b class=\"num\">" + LET[k] + "</b> " + esc(q.pairs[ri].r) + "</span>"; }).join("") + "</div>");
      q.pairs.forEach(function (p, li) {
        var cls = "matchrow", v = ui.match[li];
        if (g) cls += v === li ? " right" : " wrong";
        var opts = '<option value="">Choose…</option>' + d.right.map(function (ri, k) { return '<option value="' + ri + '"' + (v === ri ? " selected" : "") + ">" + LET[k] + ". " + esc(q.pairs[ri].r) + "</option>"; }).join("");
        out.push('<div class="' + cls + '"><b>' + esc(p.l) + '</b><select id="m-' + esc(q.id) + "-" + li + '" data-li="' + li + '" aria-label="Match for ' + esc(p.l) + '"' + (g ? " disabled" : "") + ">" + opts + "</select></div>");
      });
      if (!g) out.push('<div class="row"><button class="btn primary" data-act="check"' + (Object.keys(ui.match).length === q.pairs.length ? "" : " disabled") + ">Check matches</button></div>");
    } else if (q.type === "calc") {
      out.push('<div class="calcbox"><input id="calc-' + esc(q.id) + '" inputmode="decimal" autocomplete="off" value="' + esc(ui.calc) + '"' + (g ? " disabled" : "") + ' aria-label="Your answer"><span>' + esc(q.unit || "") + "</span>" +
        (g ? "" : '<button class="btn primary" data-act="check">Check answer</button>') + "</div>");
    }
    return out.join("");
  }

  function feedback(q, d, g) {
    var r = g.res, h = [], s = sess();
    h.push('<section class="panel fb" style="--tc:' + topicColor(q.topic) + '"><p class="verdict ' + (r.correct ? "ok" : "no") + '" id="verdict">' + (r.correct ? (ui.guessed ? "Right, but you marked it a guess" : "Right") : "Not quite") + "</p>");
    // why my pick is wrong
    var BTCOLS = [["center", "Condition"], ["left", "Actions"], ["right", "Monitor"]];
    if (!r.correct) {
      var mine = [];
      if (q.type === "bowtie") {
        BTCOLS.forEach(function (cl) {
          var cr = r.cols[cl[0]], opts = q[cl[0]].o;
          cr.wrong.forEach(function (i) { mine.push("<li><b>" + cl[1] + ": " + esc(opts[i].t) + "</b>. " + esc(opts[i].w) + "</li>"); });
          cr.missed.forEach(function (i) { mine.push("<li>" + cl[1] + ": you left out <b>" + esc(opts[i].t) + "</b>. " + esc(opts[i].w || "") + "</li>"); });
        });
      } else if (q.type === "mc" || q.type === "sata") {
        r.wrongPicks.forEach(function (i) { mine.push("<li><b>" + esc(q.o[i].t) + "</b>: " + esc(q.o[i].w) + "</li>"); });
        r.missed.forEach(function (i) { mine.push("<li>You left out <b>" + esc(q.o[i].t) + "</b>. " + esc(q.o[i].w || "") + "</li>"); });
      } else if (q.type === "tf") mine.push("<li>" + esc(q.w) + "</li>");
      else if (q.type === "calc") {
        mine.push("<li>" + (r.trap ? esc(r.trap.w) : "Your answer was " + esc(ui.calc || "blank") + ". Work it step by step below.") + "</li>");
      } else if (q.type === "order") {
        ui.orderNow.forEach(function (ii, pos) { if (ii !== pos) mine.push("<li><b>" + esc(q.items[ii].t) + "</b> belongs in position " + (ii + 1) + ". " + esc(q.items[ii].w) + "</li>"); });
      } else if (q.type === "match") {
        q.pairs.forEach(function (p, li) { if (ui.match[li] !== li) mine.push("<li><b>" + esc(p.l) + "</b> goes with " + esc(p.r) + ". " + esc(p.w) + "</li>"); });
      }
      h.push('<div class="block mine"><span class="label">Why your pick is wrong</span><ul>' + mine.join("") + "</ul></div>");
    }
    // correct answer
    var right = "";
    if (q.type === "bowtie") right = "<ul>" + BTCOLS.map(function (cl) { return "<li><b>" + cl[1] + ":</b> " + q[cl[0]].o.filter(function (o) { return o.ok; }).map(function (o) { return esc(o.t); }).join("; ") + "</li>"; }).join("") + "</ul>";
    else if (q.type === "mc") right = esc(q.o.filter(function (o) { return o.ok; })[0].t);
    else if (q.type === "sata") right = "<ul>" + q.o.filter(function (o) { return o.ok; }).map(function (o) { return "<li>" + esc(o.t) + "</li>"; }).join("") + "</ul>";
    else if (q.type === "tf") right = q.a ? "True" : "False";
    else if (q.type === "order") right = "<ol>" + q.items.map(function (it) { return "<li>" + esc(it.t) + "</li>"; }).join("") + "</ol>";
    else if (q.type === "match") right = "<ul>" + q.pairs.map(function (p) { return "<li>" + esc(p.l) + " → " + esc(p.r) + "</li>"; }).join("") + "</ul>";
    else if (q.type === "calc") right = '<b class="num">' + esc(q.a) + " " + esc(q.unit || "") + "</b><ul>" + q.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    h.push('<div class="block"><span class="label">Correct answer</span>' + right + "</div>");
    h.push('<div class="block key"><span class="label">The key idea</span><p>' + esc(q.key) + "</p></div>");
    // every wrong option explained
    var why = [];
    if (q.type === "bowtie") BTCOLS.forEach(function (cl) { q[cl[0]].o.forEach(function (o) { if (!o.ok) why.push("<li><b>" + cl[1] + ": " + esc(o.t) + "</b>. " + esc(o.w) + "</li>"); }); });
    else if (q.type === "mc" || q.type === "sata") q.o.forEach(function (o) { if (!o.ok) why.push("<li><b>" + esc(o.t) + "</b>: " + esc(o.w) + "</li>"); });
    else if (q.type === "tf") why.push("<li><b>" + (q.a ? "False" : "True") + "</b>: " + esc(q.w) + "</li>");
    else if (q.type === "calc") (q.traps || []).forEach(function (t) { why.push("<li><b class=\"num\">" + esc(t.v) + " " + esc(q.unit || "") + "</b>: " + esc(t.w) + "</li>"); });
    else if (q.type === "order") q.items.forEach(function (it, i) { why.push("<li><b>" + (i + 1) + ". " + esc(it.t) + "</b>: " + esc(it.w) + "</li>"); });
    else if (q.type === "match") q.pairs.forEach(function (p) { why.push("<li><b>" + esc(p.l) + "</b>: " + esc(p.w) + "</li>"); });
    if (why.length) h.push('<div class="block"><span class="label">' + (q.type === "order" || q.type === "match" ? "Why each piece goes where it does" : "Why each wrong option is wrong") + "</span><ul>" + why.join("") + "</ul></div>");
    if (q.type === "sata") h.push('<div class="block"><span class="label">Why the right ones belong</span><ul>' + q.o.filter(function (o) { return o.ok && o.w; }).map(function (o) { return "<li><b>" + esc(o.t) + "</b>: " + esc(o.w) + "</li>"; }).join("") + "</ul></div>");
    if (r.correct && vis(q.c)) h.push(vis(q.c));
    if (!r.correct) {
      h.push(conceptCard(q.c, r.mistakes, true));
      if (g.fu && g.fu.qid) h.push('<p class="note">A different question on this idea is coming up a few questions from now.</p>');
    }
    h.push('<p class="src">Source: ' + esc(q.src) + "</p>");
    h.push('<div class="row"><button class="btn primary" data-act="next" id="next-btn">' + (s.pos + 1 < s.queue.length || (s.pending && s.pending.length) ? "Next question" : "Finish session") + "</button></div></section>");
    return h.join("");
  }
  function conceptCard(cid, mistakes, open) {
    var k = E.conceptById[cid];
    var ml = (mistakes || []).map(function (m) { return '<span class="chip mistake">' + esc(C.mistakes[m] || m) + "</span>"; }).join(" ");
    return '<div class="card ccard" style="--tc:' + topicColor(k.topic) + '"><div class="ttl"><span class="label">Concept card</span><span class="muted">' + esc(topicName(k.topic)) + "</span></div><h3>" + esc(k.title) + "</h3>" +
      (ml ? '<div class="row">' + ml + "</div>" : "") + vis(cid) +
      "<ul>" + k.card.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + '</ul><p class="src">Source: ' + esc(k.src) + "</p></div>";
  }

  function afterQuestionRender() {
    if (hidden()) {
      timer = setInterval(function () {
        ui.think--;
        var n = document.getElementById("think-n"), b = document.getElementById("think-bar");
        if (ui.think <= 0) { clearInterval(timer); timer = null; render(); return; }
        if (n) n.textContent = ui.think;
        if (b) b.style.width = Math.round((1 - ui.think / O.thinkSeconds) * 100) + "%";
      }, 1000);
    }
    var q = curQ();
    if (q && q.type === "calc" && !ui.graded) { var inp = document.getElementById("calc-" + q.id); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
    if (ui && ui.graded) { var nb = document.getElementById("next-btn"); if (nb) nb.focus({ preventScroll: true }); }
  }

  function check() {
    var q = curQ(), s = sess(), resp;
    if (!q || ui.graded) return;
    if (q.type === "bowtie") { resp = { center: ui.bt.center, left: ui.bt.left.slice(), right: ui.bt.right.slice() }; }
    else if (q.type === "mc") { if (ui.sel == null) return; resp = ui.sel; }
    else if (q.type === "sata") resp = Object.keys(ui.multi).filter(function (k) { return ui.multi[k]; }).map(Number);
    else if (q.type === "tf") resp = ui.sel;
    else if (q.type === "order") resp = ui.orderNow.slice();
    else if (q.type === "match") resp = q.pairs.map(function (p, li) { return ui.match[li]; });
    else if (q.type === "calc") { if (!String(ui.calc).trim()) return; resp = ui.calc; }
    var out = E.answer(state, s, resp, ui.guessed, Date.now(), rng);
    ui.graded = { res: out.result, fu: out.followUp };
    store.save();
    render();
    var fb = document.querySelector(".fb"); if (fb) fb.scrollIntoView({ behavior: "smooth", block: "start" });
    if (out.result.correct && (C.settings || {}).confetti && window.DrillConfetti) {
      window.DrillConfetti.burst(C.topics.map(function (t) { return topicColor(t.id); }), document.getElementById("verdict"), { count: ui.guessed ? 70 : 150 });
    }
  }
  function next() {
    var s = sess();
    E.advance(s); ui = null;
    if (!E.currentQid(s) && s.pending && s.pending.length) { s.queue = s.queue.concat(s.pending); s.pending = []; }
    store.save();
    if (!E.currentQid(s)) finish(); else { render(); window.scrollTo(0, 0); }
  }
  function finish() {
    var s = sess(); if (!s) return go("home");
    var sum = E.summarize(s);
    if (s.mode === "pretest") sum = E.finishPretest(state, s, Date.now());
    state.lastSummary = { label: s.label, mode: s.mode, sum: sum, answers: s.answers, at: Date.now() };
    state.session = null; ui = null;
    store.save();
    go("summary");
  }

  /* ---------------- answers so far (sheet) ---------------- */
  function soFarSheet() {
    var s = sess(), rows = s.answers.map(function (a, i) {
      var q = E.qById[a.qid];
      return "<tr><td class=\"n\">" + (i + 1) + "</td><td>" + esc(topicName(q.topic)) + "</td><td>" + esc(q.stem.length > 90 ? q.stem.slice(0, 88) + "…" : q.stem) + "</td><td>" + (a.correct ? (a.guessed ? '<span class="chip Okay">Right, guessed</span>' : '<span class="chip Strong">Right</span>') : '<span class="chip Weak">Missed</span>') + "</td></tr>";
    }).join("");
    var right = s.answers.filter(function (a) { return a.correct; }).length;
    return '<div class="modal" data-act="closemodal"><div class="sheet" role="dialog" aria-label="Your answers so far" data-stop="1"><div class="row" style="justify-content:space-between"><h2>Answers so far</h2><button class="btn small" data-act="closemodal">Close</button></div>' +
      "<p><b class=\"num\">" + right + " of " + s.answers.length + "</b> right this session.</p>" +
      (s.answers.length ? '<div class="tablewrap"><table><thead><tr><th>#</th><th>Topic</th><th>Question</th><th>Result</th></tr></thead><tbody>' + rows + "</tbody></table></div>" : '<p class="empty">No answers yet.</p>') + "</div></div>";
  }
  function submitSheet() {
    var s = sess(), left = s.queue.length - s.pos - (ui && ui.graded ? 1 : 0);
    return '<div class="modal" data-act="closemodal"><div class="sheet" role="dialog" aria-label="Submit session" data-stop="1"><h2>Submit this session?</h2>' +
      "<p>You have answered " + s.answers.length + " questions. " + Math.max(0, left) + " are left; they are not counted and will come back later. Every answer so far is already saved.</p>" +
      '<div class="row"><button class="btn primary" data-act="confirmsubmit">Submit and see results</button><button class="btn" data-act="closemodal">Keep going</button></div></div></div>';
  }

  /* ---------------- summary ---------------- */
  function summaryView() {
    var L = state.lastSummary;
    if (!L) return '<p class="empty">No finished session yet.</p>';
    var sum = L.sum, h = [];
    h.push("<section><span class=\"label\">Session results</span><h1>" + esc(L.label) + "</h1><p>" + (sum.answered ? "<b class=\"num\">" + sum.pct + "%</b> across " + sum.answered + " answers. A right answer marked as a guess counts half." : "No answers recorded.") + "</p></section>");
    var rows = C.topics.filter(function (t) { return sum.byTopic[t.id]; }).map(function (t) {
      var x = sum.byTopic[t.id]; return "<tr><td>" + esc(t.name) + "</td><td class=\"n\">" + x.correct + " / " + x.total + "</td><td class=\"n\">" + x.pct + "%</td><td>" + chip(x.rating) + "</td></tr>";
    }).join("");
    if (rows) h.push("<section><h2>" + (L.mode === "pretest" ? "Your topic ratings" : "By topic") + '</h2><div class="tablewrap"><table><thead><tr><th>Topic</th><th>Score</th><th>%</th><th>Rating</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      (L.mode === "pretest" ? '<p class="muted">Rated on the ' + O.pretestPerTopic + " pre-test questions per topic: Strong 80%+, Okay 60–79%, Weak under 60%. Your timed plans now pull about half their questions from Weak topics.</p>" : "") + "</section>");
    var missed = L.answers.filter(function (a) { return !a.correct; });
    if (missed.length) {
      var byC = {};
      missed.forEach(function (a) { var c = E.qById[a.qid].c; byC[c] = byC[c] || []; byC[c].push(a); });
      h.push("<section><h2>What you missed</h2>" + Object.keys(byC).map(function (cid) { return '<details class="card"><summary><b>' + esc(E.conceptById[cid].title) + '</b><span class="muted">' + byC[cid].length + " missed</span></summary>" + conceptCard(cid, [].concat.apply([], byC[cid].map(function (a) { return a.mistakes; })).filter(function (m, i, arr) { return arr.indexOf(m) === i; })) + "</details>"; }).join("") + "</section>");
    }
    h.push('<div class="row"><button class="btn primary" data-act="fix">Fix my misses</button><button class="btn" data-act="home">Main screen</button></div>');
    return h.join("");
  }

  /* ---------------- fix my misses ---------------- */
  function fixView() {
    var rows = E.missesByConcept(state), tally = E.mistakeTally(state), h = [];
    h.push('<section><h1>Fix my misses</h1><p class="muted">Every concept you have missed, worst first. "Open" means a missed question is not Solid yet.</p></section>');
    if (!rows.length) { h.push('<p class="empty">No misses yet. Take the pre-test or a plan, and anything you miss lands here grouped by concept.</p>'); return h.join(""); }
    h.push('<section><h2>Mistakes you keep making</h2><div class="row">' + tally.slice(0, 8).map(function (t) { return '<span class="chip mistake">' + esc(t.label) + ' <span class="num">×' + t.n + "</span></span>"; }).join("") + "</div></section>");
    h.push("<section><h2>By concept</h2>" + rows.map(function (r) {
      return '<details class="card ccard" style="--tc:' + topicColor(r.topic) + '"><summary><span><b>' + esc(r.title) + '</b><br><span class="muted">' + esc(topicName(r.topic)) + " · " + r.misses + (r.misses === 1 ? " miss" : " misses") + " · " + r.open + ' open</span></span><button class="btn small primary" data-act="drillconcept" data-c="' + esc(r.concept) + '">Drill this</button></summary>' +
        '<div class="row">' + r.mistakes.map(function (m) { return '<span class="chip mistake">' + esc(m.label) + ' <span class="num">×' + m.n + "</span></span>"; }).join("") + "</div>" +
        conceptCard(r.concept, []) + "</details>";
    }).join("") + "</section>");
    h.push('<div class="row"><button class="btn" data-act="startmissed">Drill all open misses</button></div>');
    return h.join("");
  }

  /* ---------------- sources ---------------- */
  function sourcesView() {
    var h = ['<section><h1>Where each topic came from</h1><p class="muted">Only your uploaded files. Where slides and study guide differ, the slides win.</p></section>'];
    h.push('<section><h2>Files</h2><div class="tablewrap"><table><thead><tr><th>File</th><th>What it is</th></tr></thead><tbody>' + C.sources.map(function (s) { return "<tr><td class=\"src\">" + esc(s.file) + "</td><td>" + esc(s.kind) + ": " + esc(s.note) + "</td></tr>"; }).join("") + "</tbody></table></div></section>");
    var rows = C.topics.map(function (t) {
      var files = {}, n = E.qsByTopic[t.id].length;
      E.qsByTopic[t.id].forEach(function (id) { C.sources.forEach(function (s) { if (E.qById[id].src.indexOf(s.file) >= 0) files[s.file] = (files[s.file] || 0) + 1; }); });
      return "<tr><td>" + esc(t.name) + "</td><td class=\"n\">" + n + "</td><td>" + Object.keys(files).map(function (f) { return '<span class="src">' + esc(f) + "</span> (" + files[f] + ")"; }).join("<br>") + "</td><td>" + esc((C.thin && C.thin[t.id]) || "—") + "</td></tr>";
    }).join("");
    h.push('<section><h2>Topics</h2><div class="tablewrap"><table><thead><tr><th>Topic</th><th>Questions</th><th>Files (questions citing each)</th><th>Thin?</th></tr></thead><tbody>' + rows + "</tbody></table></div></section>");
    if (C.conflicts && C.conflicts.length) h.push('<section><h2>Where the files disagree</h2><div class="tablewrap"><table><thead><tr><th>Topic</th><th>Slides</th><th>Study guide</th><th>Drill uses</th></tr></thead><tbody>' + C.conflicts.map(function (x) { return "<tr><td>" + esc(topicName(x.topic)) + "</td><td>" + esc(x.slides) + "</td><td>" + esc(x.guide) + "</td><td>" + esc(x.used) + "</td></tr>"; }).join("") + "</tbody></table></div></section>");
    h.push('<section><h2>Last pass</h2><p>' + esc(C.lastPassSources || "") + "</p></section>");
    return h.join("");
  }

  /* ---------------- actions ---------------- */
  function start(built) {
    if (!built.queue.length) { modal = '<div class="modal" data-act="closemodal"><div class="sheet" data-stop="1"><h2>Nothing to drill</h2><p>No questions match right now.</p><button class="btn" data-act="closemodal">Close</button></div></div>'; render(); return; }
    state.session = E.startSession(built, Date.now(), rng); ui = null;
    store.save(); go("q");
  }
  app.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-act]"); if (!el) return;
    if (el.getAttribute("data-act") === "closemodal" && ev.target.closest("[data-stop]") && !ev.target.closest("button")) return;
    var act = el.getAttribute("data-act"), q = curQ();
    switch (act) {
      case "home": if (view.name === "q") { ui = null; } go("home"); break;
      case "resume": go("q"); break;
      case "discard": state.session = null; ui = null; store.save(); render(); break;
      case "pretest": start(E.buildPretest(state, rng)); break;
      case "plan": start(E.buildPlan(state, +el.getAttribute("data-min"), rng, Date.now())); break;
      case "lastpass": start(E.buildLastPass(state, el.getAttribute("data-which"))); break;
      case "practice": go("practice"); break;
      case "sources": go("sources"); break;
      case "fix": go("fix"); break;
      case "startfilter": var f = view.f; start(E.buildFiltered(state, Object.assign({ label: "Filtered practice" }, f), rng, +el.getAttribute("data-limit"))); break;
      case "startmissed": start(E.buildFiltered(state, { missed: true, label: "Open misses" }, rng, 0)); break;
      case "drillconcept": ev.preventDefault(); var cid = el.getAttribute("data-c"); start(E.buildFiltered(state, { concept: cid, label: "Drill: " + E.conceptById[cid].title }, rng, 0)); break;
      case "pick":
        var i = +el.getAttribute("data-i");
        if (q.type === "mc") ui.sel = i; else ui.multi[i] = !ui.multi[i];
        render(); break;
      case "btpick":
        var col = el.getAttribute("data-col"), bi = +el.getAttribute("data-i");
        if (col === "center") ui.bt.center = ui.bt.center === bi ? null : bi;
        else {
          var arr = ui.bt[col], at = arr.indexOf(bi);
          if (at >= 0) arr.splice(at, 1); else { arr.push(bi); if (arr.length > q[col].pick) arr.shift(); }
        }
        render(); break;
      case "tf": ui.sel = el.getAttribute("data-v") === "true"; check(); break;
      case "up": case "down":
        var p = +el.getAttribute("data-p"), t = act === "up" ? p - 1 : p + 1, a = ui.orderNow, tmp = a[p]; a[p] = a[t]; a[t] = tmp; render();
        var again = document.querySelector('[data-act="' + act + '"][data-p="' + t + '"]'); if (again && !again.disabled) again.focus(); break;
      case "check": check(); break;
      case "next": next(); break;
      case "star": var s = E.qs(state, q.id); s.star = !s.star; store.save(); render(); break;
      case "guess": ui.guessed = !ui.guessed; render(); break;
      case "sofar": modal = soFarSheet(); render(); break;
      case "submit": modal = submitSheet(); render(); break;
      case "confirmsubmit": modal = null; finish(); break;
      case "closemodal": modal = null; render(); break;
    }
  });
  app.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.hasAttribute("data-li")) { var v = t.value === "" ? undefined : +t.value; if (v === undefined) delete ui.match[+t.getAttribute("data-li")]; else ui.match[+t.getAttribute("data-li")] = v; render(); }
    if (t.hasAttribute("data-filter")) { view.f[t.getAttribute("data-filter")] = t.checked; render(); }
    if (t.hasAttribute("data-topicf")) { var id = t.getAttribute("data-topicf"), arr = view.f.topics, k = arr.indexOf(id); if (t.checked && k < 0) arr.push(id); if (!t.checked && k >= 0) arr.splice(k, 1); render(); }
  });
  app.addEventListener("input", function (ev) { if (ev.target.id && ev.target.id.indexOf("calc-") === 0) ui.calc = ev.target.value; });
  app.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && ev.target.id && ev.target.id.indexOf("calc-") === 0) { ev.preventDefault(); check(); }
    if (ev.key === "Escape" && modal) { modal = null; render(); }
  });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") store.refresh(); });

  /* ---------------- boot ---------------- */
  if (COLORFUL) document.documentElement.classList.add("colorful");
  state = store.load() || E.newState();
  if (state.exam !== C.exam.id) state = E.newState();
  render();
  store.connect();
})();
