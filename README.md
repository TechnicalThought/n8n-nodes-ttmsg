# n8n-nodes-ttmsg

Work with WhatsApp in [n8n](https://n8n.io) through your [TTMSG](https://ttmsg.com) account: send templates, texts, files and payment requests, and start workflows when a message, an order or a payment comes in.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Trigger](#trigger) · [Compatibility](#compatibility) · [Resources](#resources)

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

## Compatibility

Made and tested with n8n 2.50: every operation, and the trigger with real events.

## Resources

- [Guide for n8n](https://ttmsg.com/developers/n8n)
- [All requests of the API](https://ttmsg.com/developers)
- [Community nodes in n8n](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
