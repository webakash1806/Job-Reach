import type { Types } from "mongoose";
import { ImapFlow } from "imapflow";
import { simpleParser, type ParsedMail } from "mailparser";
import { decrypt } from "./crypto";
import { Contact, EmailJob, User, type UserDoc } from "./models";

type ImapUser = Pick<UserDoc, "imap" | "smtp">;

export function imapClient(user: ImapUser) {
  const i = user.imap;
  const login = i?.user || user.smtp?.user;
  const pass = i?.passEnc ? decrypt(i.passEnc) : decrypt(user.smtp?.passEnc);
  if (!i?.host || !login || !pass) throw new Error("IMAP is not configured");
  return new ImapFlow({
    host: i.host,
    port: i.port || 993,
    secure: i.secure ?? true,
    auth: { user: login, pass },
    logger: false,
  });
}

const BOUNCE_FROM = /(mailer-daemon|postmaster|mail delivery)/i;
// Where the quoted original starts: "On <date>, X wrote:" (may wrap), "> " lines, or Outlook's "-----Original Message".
const QUOTE_START = /^\s*(?:On\s[\s\S]{0,200}?wrote:|>|-{2,}\s*Original Message)/im;
const REPLY_MAX_BYTES = 64 * 1024; // enough for the text part, stops before most attachments

/** The recruiter's own words from a reply, without the quoted original, up to 300 characters. */
export function extractReply(text: string) {
  return text.split(QUOTE_START)[0].replace(/\s+/g, " ").trim().slice(0, 300);
}

const refsOf = (h: ParsedMail) =>
  [h.inReplyTo, ...(Array.isArray(h.references) ? h.references : [h.references])].filter(Boolean) as string[];

/** Start of one reply's text, or undefined when it could not be read (tried again on a later check). */
async function readReply(client: ImapFlow, uid: number) {
  try {
    const m = await client.fetchOne(String(uid), { source: { maxLength: REPLY_MAX_BYTES } }, { uid: true });
    return m && m.source ? extractReply((await simpleParser(m.source)).text || "") : "";
  } catch {
    return undefined;
  }
}

async function markReplied(userId: Types.ObjectId, contactId: Types.ObjectId, snippet?: string) {
  await Contact.updateOne(
    { _id: contactId, userId },
    { status: "replied", repliedAt: new Date(), ...(snippet !== undefined && { replySnippet: snippet }) }
  );
  await EmailJob.updateMany(
    { contactId, userId, type: "followup", status: { $in: ["pending", "paused"] } },
    { status: "cancelled", error: "Contact replied" }
  );
}

/**
 * Looks for replies to campaign emails in new INBOX messages. Privacy promise (shown on /privacy):
 * only three header lines are downloaded (From, In-Reply-To, References); a body is read only for a confirmed reply (preview),
 * the inbox is opened read-only so nothing is marked as read, and a message only counts when it answers a Message-ID this app sent.
 * Everything else is skipped without being stored. Bounces count the same way: the delivery
 * failure notice must reference the email it is about (Gmail and Outlook do).
 * ponytail: replies that start a brand-new thread are not detected; mark those Replied by hand.
 */
export async function checkReplies(userId: string) {
  const user = await User.findById(userId);
  if (!user?.imap?.enabled) return { checked: 0, replies: 0, bounces: 0 };
  const client = imapClient(user);
  let checked = 0, replies = 0, bounces = 0;
  let maxUid = user.lastImapUid || 0;
  await client.connect();
  const lock = await client.getMailboxLock("INBOX", { readOnly: true }); // EXAMINE: cannot change or flag anything
  try {
    const range = maxUid > 0 ? { uid: `${maxUid + 1}:*` } : { since: new Date(Date.now() - 14 * 86400000) };
    const fields = ["from", "in-reply-to", "references"];
    const matched: { uid: number; contactId: Types.ObjectId }[] = [];
    for await (const msg of client.fetch(range, { uid: true, headers: fields }, { uid: true })) {
      if (msg.uid <= (user.lastImapUid || 0)) continue;
      maxUid = Math.max(maxUid, msg.uid);
      checked++;
      if (!msg.headers) continue;
      const h = await simpleParser(msg.headers);
      const refs = refsOf(h);
      if (!refs.length) continue; // not a reply to anything: skip unread

      const job = await EmailJob.findOne({ userId: user._id, messageId: { $in: refs } }).select("contactId").lean();
      if (!job) continue; // a reply, but not to a campaign email
      const contactId = job.contactId as Types.ObjectId;
      const from = h.from?.value?.[0];
      if (BOUNCE_FROM.test(from?.address || "") || BOUNCE_FROM.test(from?.name || "")) {
        await Contact.updateOne({ _id: contactId, userId: user._id }, { status: "bounced" });
        await EmailJob.updateMany({ contactId, userId: user._id, status: { $in: ["pending", "paused"] } }, { status: "cancelled", error: "Bounced" });
        bounces++;
      } else {
        matched.push({ uid: msg.uid, contactId });
      }
    }
    // Bodies are read only for confirmed replies, after the header pass (imapflow cannot nest commands in a fetch).
    for (const r of matched) {
      await markReplied(user._id, r.contactId, await readReply(client, r.uid));
      replies++;
    }
  } finally {
    lock.release();
    await client.logout().catch(() => {});
  }
  await User.updateOne({ _id: user._id }, { lastImapUid: maxUid, lastImapCheck: new Date(), lastImapError: null });
  return { checked, replies, bounces };
}

/**
 * Fills in the reply preview for contacts marked Replied before previews existed, 50 per run.
 * Same rule as checkReplies: only a message that answers an email this app sent to that contact counts.
 * No match saves "", so the contact is not searched again.
 */
export async function backfillReplies(userId: string) {
  const user = await User.findById(userId);
  if (!user?.imap?.enabled) return 0;
  const todo = await Contact.find({ userId: user._id, status: "replied", replySnippet: { $exists: false } })
    .select("_id email")
    .limit(50)
    .lean();
  if (!todo.length) return 0;
  const client = imapClient(user);
  let filled = 0;
  await client.connect();
  const lock = await client.getMailboxLock("INBOX", { readOnly: true });
  try {
    for (const c of todo) {
      const sent = new Set((await EmailJob.distinct("messageId", { userId: user._id, contactId: c._id })).filter(Boolean).map(String));
      const uids = (await client.search({ from: c.email }, { uid: true })) || [];
      let snippet: string | undefined = "";
      for (const uid of uids.slice(-10).reverse()) {
        const m = await client.fetchOne(String(uid), { headers: ["in-reply-to", "references"] }, { uid: true });
        if (!m || !m.headers || !refsOf(await simpleParser(m.headers)).some((r) => sent.has(r))) continue;
        snippet = await readReply(client, uid);
        break;
      }
      if (snippet === undefined) continue; // read failed, try again next check
      await Contact.updateOne({ _id: c._id }, { replySnippet: snippet });
      if (snippet) filled++;
    }
  } finally {
    lock.release();
    await client.logout().catch(() => {});
  }
  return filled;
}
