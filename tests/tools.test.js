import test from "node:test";
import assert from "node:assert/strict";
import { executeTool, validateHttpsUrl } from "../electron/tools.js";

test("HTTPS URL validation rejects unsafe protocols and embedded credentials", () => {
  assert.equal(validateHttpsUrl("https://example.com/path"), "https://example.com/path");
  assert.throws(() => validateHttpsUrl("http://example.com"), /Only HTTPS/);
  assert.throws(() => validateHttpsUrl("https://user:pass@example.com"), /embedded credentials/);
  assert.throws(() => validateHttpsUrl("not a URL"), /invalid/);
});

test("desktop app tool rejects names outside the fixed allowlist", async () => {
  await assert.rejects(
    executeTool("open_app", { app_name: "powershell" }, {
      openExternal() {},
      readClipboard() { return ""; },
      saveMemory() {},
    }),
    /approved app list/,
  );
});
