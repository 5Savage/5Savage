#!/usr/bin/env node
/* Content checker. Usage: node tools/validate.js exams/<exam>/content.js
 * Prints a Markdown report and exits 1 on any hard error. */
"use strict";
var path = require("path");
var Engine = require("../engine/engine.js");

function words(s) { return (s.toLowerCase().replace(/(\d),(\d)/g, "$1$2").match(/[a-z0-9]+/g) || []).filter(function (w) { return w.length > 2 || /\d/.test(w); }); }
function nums(s) { return (s.replace(/(\d),(\d)/g, "$1$2").match(/\d+(\.\d+)?/g) || []).join(","); }
function jaccard(a, b) {
  var A = {}, B = {}, inter = 0, uni = 0, k;
  a.forEach(function (w) { A[w] = 1; }); b.forEach(function (w) { B[w] = 1; });
  for (k in A) { uni++; if (B[k]) inter++; }
  for (k in B) if (!A[k]) uni++;
  return uni ? inter / uni : 0;
}
function fileOf(src) {
  var files = [];
  ["GI_drugs_2026_-_Tagged.pdf", "anitulcer_drugs.ppt", "nutrition_meds.ppt", "GI_Pharmacology_Study_Guide.html"].forEach(function (f) { if (src.indexOf(f) >= 0) files.push(f); });
  return files;
}

