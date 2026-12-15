---
title: "Custom domain email without Google Workspace"
slug: custom-domain-email-without-google-workspace
date: '2026-12-15'
lang: en
excerpt: "Receive, share and send from your own domain with Cloudflare and the Gmail you already have."
canonicalUrl: https://blog.rklosowski.com/custom-domain-email-without-google-workspace/
---

I needed a `contact@` address for a side project. Two people should receive it, and replies should come from the project's domain, not from my personal Gmail.

The usual answer is Google Workspace, paid per user, per month. Fair for a company. A bit much for a project with two people and one shared address.

My domains were already on Cloudflare, so I put it together there and kept using the Gmail I already have open all day.

## Receiving

This is the easy part. In Cloudflare, enable **Email Routing** for the domain and create a rule:

```
contact@example.com → you@gmail.com
```

The destination has to confirm an email from Cloudflare once. Routing is free.

One warning: Email Routing takes over the domain's MX records. If your domain already has mailboxes somewhere else, switching will stop them from receiving. I left another domain alone for exactly this reason.

## Sharing it with someone else

A routing rule accepts a single destination. For two people, point the rule to an Email Worker instead:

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

`allSettled` is there so that a problem with one address doesn't stop the other person from getting the message.

Every destination needs to be confirmed first. After that, change the rule's action from "Send to an email" to "Send to a Worker". It runs within the normal Workers quota, which on the free plan is 100,000 requests a day. I don't expect to get that popular.

## Sending

Receiving is half of it. If you reply from your personal address, the illusion is gone.

Cloudflare also has **Email Sending**, with SMTP. That is the piece Gmail needs.

1. In Email Sending, onboard the domain. Cloudflare shows the DNS records before adding them.
2. Create an API token with a single permission: **Email Sending: Edit**.
3. In Gmail on the desktop, go to Settings → Accounts and Import → Send mail as → Add another email address.

| Field | Value |
|---|---|
| SMTP server | `smtp.mx.cloudflare.net` |
| Port | `465` |
| Security | SSL |
| Username | `api_token` |
| Password | the token you created |

The username really is the text `api_token`. And it is SSL, not TLS: Gmail's "TLS" option means STARTTLS on port 587, which Cloudflare doesn't support.

Gmail sends a confirmation code to the new address, which arrives through the routing you just set up. From then on, the **From** field becomes a list.

I also recommend the option to reply from the same address the message was sent to. Otherwise you will forget to switch it. I would.

## Before you copy this

- **Sending to anyone needs the Workers Paid plan**, from $5 a month for the whole account. It includes 3,000 emails a month. On the free plan you can only send to addresses you have verified.
- **There is a daily limit too.** Mine is 200 emails a day, shared by every domain in the account, including the emails my apps send.
- **The token is not tied to one domain.** It can send from any domain enabled in the account. Don't share it. Create one per person, so you can revoke one without breaking the other.
- **Check the DMARC record.** Cloudflare suggested `p=reject` for mine, which tells other servers to refuse mail from that domain that fails authentication. If another service already sends as your domain, sort that out first.
- **Whoever receives the address can reset passwords** of the accounts created with it. Choose those people accordingly.

This is not a replacement for Workspace. There is no shared inbox, no calendar, and you can't see whether the other person has already replied.

But for a small project that just needs to look like itself when it answers an email, it is enough.
