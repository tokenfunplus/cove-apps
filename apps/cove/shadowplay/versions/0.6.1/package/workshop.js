import { tr, local } from './language.js'
import { readResponse, storyboard, prompt } from './director.js'
import { transcript } from './play.js'

export function workshop({
  sdk,
  model,
  supports,
  library,
  open,
  close,
  node,
  field,
  select,
  sheet,
  button,
  row,
  say,
  preview,
  notify,
  replace,
  load,
  edit,
  dialog,
}) {
  let pendingRequest = null
  let selection = null
  const deliveries = new Map()
  const clip = document.getElementById('clip')
  function cancel() {
    if (!pendingRequest) return
    pendingRequest = null
    if (supports('ai.cancel')) sdk.ai.cancel().catch(() => {})
  }
  function studio(
    source = transcript(model.play, false),
    name = model.play.title,
    brief = 'adapt',
    web = null,
  ) {
    open(web ? tr('Review web selection') : tr('Director’s table'))
    if (web)
      node(
        'p',
        sheet,
        tr('From ') + web.domain + tr(' · Review the text first. Only your approved script is saved.'),
        'origin',
      )
    const title = field(tr('Working title'), name)
    const area = field(web ? tr('Selected text') : tr('Source material'), source, 36000, 6)
    const local = button(
      row(),
      tr('Build storyboard offline'),
      () => {
        try {
          preview(
            storyboard(area.value, title.value.trim() || tr('Untitled play'), model.line.scene),
            0,
            {
              web,
              back: restore,
            },
          )
        } catch (e) {
          say(e.message)
        }
      },
      true,
    )
    node(
      'p',
      sheet,
      tr(
        'Split sentences into cues and suggest gestures, sets and timing. This keeps your words on this device.',
      ),
      'hint',
    )
    const restore = () => studio(area.value, title.value, task?.value || brief, web)
    const available = supports('ai.generate')
    const onDevice = supports('ai.generateLocal')
    let task
    if (available || onDevice) {
      node('h2', sheet, tr('Adapt with Cove'))
      task = select(
        tr('Direction'),
        {
          adapt: tr('Make a complete play'),
          next: tr('Write the next scene'),
          ending: tr('Try an alternate ending'),
          rehearse: tr('Tighten the dialogue'),
        },
        brief,
      )
      const tone = select(
        tr('Mood'),
        {
          folktale: tr('Gentle folktale'),
          comedy: tr('Physical comedy'),
          mystery: tr('Moonlit mystery'),
          poetry: tr('Quiet and poetic'),
        },
        'folktale',
      )
      const engines = {}
      if (onDevice) engines.local = tr('On this Mac only')
      if (available) engines.default = tr('Configured Cove model')
      const destination = select(tr('Model'), engines, onDevice ? 'local' : 'default')
      const note = node('p', sheet, '', 'hint')
      destination.onchange = () =>
        (note.textContent =
          destination.value === 'local'
            ? tr('Only the text above and direction go to a local model.')
            : tr('Cove may use a remote provider. Only the text above and direction will be submitted.'))
      destination.onchange()
      const actions = row()
      const submit = button(
        actions,
        tr('Generate draft'),
        async () => {
          if (!area.value.trim() || area.value.length > 12000)
            return say(tr('Choose a passage of 1 to 12,000 characters.'))
          const token = {}
          pendingRequest = token
          const controls = [area, task, tone, destination, local, submit, title]
          const lock = (busy) => {
            controls.forEach((c) => (c.disabled = busy))
            stop.hidden = !busy
            submit.textContent = busy ? tr('Writing…') : tr('Generate draft')
          }
          lock(true)
          say(tr('Waiting for Cove. Your play is unchanged.'))
          let answer
          try {
            const message = prompt(task.value, area.value, tone.options[tone.selectedIndex].text)
            answer =
              destination.value === 'local'
                ? await sdk.ai.generateLocal(message)
                : await sdk.ai.generate(message)
          } catch {
            if (pendingRequest === token)
              say(
                tr('No draft returned. Check the model and permission, or build a storyboard offline.'),
              )
          } finally {
            if (pendingRequest === token) lock(false)
          }
          if (pendingRequest !== token) return
          pendingRequest = null
          if (typeof answer !== 'string' || !answer.trim())
            return say(tr('No draft returned. Use the offline storyboard or try another model.'))
          try {
            const play = readResponse(answer, title.value.trim() || tr('New play'), model.line.scene)
            preview(play, 0, { web, back: restore, generated: true })
          } catch {
            say(tr('Cove returned unstructured text. Edit it below, then build a storyboard offline.'))
            if (answer.length <= 36000) {
              const result = field(tr('Unformatted draft'), answer, 36000, 5)
              button(row(), tr('Stage edited draft'), () => {
                try {
                  preview(
                    storyboard(result.value, title.value.trim() || tr('New play'), model.line.scene),
                    0,
                    { web, back: restore, generated: true },
                  )
                } catch (e) {
                  say(e.message)
                }
              })
            }
          }
        },
        true,
      )
      const stop = button(actions, tr('Cancel writing'), () => {
        cancel()
        ;[area, task, tone, destination, local, submit, title].forEach((c) => (c.disabled = false))
        stop.hidden = true
        submit.textContent = tr('Generate draft')
        say(tr('Cancelled. No script was changed.'))
      })
      stop.hidden = true
    } else
      node(
        'p',
        sheet,
        tr('AI is unavailable here. You can build and edit the whole storyboard offline.'),
      )
    button(row(), tr('Cancel'), close)
  }

  function retryReceipt(entry) {
    open(tr('Already saved'))
    node(
      'p',
      sheet,
      tr('The reviewed play was saved once. Reconfirm delivery to Ask Cove without importing it again.'),
    )
    button(row(), tr('Confirm receipt'), () => acknowledge(entry), true)
  }
  function review(entry) {
    if (entry.saved) return retryReceipt(entry)
    const web = entry.input
    studio(web.text, tr('Web adaptation'), 'adapt', web)
  }
  clip.onclick = () => {
    if (selection) review(selection)
  }
  function show(entry) {
    selection = entry
    clip.hidden = false
    clip.textContent = entry.saved ? tr('Confirm web receipt') : tr('Review web selection')
    if (!model.dirty && !dialog.open && !model.running) review(entry)
  }
  async function acknowledge(entry) {
    if (entry.waiting) return
    entry.waiting = true
    try {
      const response = await sdk.ui.acceptBrowserSelection(entry.input.id)
      if (!response?.ok) throw Error()
      entry.acknowledged = true
      if (selection === entry) {
        clip.hidden = true
        selection = null
        if ($('heading').textContent === tr('Already saved')) close()
      }
      entry.input = { id: entry.input.id }
    } catch {
      if (!selection || selection === entry) {
        selection = entry
        clip.hidden = false
        clip.textContent = tr('Confirm web receipt')
      }
      notify(tr('Script saved. Retry the Ask Cove receipt.'))
    } finally {
      entry.waiting = false
    }
  }
  function $(id) {
    return document.getElementById(id)
  }
  async function browser(ctx) {
    const web = ctx.browserSelection
    if (
      ctx.surface !== 'panel' ||
      web?.format !== 'cove.browser-selection/1' ||
      !supports('ui.acceptBrowserSelection')
    )
      return
    if (
      typeof web.id !== 'string' ||
      !web.id ||
      web.id.length > 128 ||
      typeof web.text !== 'string' ||
      !web.text.trim() ||
      web.text.length > 12000
    )
      return
    const existing = deliveries.get(web.id)
    if (existing) return
    const entry = {
      input: {
        id: web.id,
        text: web.text,
        domain: typeof web.domain === 'string' ? web.domain.slice(0, 255) : 'browser',
      },
    }
    deliveries.set(web.id, entry)
    try {
      if (await library.received(web.id)) {
        entry.saved = true
        await acknowledge(entry)
      } else show(entry)
    } catch {
      deliveries.delete(web.id)
      notify(tr('Could not check this delivery. Reopen the selection to retry.'))
    }
  }
  async function collect(web, play, button) {
    const entry = deliveries.get(web.id)
    if (!entry || entry.saving) return
    if (entry.saved) return retryReceipt(entry)
    entry.saving = true
    button.disabled = true
    try {
      const record = await library.collect(web.id, play)
      entry.saved = true
      if (button.isConnected) {
        open(tr('Saved in Library'))
        $('folio-title').textContent = play.title
        $('folio-state').textContent = tr('From Ask Cove · Saved locally')
        $('plate-extra').replaceChildren()
        node('p', sheet, tr('The reviewed script is in your library. Your current play is unchanged.'))
        if (record) buttonForSaved(record)
      }
      await acknowledge(entry)
    } catch {
      if (button.isConnected) say(tr('Could not confirm the save. Check access and retry.'))
    } finally {
      entry.saving = false
      button.disabled = false
    }
  }
  function buttonForSaved(record) {
    const actions = row()
    button(actions, tr('Keep editing'), close)
    button(
      actions,
      tr('Open saved play'),
      () =>
        replace(() => {
          load(record)
          edit(true)
          close()
        }),
      true,
    )
  }
  return {
    translate: () => {
      if (selection)
        clip.textContent = selection.saved ? tr('Confirm web receipt') : tr('Review web selection')
    },
    studio,
    cancel,
    browser,
    collect,
  }
}
