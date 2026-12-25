'use strict'

let language = 'en'
const tr = (english, chinese) => language === 'zh' ? chinese : english

const translations = []
for (const [suffix, attribute] of [['', null], ['-title','title'], ['-aria','aria-label'], ['-placeholder','placeholder']]) {
  const key = 'data-zh' + suffix
  for (const node of document.querySelectorAll('[' + key + ']')) {
    const english = attribute ? node.getAttribute(attribute) : node.textContent
    translations.push(() => {
      const value = tr(english, node.getAttribute(key))
      if (attribute) node.setAttribute(attribute, value)
      else node.textContent = value
    })
  }
}

function translate(code) {
  language = code === 'zh' ? 'zh' : 'en'
  document.documentElement.lang = tr('en', 'zh-CN')
  for (const apply of translations) apply()
}

const languageStore = {
  async load() {
    await cove.sql.migrate([[{sql:'CREATE TABLE preferences (id INTEGER PRIMARY KEY, language TEXT NOT NULL)'}]])
    const rows = await cove.sql.query('SELECT language FROM preferences WHERE id=1')
    return rows[0]?.language === 'zh' ? 'zh' : 'en'
  },
  save(code) {
    return cove.sql.execute('INSERT INTO preferences(id, language) VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET language=excluded.language', [code])
  }
}
