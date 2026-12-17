const { backAction } = require("./test-out/navigation.js");
const { strict: assert } = require("node:assert");
const base = { page: "Library", owner: true, active: true };
for (const [state, expected] of [
  [{}, "lock"],
  [{ page: "Collections" }, "home"],
  [{ page: "Collections", section: "Code" }, "clear-section"],
  [{ page: "Search", query: "hello" }, "clear-search"],
  [{ settings: true }, "close-settings"],
  [{ settings: true, deleting: true }, "cancel-delete"],
  [{ editing: true }, "cancel-edit"],
  [{ editing: true, busy: true }, "wait"],
  [{ owner: false, signup: true }, "sign-in"],
  [{ active: false, fresh: true }, "existing-key"],
  [{ active: false }, "exit"],
])
  assert.equal(backAction({ ...base, ...state }), expected);
