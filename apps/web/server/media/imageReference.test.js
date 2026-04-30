import test from "node:test";
import assert from "node:assert/strict";
import { appendImageReferenceVersion } from "./imageReference.js";

test("appendImageReferenceVersion decorates relative managed paths with a stable version query", () => {
  const result = appendImageReferenceVersion("/media/events/covers/test.webp", "2026-04-18T07:30:00.000Z");

  assert.equal(result, "/media/events/covers/test.webp?v=1776497400000");
});

test("appendImageReferenceVersion keeps data URLs untouched", () => {
  const dataUrl = "data:image/png;base64,AAAA";

  assert.equal(appendImageReferenceVersion(dataUrl, "2026-04-18T07:30:00.000Z"), dataUrl);
});
