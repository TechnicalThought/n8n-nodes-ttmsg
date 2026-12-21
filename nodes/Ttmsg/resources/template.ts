import type { INodeProperties } from 'n8n-workflow';
import { complain, tidy } from '../request';

export const templateDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['template'] } },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many templates',
				description: 'List your templates with the values they need',
				routing: {
					request: { method: 'GET', url: '/templates' },
					send: { preSend: [tidy] },
					output: { postReceive: [complain, { type: 'rootProperty', properties: { property: 'data' } }] },
				},
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: { show: { resource: ['template'], operation: ['getAll'] } },
		description: 'Whether to return all results or only up to a given limit',
		routing: {
			send: { paginate: '={{ $value }}', type: 'query', property: 'limit', value: '100' },
			operations: {
				pagination: {
					type: 'generic',
					properties: {
						continue: '={{ ($response.body?.paging?.page ?? 1) < ($response.body?.paging?.pages ?? 1) }}',
						request: { qs: { page: '={{ ($response.body?.paging?.page ?? 0) + 1 }}' } },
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
		displayOptions: { show: { resource: ['template'], operation: ['getAll'], returnAll: [false] } },
		description: 'Max number of results to return',
		routing: { send: { type: 'query', property: 'limit' }, output: { maxResults: '={{$value}}' } },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['template'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Category',
				name: 'category',
				type: 'options',
				options: [
					{ name: 'Authentication', value: 'authentication' },
					{ name: 'Marketing', value: 'marketing' },
					{ name: 'Utility', value: 'utility' },
				],
				default: 'utility',
				routing: { send: { type: 'query', property: 'category' } },
				description: 'Only this category',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				placeholder: 'e.g. order_update',
				default: '',
				routing: { send: { type: 'query', property: 'name' } },
				description: 'Only the template with this name',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Approved', value: 'approved' },
					{ name: 'Disabled', value: 'disabled' },
					{ name: 'Paused', value: 'paused' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Rejected', value: 'rejected' },
				],
				default: 'pending',
				routing: { send: { type: 'query', property: 'status' } },
				description: 'Only templates in this state',
			},
		],
	},
];
