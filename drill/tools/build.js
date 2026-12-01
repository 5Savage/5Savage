#!/usr/bin/env node
/* Build one self-contained page for an exam.
 * Usage: node tools/build.js exams/<exam>/content.js [out.html]
 * The engine (engine/*) never changes between exams; only the content file does. */
"use strict";
var fs = require("fs"), path = require("path");
var root = path.join(__dirname, "..");
var contentPath = path.resolve(process.argv[2] || path.join(root, "exams/pharm-exam-3/content.js"));
var content = require(contentPath);
var v = require("./validate.js").validate(content);
if (v.errors.length) { console.error("Content has errors; run tools/validate.js\n" + v.errors.join("\n")); process.exit(1); }
var out = path.resolve(process.argv[3] || path.join(root, "dist", content.exam.id + ".html"));
function read(p) { return fs.readFileSync(path.join(root, p), "utf8"); }
function safe(js) { if (/<\/script/i.test(js)) throw new Error("</script found in a bundled file"); return js; }
var html = read("engine/shell.html")
  .replace("{{TITLE}}", content.exam.title + " Drill")
  .replace("{{DESC}}", "Active-recall drill for " + content.exam.title)
  .replace("{{STYLES}}", function () { return read("engine/styles.css"); })
  .replace("{{ENGINE}}", function () { return safe(read("engine/engine.js")); })
  .replace("{{VISUALS}}", function () { return safe(read("engine/visuals.js") + "\n" + read("engine/confetti.js")); })
  .replace("{{CONTENT}}", function () { return safe(fs.readFileSync(contentPath, "utf8")); })
  .replace("{{UI}}", function () { return safe(read("engine/ui.js")); });
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log("Built " + path.relative(process.cwd(), out) + " (" + Math.round(html.length / 1024) + " KB, " + content.questions.length + " questions)");
