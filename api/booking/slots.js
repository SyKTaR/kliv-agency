import { LIMITS, deliverSlots, toHandler } from '../_lib/leads.js';

// Cache CDN de 60 s : limite les appels Notion ; la réservation revérifie toujours le créneau.
export default toHandler(deliverSlots, { limit: LIMITS.slots, cache: 'public, s-maxage=60, stale-while-revalidate=60' });
