import { LIMITS, deliverBooking, toHandler } from './_lib/leads.js';

export default toHandler(deliverBooking, { limit: LIMITS.booking });
