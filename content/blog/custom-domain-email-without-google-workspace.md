---
title: "Custom domain email without Google Workspace"
slug: custom-domain-email-without-google-workspace
date: '2026-12-15'
lang: en
translation: email-com-dominio-proprio-sem-google-workspace
excerpt: "Receive, share and send from your own domain with Cloudflare and the Gmail you already have."
canonicalUrl: https://blog.rklosowski.com/custom-domain-email-without-google-workspace
---

Every side project gets to the point where it needs an email address.

You buy the domain, put up a landing page, and then someone has to answer `contact@`. Mine had an extra requirement: two of us should get every message, and replies had to come from the project's domain. Nothing says "serious product" like a reply from the founder's personal Gmail.

I could have paid for Google Workspace, but it charges per user, per month, and all I wanted was one address. My domains were already on Cloudflare and my Gmail is open all day anyway, so I connected the two.

If you build small things, you will probably need this more than once: a `support@` for an app, a `hello@` for a landing page, an address for a project that may or may not survive the month. After the first domain, the next one is mostly repeating a few clicks.

## Getting the mail in

Cloudflare has **Email Routing**, and it's free. Enable it for the domain and create a rule:

```
contact@example.com → you@gmail.com
```

Cloudflare sends a confirmation email to your Gmail, you click it once, and messages start showing up in the inbox you already check.

Be careful if the domain already has mailboxes somewhere else. Email Routing takes over the MX records, so those mailboxes stop receiving. I have another domain in that situation and left it alone.

## Two people, one address

I wanted to add a second person to the rule and found out that a rule only takes one destination.

It can also point to a Worker, though, so the fix is a few lines of JavaScript:

```js
const DESTINATIONS = ["you@gmail.com", "partner@gmail.com"];

export default {
  async email(message) {
    const results = await Promise.allSettled(
      DESTINATIONS.map((address) => message.forward(address)),
    );
    const failed = results.filter((r) => r.status === "rejected");
    for (const f of failed) console.error("forward failed:", String(f.reason));
    if (failed.length === DESTINATIONS.length) {
      throw new Error("no destination accepted the message");
    }
  },
};
```

I used `allSettled` so that if one inbox refuses the message, the other person still gets it.

Both addresses have to be confirmed in Cloudflare first. Then edit the rule and change "Send to an email" to "Send to a Worker". This uses your normal Workers quota, which is 100,000 requests a day on the free plan. I don't expect to get that popular.

![Cloudflare routing rules: one address goes to a Gmail inbox, the other to a Worker](/blog/images/2026/12/email-routing-rules-en.webp)

Once email goes through a Worker, forwarding is only one of the things you can do with it. The same code could drop messages from a sender you're tired of, or call a webhook when someone writes to `support@`. I only needed the forwarding, so I stopped there.

## Replying as the project

At this point you can receive, but if you hit reply, the message still goes out from your personal address.

Gmail can send as another address if you give it an SMTP server. Cloudflare has one, in **Email Sending**:

1. Onboard your domain in Email Sending. Cloudflare shows you the DNS records before it adds them.

   ![A domain enabled in Cloudflare Email Sending](/blog/images/2026/12/email-sending-domain-en.webp)
2. Create an API token with one permission, **Email Sending: Edit**. This will be the password, so copy it somewhere safe.

   ![Token permission Email Sending with only Edit checked](/blog/images/2026/12/email-token-permission.webp)
3. Open Gmail on the desktop and go to Settings → Accounts and Import → Send mail as → Add another email address. My Gmail is in Portuguese, but yours will have the same fields in the same order.

   ![Gmail dialog with the name and the new email address](/blog/images/2026/12/gmail-add-address-en.webp)

On the next screen, Gmail asks for the server. Use these:

| Field | Value |
|---|---|
| SMTP server | `smtp.mx.cloudflare.net` |
| Port | `465` |
| Security | SSL |
| Username | `api_token` |
| Password | the token you created |

![Gmail SMTP form with the Cloudflare server, port 465 and SSL](/blog/images/2026/12/gmail-smtp-en.webp)

Two things here look like mistakes. The username is literally `api_token`, for everyone. And you want SSL, even if TLS sounds more modern: what Gmail calls "TLS" is STARTTLS on port 587, which Cloudflare doesn't support.

Gmail then sends a code to the new address to check that it's yours. It arrives through the routing you just set up, which is also a nice way to find out that it works. After that, you can pick the address in the **From** field.

While you're in there, tell Gmail to reply from the same address the message was sent to. Otherwise you will forget to switch it. I would.

![Gmail settings with the new address and the option to reply from the same address](/blog/images/2026/12/gmail-send-as-en.webp)

## Before you copy this

**Sending isn't free.** To email anyone you want, you need the Workers Paid plan, from $5 a month. On the free plan you can only send to addresses you have verified. The good part for builders is that the $5 covers the whole account, every project included, with 3,000 emails a month.

**There's a daily limit too.** Mine is 200 emails, shared by all my domains and by the emails my apps send. Fine for answering people, but don't plan a launch newsletter around it.

**The token works for every domain enabled in the account.** If there are two of you, create one token each. You can then revoke one without breaking the other, and nobody has to paste a password in a chat.

**Look at the DMARC record before accepting it.** Cloudflare suggested `p=reject` for mine, which tells other servers to refuse mail from your domain that fails authentication. If something else already sends as that domain, sort it out first or those emails may start disappearing.

**Think about who is on the list.** Anyone who receives `contact@` can also reset the password of any account created with it.

You also don't get a shared inbox or a calendar, and you can't see if the other person already replied. You're back to asking "did you answer that one?". When that gets annoying, it's probably time to pay for Workspace.

Until then, a small project that just needs to look like itself when it answers an email can live with this. And when the next project needs a `contact@`, you already have everything in place.
