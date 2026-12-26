const el = id => document.getElementById(id);
const tell = text => { el('status').textContent = text; };
const has = method => !!window.cove?.supports?.(method);
const canWrite = () => {
  const state = cove.ui.getContext();
  return !state.readOnly && (!state.phone || (state.connected && state.phoneCanEdit));
};
let running = false;
async function work(task, failure) {
  if (running) return;
  running = true;
  el('controls').disabled = true;
  try { await task(); }
  catch { tell(failure); }
  finally {
    running = false;
    el('controls').disabled = false;
    syncAccess();
  }
}
function syncAccess() {
  const state = cove.ui.getContext();
  el('access').hidden = canWrite();
  el('access').textContent = state.connected === false ? 'Reconnect to your Mac and refresh before saving.' : 'Read only. Allow editing on the Mac to save changes.';
  document.querySelectorAll('[data-method]').forEach(button => {
    button.hidden = !has(button.dataset.method);
  });
  updateSave();
}
async function connect(refresh, choices, resume) {
  if (!window.cove) return tell('Open this copy in Cove to save and share records.');
  await cove.ready;
  const context = cove.ui.getContext();
  if (!context.phone) await cove.sql.migrate(migrationSteps);
  cove.actions.register('saved.review', async () => ({ items: await choices() }));
  cove.actions.register('library.resume', async () => ({ text: await resume() }));
  let connected = context.connected;
  cove.ui.onContextChange(next => {
    const restored = connected === false && next.connected;
    connected = next.connected;
    syncAccess();
    if (restored) void work(refresh, 'Could not refresh. Check your connection and try again.');
  });
  await refresh();
  syncAccess();
  el('controls').disabled = false;
  tell('');
}
function action(id, task, failure) {
  el(id).onclick = () => void work(task, failure);
}
function downloadResult(result) {
  tell(result?.downloaded ? 'Export started. Check the destination to confirm the file.' : 'Export canceled.');
}
