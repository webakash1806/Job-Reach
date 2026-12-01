/** Quick checks for the reply preview and the pre-send mail-server lookup:  npx tsx scripts/selfcheck.ts */
import assert from "node:assert/strict";
import { extractReply } from "../src/lib/imap";
import { canReceive } from "../src/lib/mailer";
import { shareTicks, shortCount } from "../src/lib/ticks";

assert.equal(
  extractReply("Thanks, can we talk Tuesday?\n\nOn Mon, 3 Nov 2026 at 10:00, Akash <a@b.com>\nwrote:\n> Hi Priya"),
  "Thanks, can we talk Tuesday?"
);
assert.equal(extractReply("Sounds good.\n> quoted line"), "Sounds good.");
assert.equal(extractReply("Hi\n-----Original Message-----\nFrom: x"), "Hi");
assert.equal(extractReply("x".repeat(500)).length, 300);

// header bar: shares add up, and a tiny stage still gets a tick next to a huge one
assert.deepEqual(shareTicks([1, 1, 1, 1], 40), [10, 10, 10, 10]);
assert.deepEqual(shareTicks([0, 0, 0, 0], 40), [0, 0, 0, 0]);
const big = shareTicks([1000, 2, 1, 0], 40);
assert.equal(big.reduce((a, b) => a + b, 0), 40);
assert.deepEqual(big.map((n) => n > 0), [true, true, true, false]);
assert.equal(shortCount(999), "999");
assert.equal(shortCount(1000), "1K");
assert.equal(shortCount(12500), "12.5K");

(async () => {
  assert.equal(await canReceive("gmail.com"), true);
  assert.equal(await canReceive(`no-such-domain-${Date.now()}.invalid`), false);
  console.log("selfcheck ok");
})();
