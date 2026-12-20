// Offline build only. Requires a C++17 compiler, Node and sharp.
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { execFileSync } = require('node:child_process')
const sharp = require('sharp')

async function build() {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'galaxy-'))
  const generator = path.join(cwd, 'galaxy')
  try {
    execFileSync(process.env.CXX || 'c++', [
      '-O3', '-ffast-math', '-std=c++17', '-pthread',
      path.join(__dirname, 'galaxy-field.cpp'), '-o', generator
    ])
    execFileSync(generator, [], { cwd })
    let output = ''
    for (const name of ['gas', 'details']) {
      const data = fs.readFileSync(path.join(cwd, name+'.raw'))
      const width = Math.sqrt(data.length / 3)
      const plane = sharp(data, {raw:{width, height:width, channels:3}})
      if (name === 'details') plane.resize(1024)
      const bytes = await plane.webp({quality:name === 'gas' ? 94 : 85, effort:3}).toBuffer()
      output += 'export const ' + name + '="data:image/webp;base64,' + bytes.toString('base64') + '";\n'
    }
    fs.writeFileSync(path.join(__dirname, '../src/galaxy-field.js'), output)
  } finally {
    fs.rmSync(cwd, {recursive:true, force:true})
  }
}
build().catch(error => {
  console.error(error)
  process.exitCode = 1
})
