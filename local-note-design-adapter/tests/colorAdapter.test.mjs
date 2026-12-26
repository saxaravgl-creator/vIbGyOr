import test from "node:test";
import assert from "node:assert/strict";
import { isSafeColor, readNoteDesign, NATIVE_VARIABLES } from "../src/colorAdapter.mjs";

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
    text: "#112233", link: "#abc", unsafe: "url(x)"
  } } });
  assert.equal(result["--text-normal"], "#112233");
  assert.equal(result["--note-design-text"], "#112233");
  assert.equal(result["--link-color"], "#abc");
  assert.equal(Object.keys(result).length, NATIVE_VARIABLES.text.length + NATIVE_VARIABLES.link.length);
});

test("never maps a note background", () => {
  const result = readNoteDesign({ note_design: { schema: 1, colors: {
    surface: "#123456", background: "#ffffff"
  } } });
  assert.equal(result["--background-primary"], undefined);
  assert.equal(result["--note-page-color"], undefined);
});
