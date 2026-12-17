import { LIMITS, deliverContact, toHandler } from './_lib/leads.js';

export default toHandler(deliverContact, { limit: LIMITS.contact });
