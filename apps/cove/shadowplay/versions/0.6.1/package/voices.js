import { tr } from './language.js'
import { roles, spokenLanguage } from './play.js'

export class Dubbing {
  engine = 'captions'
  language = 'auto'
  state = 'idle'
  token = 0

  constructor(sdk, notice) {
    this.sdk = sdk
    this.notice = notice
  }
  supported(method) {
    return !!this.sdk?.supports?.('speech.' + method)
  }
  engines() {
    const choices = { captions: tr('Captions only') }
    if (this.supported('stop') && this.sdk.ui.getContext().speechPlayback !== undefined) {
      if (this.supported('speak')) choices.device = tr('Device voice')
      if (this.supported('read') && this.sdk.ui.getContext().speechNarrationAvailable)
        choices.managed = tr('Cove voices')
    }
    return choices
  }
  context(ctx) {
    if (this.state === 'idle') return
    if (ctx.speechPlayback === 'playing') {
      this.state = 'playing'
      this.level =
        this.engine === 'managed' && ctx.speechOutputLevelAvailable ? ctx.speechOutputLevel || 0 : null
    }
    if (ctx.speechPlayback === 'preparing') this.state = 'preparing'
    if (ctx.speechPlayback === 'idle' && this.state === 'playing') this.finish()
    if (ctx.speechPlayback === 'failed') this.fallback()
  }
  finish() {
    this.token++
    this.state = 'idle'
    this.level = null
    clearTimeout(this.timer)
  }
  stop() {
    if (this.state === 'idle') return
    this.finish()
    this.sdk.speech.stop().catch(() => {})
  }
  fallback(cancelled = false) {
    this.stop()
    this.engine = 'captions'
    this.notice(
      cancelled
        ? tr('Reading cancelled. Continuing with captions.')
        : tr('Voice unavailable. Continuing with captions. Check Voices for options.'),
    )
  }
  async start(line) {
    if (this.engine === 'captions' || !line.text.trim()) return
    if (!this.engines()[this.engine]) return this.fallback()
    const ctx = this.sdk.ui.getContext()
    const id = ++this.token
    this.state = 'review'
    this.timer = setTimeout(() => {
      if (this.token === id) this.fallback()
    }, 120000)
    const language = this.language === 'auto' ? spokenLanguage(line.text) : this.language
    const role = roles[line.who].toLowerCase().replaceAll(' ', '-')
    if (language === 'ko' && this.engine === 'managed') return this.fallback()
    const options = {
      text: line.text,
      controls: 'app',
      rate: [0.97, 1.07, 0.9, 0.93, 1.02, 0.84, 1.09, 0.92, 0.94, 0.87, 1.03][line.who],
    }
    if (ctx.speechAutoplay && this.supported('setAutoplay')) options.autoplay = true
    try {
      let ok
      if (this.engine === 'managed') {
        options.language = language
        if (ctx.modelRoles?.includes(role)) options.role = role
        if (ctx.speechOutputLevelAvailable) options.visualize = true
        ok = (await this.sdk.speech.read(options)).accepted
      } else {
        options.language = { en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' }[language]
        ok = (await this.sdk.speech.speak(options)).started
      }
      // A late acknowledgement must not revive a cancelled cue.
      if (id !== this.token) return
      if (!ok) return this.fallback(true)
      if (this.state === 'review') this.state = this.engine === 'device' ? 'playing' : 'preparing'
      const current = this.sdk.ui.getContext()
      if (current.speechPlayback !== 'idle') this.context(current)
    } catch {
      if (id === this.token) this.fallback()
    }
  }
}
