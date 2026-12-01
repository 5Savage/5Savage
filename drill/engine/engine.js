/* Recall Drill engine — exam-agnostic logic. No DOM, no storage.
 * Works in the browser (window.DrillEngine) and in Node (require).
 * All randomness comes from an injected rng() and all time from an injected now,
 * so the simulator can replay thousands of sessions deterministically.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DrillEngine = factory();
})(this, function () {
  "use strict";
  var HOUR = 36e5, MIN = 6e4;

  var DEFAULTS = {
    thinkSeconds: 12,          // choices hidden this long (spec: 10–15 s)
    solidGapHours: 8,          // Solid = last two full-question rights at least this far apart
    missRestMin: 30,           // a miss is due again after this
    guessRestHours: 6,         // a right-but-guessed answer is due again after this
    correctRestHours: [20, 48, 96], // clean rights rest longer each time
    minutesPerQuestion: 1.5,   // 30 min -> 20 questions, 45 min -> 30
    followUpGap: 3,            // after a miss, a sibling question lands ~3 later
    pretestPerTopic: 3,
    ratingWindow: 6,           // a topic's live rating uses its last N answers
    lastPassWeakest: 20,
    historyCap: 12,
    followUpsInPretest: false  // pre-test stays a clean 3-per-topic diagnostic; misses still get feedback + card
  };

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function range(n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; }
  function sameArr(a, b) { if (!a || !b || a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  function isIdentity(a) { for (var i = 0; i < a.length; i++) if (a[i] !== i) return false; return true; }

  function Engine(content, opts) {
    this.c = content;
    this.o = Object.assign({}, DEFAULTS, content.settings || {}, opts || {});
    var self = this;
    this.qById = {}; this.conceptById = {}; this.topicById = {};
    this.qsByConcept = {}; this.qsByTopic = {};
    content.topics.forEach(function (t, i) { self.topicById[t.id] = Object.assign({ order: i }, t); self.qsByTopic[t.id] = []; });
    content.concepts.forEach(function (c) { self.conceptById[c.id] = c; self.qsByConcept[c.id] = []; });
    content.questions.forEach(function (q) {
      self.qById[q.id] = q;
      if (self.qsByConcept[q.c]) self.qsByConcept[q.c].push(q.id);
      if (self.qsByTopic[q.topic]) self.qsByTopic[q.topic].push(q.id);
    });
    this.frequent = {}; (content.frequentTopics || []).forEach(function (t) { self.frequent[t] = true; });
  }

  /* ---------------- state ---------------- */
  Engine.prototype.newState = function () {
    return { v: 1, exam: this.c.exam.id, q: {}, pretest: null, session: null, updatedAt: 0 };
  };
  Engine.prototype.qs = function (state, id) {
    if (!state.q[id]) state.q[id] = { h: [], due: 0, star: false };
    return state.q[id];
  };
  function peek(state, id) { return state.q[id] || { h: [], due: 0, star: false }; }
  Engine.prototype.peek = function (state, id) { return peek(state, id); };
  Engine.prototype.practiced = function (state, id) { return peek(state, id).h.length > 0; };
  Engine.prototype.missedEver = function (state, id) { return peek(state, id).h.some(function (a) { return !a.c; }); };
  Engine.prototype.isSolid = function (state, id) {
    var h = peek(state, id).h; if (h.length < 2) return false;
    var a = h[h.length - 2], b = h[h.length - 1];
    return a.c && !a.g && b.c && !b.g && (b.t - a.t) >= this.o.solidGapHours * HOUR;
  };
  /* "Missed" = has a miss and is not Solid yet */
  Engine.prototype.isMissed = function (state, id) { return this.missedEver(state, id) && !this.isSolid(state, id); };
  Engine.prototype.isDue = function (state, id, now) { var s = peek(state, id); return !s.h.length || s.due <= now; };
  Engine.prototype.lastWrong = function (state, id) { var h = peek(state, id).h; return h.length > 0 && !h[h.length - 1].c; };

  /* 0 = rock solid, 1 = shakiest. Unseen questions sit in the middle (0.5). */
  Engine.prototype.shakiness = function (state, id) {
    var h = peek(state, id).h; if (!h.length) return 0.5;
    var w = 1, sum = 0, tot = 0;
    for (var i = h.length - 1; i >= 0 && i >= h.length - 5; i--) {
      var v = h[i].c ? (h[i].g ? 0.6 : 0) : 1;
      sum += v * w; tot += w; w *= 0.6;
    }
    var s = sum / tot;
    if (this.isSolid(state, id)) s *= 0.5;
    return Math.round(s * 1000) / 1000;
  };

  function score(a) { return a.c ? (a.g ? 0.5 : 1) : 0; }
  Engine.prototype.rating = function (pct) {
    if (pct == null) return "Not rated";
    if (pct >= 80) return "Strong";
    if (pct >= 60) return "Okay";
    return "Weak";
  };
  /* live rating from the last N answers in a topic */
  Engine.prototype.topicScore = function (state, topicId) {
    var all = [], self = this;
    (this.qsByTopic[topicId] || []).forEach(function (id) { peek(state, id).h.forEach(function (a) { all.push(a); }); });
    if (!all.length) return null;
    all.sort(function (x, y) { return x.t - y.t; });
    var win = all.slice(-self.o.ratingWindow), s = 0;
    win.forEach(function (a) { s += score(a); });
    return Math.round((s / win.length) * 100);
  };
  Engine.prototype.topicRating = function (state, topicId) {
    var live = this.topicScore(state, topicId);
    if (live != null) return { pct: live, rating: this.rating(live), from: "live" };
    var p = state.pretest && state.pretest.results && state.pretest.results[topicId];
    if (p) return { pct: p.pct, rating: p.rating, from: "pretest" };
    return { pct: null, rating: "Not rated", from: null };
  };

  /* ---------------- presenting (answer moves every time) ---------------- */
  Engine.prototype.present = function (qid, state, rng) {
    var q = this.qById[qid], s = this.qs(state, qid), d = { qid: qid, type: q.type };
    if (q.type === "mc") {
      var n = q.o.length, correct = -1;
      q.o.forEach(function (o, i) { if (o.ok) correct = i; });
      var spots = range(n).filter(function (p) { return p !== s.lastPos; });
      var pos = spots[Math.floor(rng() * spots.length)];
      var others = shuffle(range(n).filter(function (i) { return i !== correct; }), rng);
      var order = []; for (var p = 0, k = 0; p < n; p++) order.push(p === pos ? correct : others[k++]);
      d.order = order; d.correctPos = pos; s.lastPos = pos;
    } else if (q.type === "bowtie") {
      // center column: correct condition moves to a new spot every time (like mc)
      var cn = q.center.o.length, cc = -1;
      q.center.o.forEach(function (o, i) { if (o.ok) cc = i; });
      var cspots = range(cn).filter(function (p) { return p !== s.lastPos; });
      var cpos = cspots[Math.floor(rng() * cspots.length)];
      var cothers = shuffle(range(cn).filter(function (i) { return i !== cc; }), rng);
      var corder = []; for (var cp = 0, ck = 0; cp < cn; cp++) corder.push(cp === cpos ? cc : cothers[ck++]);
      s.lastPos = cpos;
      var lo, ro, g4 = 0;
      do { lo = shuffle(range(q.left.o.length), rng); ro = shuffle(range(q.right.o.length), rng); g4++; }
      while (s.lastOrder && sameArr(lo.concat(ro), s.lastOrder) && g4 < 20);
      s.lastOrder = lo.concat(ro);
      d.center = corder; d.correctPos = cpos; d.left = lo; d.right = ro;
    } else if (q.type === "sata") {
      var ord;
      do { ord = shuffle(range(q.o.length), rng); } while (sameArr(ord, s.lastOrder) && q.o.length > 2);
      d.order = ord; s.lastOrder = ord;
    } else if (q.type === "order") {
      var o2, guard = 0;
      do { o2 = shuffle(range(q.items.length), rng); guard++; } while ((isIdentity(o2) || sameArr(o2, s.lastOrder)) && guard < 50);
      d.order = o2; s.lastOrder = o2;
    } else if (q.type === "match") {
      var o3, g3 = 0;
      do { o3 = shuffle(range(q.pairs.length), rng); g3++; } while ((isIdentity(o3) || sameArr(o3, s.lastOrder)) && g3 < 50);
      d.right = o3; s.lastOrder = o3;
    }
    return d;
  };

  /* ---------------- grading ---------------- */
  /* response shapes:
     mc: option index (original index)        sata: array of original indices
     tf: true/false                           order: array of original item indices in the client's order
     match: array where [leftIdx] = original right index chosen    calc: number or string
     bowtie: {center: idx, left: [idx, idx], right: [idx, idx]} (original indices) */
  Engine.prototype.grade = function (qid, response) {
    var q = this.qById[qid], r = { correct: false, mistakes: [], wrongPicks: [], missed: [], trap: null };
    if (q.type === "mc") {
      var o = q.o[response];
      r.correct = !!(o && o.ok);
      if (!r.correct && o) { r.wrongPicks = [response]; if (o.m) r.mistakes.push(o.m); }
    } else if (q.type === "sata") {
      var pick = {}; (response || []).forEach(function (i) { pick[i] = true; });
      q.o.forEach(function (o, i) {
        if (pick[i] && !o.ok) { r.wrongPicks.push(i); if (o.m) r.mistakes.push(o.m); }
        if (!pick[i] && o.ok) r.missed.push(i);
      });
      if (r.missed.length) r.mistakes.push("underSelect");
      r.correct = !r.wrongPicks.length && !r.missed.length;
    } else if (q.type === "bowtie") {
      // response: {center: idx, left: [idx...], right: [idx...]}; correct only if all three columns are right
      var resp = response || {}, okAll = true;
      r.cols = {};
      ["center", "left", "right"].forEach(function (col) {
        var opts = q[col].o, picks = col === "center" ? (resp.center == null ? [] : [resp.center]) : (resp[col] || []);
        var pk = {}; picks.forEach(function (i) { pk[i] = true; });
        var cr = { wrong: [], missed: [] };
        opts.forEach(function (o, i) {
          if (pk[i] && !o.ok) { cr.wrong.push(i); if (o.m) r.mistakes.push(o.m); }
          if (!pk[i] && o.ok) cr.missed.push(i);
        });
        if (cr.wrong.length || cr.missed.length) okAll = false;
        r.cols[col] = cr;
      });
      if ((r.cols.left.missed.length || r.cols.right.missed.length) && !r.cols.left.wrong.length && !r.cols.right.wrong.length) r.mistakes.push("underSelect");
      if (!okAll && !r.mistakes.length) r.mistakes.push(q.m || "priority");
      r.correct = okAll;
    } else if (q.type === "tf") {
      r.correct = response === q.a;
      if (!r.correct) r.mistakes.push(q.m || "mechanism");
    } else if (q.type === "order") {
      r.correct = isIdentity(response || []) && (response || []).length === q.items.length;
      if (!r.correct) r.mistakes.push(q.m || "sequence");
    } else if (q.type === "match") {
      var ok = (response || []).length === q.pairs.length;
      (response || []).forEach(function (ri, li) { if (ri !== li) { ok = false; r.wrongPicks.push(li); } });
      r.correct = ok;
      if (!ok) r.mistakes.push(q.m || "pairing");
    } else if (q.type === "calc") {
      var x = parseFloat(String(response).replace(/[^0-9.\-]/g, ""));
      var tol = q.tol == null ? 0.01 : q.tol;
      r.correct = isFinite(x) && Math.abs(x - q.a) <= tol;
      if (!r.correct) {
        var hit = null;
        (q.traps || []).forEach(function (t) { if (isFinite(x) && Math.abs(x - t.v) <= tol) hit = t; });
        r.trap = hit;
        r.mistakes.push(hit && hit.m ? hit.m : "calcStep");
      }
    }
    var seen = {}; r.mistakes = r.mistakes.filter(function (m) { if (seen[m]) return false; seen[m] = 1; return true; });
    return r;
  };

  /* ---------------- recording + rest ---------------- */
  Engine.prototype.record = function (state, qid, res, now, sessionId, guessed) {
    var s = this.qs(state, qid);
    s.h.push({ t: now, c: !!res.correct, g: !!guessed, s: sessionId, m: res.mistakes || [] });
    if (s.h.length > this.o.historyCap) s.h = s.h.slice(-this.o.historyCap);
    if (!res.correct) s.due = now + this.o.missRestMin * MIN;
    else if (guessed) s.due = now + this.o.guessRestHours * HOUR;
    else {
      var streak = 0;
      for (var i = s.h.length - 1; i >= 0 && s.h[i].c && !s.h[i].g; i--) streak++;
      var steps = this.o.correctRestHours;
      s.due = now + steps[Math.min(streak - 1, steps.length - 1)] * HOUR;
    }
    state.updatedAt = now;
    return s;
  };

  /* ---------------- ordering: never the same topic twice in a row ---------------- */
  /* Keeps the given priority order as far as possible. At each step it takes the
     highest-priority item whose topic differs from the last one AND leaves the rest
     arrangeable. Only if the input is impossible (e.g. one topic) does a repeat happen. */
  Engine.prototype.sequence = function (ids, prevTopic) {
    var self = this, rem = ids.slice(), out = [], last = prevTopic || null;
    function topic(id) { return self.qById[id].topic; }
    function feasible(list, lastT) {
      var cnt = {}, n = list.length;
      list.forEach(function (id) { var t = topic(id); cnt[t] = (cnt[t] || 0) + 1; });
      for (var t in cnt) { var room = n - cnt[t] + (t === lastT ? 0 : 1); if (cnt[t] > room) return false; }
      return true;
    }
    while (rem.length) {
      var pick = -1;
      for (var i = 0; i < rem.length; i++) {
        if (topic(rem[i]) === last) continue;
        var rest = rem.slice(0, i).concat(rem.slice(i + 1));
        if (feasible(rest, topic(rem[i]))) { pick = i; break; }
      }
      if (pick < 0) { for (var j = 0; j < rem.length; j++) if (topic(rem[j]) !== last) { pick = j; break; } }
      if (pick < 0) pick = 0;
      out.push(rem[pick]); last = topic(rem[pick]); rem.splice(pick, 1);
    }
    return out;
  };
  Engine.prototype.repeats = function (ids) {
    var n = 0; for (var i = 1; i < ids.length; i++) if (this.qById[ids[i]].topic === this.qById[ids[i - 1]].topic) n++;
    return n;
  };

  /* ---------------- builders ---------------- */
  function mkQueue(ids, tagOf) { return ids.map(function (id) { return { qid: id, tag: tagOf ? tagOf(id) : null }; }); }

  Engine.prototype.buildPretest = function (state, rng) {
    var self = this, picked = [];
    this.c.topics.forEach(function (t) {
      var pool = shuffle(self.qsByTopic[t.id], rng), used = {}, take = [];
      // spread across concepts first, and prefer questions not seen yet
      pool.sort(function (a, b) { return (self.practiced(state, a) ? 1 : 0) - (self.practiced(state, b) ? 1 : 0); });
      pool.forEach(function (id) { if (take.length < self.o.pretestPerTopic && !used[self.qById[id].c]) { used[self.qById[id].c] = 1; take.push(id); } });
      pool.forEach(function (id) { if (take.length < self.o.pretestPerTopic && take.indexOf(id) < 0) take.push(id); });
      picked = picked.concat(take);
    });
    var seq = this.sequence(shuffle(picked, rng));
    return { mode: "pretest", label: "Pre-test", queue: mkQueue(seq, function () { return "pretest"; }) };
  };

  Engine.prototype.weakTopics = function (state) {
    var self = this, rated = this.c.topics.map(function (t) { var r = self.topicRating(state, t.id); return { id: t.id, pct: r.pct, rating: r.rating }; });
    var weak = rated.filter(function (r) { return r.rating === "Weak"; });
    if (!weak.length) weak = rated.filter(function (r) { return r.rating === "Okay"; });
    if (!weak.length) {
      var scored = rated.filter(function (r) { return r.pct != null; }).sort(function (a, b) { return a.pct - b.pct; });
      weak = scored.slice(0, Math.max(1, Math.ceil(scored.length / 3)));
    }
    return weak.map(function (w) { return w.id; });
  };

  Engine.prototype.buildPlan = function (state, minutes, rng, now) {
    var self = this, N = Math.round(minutes / this.o.minutesPerQuestion);
    var weakN = Math.round(N / 2), missN = Math.round(N / 3), newN = N - weakN - missN;
    var chosen = {}, tags = {};
    function take(list, n, tag) {
      var got = 0;
      for (var i = 0; i < list.length && got < n; i++) { var id = list[i]; if (!chosen[id]) { chosen[id] = 1; tags[id] = tag; got++; } }
      return got;
    }
    var weakTopics = this.weakTopics(state);
    // weak: round-robin across weak topics, rested (due) and not Solid, shakiest first
    var perTopic = weakTopics.map(function (t) {
      return shuffle(self.qsByTopic[t], rng).filter(function (id) { return self.isDue(state, id, now) && !self.isSolid(state, id); })
        .sort(function (a, b) { return self.shakiness(state, b) - self.shakiness(state, a); });
    });
    var weakList = [], more = true;
    for (var r = 0; more; r++) { more = false; perTopic.forEach(function (l) { if (l[r]) { weakList.push(l[r]); more = true; } }); }
    // rested misses: last answer wrong, rest is over; most-missed first
    var missList = shuffle(this.c.questions.map(function (q) { return q.id; }), rng)
      .filter(function (id) { return self.isMissed(state, id) && self.isDue(state, id, now); })
      .sort(function (a, b) { return self.shakiness(state, b) - self.shakiness(state, a); });
    // new: never practiced, frequent topics first, then topics with the least practice
    var practicedPerTopic = {};
    this.c.topics.forEach(function (t) { practicedPerTopic[t.id] = self.qsByTopic[t.id].filter(function (id) { return self.practiced(state, id); }).length; });
    var newList = shuffle(this.c.questions.map(function (q) { return q.id; }), rng)
      .filter(function (id) { return !self.practiced(state, id); })
      .sort(function (a, b) {
        var ta = self.qById[a].topic, tb = self.qById[b].topic;
        return ((self.frequent[tb] ? 1 : 0) - (self.frequent[ta] ? 1 : 0)) || (practicedPerTopic[ta] - practicedPerTopic[tb]);
      });
    var gotMiss = take(missList, missN, "missed");
    var gotWeak = take(weakList, weakN, "weak");
    var gotNew = take(newList, newN, "new");
    // backfill shortfalls so the plan still fills the time
    var short = N - gotMiss - gotWeak - gotNew;
    if (short > 0) short -= take(weakList, short, "weak");
    if (short > 0) short -= take(newList, short, "new");
    if (short > 0) {
      var any = this.c.questions.map(function (q) { return q.id; })
        .filter(function (id) { return self.isDue(state, id, now) && !self.isSolid(state, id); })
        .sort(function (a, b) { return self.shakiness(state, b) - self.shakiness(state, a); });
      short -= take(any, short, "fill");
    }
    if (short > 0) {
      var rest = shuffle(this.c.questions.map(function (q) { return q.id; }), rng);
      take(rest, short, "fill");
    }
    var ids = shuffle(Object.keys(chosen), rng);
    var seq = this.sequence(ids);
    var mix = { weak: 0, missed: 0, new: 0, fill: 0 };
    seq.forEach(function (id) { mix[tags[id]]++; });
    return { mode: "plan" + minutes, label: minutes + "-minute plan", queue: mkQueue(seq, function (id) { return tags[id]; }), mix: mix, target: { weak: weakN, missed: missN, new: newN }, weakTopics: weakTopics };
  };

  Engine.prototype.hyIds = function () { return this.c.questions.filter(function (q) { return q.hy; }).map(function (q) { return q.id; }); };
  Engine.prototype.buildLastPass = function (state, which) {
    var self = this;
    var ids = this.hyIds().sort(function (a, b) { return (self.shakiness(state, b) - self.shakiness(state, a)) || (a < b ? -1 : 1); });
    if (which === "weakest") ids = ids.slice(0, this.o.lastPassWeakest);
    var seq = this.sequence(ids);
    return { mode: "lastpass", label: which === "weakest" ? "Last pass: " + this.o.lastPassWeakest + " weakest" : "Last pass: all", queue: mkQueue(seq, function () { return "lastpass"; }) };
  };

  /* filters: {missed, starred, lastPass, never} combine with AND; topics: [] = all */
  Engine.prototype.filterIds = function (state, f) {
    var self = this;
    return this.c.questions.filter(function (q) {
      if (f.topics && f.topics.length && f.topics.indexOf(q.topic) < 0) return false;
      if (f.missed && !self.isMissed(state, q.id)) return false;
      if (f.starred && !peek(state, q.id).star) return false;
      if (f.lastPass && !q.hy) return false;
      if (f.never && self.practiced(state, q.id)) return false;
      if (f.concept && q.c !== f.concept) return false;
      return true;
    }).map(function (q) { return q.id; });
  };
  Engine.prototype.buildFiltered = function (state, f, rng, limit) {
    var self = this;
    var ids = shuffle(this.filterIds(state, f), rng).sort(function (a, b) { return self.shakiness(state, b) - self.shakiness(state, a); });
    if (limit) ids = ids.slice(0, limit);
    var seq = this.sequence(ids);
    return { mode: "custom", label: f.label || "Custom practice", queue: mkQueue(seq, function () { return "custom"; }) };
  };

  /* ---------------- sessions ---------------- */
  Engine.prototype.startSession = function (built, now, rng) {
    return {
      id: "s" + now.toString(36) + Math.floor(rng() * 1e6).toString(36),
      mode: built.mode, label: built.label, createdAt: now,
      queue: built.queue, pos: 0, answers: [], display: null, mix: built.mix || null
    };
  };
  Engine.prototype.currentQid = function (sess) { return sess.pos < sess.queue.length ? sess.queue[sess.pos].qid : null; };

  /* After a miss, a different question on the same concept goes ~followUpGap later,
     at a spot where neither neighbor shares its topic. If no such spot exists right now
     it waits in sess.pending and is placed after a later answer. A follow-up is never
     allowed to create a same-topic pair. */
  Engine.prototype.pickSibling = function (state, sess, qid, rng) {
    var self = this, q = this.qById[qid], taken = {};
    sess.queue.forEach(function (x) { taken[x.qid] = 1; });
    (sess.pending || []).forEach(function (x) { taken[x.qid] = 1; });
    var sibs = shuffle(this.qsByConcept[q.c].filter(function (id) { return id !== qid && !taken[id]; }), rng)
      .sort(function (a, b) { return self.shakiness(state, b) - self.shakiness(state, a); });
    if (sibs.length) return sibs[0];
    var ahead = sess.queue.slice(sess.pos + 1).some(function (x) { return self.qById[x.qid].c === q.c; });
    if (ahead) return null; // a same-concept question is already coming up
    // every sibling was already answered this session: reuse one (still a different question)
    var used = this.qsByConcept[q.c].filter(function (id) { return id !== qid && !sess.queue.slice(sess.pos + 1).some(function (x) { return x.qid === id; }); });
    return used.length ? used[Math.floor(rng() * used.length)] : null;
  };
  Engine.prototype.placeItem = function (sess, item, minAt) {
    var self = this, Q = sess.queue, ft = this.qById[item.qid].topic;
    function topicAt(i) { return i >= 0 && i < Q.length ? self.qById[Q[i].qid].topic : null; }
    var start = Math.max(sess.pos + 1, minAt), tries = [];
    for (var d = 0; d <= Q.length + 1; d++) { tries.push(start + d); if (d && start - d > sess.pos) tries.push(start - d); }
    for (var k = 0; k < tries.length; k++) {
      var i = tries[k]; if (i <= sess.pos || i > Q.length) continue;
      if (topicAt(i - 1) !== ft && topicAt(i) !== ft) { Q.splice(i, 0, item); return i; }
    }
    return -1;
  };
  Engine.prototype.scheduleFollowUp = function (state, sess, qid, rng) {
    var fid = this.pickSibling(state, sess, qid, rng);
    if (!fid) return { qid: null, reason: "same-concept question already queued" };
    var item = { qid: fid, tag: "followup", followUpOf: qid };
    var at = this.placeItem(sess, item, sess.pos + 1 + this.o.followUpGap);
    if (at < 0) { sess.pending = (sess.pending || []).concat([item]); return { qid: fid, at: null, pending: true }; }
    var dropped = this.trimForTime(sess);
    return { qid: fid, at: at, dropped: dropped };
  };
  /* Timed plans stay close to their length: a follow-up replaces the last unreached "new"
     (then "fill") question, if removing it creates no same-topic pair. Weak-topic and
     rested-miss questions are never dropped, so a session with many misses runs longer. */
  Engine.prototype.trimForTime = function (sess) {
    if (!/^plan/.test(sess.mode)) return null;
    var self = this, Q = sess.queue, order = ["new", "fill"];
    function topicAt(i) { return i >= 0 && i < Q.length ? self.qById[Q[i].qid].topic : null; }
    for (var o = 0; o < order.length; o++) {
      for (var i = Q.length - 1; i > sess.pos; i--) {
        if (Q[i].tag !== order[o]) continue;
        var a = topicAt(i - 1), b = topicAt(i + 1);
        if (a && b && a === b) continue;
        var gone = Q.splice(i, 1)[0];
        return gone.qid;
      }
    }
    return null;
  };
  Engine.prototype.placePending = function (sess) {
    if (!sess.pending || !sess.pending.length) return;
    var keep = [], self = this;
    sess.pending.forEach(function (item) { if (self.placeItem(sess, item, sess.pos + 2) < 0) keep.push(item); });
    sess.pending = keep;
  };

  Engine.prototype.answer = function (state, sess, response, guessed, now, rng) {
    var qid = this.currentQid(sess); if (!qid) return null;
    var res = this.grade(qid, response);
    this.record(state, qid, res, now, sess.id, guessed);
    sess.answers.push({ qid: qid, t: now, correct: res.correct, guessed: !!guessed, response: response, mistakes: res.mistakes, tag: sess.queue[sess.pos].tag });
    var fu = null;
    var allow = sess.mode !== "pretest" || this.o.followUpsInPretest;
    if (!res.correct && allow) fu = this.scheduleFollowUp(state, sess, qid, rng);
    this.placePending(sess);
    return { result: res, followUp: fu };
  };
  Engine.prototype.advance = function (sess) { sess.pos++; sess.display = null; };

  Engine.prototype.summarize = function (sess) {
    var self = this, byTopic = {};
    sess.answers.forEach(function (a) {
      var t = self.qById[a.qid].topic;
      byTopic[t] = byTopic[t] || { n: 0, s: 0 };
      byTopic[t].n++; byTopic[t].s += score({ c: a.correct, g: a.guessed });
    });
    var out = {}, tot = 0, n = 0;
    for (var t in byTopic) { var pct = Math.round(byTopic[t].s / byTopic[t].n * 100); out[t] = { correct: byTopic[t].s, total: byTopic[t].n, pct: pct, rating: self.rating(pct) }; tot += byTopic[t].s; n += byTopic[t].n; }
    return { byTopic: out, pct: n ? Math.round(tot / n * 100) : null, answered: n };
  };
  Engine.prototype.finishPretest = function (state, sess, now) {
    // rate on the 3-per-topic pre-test questions only (follow-ups, if any, are not counted)
    var sum = this.summarize({ answers: sess.answers.filter(function (a) { return a.tag === "pretest"; }) });
    state.pretest = { at: now, results: sum.byTopic, sessionId: sess.id };
    return sum;
  };

  /* ---------------- fix my misses ---------------- */
  Engine.prototype.missesByConcept = function (state) {
    var self = this, rows = [];
    this.c.concepts.forEach(function (c) {
      var misses = 0, mistakes = {}, qids = [], open = 0, last = 0;
      self.qsByConcept[c.id].forEach(function (id) {
        var h = peek(state, id).h, m = 0;
        h.forEach(function (a) { if (!a.c) { m++; last = Math.max(last, a.t); a.m.forEach(function (x) { mistakes[x] = (mistakes[x] || 0) + 1; }); } });
        if (m) { qids.push(id); misses += m; if (!self.isSolid(state, id)) open++; }
      });
      if (misses) {
        var ml = Object.keys(mistakes).map(function (k) { return { id: k, label: self.c.mistakes[k] || k, n: mistakes[k] }; }).sort(function (a, b) { return b.n - a.n; });
        rows.push({ concept: c.id, title: c.title, topic: c.topic, misses: misses, open: open, qids: qids, mistakes: ml, last: last });
      }
    });
    rows.sort(function (a, b) { return (b.open - a.open) || (b.misses - a.misses) || (b.last - a.last); });
    return rows;
  };
  Engine.prototype.mistakeTally = function (state) {
    var t = {}, self = this;
    Object.keys(state.q).forEach(function (id) { peek(state, id).h.forEach(function (a) { if (!a.c) a.m.forEach(function (m) { t[m] = (t[m] || 0) + 1; }); }); });
    return Object.keys(t).map(function (k) { return { id: k, label: self.c.mistakes[k] || k, n: t[k] }; }).sort(function (a, b) { return b.n - a.n; });
  };

  Engine.prototype.stats = function (state) {
    var self = this, s = { total: 0, practiced: 0, solid: 0, missed: 0, starred: 0 };
    this.c.questions.forEach(function (q) {
      s.total++;
      if (self.practiced(state, q.id)) s.practiced++;
      if (self.isSolid(state, q.id)) s.solid++;
      if (self.isMissed(state, q.id)) s.missed++;
      if (peek(state, q.id).star) s.starred++;
    });
    return s;
  };

  /* ---------------- sync merge (two devices) ---------------- */
  Engine.prototype.merge = function (a, b) {
    if (!a) return b; if (!b) return a;
    var newer = (b.updatedAt || 0) >= (a.updatedAt || 0) ? b : a, older = newer === a ? b : a;
    var out = JSON.parse(JSON.stringify(newer)), cap = this.o.historyCap;
    Object.keys(older.q || {}).forEach(function (id) {
      var o = older.q[id], n = out.q[id];
      if (!n) { out.q[id] = JSON.parse(JSON.stringify(o)); return; }
      var seen = {}, h = [];
      n.h.concat(o.h).forEach(function (x) { var k = x.t + ":" + x.s; if (!seen[k]) { seen[k] = 1; h.push(x); } });
      h.sort(function (x, y) { return x.t - y.t; });
      n.h = h.slice(-cap);
      var lastN = n.h.length ? n.h[n.h.length - 1] : null;
      var lastO = o.h.length ? o.h[o.h.length - 1].t : 0;
      // rest timer follows whichever copy holds the latest answer
      if (lastN && lastO === lastN.t && o.h[o.h.length - 1].s === lastN.s) n.due = o.due;
    });
    if (!out.pretest && older.pretest) out.pretest = older.pretest;
    return out;
  };

  Engine.mulberry32 = mulberry32;
  Engine.shuffle = shuffle;
  Engine.DEFAULTS = DEFAULTS;
  return Engine;
});
