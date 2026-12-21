import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import * as loadOptions from './lists';
import { resources } from './resources';

export class Ttmsg implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'TTMSG',
		name: 'ttmsg',
		icon: { light: 'file:../../icons/ttmsg.svg', dark: 'file:../../icons/ttmsg.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{ $parameter["operation"] + ": " + $parameter["resource"] }}',
		description: 'Send WhatsApp messages and work with contacts, orders, payments and deals in TTMSG',
		defaults: { name: 'TTMSG' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'ttmsgApi', required: true }],
		requestDefaults: {
			baseURL: '={{$credentials.address.trim().replace(/\\/+$/, "")}}/api/v1/open',
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
			ignoreHttpStatusErrors: true,
		},
		properties: resources,
	};

	methods = { loadOptions };
}
