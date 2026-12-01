/* Data-driven concept visuals. A content file describes a visual as data; this draws it.
 * Kinds: flow (steps in order), converge (inputs -> one target), tiles (labeled grid),
 *        bars (how long things take, log scale), formula (numbered steps).
 * Everything is HTML + CSS so it reflows on a phone and follows light/dark theme. */
(function (root) {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var TONES = ["#e4572e", "#2e86de", "#f2a541", "#27ae60", "#8e44ad", "#d63384", "#0097a7"];

  function render(v, color) {
    if (!v || !v.kind) return "";
    var c = color || "#2e86de", body = "";
    if (v.kind === "flow") {
      body = '<ol class="v-flow">' + v.steps.map(function (s, i) {
        return '<li style="--vc:' + TONES[i % TONES.length] + '"><span class="v-step">' + esc(s.label) + "</span>" + (s.tag ? '<span class="v-tag">' + esc(s.tag) + "</span>" : "") + "</li>";
      }).join("") + "</ol>";
    } else if (v.kind === "converge") {
      body = '<div class="v-conv"><ul>' + v.inputs.map(function (s, i) {
        return '<li style="--vc:' + TONES[i % TONES.length] + '"><b>' + esc(s.label) + "</b>" + (s.note ? "<span>" + esc(s.note) + "</span>" : "") + "</li>";
      }).join("") + '</ul><span class="v-arrow" aria-hidden="true"></span><div class="v-target">' + esc(v.target.label) + "</div></div>";
    } else if (v.kind === "tiles") {
      body = '<div class="v-tiles">' + v.items.map(function (s, i) {
        var t = TONES[((s.tone || i + 1) - 1) % TONES.length];
        return '<div class="v-tile" style="--vc:' + t + '"><b>' + esc(s.label) + "</b>" + (s.note ? "<span>" + esc(s.note) + "</span>" : "") + "</div>";
      }).join("") + "</div>";
    } else if (v.kind === "bars") {
      var max = Math.max.apply(null, v.items.map(function (s) { return s.v; })), min = Math.min.apply(null, v.items.map(function (s) { return s.v; }));
      var lmax = Math.log(max + 1), lmin = Math.log(Math.max(min, 1));
      body = '<div class="v-bars">' + v.items.map(function (s, i) {
        var w = lmax === lmin ? 100 : 18 + 82 * (Math.log(s.v + 1) - lmin) / (lmax - lmin);
        return '<div class="v-bar"><span class="v-bl">' + esc(s.label) + '</span><span class="v-track"><i style="width:' + Math.max(12, Math.min(100, w)).toFixed(1) + "%;--vc:" + TONES[i % TONES.length] + '"></i></span><span class="v-bt">' + esc(s.text) + "</span></div>";
      }).join("") + '<p class="v-note">Bar length on a log scale: longer = slower.</p></div>';
    } else if (v.kind === "formula") {
      body = '<ol class="v-formula">' + v.steps.map(function (s, i) {
        return '<li style="--vc:' + TONES[i % TONES.length] + '"><b>' + esc(s.label) + "</b>" + (s.note ? '<span class="v-f">' + esc(s.note) + "</span>" : "") + "</li>";
      }).join("") + "</ol>";
    }
    return '<figure class="vis" style="--tc:' + esc(c) + '"><figcaption>' + esc(v.title || "") + "</figcaption>" + body + "</figure>";
  }
  root.DrillVisuals = { render: render };
})(this);
