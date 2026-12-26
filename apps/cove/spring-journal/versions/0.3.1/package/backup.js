import { artNames, esc, icon, today, moods, stampLabel, weather as weatherOptions } from './paper.js'

const format = 'spring-journal/backup-1'
const maxFile = 1024 * 1024
const maxParts = 128
const encoder = new TextEncoder()
const bytes = text => encoder.encode(text).length
const object = value => value && typeof value === 'object' && !Array.isArray(value)
const timestamp = n => Number.isSafeInteger(n) && n >= 0 && n < 8640000000000000
const identifier = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value)
const choices = {
  lang: ['zh','en'], theme: ['light','dark','system'], size: ['normal','large','larger'],
  shield: ['off','on'], cover: ['auto','spring','summer','autumn','winter']
}

function check(valid, code = 'INVALID_BACKUP') {
  if (!valid) throw Object.assign(new Error('Invalid journal backup.'), { code })
}

function preferences(data) {
  check(object(data))
  const prefs = {}
  for (const [key, value] of Object.entries(data)) {
    if (key === 'name') check(typeof value === 'string' && value.length <= 24)
    else check(Object.hasOwn(choices,key) && choices[key].includes(value))
    prefs[key] = value
  }
  return prefs
}

// Whitelist portable fields. Store revisions, grants and runtime URLs never leave the device.
function metadata(row, draft) {
  check(object(row))
  const { id, date, title, body, favorite = false, deleted = 0, updated,
    mood = '', weather = '', art = '', photoCount = 0 } = row
  check(typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0,10) === date)
  check(typeof title === 'string' && title.length <= 120 && typeof body === 'string' && bytes(body) <= 32768)
  check(typeof favorite === 'boolean' && timestamp(deleted))
  check(mood === '' || moods.includes(mood))
  check(weather === '' || weatherOptions.includes(weather))
  check(typeof art === 'string' && (!art || Object.hasOwn(artNames,art)))
  check(Number.isInteger(photoCount) && photoCount >= 0 && photoCount <= 6)
  const result = { date, title, body, favorite, deleted, mood, weather, art, photoCount, photo: photoCount > 0 }
  if (!draft || id) {
    check(identifier(id) && timestamp(updated))
    Object.assign(result,{ id, updated })
  }
  if (draft) {
    check(identifier(row.draftId) && timestamp(row.savedAt))
    Object.assign(result,{ draftId: row.draftId, savedAt: row.savedAt })
  }
  return result
}

async function verifyPhoto(url) {
  check(typeof url === 'string' && url.length <= 150 * 1024 &&
    /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(url))
  const data = url.split(',')[1]
  check(data.length % 4 === 0)
  if (url.startsWith('data:image/webp')) check(data.startsWith('UklG'))
  else if (url.startsWith('data:image/png')) check(data.startsWith('iVBORw0KGgo'))
  else check(data.startsWith('/9j/'))
  if (typeof Image === 'undefined') return
  const image = new Image()
  image.src = url
  try {
    await image.decode()
    check(image.naturalWidth > 0 && image.naturalHeight > 0 &&
      Math.max(image.naturalWidth,image.naturalHeight) <= 1440)
  } finally {
    image.removeAttribute('src')
  }
}

function group(lines, separator, limit) {
  const groups = []
  let current = [], size = 0
  for (const line of lines) {
    const length = bytes(line)
    check(length <= limit)
    if (size + length > limit) {
      groups.push(current.join(separator))
      current = []
      size = 0
    }
    current.push(line)
    size += length + bytes(separator)
  }
  if (current.length) groups.push(current.join(separator))
  return groups
}

function partName(base, ext, index, total) {
  const number = n => String(n).padStart(String(total).length, '0')
  return base + (total === 1 ? '' : '-' + number(index+1) + '-of-' + total) + '.' + ext
}

