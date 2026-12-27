import {t} from "./language.js"
// Only the selected text and source domain can reach the review form.
// Never follow the optional URL, render markup or forward instructions.
export function reviewedClip(ctx) {
  const input=ctx.browserSelection
  if(ctx.surface!=="panel" || input?.format!=="cove.browser-selection/1") return null
  if(typeof input.id!=="string" || !/^[a-z0-9_-]{1,96}$/i.test(input.id)) return null
  if(typeof input.text!=="string" || input.text.length>12000 || !input.text.trim()) return null
  const domain=typeof input.domain==="string" && /^[a-z0-9.:-]{1,254}$/i.test(input.domain)?input.domain:""
  return {text:input.text,delivery:input.id,domain,source:true}
}

export class Clippings {
  constructor({sql,supports,ack,queue,retry}) {
    Object.assign(this,{sql,supports,ack,queue,retry})
    this.state=new Map()
    this.failed=new Set()
  }
  async receive(ctx) {
    const clip=reviewedClip(ctx)
    if(!clip || !this.supports("ui.acceptBrowserSelection")) return
    const id=clip.delivery
    if(this.state.has(id)) return
    this.state.set(id,"checking")
    try {
      const rows=await this.sql.query("SELECT outcome FROM deliveries WHERE id=?",[id])
      if(rows.length) {
        await this.finish(id)
      } else {
        this.state.set(id,"reviewing")
        this.queue(clip)
      }
    } catch {
      this.state.delete(id)
      this.retry(t("Could not check the delivery. Reopen the selection to retry.","暂时无法核对交付记录，请重新打开选文以重试。"))
    }
  }
  // Only called after the SQL transaction including its receipt has committed.
  async finish(id) {
    if(["acknowledging","done"].includes(this.state.get(id))) return
    this.state.set(id,"acknowledging")
    try {
      if(!this.supports("ui.acceptBrowserSelection") || !(await this.ack(id))?.ok) throw Error("receipt")
      this.state.set(id,"done")
      this.failed.delete(id)
      this.retry("")
    } catch {
      this.state.set(id,"unconfirmed")
      this.failed.add(id)
      this.retry(t("Handled locally. The browser receipt is still pending.","已在本机处理，等待浏览器回执。"))
    }
  }
}
