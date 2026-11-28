// Self-check for the post-type filter in content.js:  node extension/post-type.check.mjs
// Pulls the "post type" block out of content.js (it lives inside the content script's IIFE) and runs it on samples.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const src = readFileSync(new URL("./content.js", import.meta.url), "utf8");
const block = src.slice(src.indexOf("// ---------- post type"), src.indexOf("// ---------- DOM"));
const skipReason = new Function(`${block}; return skipReason;`)();

const hiring = { postType: "hiring", jobType: "any" };
const cases = [
  // [text, settings, expected skip reason]
  ["We are hiring React developers, send your CV to hr@acme.com", hiring, ""],
  ["#hiring Frontend Engineer, 3+ yrs. Experience: 3-5. Apply: jobs@x.io", hiring, ""],
  ["Looking for a React developer for our Pune office, share your resume", hiring, ""],
  ["I am #OpenToWork as a React developer. Immediate joiner. Email me: me@gmail.com", hiring, "job seeker"],
  ["I'm actively looking for a new frontend role. Please refer me! #hiring", hiring, "job seeker"],
  ["Recruiter here: we are hiring! Tag your #opentowork friends, send your resume to a@b.com", hiring, ""],
  ["Happy to share I completed my React course today", hiring, "not a job post"],
  ["Happy to share I completed my React course today", { postType: "all", jobType: "any" }, ""],
  ["Hiring React interns, stipend 15k, mail cv to a@b.com", { postType: "hiring", jobType: "fulltime" }, "internship"],
  ["Hiring React interns and full-time devs, mail cv to a@b.com", { postType: "hiring", jobType: "fulltime" }, ""],
  ["We are hiring a React developer, send your CV", { postType: "hiring", jobType: "internship" }, "not an internship"],
  ["We are hiring summer interns, send your CV", { postType: "hiring", jobType: "internship" }, ""],
];
for (const [text, settings, want] of cases) assert.equal(skipReason(text, settings), want, text);
console.log(`post-type filter: ${cases.length} cases OK`);
