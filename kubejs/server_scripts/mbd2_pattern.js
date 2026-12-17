// priority: 800
function mbd2Pattern(layers, keys) {
  let origin = null
  let blocks = []
  layers.forEach((layer, y) => layer.forEach((row, z) => {
    for (let x = 0; x < row.length; ++x) {
      let c = row.charAt(x)
      if (c == 'm') {
        if (origin) throw new Error('Multiple controllers')
        origin = {x: x, y: y, z: z}
      } else if (c != ' ') {
        if (!keys[c]) throw new Error('Unknown structure key: ' + c)
        blocks.push({x: x, y: y, z: z, block: keys[c]})
      }
    }
  }))
  if (!origin || blocks.length == 0) throw new Error('Expected one controller and its parts')
  return blocks.map(p => ({x: origin.x - p.x, y: p.y - origin.y, z: origin.z - p.z, block: p.block}))
}
