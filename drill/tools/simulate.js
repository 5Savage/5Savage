#!/usr/bin/env node
/* Simulator. Usage: node tools/simulate.js exams/<exam>/content.js [--seed N]
 * 1. Presents every question thousands of times and counts where the correct answer lands.
 * 2. Runs a simulated student through the pre-test, then a 30- and 45-minute plan,
 *    and prints the mix. Prints Markdown. */
"use strict";
var path = require("path");
var Engine = require("../engine/engine.js");

var args = process.argv.slice(2);
var file = path.resolve(args.find(function (a) { return !/^--/.test(a); }) || path.join(__dirname, "../exams/pharm-exam-3/content.js"));
var seedArg = args.indexOf("--seed"); var SEED = seedArg >= 0 ? +args[seedArg + 1] : 20261116;
var c = require(file), e = new Engine(c), rng = Engine.mulberry32(SEED);
var L = [], LET = "ABCDEFG";
var HOUR = 36e5;

/* ---------- 1. answer position ---------- */
var mc = c.questions.filter(function (q) { return q.type === "mc"; });
var PER = 1000, st = e.newState(), counts = [0, 0, 0, 0], sameTwice = 0, total = 0;
mc.forEach(function (q) {
  var prev = null;
  for (var i = 0; i < PER; i++) {
    var d = e.present(q.id, st, rng);
    counts[d.correctPos]++; total++;
    if (prev === d.correctPos) sameTwice++;
    prev = d.correctPos;
    // sanity: the displayed slot really holds the correct option
    if (!q.o[d.order[d.correctPos]].ok) throw new Error("display bug on " + q.id);
  }
});
var exp = total / 4, chi = 0;
counts.forEach(function (n) { chi += (n - exp) * (n - exp) / exp; });
L.push("## Simulation 1: where the correct answer lands\n");
L.push("Each of the " + mc.length + " multiple-choice questions was shown " + PER.toLocaleString() + " times in a row (" + total.toLocaleString() + " presentations).\n");
L.push("| Letter | Times correct | Share | Target |");
L.push("|---|---|---|---|");
counts.forEach(function (n, i) { L.push("| " + LET[i] + " | " + n.toLocaleString() + " | " + (n / total * 100).toFixed(2) + "% | 25.00% |"); });
L.push("");
L.push("- Chi-square (3 df) = " + chi.toFixed(2) + " (under 7.81 means no detectable bias at p = 0.05): **" + (chi < 7.81 ? "even" : "UNEVEN") + "**");
L.push("- Times the correct answer stayed in the same spot as the question's previous showing: **" + sameTwice + "**");

// bow tie: correct condition (center column) lands evenly
var bts = c.questions.filter(function (q) { return q.type === "bowtie"; });
if (bts.length) {
  var bn = bts[0].center.o.length, bc = range0(bn), bt = 0, bsame = 0;
  bts.forEach(function (q) {
    var prev = null;
    for (var i = 0; i < PER; i++) {
      var d = e.present(q.id, st, rng); bc[d.correctPos]++; bt++;
      if (prev === d.correctPos) bsame++; prev = d.correctPos;
      if (!q.center.o[d.center[d.correctPos]].ok) throw new Error("bow tie display bug " + q.id);
    }
  });
  var bexp = bt / bn, bchi = 0; bc.forEach(function (n) { bchi += (n - bexp) * (n - bexp) / bexp; });
  L.push("- Bow tie (" + bts.length + " questions × " + PER + "): correct condition by letter: " + bc.map(function (n, i) { return LET[i] + " " + (n / bt * 100).toFixed(2) + "%"; }).join(", ") + " (target " + (100 / bn).toFixed(2) + "% each; chi-square " + bchi.toFixed(2) + ", **" + (bchi < 7.81 ? "even" : "UNEVEN") + "**). Same spot twice in a row: **" + bsame + "**");
}
function range0(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }

// select-all: correct choices spread across letters (6-choice questions)
var sata = c.questions.filter(function (q) { return q.type === "sata" && q.o.length === 6; });
var sc = [0, 0, 0, 0, 0, 0], shows = 0, sameOrder = 0;
sata.forEach(function (q) {
  var last = null;
  for (var i = 0; i < PER; i++) {
    var d = e.present(q.id, st, rng); shows++;
    d.order.forEach(function (orig, pos) { if (q.o[orig].ok) sc[pos]++; });
    if (last && last.join() === d.order.join()) sameOrder++;
    last = d.order;
  }
});
var okPer = sata.reduce(function (s, q) { return s + q.o.filter(function (o) { return o.ok; }).length; }, 0) * PER;
L.push("- Select-all (" + sata.length + " six-choice questions × " + PER + "): share of correct choices by letter: " + sc.map(function (n, i) { return LET[i] + " " + (n / okPer * 100).toFixed(1) + "%"; }).join(", ") + " (target 16.7% each). Same order twice in a row: **" + sameOrder + "**");
var ordQs = c.questions.filter(function (q) { return q.type === "order" || q.type === "match"; }), solvedAtStart = 0, rep2 = 0, oshow = 0;
ordQs.forEach(function (q) {
  var last = null;
  for (var i = 0; i < PER; i++) {
    var d = e.present(q.id, st, rng), o = d.order || d.right; oshow++;
    if (o.every(function (x, k) { return x === k; })) solvedAtStart++;
    if (last && last.join() === o.join()) rep2++;
    last = o;
  }
});
L.push("- Put-in-order and matching (" + ordQs.length + " questions, " + oshow.toLocaleString() + " showings): started already solved **" + solvedAtStart + "** times; same layout twice in a row **" + rep2 + "** times");