export function textFiles(rows, month, t) {
  const lines = rows.filter(e=>!e.deleted && e.date.startsWith(month)).map(e=>{
    const markers = [e.weather,e.mood].map(key=>stampLabel(key,t)).filter(Boolean)
    const n = e.photoCount || Number(Boolean(e.photo))
    if (n) markers.push(t(n+' 张照片', n === 1 ? '1 photo' : n+' photos'))
    if (e.art && Object.hasOwn(artNames,e.art)) markers.push(t('插画','Illustration')+' · '+t(...artNames[e.art]))
    const media = markers.length ? '[' + markers.join(' · ') + ']' : ''
    return [e.date, e.title, e.body, media].filter(Boolean).join('\n').replaceAll('\0','\uFFFD')
  })
  const sections = group(lines,'\n\n———\n\n',maxFile)
  return sections.map((text,i)=>({ name:partName('spring-journal-' + (month || today()),'txt',i,sections.length), text }))
}

async function checksum(lines) {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(lines.join(',')))
  return Array.from(new Uint8Array(hash), b=>b.toString(16).padStart(2,'0')).join('')
}

// Each part is valid JSON. Separate image records let even the largest entry span files.
export async function backupFiles(store) {
  const created = new Date().toISOString()
  const prefs = preferences(await store.getPrefs())
  const entries = await store.list(), drafts = await store.listDrafts()
  const lines = [JSON.stringify({ created, prefs })]
  const images = new Map()
  for (const row of [...entries,...drafts]) {
    const draft = Boolean(row.draftId)
    const data = metadata(row,draft)
    const photos = !data.photoCount ? [] : draft ? await store.getDraftPhotos(row.draftId) : await store.getPhotos(row.id)
    check(photos.length === data.photoCount, 'BACKUP_CHANGED')
    lines.push(JSON.stringify(data))
    // A saved entry and its draft often reference the same full-size image.
    for (const url of photos) {
      if (images.has(url)) lines.push(String(images.get(url)))
      else {
        images.set(url,images.size)
        lines.push(JSON.stringify(url))
      }
    }
  }
  // Photos are read separately. Do not combine them with stale text from another window.
  const stamp = rows => JSON.stringify(rows.map(r=>[r.draftId || r.id, r.revision || r.updated, r.favorite, r.deleted]))
  check(stamp(entries) === stamp(await store.list()) && stamp(drafts) === stamp(await store.listDrafts()) &&
    JSON.stringify(prefs) === JSON.stringify(await store.getPrefs()), 'BACKUP_CHANGED')
  const parts = group(lines,',',maxFile-256)
  check(parts.length <= maxParts, 'BACKUP_LARGE')
  const hash = await checksum(lines)
  const base = 'spring-journal-backup-' + today() + '-' + hash.slice(0,8)
  return parts.map((part,i)=>{
    const file = { format, hash, part:i+1, total:parts.length }
    const text = JSON.stringify(file).slice(0,-1)+',"records":['+part+']}'
    check(bytes(text) <= maxFile)
    return { name:partName(base,'json',i,parts.length), text }
  })
}

export async function readBackup(files) {
  check(files.length > 0 && files.length <= maxParts)
  const parts = new Map()
  let hash
  for (const file of files) {
    check(file.size > 0 && file.size <= maxFile)
    const text = new TextDecoder('utf-8',{ fatal:true }).decode(await file.arrayBuffer())
    const data = JSON.parse(text)
    check(data?.format === format && /^[a-f0-9]{64}$/.test(data.hash) && Array.isArray(data.records))
    check(data.total === files.length && (!hash || data.hash === hash) && Number.isInteger(data.part) &&
      data.part > 0 && data.part <= files.length && !parts.has(data.part), 'MISSING_PARTS')
    hash = data.hash
    parts.set(data.part, data.records)
  }
  const items = Array.from({ length:files.length },(_,i)=>parts.get(i+1)).flat()
  check(hash === await checksum(items.map(item=>JSON.stringify(item))))
  const [header] = items
  check(object(header) && typeof header.created === 'string' && Number.isFinite(Date.parse(header.created)))
  const prefs = preferences(header.prefs)
  const entries = [], drafts = [], images = [], seen = new Set()
  for (let i=1; i<items.length;) {
    const item = items[i++]
    const draft = item?.draftId !== undefined
    const row = metadata(item,draft)
    const key = draft ? 'd:' + row.draftId : 'e:' + row.id
    check(!seen.has(key))
    seen.add(key)
    const photos = []
    while (photos.length < row.photoCount) {
      const image = items[i++]
      if (Number.isInteger(image)) {
        check(image >= 0 && image < images.length)
        photos.push(images[image])
      } else {
        await verifyPhoto(image)
        images.push(image)
        photos.push(image)
      }
    }
    const records = draft ? drafts : entries
    records.push({ row, photos })
  }
  return { created:header.created, prefs, entries, drafts }
}

