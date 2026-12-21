import type { INodePropertyOptions } from 'n8n-workflow';

export const events: INodePropertyOptions[] = [
	{
		name: 'Appointment Booked',
		value: 'appointment.created',
		description: 'Somebody booked: on your booking page, in a chat, by your team or by a program. One that must be paid first is told when it is paid. "pending" waits for your yes.',
	},
	{
		name: 'Appointment Moved',
		value: 'appointment.changed',
		description: 'An appointment has another time or another member of your team',
	},
	{
		name: 'Appointment Status Changed',
		value: 'appointment.status_changed',
		description: 'An appointment was approved, declined, cancelled or completed, or the customer did not come',
	},
	{
		name: 'Automation Started',
		value: 'automation.triggered',
		description: 'A rule under Automation started, or its step "Call webhook" calls this address',
	},
	{
		name: 'Campaign Completed',
		value: 'campaign.completed',
		description: 'Every message of a campaign is out',
	},
	{
		name: 'Campaign Failed',
		value: 'campaign.failed',
		description: 'A campaign stopped before its end. "failed_reason" says why.',
	},
	{ name: 'Campaign Started', value: 'campaign.started', description: 'A campaign began to send' },
	{
		name: 'Chat Assigned',
		value: 'chat.assigned',
		description: 'A chat was given to a member of your team, or to nobody (assigned_to is null)',
	},
	{
		name: 'Chat Status Changed',
		value: 'chat.status_changed',
		description: 'A chat became open, pending or resolved',
	},
	{
		name: 'Consent Changed',
		value: 'contact.consent_changed',
		description: 'Somebody agreed to get messages, or said stop. Write it down in your own software too.',
	},
	{
		name: 'Contact Added',
		value: 'contact.created',
		description: 'A new person is in your contacts: somebody wrote for the first time, or your team or a program added them. Imports of many are not told one by one.',
	},
	{
		name: 'Contact Changed',
		value: 'contact.updated',
		description: 'Name, e-mail, note, status, labels, groups or a field changed. "changed" names them.',
	},
	{ name: 'Contact Deleted', value: 'contact.deleted', description: 'One contact was deleted' },
	{ name: 'Credits Added', value: 'credits.added', description: 'Credits were added to the wallet' },
	{
		name: 'Credits Used',
		value: 'credits.deducted',
		description: 'Credits were taken from the wallet',
	},
	{
		name: 'Deal Created',
		value: 'deal.created',
		description: 'A new deal is in the CRM: from your team, a rule, a bot flow or a program',
	},
	{ name: 'Deal Lost', value: 'deal.lost', description: 'A deal reached the stage for lost ones' },
	{
		name: 'Deal Moved',
		value: 'deal.stage_changed',
		description: 'A deal went to another stage. One that is won or lost gets its own event after this one.',
	},
	{ name: 'Deal Won', value: 'deal.won', description: 'A deal reached the stage for won ones' },
	{
		name: 'Form Answered',
		value: 'form.answered',
		description: 'Somebody sent one of your forms, inside WhatsApp or on its page',
	},
	{
		name: 'Message Delivered',
		value: 'message.delivered',
		description: 'The message arrived on the phone',
	},
	{
		name: 'Message Failed',
		value: 'message.failed',
		description: 'The message did not go out or did not arrive. "error" says why.',
	},
	{
		name: 'Message Read',
		value: 'message.read',
		description: 'The customer opened it. Nothing comes when the customer has read receipts switched off.',
	},
	{
		name: 'Message Received',
		value: 'message.received',
		description: 'A customer wrote to you, pressed a button or sent a file',
	},
	{
		name: 'Message Sent',
		value: 'message.sent',
		description: 'WhatsApp accepted a message of yours, from the API, the panel, a bot or a campaign',
	},
	{
		name: 'Order Received',
		value: 'order.created',
		description: 'There is a new order: from the chat, your shop page, a table, the AI agent or a program',
	},
	{
		name: 'Order Status Changed',
		value: 'order.status_changed',
		description: 'An order was confirmed, shipped, completed, cancelled or paid',
	},
	{
		name: 'Payment Link Closed',
		value: 'payment_link.closed',
		description: 'A payment link ended without a payment. "status" says how: expired, cancelled or failed.',
	},
	{
		name: 'Payment Not Confirmed',
		value: 'payment_link.rejected',
		description: 'A submitted UPI payment was refused, with the reason. The link is open again, so the customer can send other details.',
	},
	{
		name: 'Payment Received',
		value: 'payment_link.paid',
		description: 'A payment link is paid: the gateway says so, or your team or a program confirmed a UPI payment',
	},
	{
		name: 'Payment Submitted',
		value: 'payment_link.submitted',
		description: 'A customer paid by UPI and gave the number of the payment. Look into your bank account, then confirm or refuse it.',
	},
	{ name: 'Plan Ended', value: 'subscription.expired', description: 'The plan ran out' },
	{
		name: 'Plan Started',
		value: 'subscription.created',
		description: 'A plan started or was changed',
	},
	{
		name: 'Reaction',
		value: 'message.reaction',
		description: 'The customer put an emoji on a message, or took it away (emoji is null)',
	},
	{
		name: 'Template Status Changed',
		value: 'template.status_changed',
		description: 'WhatsApp approved, rejected or paused a template',
	},
];