// no-repeat ordering stress test
var stress = 0, stressRuns = 5000, impossible = 0;
for (var r = 0; r < stressRuns; r++) {
  var n = 10 + Math.floor(rng() * 40);
  var ids = Engine.shuffle(c.questions.map(function (q) { return q.id; }), rng).slice(0, n);
  var cnt = {}, mx = 0; ids.forEach(function (id) { var t = e.qById[id].topic; cnt[t] = (cnt[t] || 0) + 1; mx = Math.max(mx, cnt[t]); });
  if (mx > n - mx + 1) { impossible++; continue; } // no arrangement exists; not counted
  stress += e.repeats(e.sequence(ids));
}
L.push("- Never the same topic twice in a row: " + (stressRuns - impossible).toLocaleString() + " random question sets of 10–50 ordered by the engine (" + impossible + " sets skipped because no arrangement exists), back-to-back same-topic pairs: **" + stress + "**");
L.push("");

/* ---------- 2. simulated student ---------- */
// A made-up student: strong on ulcer drugs, weak on bowel drugs and nutrition. Purely for the demo.
var ability = { pud: 0.85, tranq: 0.6, antacid: 0.8, h2: 0.85, ppi: 0.9, sucral: 0.7, miso: 0.75, emesis: 0.55, emetic: 0.5, diarr: 0.45, ibd: 0.5, lax: 0.6, enteral: 0.35, tpn: 0.55 };
function respond(q, d, ok) {
  // build a right or wrong response in the engine's response shape
  if (q.type === "mc") { var right = d.order[d.correctPos]; if (ok) return right; var w = q.o.map(function (o, i) { return i; }).filter(function (i) { return i !== right; }); return w[Math.floor(rng() * w.length)]; }
  if (q.type === "sata") { var s = []; q.o.forEach(function (o, i) { if (o.ok) s.push(i); }); if (!ok) s.pop(); return s; }
  if (q.type === "tf") return ok ? q.a : !q.a;
  if (q.type === "order") { var a = q.items.map(function (x, i) { return i; }); if (!ok) { var t = a[0]; a[0] = a[1]; a[1] = t; } return a; }
  if (q.type === "match") { var m = q.pairs.map(function (x, i) { return i; }); if (!ok) { var u = m[0]; m[0] = m[1]; m[1] = u; } return m; }
  if (q.type === "bowtie") {
    var pickOk = function (col) { var a = []; q[col].o.forEach(function (o, i) { if (o.ok) a.push(i); }); return a; };
    var cen = d.center[d.correctPos], left = pickOk("left"), right = pickOk("right");
    if (!ok) { var wl = q.left.o.map(function (o, i) { return i; }).filter(function (i) { return !q.left.o[i].ok; }); left = [left[0], wl[0]]; }
    return { center: cen, left: left, right: right };
  }
  if (q.type === "calc") return ok ? q.a : (q.traps && q.traps[0] ? q.traps[0].v : q.a + 10);
}
function runSession(state, built, now, label) {
  var sess = e.startSession(built, now, rng), follow = 0, t = now;
  while (e.currentQid(sess)) {
    var qid = e.currentQid(sess), q = e.qById[qid], d = e.present(qid, state, rng);
    var ok = rng() < ability[q.topic];
    var guessed = ok && rng() < 0.1;
    var out = e.answer(state, sess, respond(q, d, ok), guessed, t, rng);
    if (out.result.correct !== ok) throw new Error("grading mismatch on " + qid);
    if (out.followUp && out.followUp.qid) follow++;
    e.advance(sess); t += 90 * 1000;
  }
  return { sess: sess, follow: follow, end: t };
}
function topicLine(ids) { return ids.map(function (id) { return e.qById[id].topic; }); }

