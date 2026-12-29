# n8n-nodes-ttmsg

Work with WhatsApp in [n8n](https://n8n.io) through your [TTMSG](https://ttmsg.com) account: send templates, texts, files and payment requests, and start workflows when a message, an order or a payment comes in.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Trigger](#trigger) · [Usage examples](#usage-examples) · [Compatibility](#compatibility) · [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) for community nodes and install `n8n-nodes-ttmsg`.

## Credentials

You need a TTMSG account with the Developer API in its plan.

1. Open **Developer API → API Keys** in your panel and press **New key**. Choose **Test** for the first tries: everything works as in real life, but nothing is sent to anybody.
2. Tick the rights your workflow needs, for example "Send messages".
3. In n8n make a credential **TTMSG API** and paste the key.

For real messages make a second key with **Live** and put it into the credential.

## Operations

| Resource | What it does |
| --- | --- |
| Message | Send a template, text, file, buttons, link button or payment request; get one or many |
| Contact | Create, create or update, get, get many, update, set consent, delete |
| Chat | Get messages; assign, close or open |
| Payment Link | Create, get, get many, cancel |
| Bill | Create a bill as a PDF |
| Order | Create, get, get many, set status |
| Product | Get many, update stock and prices |
| Deal | Create, get, get many, update, add note, delete |
| Follow-Up | Create, get many, update, delete |
| Appointment | Create, get, get many, get free times, set status |
| Bot Flow | Get many, start |
| Template | Get many |

A step that is tried again by "Retry On Fail" does not send a message or create an order a second time.

### Rules of WhatsApp

Free text and files reach people who wrote to you in the last 24 hours. Everybody else gets an approved template, and only with their consent.

## Trigger

**TTMSG Trigger** starts a workflow when something happens: a new message, a message that was read or failed, a new contact, a changed order, a paid payment link and more. It registers itself at TTMSG when you activate the workflow, checks the signature of every event, and starts the workflow only for the events you chose.

The API key needs the right "Register Webhook addresses", and the right to read what the event is about. Your n8n must have a public https address; on your own server set `N8N_WEBHOOK_URL` (`WEBHOOK_URL` in older versions).

## Usage examples

The first example works with a **Test** key, so you can try it right away: nothing reaches a real person, and the number `15550100001` always answers in test mode.

### 1. Send a template message

Workflow: **Manual Trigger** → **TTMSG**.

Set these parameters in the TTMSG node:

| Parameter | Value |
| --- | --- |
| Credential | your **TTMSG API** credential (Test key with the right "Send messages") |
| Resource | Message |
| Operation | Send Template |
| To | `15550100001` (with a Live key: the customer's number with country code, such as `919876543210`) |
| Template Name or ID | `test_order_update` (with a Live key: one of your approved templates) |
| Template Values | Value `Asha`, then Value `1001` (they fill `{{1}}` and `{{2}}` of the template in this order) |
| Additional Fields → Reference | `ORDER-1001` (your own number for it, optional) |

Execute the step. The output is the message that was sent:

```json
{
  "id": "65A1B2C3D4E5F6071829",
  "to": "15550100001",
  "type": "template",
  "status": "sent",
  "reference": "ORDER-1001",
  "created_at": "2026-12-17T05:00:00.000Z",
  "send_at": null,
  "sent_at": "2026-12-17T05:00:00.000Z",
  "delivered_at": null,
  "read_at": null,
  "failed_at": null,
  "error": null,
  "test": true
}
```

Keep `id` to ask for the status later with **Message → Get**: `status` goes on to `delivered` and `read`, or `failed` with the reason in `error`.

### 2. Answer every new WhatsApp message

Workflow: **TTMSG Trigger** → **TTMSG**.

1. **TTMSG Trigger**: choose a credential with a **Live** key (a Test key hears only test events) and the event **Message Received**, then activate the workflow.
2. When a customer writes, the trigger gives this item:

```json
{
  "id": "evt_0c1d2e3f405162738495a6b7c8d9e0f1",
  "event": "message.received",
  "created_at": "2026-12-17T09:30:00.000Z",
  "test": false,
  "data": {
    "message": {
      "id": "1B2C3D4E5F6071829304",
      "type": "text",
      "status": "received",
      "direction": "in",
      "text": "Is my order ready?"
    },
    "contact": {
      "id": "7F1A2B3C4D5E6F708192",
      "phone": "919876543210",
      "name": "Asha Sharma"
    }
  }
}
```

(shortened: `message` has more fields, such as `file`, `button` and `reply_to`)

3. **TTMSG** after it, with Resource **Message** and Operation **Send Text**:

| Parameter | Value |
| --- | --- |
| To | `{{ $json.data.contact.phone }}` |
| Text | `Thank you {{ $json.data.contact.name }}, we got your message and answer you soon.` |
| Additional Fields → Reply to Message ID | `{{ $json.data.message.id }}` |

The customer gets the answer in the same chat. A free text is allowed here because the customer wrote in the last 24 hours. Your team sees it in the chat of the TTMSG panel too.

## Compatibility

Made and tested with n8n 2.50: every operation, and the trigger with real events.

## Resources

- [Guide for n8n](https://ttmsg.com/developers/n8n)
- [All requests of the API](https://ttmsg.com/developers)
- [Community nodes in n8n](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