// Reuse the v0.3.0 copy ID at each step. A later purge retires that ID too.
// Stop at the first non-retired ID, even if its live copy has since been edited.
async function recoveryId(id, retired) {
  while (await retired(id)) id = 'recovered-' + await checksum([id,'recovered'])
  return id
}

// Each insert is idempotent. Retrying after a storage error fills only missing records.
export async function restoreBackup(store, backup, progress, recoverDeleted = false) {
  const counts = { added:0, skipped:0 }
  const remapped = new Map()
  for (const { row, photos } of [...backup.entries,...backup.drafts]) {
    let saved = null
    if (row.draftId) {
      const copy = { ...row }
      if (remapped.has(copy.id)) copy.id = remapped.get(copy.id)
      if (copy.id && !(await store.get(copy.id))) {
        if (await store.isPurged(copy.id)) {
          counts.skipped++
          progress?.(counts)
          continue
        }
        delete copy.id
        delete copy.updated
      }
      if (recoverDeleted) copy.draftId = await recoveryId(copy.draftId,store.isDraftRemoved)
      saved = await store.restoreDraft(copy,photos)
    } else {
      const id = recoverDeleted ? await recoveryId(row.id,store.isPurged) : row.id
      if (id !== row.id) remapped.set(row.id,id)
      const data = id === row.id ? row : { ...row, id, deleted:0 }
      saved = await store.restoreEntry(data,photos)
    }
    if (saved) counts.added++
    else counts.skipped++
    progress?.(counts)
  }
  await store.restorePrefs(backup.prefs)
  return counts
}

async function downloadFile(host, file) {
  if (host) return (await host.files.save(file))?.downloaded
  const link = document.createElement('a')
  const type = file.name.endsWith('.json') ? 'application/json' : 'text/plain'
  link.href = URL.createObjectURL(new Blob([file.text],{type:type+';charset=utf-8'}))
  link.download = file.name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  return true
}

export function splitFiles(files) {
  return files.flatMap(file=>{
    const data = encoder.encode(file.text)
    if (data.length <= maxFile) return [file]
    const decoder = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
    const sections = []
    for (let start=0; start<data.length;) {
      let end = Math.min(data.length,start+maxFile)
      if (end < data.length) {
        // Prefer a paragraph boundary, otherwise back up to a full code point.
        const newline = data.lastIndexOf(10,end-1)
        if (newline > start+maxFile/2) end = newline+1
        else while ((data[end] & 0xc0) === 0x80) end--
      }
      sections.push(decoder.decode(data.subarray(start,end)))
      start = end
    }
    const dot = file.name.lastIndexOf('.')
    const stem = dot > 0 ? file.name.slice(0,dot) : file.name
    const ext = dot > 0 ? file.name.slice(dot+1) : 'txt'
    return sections.map((text,i)=>({ name:partName(stem,ext,i,sections.length), text }))
  })
}

export function openParts({host,files,t,title}) {
  return openBackup({host,t,supplied:splitFiles(files),title:title || t('导出文字','Export text')})
}

