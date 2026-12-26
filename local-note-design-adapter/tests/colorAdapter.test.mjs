import test from "node:test";
import assert from "node:assert/strict";
import { isSafeColor, readNoteDesign, CSS_VARIABLES } from "../src/colorAdapter.mjs";

test("accepts only 3- or 6-digit hex colors", () => {
  assert.equal(isSafeColor("#abc"), true);
  assert.equal(isSafeColor("#A1b2C3"), true);
  for (const value of ["red", "#12", "#12345", "url(x)", "var(--text)", "rgb(0,0,0)", null, 12]) {
    assert.equal(isSafeColor(value), false, String(value));
  }
});

test("requires schema 1 and ignores unknown tokens", () => {
  assert.deepEqual(readNoteDesign({ note_design: { schema: 2, colors: { text: "#fff" } } }), {});
  assert.deepEqual(readNoteDesign({ note_design: { schema: 1, colors: { unknown: "#fff" } } }), {});
});

test("maps semantic colors only through the explicit allowlist", () => {
  const result = readNoteDesign({ note_design: { schema: 1, colors: {
    text: "#112233", link: "#abc", accentSoft: "#334455", unsafe: "url(x)"
  } } });
  assert.equal(result["--text-normal"], "#112233");
  assert.equal(result["--note-design-text"], "#112233");
  assert.equal(result["--link-color"], "#abc");
  assert.equal(result["--note-design-accent-soft"], "#334455");
  assert.equal(Object.keys(result).length, CSS_VARIABLES.text.length + CSS_VARIABLES.link.length + CSS_VARIABLES.accentSoft.length);
});

test("never maps a note background", () => {
  const result = readNoteDesign({ note_design: { schema: 1, colors: {
    surface: "#123456", background: "#ffffff"
  } } });
  assert.equal(result["--background-primary"], undefined);
  assert.equal(result["--note-page-color"], undefined);
});

function mockElement(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { style: {
    getPropertyValue: (key) => values.get(key)?.value ?? "",
    getPropertyPriority: (key) => values.get(key)?.priority ?? "",
    setProperty: (key, value, priority = "") => values.set(key, { value, priority }),
    removeProperty: (key) => values.delete(key)
  }, values };
}

test("restores original inline values when tokens are removed or adapter unloads", async () => {
  const { applyNoteDesign, clearNoteDesign } = await import("../src/colorAdapter.mjs");
  const element = mockElement({
    "--text-normal": { value: "purple", priority: "important" },
    "--note-design-text": { value: "orange", priority: "" }
  });
  const first = { note_design: { schema: 1, colors: { text: "#112233", link: "#abc" } } };
  applyNoteDesign([element], first);
  assert.equal(element.style.getPropertyValue("--text-normal"), "#112233");

  applyNoteDesign([element], { note_design: { schema: 1, colors: { link: "#def" } } });
  assert.equal(element.style.getPropertyValue("--text-normal"), "purple");
  assert.equal(element.style.getPropertyPriority("--text-normal"), "important");
  assert.equal(element.style.getPropertyValue("--note-design-text"), "orange");

  clearNoteDesign([element]);
  assert.equal(element.style.getPropertyValue("--link-color"), "");
  assert.equal(element.style.getPropertyValue("--note-design-link"), "");
});
