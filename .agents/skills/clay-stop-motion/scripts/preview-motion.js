#!/usr/bin/env node
// Build a portable, offline exposure viewer. No packages or local server needed.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const {spawnSync} = require('node:child_process')
function build(args) {
  if (args.length !== 2) throw Error('Usage: node preview-motion.js sheet.json new-preview.html')
  const source = fs.realpathSync(args[0]), out = path.resolve(args[1])
  if (!/\.html?$/i.test(out)) throw Error('Use an .html output path')
  const check = spawnSync(process.env.PYTHON || 'python3',
    [path.join(__dirname, 'check-frames.py'), source], {encoding:'utf8'})
  if (check.error) throw check.error
  if (check.status !== 0) throw Error(check.stderr.trim() || 'Frame check failed')
  const report = JSON.parse(check.stdout)
  for (const message of report.warnings) console.warn(message)
  const data = JSON.parse(fs.readFileSync(source,'utf8'))
  const pictures = [], indexes = new Map()
  for (const p of data.poses) {
    if (!indexes.has(p.src)) {
      const file = fs.realpathSync(path.resolve(path.dirname(source), p.src))
      const ext = path.extname(file).slice(1).toLowerCase()
      const base64 = fs.readFileSync(file).toString('base64')
      indexes.set(p.src,pictures.length)
      pictures.push('data:image/' + ext + ';base64,' + base64)
    }
  }
  const sheet = {
    title:data.title || path.basename(source, '.json'), description:data.description || '',
    width:report.width, height:report.height, fps:report.fps, ticks:report.ticks, pictures,
    poses:data.poses.map(p=>({image:indexes.get(p.src), hold:p.hold, label:p.label,
      caption:p.caption, contact:p.contact}))
  }
  const player = fs.readFileSync(path.join(__dirname,'../assets/pose-player.js'),'utf8')
  const template = fs.readFileSync(path.join(__dirname,'../assets/viewer.html'),'utf8')
  const html = template.replace('/*PLAYER*/',()=>player)
    .replace('/*SHEET*/',()=>JSON.stringify(sheet).replaceAll('<','\\u003c'))
  fs.writeFileSync(out,html,{encoding:'utf8',flag:'wx'})
  console.log(out)
}
try { build(process.argv.slice(2)) }
catch (err) { console.error(err.message); process.exitCode=1 }
