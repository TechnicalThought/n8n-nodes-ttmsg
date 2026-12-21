import type { IDataObject, JsonObject, PostReceiveAction, PreSendAction } from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

const MAX_FILE_MB = 14;

const isEmpty = (value: unknown): boolean =>
	value === undefined || value === null || value === '' || (typeof value === 'object' && !Object.keys(value).length);

/** Without what was left empty: the API takes an empty field for a mistake */
const tidied = (value: unknown): unknown => {
	if (Array.isArray(value)) return value.map(tidied).filter((one) => !isEmpty(one));
	if (typeof value !== 'object' || value === null) return value;
	return Object.fromEntries(Object.entries(value).map(([name, one]) => [name, tidied(one)]).filter(([, one]) => !isEmpty(one)));
};

export const tidy: PreSendAction = async function (options) {
	if (options.qs) options.qs = tidied(options.qs) as IDataObject;
	if (options.method === 'GET' || options.method === 'DELETE') delete options.body;
	// The values of a template keep their places, also an empty one
	else {
		const body = { ...(options.body as IDataObject) };
		const template = body.template as IDataObject | undefined;
		const clean = tidied(body) as IDataObject;
		if (Array.isArray(template?.values) && template.values.length) (clean.template as IDataObject).values = template.values;
		options.body = clean;
	}
	return options;
};

/** What this operation always sends */
export const always = (fixed: IDataObject): PreSendAction =>
	async function (options) {
		options.body = { ...(options.body as IDataObject), ...fixed };
		return options;
	};

/** A try of the same step sends the same key, so a message or an order is never made twice */
export const onlyOnce: PreSendAction = async function (options) {
	const run = this.evaluateExpression('={{ $runIndex }}', this.getItemIndex()) as number;
	const key = [this.getWorkflow().id, this.getExecutionId(), this.getNode().id, run, this.getItemIndex()].join('-');
	options.headers = { ...options.headers, 'Idempotency-Key': key };
	return options;
};

/** Puts the chosen file where the request has its place, for example "template.header.file" */
export const attach = (place: string): PreSendAction =>
	async function (options) {
		const from = this.getNodeParameter('fileFrom') as string;
		if (from === 'none') return options;
		const file: IDataObject = {};
		if (from === 'id') file.id = this.getNodeParameter('fileId') as string;
		else file.name = this.getNodeParameter('fileName', '') as string;
		if (from === 'link') file.url = this.getNodeParameter('fileUrl') as string;
		if (from === 'binary') {
			const field = this.getNodeParameter('binaryField') as string;
			const given = this.helpers.assertBinaryData(field);
			const bytes = await this.helpers.getBinaryDataBuffer(field);
			if (bytes.length > MAX_FILE_MB * 1024 * 1024) {
				throw new NodeOperationError(this.getNode(), `The file is larger than ${MAX_FILE_MB} MB`, { description: 'Send a link to it instead, or a smaller file.', itemIndex: this.getItemIndex() });
			}
			file.content = bytes.toString('base64');
			file.name = file.name || given.fileName || `file.${given.fileExtension ?? 'bin'}`;
		}
		const body = { ...(options.body as IDataObject) };
		const names = place.split('.');
		const last = names.pop() as string;
		let at = body;
		for (const name of names) {
			at[name] = { ...(at[name] as IDataObject) };
			at = at[name] as IDataObject;
		}
		at[last] = file;
		options.body = body;
		return options;
	};

interface Refusal {
	error?: { message?: string; details?: Array<{ field: string | null; message: string }>; request_id?: string };
}

/** The API says what is wrong with which field; the step shows just that */
export const complain: PostReceiveAction = async function (items, response) {
	if (response.statusCode < 400) return items;
	const { error = {} } = (response.body ?? {}) as Refusal;
	const details = error.details ?? [];
	throw new NodeApiError(this.getNode(), (response.body ?? {}) as JsonObject, {
		httpCode: String(response.statusCode),
		message: error.message ?? `TTMSG answered with the status ${response.statusCode}`,
		description: [...(details.length > 1 ? details.map(({ field, message }) => (field ? `${field}: ${message}` : message)) : []), error.request_id && `Request ${error.request_id}`].filter((one) => one).join(' '),
		itemIndex: this.getItemIndex(),
	});
};