function validate(c) {
  var errors = [], warn = [], e = new Engine(c);
  var ids = {}, topics = {}, concepts = {};
  c.topics.forEach(function (t) { topics[t.id] = t; });
  c.concepts.forEach(function (k) {
    concepts[k.id] = k;
    if (!topics[k.topic]) errors.push("concept " + k.id + " has unknown topic " + k.topic);
    if (!k.card || !k.card.length) errors.push("concept " + k.id + " has no card text");
    if (!k.src) errors.push("concept " + k.id + " has no source");
  });
  var wrongTotal = 0, wrongExplained = 0, itemTotal = 0, itemExplained = 0, correctTotal = 0, correctExplained = 0;
  c.questions.forEach(function (q) {
    if (ids[q.id]) errors.push("duplicate id " + q.id); ids[q.id] = 1;
    if (!topics[q.topic]) errors.push(q.id + ": unknown topic");
    if (!concepts[q.c]) errors.push(q.id + ": unknown concept " + q.c);
    else if (concepts[q.c].topic !== q.topic) errors.push(q.id + ": concept " + q.c + " belongs to " + concepts[q.c].topic);
    if (!q.stem) errors.push(q.id + ": no stem");
    if (!q.key) errors.push(q.id + ": no key idea");
    if (!q.src || !fileOf(q.src).length) errors.push(q.id + ": source does not name an uploaded file");
    if (JSON.stringify(q).toLowerCase().indexOf("</script") >= 0) errors.push(q.id + ": contains </script");
    var t = q.type;
    if (t === "mc" || t === "sata") {
      var ok = q.o.filter(function (o) { return o.ok; }).length;
      if (t === "mc" && ok !== 1) errors.push(q.id + ": mc needs exactly 1 correct, has " + ok);
      if (t === "sata" && ok < 2) errors.push(q.id + ": select-all needs 2+ correct");
      if (t === "sata" && ok === q.o.length) errors.push(q.id + ": select-all has no wrong choice");
      var texts = {};
      q.o.forEach(function (o) {
        if (texts[o.t]) errors.push(q.id + ": repeated option text"); texts[o.t] = 1;
        if (o.ok) { correctTotal++; if (o.w || t === "mc") correctExplained++; }
        else { wrongTotal++; if (o.w && o.w.length > 8) wrongExplained++; else errors.push(q.id + ": wrong option missing explanation: " + o.t); if (!o.m || !c.mistakes[o.m]) errors.push(q.id + ": wrong option needs a known mistake label: " + o.t); }
      });
    } else if (t === "tf") {
      if (typeof q.a !== "boolean") errors.push(q.id + ": tf needs boolean a");
      wrongTotal++; if (q.w) wrongExplained++; else errors.push(q.id + ": tf missing why-wrong");
    } else if (t === "order") {
      if (q.items.length < 3) errors.push(q.id + ": order needs 3+ items");
      q.items.forEach(function (it) { itemTotal++; if (it.w) itemExplained++; else errors.push(q.id + ": order item missing reason"); });
    } else if (t === "match") {
      var rs = {};
      q.pairs.forEach(function (p) { itemTotal++; if (p.w) itemExplained++; else errors.push(q.id + ": pair missing reason"); if (rs[p.r]) errors.push(q.id + ": duplicate right side " + p.r); rs[p.r] = 1; });
    } else if (t === "bowtie") {
      [["center", 1], ["left", q.left && q.left.pick], ["right", q.right && q.right.pick]].forEach(function (cp) {
        var col = q[cp[0]];
        if (!col || !col.o || !col.label) { errors.push(q.id + ": bow tie missing " + cp[0] + " column"); return; }
        var nok = col.o.filter(function (o) { return o.ok; }).length;
        if (nok !== cp[1]) errors.push(q.id + ": bow tie " + cp[0] + " needs " + cp[1] + " correct, has " + nok);
        col.o.forEach(function (o) {
          if (o.ok) { correctTotal++; if (o.w) correctExplained++; }
          else { wrongTotal++; if (o.w && o.w.length > 8) wrongExplained++; else errors.push(q.id + ": bow tie option missing explanation: " + o.t); if (!o.m || !c.mistakes[o.m]) errors.push(q.id + ": bow tie option needs a known mistake label: " + o.t); }
        });
      });
    } else if (t === "calc") {
      if (typeof q.a !== "number") errors.push(q.id + ": calc needs numeric answer");
      if (!q.steps || !q.steps.length) errors.push(q.id + ": calc needs worked steps");
      (q.traps || []).forEach(function (tr) { wrongTotal++; if (tr.w) wrongExplained++; if (Math.abs(tr.v - q.a) <= (q.tol || 0.01)) errors.push(q.id + ": trap equals the answer"); });
    } else errors.push(q.id + ": unknown type " + t);
  });
  c.concepts.forEach(function (k) {
    var n = e.qsByConcept[k.id].length;
    if (n < 2) errors.push("concept " + k.id + " has " + n + " question(s); needs 2+ so a miss can get a different follow-up");
  });
  c.concepts.forEach(function (k) {
    if (!k.visual) return;
    var kinds = { flow: "steps", converge: "inputs", tiles: "items", bars: "items", formula: "steps" };
    if (!kinds[k.visual.kind]) errors.push("concept " + k.id + ": unknown visual kind " + k.visual.kind);
    else if (!k.visual[kinds[k.visual.kind]] || !k.visual[kinds[k.visual.kind]].length) errors.push("concept " + k.id + ": visual has no " + kinds[k.visual.kind]);
    if (JSON.stringify(k.visual).toLowerCase().indexOf("</script") >= 0) errors.push("concept " + k.id + ": visual contains </script");
  });
  c.topics.forEach(function (t) { if (e.qsByTopic[t.id].length < 3) errors.push("topic " + t.id + " has fewer than 3 questions (pre-test needs 3)"); });

  // duplicates: exact normalized stems, and near-duplicate stems + same answer
  var dupes = [], list = c.questions;
  for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
    var a = list[i], b = list[j];
    var na = a.stem.toLowerCase().replace(/[^a-z0-9]/g, ""), nb = b.stem.toLowerCase().replace(/[^a-z0-9]/g, "");
    var sim = jaccard(words(a.stem), words(b.stem));
    if (na === nb) dupes.push({ a: a.id, b: b.id, why: "identical stem" });
    else if (sim >= 0.8 && !(a.type === "calc" && b.type === "calc" && nums(a.stem) !== nums(b.stem))) dupes.push({ a: a.id, b: b.id, why: "stems " + Math.round(sim * 100) + "% alike" });
  }
  dupes.forEach(function (d) { errors.push("duplicate: " + d.a + " / " + d.b + " (" + d.why + ")"); });

  return { errors: errors, warn: warn, wrongTotal: wrongTotal, wrongExplained: wrongExplained, itemTotal: itemTotal, itemExplained: itemExplained, dupes: dupes, engine: e };
}

