import {t} from './locale.js';
const $=id=>document.getElementById(id);

export function browserPassage(raw) {
  if (raw?.format!=='cove.browser-selection/1' ||
      typeof raw.id!=='string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(raw.id) ||
      typeof raw.domain!=='string' || !raw.domain.trim() || raw.domain.length>255 ||
      typeof raw.text!=='string' || !raw.text.trim() || raw.text.length>12000) return null;
  // No URL is followed or retained. Render all browser fields as plain text.
  return {id:raw.id,domain:raw.domain,text:raw.text};
}

export function watchPassages({store,show,close,state,message,insert,yearbook}) {
  const ready=new Set();
  const acknowledged=new Set();
  const inFlight=new Set();
  let pending, displayed, saved, offset=0, listRequest=0;
  const canReceive=()=>cove.supports?.('ui.acceptBrowserSelection');
  const banner=$('clipDelivery');
  function label() {
    banner.hidden=!pending;
    banner.dataset.confirm=pending&&ready.has(pending.id)?'yes':'no';
    $('retryReceipt').hidden=!(pending && saved && displayed?.id===pending.id && ready.has(pending.id) && !inFlight.has(pending.id));
    if(pending) banner.textContent=ready.has(pending.id)?t('Confirm receipt with Ask Cove'):t('Review browser passage');
  }
  async function acknowledge(id,retried=false) {
    if (inFlight.has(id) || acknowledged.has(id) || pending?.id!==id) return;
    inFlight.add(id);
    label();
    try {
      if(!canReceive() || !(await cove.ui.acceptBrowserSelection(id))?.ok) throw new Error();
      acknowledged.add(id);
      if(pending?.id===id) pending=null;
      if(displayed?.id===id && state().view==='clip' && retried){
        message(t('Receipt confirmed. Your passage stays in Lightwell.'));
      }
    } catch {
      message(t('The decision is saved locally. Confirm receipt again when Ask Cove reconnects.'));
    } finally { inFlight.delete(id); label(); }
  }
  async function receive(ctx) {
    if(ctx.surface!=='panel' || !canReceive()) return;
    const entry=browserPassage(ctx.browserSelection);
    if(!entry || acknowledged.has(entry.id) || inFlight.has(entry.id) || pending?.id===entry.id) return;
    pending=entry;
    label();
    try {
      if(await store.handled(entry.id)) {
        ready.add(entry.id);
        await acknowledge(entry.id);
      }
    } catch { /* A later explicit decision still uses the unique constraint. */ }
  }
  function preview(entry,stored=false) {
    displayed=entry;
    saved=stored;
    show('clip',stored?t('Private passage'):t('From Ask Cove'),stored?list:null);
    $('clipOrigin').textContent=entry.domain;
    $('passage').value=entry.text;
    $('clipInfo').textContent=stored?t('Shorten a copy if needed. The saved passage stays unchanged.'):t('Only the edited text and domain will be kept in Lightwell. Nothing is sent to Chat or a model.');
    $('saveClip').textContent=stored?t('Append to unsaved journal entry'):t('Save to private collection');
    $('skipClip').hidden=stored;
    $('dropClip').hidden=!stored || state().phone;
    $('dropClip').textContent=t('Remove saved passage');
    $('saveClip').disabled=false;
    $('skipClip').disabled=false;
    $('retryReceipt').hidden=true;
  }
  banner.onclick=()=>{
    if (!pending) return;
    if (ready.has(pending.id)) return acknowledge(pending.id);
    preview(pending);
  };
  async function decide(keep) {
    const entry=displayed;
    const text=$('passage').value.trim();
    if (!state().writable) return message(t('This copy is read only. Reconnect with editing enabled.'));
    if (keep && !text) return message(t('Enter a passage or discard this selection.'));
    if (saved) {
      if(keep) insert(text);
      return;
    }
    if(pending?.id!==entry.id) return message(t('A newer selection is waiting. Close this view and review it.'));
    $('saveClip').disabled=$('skipClip').disabled=true;
    try {
      const fresh=await store.capture({...entry,text:keep?text:''});
      ready.add(entry.id);
      label();
      if(state().view==='clip' && entry===displayed) {
        if(keep && fresh) preview({...entry,text},true);
        else close();
        message(fresh ? (keep?t('Passage saved privately.'):t('Selection discarded.')) : t('This delivery was already handled.'));
      }
      await acknowledge(entry.id);
    } catch {
      if (displayed===entry) {
        $('saveClip').disabled=$('skipClip').disabled=false;
        message(t('Could not confirm the save. Check private passages before retrying.'));
      }
    }
  }
  $('retryReceipt').onclick=()=>{
    if(!pending || pending.id!==displayed?.id || !ready.has(pending.id))return;
    return acknowledge(pending.id,true);
  };
  $('saveClip').onclick=()=>decide(true);
  $('skipClip').onclick=()=>decide(false);
  $('dropClip').onclick=async()=>{
    if (!state().writable || state().phone) return;
    if ($('dropClip').textContent!==t('Confirm removal')) {
      $('dropClip').textContent=t('Confirm removal');
      return message(t('This permanently removes the passage. Copies in notes are kept.'));
    }
    try { await store.forget(displayed.id); list(); }
    catch { message(t('Could not confirm removal. Reopen the collection to check.')); }
  };
  async function list(append=false) {
    const stamp=++listRequest;
    if(!append) {
      show('clippings',t('Private passages'),yearbook);
      $('shelfList').replaceChildren();
      offset=0;
    }
    $('olderClips').hidden=true;
    try {
      const entries=await store.clippings(offset);
      if(stamp!==listRequest || state().view!=='clippings') return;
      for(const entry of entries) {
        const section=document.createElement('section');
        section.className='memory';
        const title=document.createElement('h3');
        title.textContent=entry.domain;
        const excerpt=document.createElement('p');
        excerpt.dir='auto';
        excerpt.textContent=Array.from(entry.body).slice(0,135).join('')+(entry.body.length>135?'…':'');
        const open=document.createElement('button');
        open.type='button';
        open.textContent=t('Read passage');
        open.onclick=()=>preview({...entry,text:entry.body},true);
        section.append(title,excerpt,open);
        $('shelfList').append(section);
      }
      offset+=entries.length;
      if(!offset) $('shelfList').textContent=t('Select a passage in your browser and choose Lightwell in Ask Cove. Review it here before saving.');
      $('olderClips').hidden=entries.length<3;
    } catch { message(t('Could not read passages. Reconnect and try again.')); }
  }
  $('myClippings').onclick=()=>list();
  $('olderClips').onclick=()=>list(true);
  return receive;
}
