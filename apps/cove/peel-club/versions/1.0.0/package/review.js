// Keep a record readable for text-only models, including every line of lettering.
const PeelReview = {
  describe({name, detail, design, lang}, t, label) {
    const text = design.layers.filter(layer => layer.text).map(layer => layer.text)
    return [
      name,
      ...text.map(phrase => t('caption') + ' · ' + phrase),
      detail,
      t('layers') + ' · ' + design.layers.map(l => l.text || label(l.src)).join(' / '),
      t('edge') + ' ' + design.edge + '/1000 · ' + t('stroke') + ' ' + design.line + '/1000',
      'Peel Club · ' + lang
    ].join('\n')
  },
  candidates(records, pageIds) {
    if (!pageIds) return records.slice(0, 12)
    const rows = new Map(records.map(record => [record.id, record]))
    return pageIds.map(id => rows.get(id)).filter(Boolean)
  },
  async open(sdk, fallback) {
    try {
      if (sdk.supports('ui.reviewContext') && (await sdk.ui.reviewContext())?.ok === true) return
    } catch {
      // The same manual review entry works if a grant changes mid-session.
    }
    fallback()
  }
}
