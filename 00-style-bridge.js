"use strict";
(() => {
  const allowed = new Set([
    "width", "max-width", "margin", "margin-top", "margin-bottom", "padding", "padding-left",
    "font", "color", "background", "background-color", "grid-column", "display", "justify-content",
    "align-items", "gap", "white-space", "overflow-wrap", "border-left", "text-align", "font-size",
    "--area-color", "--accent", "--level-color", "--level-fill", "--event-color", "--forge-accent",
    "--forge-glass-alpha", "--forge-glass-blur", "--forge-glass-saturation", "--forge-accent-2", "--forge-deep"
  ]);
  const color = v => /^(#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|var\(--[a-z0-9-]+\)|transparent)$/i.test(v);
  const length = v => /^(?:0|auto|(?:\d+(?:\.\d+)?)(?:px|%|rem|em|vw|vh))(?:\s+(?:0|auto|(?:\d+(?:\.\d+)?)(?:px|%|rem|em|vw|vh))){0,3}$/i.test(v);
  function safeValue(property, value) {
    const v = String(value ?? "").trim();
    if (!v || /[{}<>]|url\s*\(|expression\s*\(|!important|\\/i.test(v)) return false;
    if (["color", "background", "background-color", "--area-color", "--accent", "--level-color", "--event-color", "--forge-accent", "--forge-accent-2", "--forge-deep"].includes(property)) return color(v);
    if (property === "--level-fill") return /^\d{1,3}(?:\.\d+)?%$/.test(v) && Number.parseFloat(v) <= 100;
    if (property === "--forge-glass-alpha") return /^(?:0?\.\d+|1(?:\.0+)?)$/.test(v) && Number(v) >= 0.18 && Number(v) <= 0.92;
    if (property === "--forge-glass-blur") return /^(?:0|\d+(?:\.\d+)?)px$/.test(v) && Number.parseFloat(v) <= 40;
    if (property === "--forge-glass-saturation") return /^\d{1,3}%$/.test(v) && Number.parseFloat(v) >= 80 && Number.parseFloat(v) <= 200;
    if (["width", "max-width", "margin", "margin-top", "margin-bottom", "padding", "padding-left", "gap"].includes(property)) return length(v);
    if (property === "grid-column") return /^(?:1\/-1|2\/-1)$/.test(v);
    if (property === "font") return /^700\s+32px\s+var\(--serif\)$/i.test(v);
    if (property === "display") return /^(?:block|flex|grid|inline-flex)$/.test(v);
    if (property === "justify-content") return /^(?:space-between|flex-start|flex-end|center)$/.test(v);
    if (property === "align-items") return /^(?:flex-start|flex-end|center|stretch)$/.test(v);
    if (property === "white-space") return /^(?:pre-wrap|normal|nowrap)$/.test(v);
    if (property === "overflow-wrap") return /^(?:anywhere|break-word|normal)$/.test(v);
    if (property === "border-left") return /^\d{1,2}px\s+solid\s+(?:#[0-9a-f]{3,8}|var\(--[a-z0-9-]+\))$/i.test(v);
    if (property === "text-align") return /^(?:left|center|right|justify)$/.test(v);
    if (property === "font-size") return /^(?:8|9|10|11|12|14|16|18|20|24|28|32|36)px$/.test(v);
    return false;
  }
  let sheet = null;
  let sequence = 0;
  const applied = new WeakMap();
  function findSheet() {
    const link = document.querySelector('link[href$="runtime.css"],style[data-forge-runtime]');
    try { return link && link.sheet && link.sheet.cssRules ? link.sheet : null; } catch (_) { return null; }
  }
  function setProperties(element, values) {
    if (!(element instanceof Element) || !values || typeof values !== "object" || !sheet) return false;
    const declarations = Object.entries(values).filter(([property, value]) => {
      const key = String(property).toLowerCase();
      return allowed.has(key) && safeValue(key, value);
    });
    if (!declarations.length) return false;
    let record = applied.get(element);
    if (!record) {
      const className = `forge-runtime-style-${++sequence}`;
      try {
        sheet.insertRule(`.${className}{}`, sheet.cssRules.length);
        record = { className, rule: sheet.cssRules[sheet.cssRules.length - 1] };
        applied.set(element, record);
        element.classList.add(className);
      } catch (_) { return false; }
    }
    try {
      record.rule.style.cssText = "";
      for (const [property, value] of declarations) record.rule.style.setProperty(property, String(value).trim());
      return true;
    } catch (_) { return false; }
  }
  function apply(element) {
    if (!(element instanceof Element) || !element.hasAttribute("data-forge-style")) return;
    const raw = element.getAttribute("data-forge-style") || "";
    element.removeAttribute("data-forge-style");
    const values = {};
    for (const declaration of raw.split(";")) {
      const colon = declaration.indexOf(":");
      if (colon < 1) continue;
      const property = declaration.slice(0, colon).trim().toLowerCase();
      const value = declaration.slice(colon + 1).trim();
      if (allowed.has(property) && safeValue(property, value)) values[property] = value;
    }
    setProperties(element, values);
  }
  function walk(root) {
    if (root instanceof Element) apply(root);
    if (root && root.querySelectorAll) root.querySelectorAll("[data-forge-style]").forEach(apply);
  }
  function start() {
    sheet = findSheet();
    walk(document.documentElement);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "attributes") apply(record.target);
        for (const node of record.addedNodes || []) walk(node);
      }
    });
    observer.observe(document.documentElement, {subtree:true, childList:true, attributes:true, attributeFilter:["data-forge-style"]});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true}); else start();
  window.FORGE_STYLE_BRIDGE = Object.freeze({version:"1.2.0", allowedProperties:allowed.size, mode:"external-stylesheet-cssom", setProperties});
})();
