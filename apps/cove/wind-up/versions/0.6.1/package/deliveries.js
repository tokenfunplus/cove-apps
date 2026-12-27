import { tr } from './language.js';
// Only receipt IDs survive dismissal. A failed host acknowledgment never repeats a pool or program write.
export function deliveries({supported,acknowledge,handled,offer,notice}) {
  const pending = new Set();
  const running = new Set();
  const repeated = new Set();
  const acknowledged = new Set();

  async function finish(id) {
    pending.delete(id);
    running.add(id);
    try {
      if (!supported() || !(await acknowledge(id)).ok) throw Error();
      acknowledged.add(id);
    } catch {
      notice(tr('Review saved. Ask Cove can retry the receipt without importing twice.'));
    } finally {
      running.delete(id);
      if (repeated.delete(id) && !acknowledged.has(id)) check({id});
    }
  }
  async function check(item) {
    if (running.has(item.id)) { repeated.add(item.id); return; }
    running.add(item.id);
    try {
      if (await handled(item.id)) return await finish(item.id);
      if (!item.text) return;
      pending.add(item.id);
      offer({name:'From Ask Cove',delivery:item.id,domain:item.domain,text:item.text});
    } catch {
      notice(tr('Could not check this delivery. Reopen Ask Cove to retry.'));
    } finally {
      running.delete(item.id);
      repeated.delete(item.id);
    }
  }
  function receive(item) {
    if (!item || item.format!=='cove.browser-selection/1' || !supported() ||
        typeof item.id!=='string' || !item.id || item.id.length>128 ||
        typeof item.text!=='string' || !item.text || item.text.length>12000 ||
        typeof item.domain!=='string' || pending.has(item.id) || acknowledged.has(item.id)) return;
    return check(item);
  }
  return {receive,finish};
}
