import type { INodeProperties } from 'n8n-workflow';
import { messageDescription } from './message';
import { contactDescription } from './contact';
import { chatDescription } from './chat';
import { paymentLinkDescription } from './paymentLink';
import { billDescription } from './bill';
import { orderDescription } from './order';
import { productDescription } from './product';
import { dealDescription } from './deal';
import { followUpDescription } from './followUp';
import { appointmentDescription } from './appointment';
import { flowDescription } from './flow';
import { templateDescription } from './template';

export const resources: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Appointment', value: 'appointment' },
			{ name: 'Bill', value: 'bill' },
			{ name: 'Bot Flow', value: 'flow' },
			{ name: 'Chat', value: 'chat' },
			{ name: 'Contact', value: 'contact' },
			{ name: 'Deal', value: 'deal' },
			{ name: 'Follow-Up', value: 'followUp' },
			{ name: 'Message', value: 'message' },
			{ name: 'Order', value: 'order' },
			{ name: 'Payment Link', value: 'paymentLink' },
			{ name: 'Product', value: 'product' },
			{ name: 'Template', value: 'template' },
		],
		default: 'message',
	},
	...messageDescription,
	...contactDescription,
	...chatDescription,
	...paymentLinkDescription,
	...billDescription,
	...orderDescription,
	...productDescription,
	...dealDescription,
	...followUpDescription,
	...appointmentDescription,
	...flowDescription,
	...templateDescription,
];
