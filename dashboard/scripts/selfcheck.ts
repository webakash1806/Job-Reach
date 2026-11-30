/** Quick checks for the reply preview and the pre-send mail-server lookup:  npx tsx scripts/selfcheck.ts */
import assert from "node:assert/strict";
import { extractReply } from "../src/lib/imap";
import { canReceive } from "../src/lib/mailer";

assert.equal(
  extractReply("Thanks, can we talk Tuesday?\n\nOn Mon, 3 Nov 2026 at 10:00, Akash <a@b.com>\nwrote:\n> Hi Priya"),
  "Thanks, can we talk Tuesday?"
);
assert.equal(extractReply("Sounds good.\n> quoted line"), "Sounds good.");
assert.equal(extractReply("Hi\n-----Original Message-----\nFrom: x"), "Hi");
assert.equal(extractReply("x".repeat(500)).length, 300);

(async () => {
  assert.equal(await canReceive("gmail.com"), true);
  assert.equal(await canReceive(`no-such-domain-${Date.now()}.invalid`), false);
  console.log("selfcheck ok");
})();
