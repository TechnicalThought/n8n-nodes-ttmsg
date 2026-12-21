import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, Icon, INodeProperties } from 'n8n-workflow';

export class TtmsgApi implements ICredentialType {
	name = 'ttmsgApi';

	displayName = 'TTMSG API';

	icon: Icon = { light: 'file:../icons/ttmsg.svg', dark: 'file:../icons/ttmsg.dark.svg' };

	documentationUrl = 'https://ttmsg.com/developers/n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Make one in the panel under Developer API > API Keys. Begin with a Test key: nothing is sent to anybody.',
		},
		{
			displayName: 'Address',
			name: 'address',
			type: 'string',
			required: true,
			default: 'https://app.ttmsg.com',
			description: 'Where you sign in. Change it only if your panel has another address.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey.trim()}}' } },
	};

	test: ICredentialTestRequest = {
		request: { baseURL: '={{$credentials.address.trim().replace(/\\/+$/, "")}}/api/v1/open', url: '/account' },
	};
}
