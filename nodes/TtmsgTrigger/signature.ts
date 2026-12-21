import { createHmac, timingSafeEqual } from 'crypto';

const OLDEST_SECONDS = 5 * 60;

interface Signed {
	secret: string;
	id?: string;
	timestamp?: string;
	signatures?: string;
	body: string;
	now?: number;
}

/** Standard Webhooks (standardwebhooks.com): only who knows the secret can sign "id.timestamp.body" */
export const isSigned = ({ secret, id, timestamp, signatures, body, now = Date.now() }: Signed): boolean => {
	if (!id || !timestamp || !signatures || !/^\d{1,12}$/.test(timestamp)) return false;
	if (Math.abs(now / 1000 - Number(timestamp)) > OLDEST_SECONDS) return false;
	const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
	const right = Buffer.from(`v1,${createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest('base64')}`);
	return signatures.split(' ').some((one) => {
		const given = Buffer.from(one);
		return given.length === right.length && timingSafeEqual(given, right);
	});
};
