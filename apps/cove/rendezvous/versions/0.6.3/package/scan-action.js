import { tr } from './i18n.js';
import { quickTicket } from './quick-ticket.js';
import { ticketCard } from './store.js';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function isScanPanel(sdk) {
  const context = sdk.ui.getContext();
  return context.surface === 'panel' && context.composerAction === 'tickets.scan' &&
    !context.readOnly && !context.phone;
}

export function registerScanAction(sdk, store) {
  if (!isScanPanel(sdk)) return;
  sdk.actions.register('tickets.scan', async ({ text, requestId }) => {
    if (!isScanPanel(sdk) || typeof requestId !== 'string' || !uuid.test(requestId))
      throw new Error('Start a new scan from Chat.');
    const { fields, reason } = quickTicket(text);
    if (!fields) return { text: tr(reason) };

    let ticket;
    try {
      ticket = await store.issue({ id: requestId, fields, notices: [] });
    } catch (error) {
      if (error.code !== 'conflict') throw error;
      // The first delivery may have saved the ticket but lost its reply.
      // Only replay that same first edition, never a newer edit or another record.
      const versions = await store.versions(requestId);
      const [saved] = versions;
      if (versions.length !== 1 || saved.id !== requestId || saved.version !== 1 ||
          saved.notices.length || Object.keys(saved.fields).length !== Object.keys(fields).length ||
          Object.entries(fields).some(([key, value]) => saved.fields[key] !== value))
        throw new Error('The ticket has changed. Start a new scan from Chat.');
      ticket = saved;
    }
    return { items: [await ticketCard(ticket, sdk.actions.thumbnailLimits)] };
  });
}