function report(c, v) {
  var e = v.engine, L = [];
  var types = ["mc", "sata", "bowtie", "order", "match", "tf", "calc"];
  var tname = { mc: "Multiple choice", sata: "Select all", order: "Put in order", match: "Matching", tf: "True/false", calc: "Dosage calc (typed)" };
  L.push("## Questions per topic and per format\n");
  L.push("| # | Topic | MC | SATA | Bow tie | Order | Match | T/F | Calc | Total | Concepts | Visuals | Last-pass items |");
  L.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
  var colTot = {}; types.forEach(function (t) { colTot[t] = 0; });
  c.topics.forEach(function (t, i) {
    var qs = e.qsByTopic[t.id].map(function (id) { return e.qById[id]; }), row = [i + 1, t.name];
    types.forEach(function (ty) { var n = qs.filter(function (q) { return q.type === ty; }).length; colTot[ty] += n; row.push(n || "·"); });
    row.push("**" + qs.length + "**");
    row.push(c.concepts.filter(function (k) { return k.topic === t.id; }).length);
    row.push(c.concepts.filter(function (k) { return k.topic === t.id && k.visual; }).length || "·");
    row.push(qs.filter(function (q) { return q.hy; }).length || "·");
    L.push("| " + row.join(" | ") + " |");
  });
  L.push("| | **All** | " + types.map(function (t) { return colTot[t]; }).join(" | ") + " | **" + c.questions.length + "** | " + c.concepts.length + " | " + c.concepts.filter(function (k) { return k.visual; }).length + " | " + e.hyIds().length + " |");
  L.push("");
  L.push("## What each topic came from\n");
  L.push("| Topic | Slides | Study guide | Thin? |");
  L.push("|---|---|---|---|");
  c.topics.forEach(function (t) {
    var srcs = e.qsByTopic[t.id].map(function (id) { return e.qById[id].src; }).concat(c.concepts.filter(function (k) { return k.topic === t.id; }).map(function (k) { return k.src; }));
    var slideRefs = {}, guide = 0, slideOnly = 0;
    srcs.forEach(function (s) {
      s.split(";").forEach(function (part) {
        part = part.trim();
        if (/GI_Pharmacology_Study_Guide/.test(part)) guide++;
        else { var f = fileOf(part)[0]; if (f) { slideRefs[f] = 1; slideOnly++; } }
      });
    });
    var qn = e.qsByTopic[t.id].length;
    var thin = (c.thin && c.thin[t.id]) || (qn < 6 ? "Few source facts (" + qn + " questions)" : "");
    L.push("| " + t.name + " | " + (Object.keys(slideRefs).join(", ") || "none") + " | " + (guide ? "yes (" + guide + " refs)" : "none") + " | " + (thin || "no") + " |");
  });
  L.push("");
  L.push("## Checks\n");
  L.push("- Wrong-option explanations: **" + v.wrongExplained + " of " + v.wrongTotal + "** (multiple choice, select all, bow tie, true/false, calc traps)");
  L.push("- Order and matching step/pair reasons: **" + v.itemExplained + " of " + v.itemTotal + "**");
  L.push("- Every question has a key idea and names its source file: **" + (v.errors.filter(function (x) { return /key idea|source/.test(x); }).length ? "NO" : "yes") + "**");
  L.push("- Duplicates (identical stems or 80%+ word overlap): **" + v.dupes.length + "**");
  L.push("- Concepts with fewer than 2 questions: **" + c.concepts.filter(function (k) { return e.qsByConcept[k.id].length < 2; }).length + "**");
  L.push("- Hard errors: **" + v.errors.length + "**");
  if (v.errors.length) { L.push(""); v.errors.forEach(function (x) { L.push("  - " + x); }); }
  return L.join("\n");
}

if (require.main === module) {
  var file = path.resolve(process.argv[2] || path.join(__dirname, "../exams/pharm-exam-3/content.js"));
  var c = require(file), v = validate(c);
  console.log(report(c, v));
  process.exit(v.errors.length ? 1 : 0);
}
module.exports = { validate: validate, report: report };
