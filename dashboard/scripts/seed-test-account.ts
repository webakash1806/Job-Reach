/**
 * Creates (or resets) a throwaway test account with a few sample contacts, for previewing the UI.
 *   npx tsx scripts/seed-test-account.ts           create / reset
 *   npx tsx scripts/seed-test-account.ts --sends   only refill the sample "sent" history (keeps the login)
 *   npx tsx scripts/seed-test-account.ts --remove  delete the account, its contacts, sample sends and sign-in sessions
 * Sample sends are records only (status "sent"); the worker never picks them up and nothing is emailed.
 * The login is written to .env.test-account.local (git-ignored), never printed.
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import crypto from "node:crypto";
import { writeFileSync, rmSync } from "node:fs";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db";
import { Contact, EmailJob, Session, Template, User } from "../src/lib/models";

const EMAIL = "test@job-reach.test";
const CREDS_FILE = ".env.test-account.local";

const SAMPLES = [
  { email: "priya.hr@acme.example", name: "Priya Sharma", company: "Acme", status: "replied", stage: "interview",
    replySnippet: "Thanks for reaching out! Your profile looks like a great fit. Are you free for a 30 minute call on Tuesday at 3pm?",
    notes: "Call Tue 3pm. Ask about team size and tech stack." },
  { email: "careers@globex.example", name: "Rahul Verma", company: "Globex", status: "replied", stage: "offer",
    replySnippet: "Great speaking with you. We'd like to move forward with an offer, details attached.", notes: "Offer received, reply by Friday." },
  { email: "jobs@initech.example", name: "Neha Gupta", company: "Initech", status: "replied", stage: "rejected",
    replySnippet: "Unfortunately we have decided not to move forward at this time. We'll keep your CV on file." },
  { email: "talent@umbrella.example", name: "Arjun Mehta", company: "Umbrella", status: "sent", stage: "applied" },
  { email: "hr@hooli.example", name: "Sara Khan", company: "Hooli", status: "new", stage: "" },
];

// emails "sent" per day, oldest first; the last number is today
const SENDS_PER_DAY = [1, 3, 2, 6, 4, 0, 7, 3, 5, 3, 8, 0, 5, 4];

async function seedSends(userId: mongoose.Types.ObjectId) {
  await EmailJob.deleteMany({ userId });
  const contacts = await Contact.find({ userId }).select("_id email").lean();
  if (!contacts.length) return 0;
  const templateId = new mongoose.Types.ObjectId(); // no template needed for a record that is already sent
  const jobs = SENDS_PER_DAY.flatMap((n, i) => {
    const day = new Date();
    day.setHours(10, 0, 0, 0);
    day.setDate(day.getDate() - (SENDS_PER_DAY.length - 1 - i));
    return Array.from({ length: n }, (_, k) => {
      const c = contacts[(i + k) % contacts.length];
      const at = new Date(day.getTime() + k * 7 * 60000);
      return { userId, contactId: c._id, to: c.email, templateId, scheduledAt: at, sentAt: at, status: "sent", subject: "Frontend developer role" };
    });
  });
  await EmailJob.insertMany(jobs);
  return jobs.length;
}

async function main() {
  await connectDB();
  const existing = await User.findOne({ email: EMAIL });
  if (process.argv.includes("--sends")) {
    if (!existing) throw new Error("No test account yet: run without --sends first");
    console.log(`${await seedSends(existing._id)} sample sends added`);
    return;
  }
  if (process.argv.includes("--remove")) {
    if (existing) await Promise.all([Contact.deleteMany({ userId: existing._id }), EmailJob.deleteMany({ userId: existing._id }), Session.deleteMany({ userId: existing._id }), Template.deleteMany({ userId: existing._id })]);
    await User.deleteOne({ email: EMAIL });
    rmSync(CREDS_FILE, { force: true });
    console.log("test account removed");
    return;
  }
  const password = crypto.randomBytes(12).toString("base64url");
  const passwordHash = await bcrypt.hash(password, 10);
  const user = existing
    ? await User.findByIdAndUpdate(existing._id, { passwordHash, active: true }, { new: true })
    : await User.create({ email: EMAIL, name: "Test User", role: "user", passwordHash });
  await Contact.deleteMany({ userId: user!._id });
  const now = Date.now();
  await Contact.insertMany(
    SAMPLES.map((s, i) => ({
      ...s,
      userId: user!._id,
      source: "extension",
      keyword: "frontend developer",
      postSnippet: `We're hiring frontend developers at ${s.company}. Send your CV to ${s.email}`,
      lastSentAt: s.status === "new" ? undefined : new Date(now - (i + 2) * 86400000),
      repliedAt: s.status === "replied" ? new Date(now - i * 86400000) : undefined,
    }))
  );
  await seedSends(user!._id);
  writeFileSync(CREDS_FILE, `TEST_EMAIL=${EMAIL}\nTEST_PASSWORD=${password}\n`);
  await Template.deleteMany({ userId: user!._id });
  await Template.create({
    userId: user!._id,
    name: "Frontend roles",
    type: "initial",
    subject: "Frontend developer — {{first_name}}, quick intro",
    body: [
      "Hi {{first_name}},",
      "",
      "I saw your post about frontend roles at {{company}} and wanted to reach out.",
      "",
      "I'm a React and Next.js developer with 3 years of experience building fast, accessible product UIs. My CV is attached.",
      "",
      "Would you be open to a quick chat this week?",
      "",
      "Thanks,",
      "Test User",
    ].join(String.fromCharCode(10)), // one line per paragraph
  });
  console.log(`test account ready, ${SAMPLES.length} contacts, login saved to ${CREDS_FILE}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
