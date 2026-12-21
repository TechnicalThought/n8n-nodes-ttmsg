import type { INodeProperties } from 'n8n-workflow';
import { complain, tidy } from '../request';

export const chatDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['chat'] } },
		options: [
			{
				name: 'Get Messages',
				value: 'getMessages',
				action: 'Get the messages of a chat',
				description: 'Read the messages of one chat',
				routing: {
					request: {
						method: 'GET',
						url: '=/chats/{{ encodeURIComponent(String($parameter["id"]).trim()) }}/messages',
					},
					send: { preSend: [tidy] },
					output: { postReceive: [complain, { type: 'rootProperty', properties: { property: 'data' } }] },
				},
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update a chat',
				description: 'Assign, close or open a chat',
				routing: {
					request: { method: 'PATCH', url: '=/chats/{{ encodeURIComponent(String($parameter["id"]).trim()) }}' },
					send: { preSend: [tidy] },
					output: { postReceive: [complain, { type: 'rootProperty', properties: { property: 'data' } }] },
				},
			},
		],
		default: 'getMessages',
	},
	{
		displayName: 'Chat ID',
		name: 'id',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: { resource: ['chat'], operation: ['getMessages'] } },
		description: 'The ID of the contact or chat, as a trigger or another step gives it',
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: { show: { resource: ['chat'], operation: ['getMessages'] } },
		description: 'Whether to return all results or only up to a given limit',
		routing: {
			send: { paginate: '={{ $value }}', type: 'query', property: 'limit', value: '100' },
			operations: {
				pagination: {
					type: 'generic',
					properties: {
						continue: '={{ !!$response.body?.paging?.next }}',
						request: { qs: { cursor: '={{ $response.body?.paging?.next }}' } },
					},
				},
			},
		},
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 100 },
		default: 50,
		displayOptions: { show: { resource: ['chat'], operation: ['getMessages'], returnAll: [false] } },
		description: 'Max number of results to return',
		routing: { send: { type: 'query', property: 'limit' }, output: { maxResults: '={{$value}}' } },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['chat'], operation: ['getMessages'] } },
		options: [
			{
				displayName: 'Since',
				name: 'since',
				type: 'dateTime',
				default: '',
				routing: {
					send: {
						type: 'query',
						property: 'since',
						value: "={{ $value ? DateTime.fromISO(String($value)).toISO() : '' }}",
					},
				},
				description: 'Only messages from this moment on',
			},
		],
	},
	{
		displayName: 'Chat ID',
		name: 'id',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: { resource: ['chat'], operation: ['update'] } },
		description: 'The ID of the contact or chat, as a trigger or another step gives it',
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['chat'], operation: ['update'] } },
		options: [
			{
				displayName: 'Assigned To Name or ID',
				name: 'assignedTo',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getTeam' },
				default: '',
				description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				routing: { send: { type: 'body', property: 'assigned_to' } },
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Open', value: 'open' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Resolved', value: 'resolved' },
				],
				default: 'open',
				routing: { send: { type: 'body', property: 'status' } },
				description: 'Open, pending (waiting for something) or resolved',
			},
		],
	},
];
