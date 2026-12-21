import type { IDataObject, IHookFunctions, IHttpRequestMethods, ILoadOptionsFunctions } from 'n8n-workflow';

export interface Answer {
	status: number;
	body: { data?: IDataObject | IDataObject[]; error?: { code: string; message: string } };
}

/** One request to the API; a refusal comes back as an answer, so the caller can look at it */
export async function ask(
	this: IHookFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	url: string,
	{ qs, body }: { qs?: IDataObject; body?: IDataObject } = {},
): Promise<Answer> {
	const { address } = await this.getCredentials<{ address: string }>('ttmsgApi');
	const response = await this.helpers.httpRequestWithAuthentication.call(this, 'ttmsgApi', {
		method,
		baseURL: `${address.trim().replace(/\/+$/, '')}/api/v1/open`,
		url,
		qs,
		body,
		json: true,
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	});
	return { status: response.statusCode, body: response.body ?? {} };
}
