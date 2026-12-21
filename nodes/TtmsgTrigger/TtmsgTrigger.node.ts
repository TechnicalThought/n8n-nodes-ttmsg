import {
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
	type IDataObject,
	type IHookFunctions,
	type INodeType,
	type INodeTypeDescription,
	type IWebhookFunctions,
	type IWebhookResponseData,
	type JsonObject,
} from 'n8n-workflow';
import { ask } from '../api';
import { events } from './events';
import { isSigned } from './signature';

interface Registered extends IDataObject {
	id: string;
	url: string;
	events: string[];
	status: string;
	secret?: string;
}

const same = (one: string[], other: string[]) => [...one].sort().join() === [...other].sort().join();

export class TtmsgTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'TTMSG Trigger',
		name: 'ttmsgTrigger',
		icon: { light: 'file:../../icons/ttmsg.svg', dark: 'file:../../icons/ttmsg.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{ $parameter["events"].join(", ") }}',
		description: 'Starts the workflow when something happens on WhatsApp: a message, an order, a payment',
		defaults: { name: 'TTMSG Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'ttmsgApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				options: events,
				required: true,
				default: ['message.received'],
				description: 'What starts the workflow. The API key needs the right to read it.',
			},
			{
				displayName: 'With a Test key the workflow hears only of test messages, with a Live key only of real ones',
				name: 'notice',
				type: 'notice',
				default: '',
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const kept = this.getWorkflowStaticData('node');
				if (!kept.id || !kept.secret) return false;
				const { status, body } = await ask.call(this, 'GET', `/webhooks/${kept.id as string}`);
				if (status === 404) return false;
				if (status >= 400) throw new NodeApiError(this.getNode(), body as JsonObject, { httpCode: String(status), message: body.error?.message });
				const there = body.data as Registered;
				return there.status === 'active' && there.url === this.getNodeWebhookUrl('default') && same(there.events, this.getNodeParameter('events') as string[]);
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const url = this.getNodeWebhookUrl('default') as string;
				if (!url.startsWith('https://')) {
					throw new NodeOperationError(this.getNode(), 'TTMSG cannot reach this n8n', {
						description: `Events are sent to a public https address, but this n8n has ${url}. Set N8N_WEBHOOK_URL (WEBHOOK_URL in older versions) to its public address, or use n8n Cloud.`,
					});
				}
				// One that stayed behind, for example after a crash: its secret is shown only once, so it is made anew
				const { status: listed, body: list } = await ask.call(this, 'GET', '/webhooks');
				if (listed < 400) {
					for (const old of (list.data as Registered[]).filter((one) => one.url === url)) await ask.call(this, 'DELETE', `/webhooks/${old.id}`);
				}
				const { name = 'n8n' } = this.getWorkflow();
				const { status, body } = await ask.call(this, 'POST', '/webhooks', {
					body: { name: `n8n: ${name}`.slice(0, 60), url, events: this.getNodeParameter('events') as string[] },
				});
				if (status >= 400) throw new NodeApiError(this.getNode(), body as JsonObject, { httpCode: String(status), message: body.error?.message });
				const { id, secret } = body.data as Registered;
				Object.assign(this.getWorkflowStaticData('node'), { id, secret });
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const kept = this.getWorkflowStaticData('node');
				if (!kept.id) return true;
				const { status } = await ask.call(this, 'DELETE', `/webhooks/${kept.id as string}`);
				if (status >= 400 && status !== 404) return false;
				delete kept.id;
				delete kept.secret;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const { secret } = this.getWorkflowStaticData('node');
		const headers = this.getHeaderData();
		const { rawBody } = this.getRequestObject();
		const text = (name: string) => (typeof headers[name] === 'string' ? headers[name] : undefined);
		const known = isSigned({ secret: String(secret ?? ''), id: text('webhook-id'), timestamp: text('webhook-timestamp'), signatures: text('webhook-signature'), body: rawBody?.toString('utf8') ?? '' });
		if (!secret || !known) {
			this.getResponseObject().status(401).send('The signature is missing or wrong').end();
			return { noWebhookResponse: true };
		}
		// The address may have been given more events in the panel since: only the chosen ones start the workflow
		const { event } = this.getBodyData() as { event?: string };
		if (!(this.getNodeParameter('events') as string[]).includes(String(event))) {
			this.getResponseObject().status(200).send('Not one of the chosen events').end();
			return { noWebhookResponse: true };
		}
		return { workflowData: [[{ json: this.getBodyData() }]] };
	}
}
