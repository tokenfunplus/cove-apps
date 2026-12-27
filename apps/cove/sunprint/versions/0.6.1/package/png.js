// A canvas usually labels PNG files at screen density. Set physical dimensions
// after IHDR so a print dialog can offer actual size without resampling.
export function printDensity(bytes, dpi) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint32(0)!==0x89504e47 || view.getUint32(12)!==0x49484452) throw Error("PNG expected")
  const physical = new Uint8Array(21)
  const chunk = new DataView(physical.buffer)
  const ppm = Math.round(dpi/.0254)
  chunk.setUint32(0,9)
  chunk.setUint32(4,0x70485973)
  chunk.setUint32(8,ppm)
  chunk.setUint32(12,ppm)
  chunk.setUint8(16,1)
  let crc = 0xffffffff
  for(const byte of physical.subarray(4,17)) {
    crc ^= byte
    for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  chunk.setUint32(17,~crc)
  const parts=[bytes.subarray(0,33),physical]
  let last=33
  for(let i=33;i+12<=bytes.length;) {
    const type=view.getUint32(i+4)
    if(type===0x49444154)break
    const end=i+12+view.getUint32(i)
    if(type===0x70485973){
      parts.push(bytes.subarray(last,i))
      last=end
    }
    i=end
  }
  parts.push(bytes.subarray(last))
  return new Blob(parts,{type:"image/png"})
}
export async function printPNG(canvas,format) {
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"))
  if(!blob)throw Error("No PNG data")
  const data=printDensity(new Uint8Array(await blob.arrayBuffer()),format.dpi)
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(Error("Could not encode print"))
    reader.readAsDataURL(data)
  })
}
