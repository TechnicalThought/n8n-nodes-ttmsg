import { NodeApiError, type IDataObject, type ILoadOptionsFunctions, type INodePropertyOptions, type JsonObject } from 'n8n-workflow';
import { ask } from '../api';

interface Row extends IDataObject {
	id: string;
	name: string;
}

const rowsOf = async (self: ILoadOptionsFunctions, url: string, qs: IDataObject = {}): Promise<Row[]> => {
	const { status, body } = await ask.call(self, 'GET', url, { qs });
	if (status >= 400) throw new NodeApiError(self.getNode(), body as JsonObject, { httpCode: String(status), message: body.error?.message });
	return body.data as unknown as Row[];
};

const sorted = (options: INodePropertyOptions[]) => options.sort((a, b) => a.name.localeCompare(b.name));
const named = (rows: Row[]) => sorted(rows.map(({ id, name }) => ({ name, value: id })));

export async function getTemplates(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const rows = (await rowsOf(this, '/templates', { status: 'approved', limit: 100 })) as Array<Row & { language: string; body: string }>;
	const names = [...new Set(rows.map(({ name }) => name))];
	return sorted(
		names.map((name) => {
			const same = rows.filter((row) => row.name === name);
			return { name: `${name} (${same.map(({ language }) => language).join(', ')})`, value: name, description: same[0].body };
		}),
	);
}

export async function getPipelines(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return named(await rowsOf(this, '/pipelines'));
}

export async function getStages(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const pipelines = (await rowsOf(this, '/pipelines')) as Array<Row & { stages: Row[] }>;
	const several = pipelines.length > 1;
	return pipelines.flatMap(({ name: pipeline, stages }) => stages.map(({ id, name }) => ({ name: several ? `${pipeline}: ${name}` : name, value: id })));
}

export async function getTeam(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return named(await rowsOf(this, '/team'));
}

export async function getServices(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return named(await rowsOf(this, '/appointment-services'));
}

export async function getStaff(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const services = (await rowsOf(this, '/appointment-services')) as Array<Row & { staff: Row[] }>;
	return named([...new Map(services.flatMap(({ staff }) => staff).map((one) => [one.id, one])).values()]);
}

export async function getFlows(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return named(await rowsOf(this, '/flows', { status: 'active', limit: 100 }));
}

export async function getPaymentAccounts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return named(await rowsOf(this, '/payment-accounts'));
}
