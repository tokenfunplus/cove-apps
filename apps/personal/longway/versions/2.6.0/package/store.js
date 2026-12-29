const TrailStore = (() => {
  const host = window.cove
  const steps = [
    [
      {
        sql: 'CREATE TABLE journey(id INTEGER PRIMARY KEY, body TEXT NOT NULL, revision INTEGER NOT NULL)',
        params: [],
      },
    ],
  ]
  const key = 'longway-1'
  const context = () => host?.ui?.getContext?.() || {}
  const readonly = () =>
    !!(context().readOnly || (context().phone && (!context().phoneCanEdit || !context().connected)))
  const supports = (name) => host?.supports?.(name)
  // Row 1 is the original save. Negative ids are private inserts for a card.
  // Snapshot each edit into the same atomic transaction as its journey revision.
  let inserts = new Map()
  // Positive rows 2–5 hold one traveler's personal exchanges each. Row 1
  // only needs a presence mask and a revision marker for lost acknowledgements.
  const whispers = new Map()
  let revision = 0,
    queue = Promise.resolve(),
    locked = false,
    local = false
  const read = async () =>
    host
      ? (await host.sql.query('SELECT body,revision FROM journey WHERE id=1'))[0]
      : JSON.parse(localStorage.getItem(key) || 'null')
  async function start() {
    if (host) {
      await host.ready
      if (!context().phone) await host.sql.migrate(steps)
    }
    let row
    try {
      row = await read()
    } catch (err) {
      if (host) throw err
      local = true
    }
    revision = row?.revision || 0
    const s = row ? JSON.parse(row.body) : Journey.fresh(Date.now())
    if (s.v !== 1) throw Error('This trail needs a newer version of Longway.')
    if (host && s.mailStamp) {
      const cards = s.postcards.filter((c) => c.hasInk)
      for (let i = 0; i < cards.length; i += 15) {
        const group = cards.slice(i, i + 15)
        const rows = await host.sql.query(
          'SELECT id,body FROM journey WHERE id IN (' +
            group.map(() => '?').join(',') +
            ') AND (SELECT revision FROM journey WHERE id=1)=?',
          [...group.map((c) => -c.n), revision],
        )
        if (rows.length !== group.length) throw Error('Reopen the journey to load current mail.')
        for (const c of group) {
          const body = rows.find((row) => row.id === -c.n)?.body
          c.ink = JSON.parse(body)
          inserts.set(c.n, body)
          delete c.hasInk
        }
      }
    }
    if (host && s.whisperMask) {
      s.whispers = [[], [], [], []]
      for (let i = 0; i < 4; i++) {
        if (!(s.whisperMask & (1 << i))) continue
        const [line] = await host.sql.query(
          'SELECT id,body FROM journey WHERE id IN (?) AND (SELECT revision FROM journey WHERE id=1)=?',
          [i + 2, revision],
        )
        if (!line || line.id !== i + 2) throw Error('Reopen the journey to load the latest notebook.')
        s.whispers[i] = JSON.parse(line.body)
        whispers.set(i, line.body)
      }
    }
    return { s: Journey.upgrade(s), local, fresh: !row }
  }
  async function write(body, changes) {
    if (local || locked) return
    if (readonly()) {
      locked = true
      throw Error('Saving is unavailable. Open an editable copy to keep this change.')
    }
    try {
      if (changes.length) {
        // transaction() has no change counts. Fail the NOT NULL constraint
        // on a stale revision to roll back the entire batch, including inserts.
        await host.sql.transaction([
          {
            sql: 'INSERT INTO journey(id,body,revision) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET body=CASE WHEN journey.revision=? THEN excluded.body ELSE NULL END,revision=excluded.revision',
            params: [body, revision + 1, revision],
          },
          ...changes,
        ])
      } else if (host) {
        const res = revision
          ? await host.sql.execute(
              'UPDATE journey SET body=?,revision=revision+1 WHERE id=1 AND revision=?',
              [body, revision],
            )
          : await host.sql.execute(
              'INSERT INTO journey(id,body,revision) VALUES(1,?,1) ON CONFLICT(id) DO NOTHING',
              [body],
            )
        if (res.changes !== 1) throw Error('Another page has moved on.')
      } else {
        if (((await read())?.revision || 0) !== revision) throw Error('Another page has moved on.')
        localStorage.setItem(key, JSON.stringify({ revision: revision + 1, body }))
      }
      revision++
    } catch (error) {
      // A lost response can still mean the host committed the save.
      const row = await read().catch(() => null)
      if (row && row.revision === revision + 1 && row.body === body) {
        revision++
        return
      }
      locked = true
      throw Error(
        row && row.revision !== revision
          ? 'Another window saved a newer journey. Reopen to continue there.'
          : 'Could not confirm this save. Export your journal before reopening.',
      )
    }
  }
  function fits(letters) {
    // The SQL query budget applies after Go JSON-encodes the row. Reserve
    // over 100 KiB for the rolling story, arrival and camp logs and indexes.
    const encoded = JSON.stringify(JSON.stringify(letters)).replace(/[<>&\u2028\u2029]/g, '......')
    return new TextEncoder().encode(encoded).length <= 146 * 1024
  }
  function save(s) {
    const changes = []
    let snapshot = s
    if (host && (s.postcards?.length || inserts.size)) {
      const next = new Map()
      const postcards = s.postcards.map((c) => {
        if (!c.ink) return c
        const { ink, ...card } = c
        const text = JSON.stringify(ink)
        next.set(c.n, text)
        if (inserts.get(c.n) !== text)
          changes.push({
            sql: 'INSERT OR REPLACE INTO journey(id,body,revision) VALUES(?,?,1)',
            params: [-c.n, text],
          })
        return { ...card, hasInk: true }
      })
      for (const n of inserts.keys())
        if (!next.has(n)) changes.push({ sql: 'DELETE FROM journey WHERE id=?', params: [-n] })
      if (changes.length) s.mailStamp = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
      inserts = next
      snapshot = { ...s, postcards }
    }
    if (host && s.whispers) {
      let mask = 0
      const prior = changes.length
      s.whispers.forEach((items, i) => {
        if (!items.length) {
          if (whispers.delete(i)) changes.push({ sql: 'DELETE FROM journey WHERE id=?', params: [i + 2] })
          return
        }
        mask |= 1 << i
        const text = JSON.stringify(items)
        if (text === whispers.get(i)) return
        changes.push({
          sql: 'INSERT OR REPLACE INTO journey(id,body,revision) VALUES(?,?,1)',
          params: [i + 2, text],
        })
        whispers.set(i, text)
      })
      snapshot = { ...snapshot, whisperMask: mask }
      delete snapshot.whispers
      if (changes.length !== prior) s.whisperRev = (s.whisperRev || 0) + 1
      snapshot.whisperRev = s.whisperRev
    }
    let body = JSON.stringify(snapshot)
    // The host applies its limit to an encoded SQL row. Very long custom
    // names may repeat across camp notes. Retain all writing and photos.
    if (host && body.length > 42000) {
      const size = () =>
        new TextEncoder().encode(JSON.stringify(body).replace(/[<>&\u2028\u2029]/g, '......')).length
      const reserve = changes.length
        ? new TextEncoder().encode(JSON.stringify(changes).replace(/[<>&\u2028\u2029]/g, '......')).length +
          512
        : 0
      while (size() + reserve > 252 * 1024) {
        const at = s.entries.findLastIndex((e) => e.type !== 'letter')
        if (at < 0) break
        s.entries.splice(at, 1)
        body = JSON.stringify(snapshot)
      }
    }
    queue = queue.then(() => write(body, changes))
    return queue
  }
  function download(name, href) {
    const a = document.createElement('a')
    a.href = href
    a.download = name
    a.click()
  }
  async function exportText(text) {
    if (host) return host.files.save({ name: 'Longway.md', text })
    download('Longway.md', 'data:text/markdown;charset=utf-8,' + encodeURIComponent(text))
  }
  async function exportPhoto(name, dataUrl) {
    if (host) return host.media.export({ name, dataUrl })
    download(name, dataUrl)
  }
  // A Chat selection is reconstructed from authored game data only.
  function memento(w) {
    const name = TrailLanguage.t(Roadside.names[w.id])
    const place = TrailLanguage.region(w.to)
    return {
      label: name + ' · ' + w.item,
      detail: place + ' · ' + Journey.distance(w.m),
      content: [
        'Longway / ' + w.title,
        name + ' · ' + place + ' · ' + w.item,
        w.label,
        w.arrival,
        name + ' — ' + w.reply,
      ].join('\n'),
    }
  }
  function memories(s) {
    if (!s.errands || typeof Errands === 'undefined' || typeof TrailLanguage === 'undefined') return []
    const lang = TrailLanguage.locale().slice(0, 2)
    return s.friends
      .flatMap((_, id) => Errands.history(s, id, lang))
      .sort((a, b) => b.m - a.m)
      .map(memento)
  }
  function pages(s) {
    const L = typeof TrailLanguage === 'undefined' ? null : TrailLanguage
    const items = [
      {
        label: 'The walk so far',
        content:
          Journey.distance(s.meters) +
          ' traveled in Longway. ' +
          s.days +
          (s.days === 1 ? ' day' : ' days') +
          ' together. ' +
          s.count +
          (s.count === 1 ? ' encounter, ' : ' encounters, ') +
          Object.keys(s.bag).length +
          ' kinds of keepsake. Currently at ' +
          Journey.regions[s.current][0] +
          '.',
      },
    ]
    if (L && L.locale() !== 'en-US') {
      items[0] = {
        label: L.t('The walk so far'),
        content: L.t(
          '{0} traveled in Longway. {1} days together. {2} encounters, {3} kinds of keepsake. Currently at {4}.',
          Journey.distance(s.meters),
          s.days,
          s.count,
          Object.keys(s.bag).length,
          L.region(s.current),
        ),
      }
    }
    for (const e of s.entries.filter((e) => e.type === 'story').slice(0, 12)) {
      const t = L?.story(e.id) || TALES.find((t) => t.id === e.id)
      items.push({
        label: t.title,
        detail: L?.region(e.r) || Journey.regions[e.r][0],
        content: t.text + ' ' + t.choices[e.i].label + ' · ' + t.choices[e.i].result,
      })
    }
    items.push(...memories(s))
    return { items }
  }
  return {
    memento,
    memories,
    start,
    fits,
    host,
    context,
    readonly,
    supports,
    save,
    pages,
    exportText,
    exportPhoto,
  }
})()