export function openBackup({store,host,t,refresh,month='',lang,supplied,title}) {
  if (document.querySelector('.backup-dialog[open]')) return
  const dialog = document.createElement('dialog')
  dialog.className = 'backup-dialog'
  dialog.setAttribute('aria-labelledby','backup-heading')
  document.body.append(dialog)
  const closeLabel = t('关闭','Close')
  dialog.innerHTML = `<div class="section"><h2 id="backup-heading">${esc(title || t('导出与备份','Export & backup'))}</h2>
    <button class="round" data-backup="close" aria-label="${closeLabel}">${icon('close')}</button></div>
    <div class="backup-panel"></div><output role="status" aria-live="polite"></output>`
  const panel = dialog.querySelector('.backup-panel')
  const status = dialog.querySelector('output')
  const button = (action,label,cls='')=>`<button type="button" class="${cls}" data-backup="${action}">${label}</button>`
  const back = () => button('start',t('返回','Back'),'link')
  let files, selected, busy = false
  dialog.addEventListener('close',()=>dialog.remove(),{once:true})
  dialog.addEventListener('cancel',event=>{ if (busy) event.preventDefault() })
  dialog.addEventListener('keydown',event=>event.stopPropagation())
  dialog.showModal()

  function say(message) {
    status.textContent = message
    if (message) status.scrollIntoView({block:'nearest'})
  }
  function screen(html) {
    panel.innerHTML = html
    dialog.scrollTop = 0
    say('')
  }
  async function run(task) {
    if (busy) return
    busy = true
    panel.inert = true
    dialog.setAttribute('aria-busy','true')
    say(t('正在处理…','Working…'))
    try { await task() } catch (error) {
      if (error.code === 'BACKUP_LARGE') return say(t('备份超过 128 个分卷，请改用按月导出文字。','Backup exceeds 128 parts. Use monthly text exports instead.'))
      say(error.code === 'BACKUP_CHANGED'
        ? t('手记有变动，请重新生成备份。','The journal changed. Create a fresh backup.')
        : t('未能完成，请检查存储空间和文件权限。','Check available space and file permissions, then retry.'))
    } finally {
      busy = false
      panel.inert = false
      dialog.removeAttribute('aria-busy')
    }
  }
  async function start() {
    selected = null
    files = null
    const months = [...new Set((await store.list()).filter(e=>!e.deleted).map(e=>e.date.slice(0,7)))]
    screen(`<h3>${t('手记文字','Journal text')}</h3>
      <p>${t('只导出已保存的文字。草稿、图片和最近删除不包含在 TXT 中。','TXT includes saved text only. Photos, drafts and trash stay out.')}</p>
      ${months.length ? `<div class="backup-line"><select id="export-range" aria-label="${t('导出范围','Export range')}">
        <option value="">${t('全部手记','All entries')}</option>${months.map(m=>`<option value="${esc(m)}" ${m===month?'selected':''}>${esc(m)}</option>`).join('')}</select>
        ${button('txt',t('导出 TXT','Export TXT'),'primary')}</div>` : ''}
      <hr><h3>${t('完整备份','Full backup')}</h3>
      <p>${t('包含照片副本、插画、草稿、最近删除和个人设置。文件未加密，请妥善保管。','Includes saved photos, illustrations, drafts, trash and preferences. Keep these unencrypted files private.')}</p>
      <div class="backup-line">${button('json',t('创建备份','Create backup'),'primary')}
        ${button('choose',t('从备份恢复','Restore backup'),'link')}</div>
      <input hidden type="file" multiple accept=".json,application/json" aria-label="${t('选择全部备份文件','Select all backup files')}">
      <p class="backup-note">${t('恢复时一次选中同一组的全部 JSON 文件。先预览再确认。','To restore, select all JSON files from one backup together. You can review them first.')}</p>`)
  }
  async function save(index) {
    const ok = await downloadFile(host,files[index])
    if (!ok) return say(t('已取消，可重新下载。','Cancelled. You can retry.'))
    const target = panel.querySelector(`[data-backup="file-${index}"]`)
    target.dataset.started = 'true'
    target.querySelector('small').textContent = t('已请求下载','Requested')
    const sent = panel.querySelectorAll('[data-started]').length
    say(sent === files.length
      ? t('已请求下载全部文件，请在下载目录确认。','All downloads requested. Check your downloads folder.')
      : t(`已请求下载 ${sent} / ${files.length} 份。`,`Requested ${sent} of ${files.length} files.`))
  }
  async function prepare(txt) {
    if (txt) month = panel.querySelector('select').value
    files = supplied || (txt ? textFiles(await store.list(),month,t) : await backupFiles(store))
    if (!files.length) return say(t('所选月份没有手记。','No entries for this period.'))
    const hint = supplied ? '' : txt ? t('文字已按篇分卷。','Split between entries.') :
      t('恢复时需要同组的全部文件。','Keep all parts together to restore.')
    screen(`${supplied?'':'<h3>'+(txt?t('导出文字','Export text'):t('完整备份','Full backup'))+'</h3>'}
      <p>${files.length===1?t('文件已准备好。','Your file is ready.'):
        t(`共 ${files.length} 份，请逐个下载。`,`Download each of the ${files.length} parts. `)+hint}</p>
      ${files.map((f,i)=>button('file-'+i,`<span>${esc(f.name)}</span><small>${t('下载','Download')}</small>`,'backup-file')).join('')}
      <div class="backup-line">${supplied?'':back()}${button('close',t('完成','Done'),'link')}</div>`)
    if (files.length === 1) await save(0)
  }
  async function preview(input) {
    selected = null
    try { selected = await readBackup(input) } catch (error) {
      return say(error.code === 'MISSING_PARTS'
        ? t('分卷不齐、重复或来自不同备份，请重新选择同组的全部文件。','A part is missing, repeated or from another backup. Select one complete set.')
        : t('这份备份格式有误或已损坏。未修改本地手记。','Invalid or damaged backup. Your journal is unchanged.'))
    }
    const { created, entries, drafts } = selected
    const trash = entries.filter(r=>r.row.deleted).length
    const photos = [...entries,...drafts].reduce((n,r)=>n+r.photos.length,0)
    const date = new Date(created).toLocaleString(lang==='zh'?'zh-CN':'en-US')
    screen(`<h3>${t('恢复前核对','Review backup')}</h3>
      <p>${esc(date)}</p>
      <dl>${[[t('手记','Entries'),entries.length-trash],[t('照片','Photos'),photos],
        [t('草稿','Drafts'),drafts.length],[t('最近删除','Trash'),trash]].map(([label,n])=>`<div><dt>${label}</dt><dd>${n}</dd></div>`).join('')}</dl>
      <p>${t('只补充缺失的手记、草稿和设置。默认跳过永久删除的内容。','Adds missing records and settings only. Permanently deleted items are skipped by default.')}</p>
      <label class="backup-recover"><input id="recover-copies" type="checkbox">
        ${t('将永久删除的手记和已移除的草稿恢复为新副本','Also recover permanently deleted entries and removed drafts as new copies')}</label>
      <div class="backup-line">${back()}${button('restore',t('确认恢复','Restore'),'primary')}</div>`)
  }
  async function restore() {
    const total = selected.entries.length + selected.drafts.length
    let added = 0, success = false
    try {
      const recoverDeleted = panel.querySelector('#recover-copies').checked
      const result = await restoreBackup(store,selected,counts=>{
        added = counts.added
        status.textContent = (added+counts.skipped)+' / '+total
      },recoverDeleted)
      success = true
      screen(`<h3>${t('恢复完成','Restore complete')}</h3>
        <p>${t(`新增 ${added} 条，跳过 ${result.skipped} 条。`,`Added ${added} records. Skipped ${result.skipped}.`)}</p>
        ${button('close',t('完成','Done'),'primary')}`)
    } catch {
      say(t(`已新增 ${added} 条，恢复未完成。请检查存储空间后重试，已恢复的内容不会重复。`,
        `Added ${added} records. Restore stopped. Check available storage and retry. Restored records will be skipped.`))
    }
    if (success || added) await refresh()
  }
  dialog.addEventListener('click',event=>{
    const action = event.target.closest('[data-backup]')?.dataset.backup
    if (!action || busy) return
    if (action === 'close') return dialog.close()
    if (action === 'choose') return panel.querySelector('input').click()
    if (action === 'start') return run(start)
    if (action === 'restore') return run(restore)
    if (action.startsWith('file-')) return run(()=>save(Number(action.slice(5))))
    if (action === 'txt' || action === 'json') return run(()=>prepare(action === 'txt'))
  })
  dialog.addEventListener('change',event=>{
    if (!event.target.files?.length) return
    const input = Array.from(event.target.files)
    event.target.value = ''
    run(()=>preview(input))
  })
  return run(supplied?()=>prepare(false):start)
}