var state = e.newState(), now = Date.parse(c.exam.date + "T14:00:00Z") - 6 * 24 * HOUR; // a week out from the exam
var pre = e.buildPretest(state, rng);
L.push("## Simulation 2: pre-test, then a 30- and 45-minute plan\n");
L.push("A simulated student (strong on ulcer drugs, weak on bowel drugs and nutrition) takes each session. These are demo answers, not yours.\n");
L.push("### Pre-test mix\n");
var preTopics = {}; pre.queue.forEach(function (x) { var t = e.qById[x.qid].topic; preTopics[t] = (preTopics[t] || 0) + 1; });
var preTypes = {}; pre.queue.forEach(function (x) { var ty = e.qById[x.qid].type; preTypes[ty] = (preTypes[ty] || 0) + 1; });
L.push("- " + pre.queue.length + " questions: " + c.topics.map(function (t) { return t.name + " " + (preTopics[t.id] || 0); }).join(" · "));
L.push("- Formats: " + Object.keys(preTypes).map(function (k) { return k + " " + preTypes[k]; }).join(", "));
L.push("- Back-to-back same topic (before follow-ups): **" + e.repeats(pre.queue.map(function (x) { return x.qid; })) + "**");
var r1 = runSession(state, pre, now, "pre");
var sum = e.finishPretest(state, r1.sess, r1.end);
L.push("- Simulated result: " + r1.sess.answers.filter(function (a) { return a.correct; }).length + " of " + r1.sess.answers.length + " right. The pre-test adds no follow-ups (it stays 3 per topic); each miss still shows why, the key idea, and the concept card, and that question comes back sooner in later plans.");
L.push("");
L.push("| Topic | Pre-test score | Rating |");
L.push("|---|---|---|");
c.topics.forEach(function (t) { var s = sum.byTopic[t.id]; L.push("| " + t.name + " | " + (s ? s.correct + " / " + s.total + " (" + s.pct + "%)" : "—") + " | " + (s ? s.rating : "—") + " |"); });
L.push("");
L.push("Ratings: Strong 80%+, Okay 60–79%, Weak under 60%. A right answer marked \"I guessed\" counts as half. \n");

function planBlock(min, at) {
  var built = e.buildPlan(state, min, rng, at);
  L.push("### " + min + "-minute plan (" + built.queue.length + " questions, " + new Date(at).toISOString().slice(0, 16).replace("T", " ") + " UTC)\n");
  L.push("| Slice | Target | Got |");
  L.push("|---|---|---|");
  L.push("| Weak topics (about half) | " + built.target.weak + " | " + built.mix.weak + " |");
  L.push("| Rested misses (about a third) | " + built.target.missed + " | " + built.mix.missed + " |");
  L.push("| New, never practiced (the rest) | " + built.target.new + " | " + built.mix.new + " |");
  if (built.mix.fill) L.push("| Backfill (a slice ran short) | 0 | " + built.mix.fill + " |");
  L.push("");
  L.push("- Weak topics used: " + built.weakTopics.map(function (t) { return e.topicById[t].name; }).join(", "));
  L.push("- Order of topics: " + topicLine(built.queue.map(function (x) { return x.qid; })).join(" → "));
  L.push("- Back-to-back same topic: **" + e.repeats(built.queue.map(function (x) { return x.qid; })) + "**");
  var rr = runSession(state, built, at, "plan" + min);
  var got = { weak: 0, missed: 0, new: 0, fill: 0, followup: 0 };
  rr.sess.answers.forEach(function (a) { got[a.tag] = (got[a.tag] || 0) + 1; });
  L.push("- Simulated run: " + rr.sess.answers.filter(function (a) { return a.correct; }).length + " of " + rr.sess.answers.length + " right. " + rr.follow + " misses got a follow-up on the same concept, each replacing a later new question where one was left.");
  L.push("- Answered mix after follow-ups: weak " + got.weak + ", rested misses " + got.missed + ", new " + got.new + ", follow-ups " + got.followup + (got.fill ? ", backfill " + got.fill : "") + ". Back-to-back same topic, as actually played: **" + e.repeats(rr.sess.queue.map(function (x) { return x.qid; })) + "**");
  L.push("");
  return rr.end;
}
var t30 = planBlock(30, r1.end + 1 * HOUR);
planBlock(45, t30 + 24 * HOUR);

var s = e.stats(state);
L.push("### After those three sessions\n");
L.push("- Practiced " + s.practiced + " of " + s.total + " questions; Solid " + s.solid + "; open misses " + s.missed);
var fix = e.missesByConcept(state).slice(0, 5);
L.push("- Fix my misses, top concepts: " + fix.map(function (r) { return r.title + " (" + r.open + " open, most common: " + (r.mistakes[0] ? r.mistakes[0].label : "—") + ")"; }).join("; "));
var lp = e.buildLastPass(state, "weakest");
L.push("- Last pass, 20 weakest: starts with " + lp.queue.slice(0, 5).map(function (x) { return x.qid + " (shakiness " + e.shakiness(state, x.qid) + ")"; }).join(", ") + " …");

console.log(L.join("\n"));
