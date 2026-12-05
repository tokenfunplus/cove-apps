import { t, displayName, gloss, translatedReason } from './locale.js';
export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
export function button(text, action, cls = '') {
  const node = el('button', cls, text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
export function hexButton(color, copy) {
  const control = button(color.hex, () => copy(color.hex), 'hex-button');
  const label = t('copyColor', { name: displayName(color.name) }) + ' ' + color.hex;
  control.title = label;
  control.setAttribute('aria-label', label);
  const icon = el('span', 'copy-glyph');
  icon.setAttribute('aria-hidden', 'true');
  control.append(icon);
  return control;
}

export function drawRows(container, items, options) {
  container.replaceChildren();
  if (!items.length) {
    container.append(el('p', 'blank', options.empty));
    return;
  }
  items.forEach(({ color, reason }, index) => {
    const row = el('article', 'sample-row');
    const mark = el('span', 'pigment-mark');
    mark.style.setProperty('--sample', color.hex);
    mark.style.setProperty('--mask', 'url("assets/brush-' + (index % 6) + '.png")');
    mark.setAttribute('aria-hidden', 'true');
    const body = el('div', 'sample-body');
    const title = el('div', 'sample-title');
    const translation = gloss(color.name);
    title.append(el('h2', '', translation || displayName(color.name)));
    if (translation) title.append(el('span', 'original-name', displayName(color.name)));
    body.append(title);
    if (reason) body.append(el('p', 'sample-note', translatedReason(reason)));
    const tools = el('div', 'sample-tools');
    const remove = button('×', () => options.remove(color), 'remove-sample');
    const label = t('removeColor', { name: displayName(color.name) });
    remove.setAttribute('aria-label', label);
    remove.title = label;
    tools.append(hexButton(color, options.copy), remove);
    row.append(mark, body, tools);
    container.append(row);
  });
}

export async function copyHex(hex, fallback) {
  try {
    await navigator.clipboard.writeText(hex);
    return true;
  } catch {}
  const field = document.createElement('textarea');
  field.value = hex;
  field.style.cssText = 'position:fixed;left:-9999px';
  document.body.append(field);
  const prior = document.activeElement;
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {}
  field.remove();
  prior?.focus();
  if (!copied) fallback(hex);
  return copied;
}
