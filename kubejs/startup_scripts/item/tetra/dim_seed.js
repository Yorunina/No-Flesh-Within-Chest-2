// priority: 500
StartupEvents.registry('item', event => {
    event.create('kubejs:dim_seed', 'TetraJS:BaseModularItem')
        .tjs$isCanHone(false)
        .tjs$addMajorSlot('dim_seed/embryo', -18, -18, true)
        .tjs$addMajorSlot('dim_seed/imprint', 18, -18, false)
        .tjs$addMajorSlot('dim_seed/substrate', -18, 18, false)
        .tjs$addMajorSlot('dim_seed/factor', 18, 18, false)
})

/** @type {Record<string, string>} */
const DimSeedVariants = { embryo: 'flat', imprint: 'single', substrate: 'layered', factor: 'environment' }
const DimSeedHeights = [4, 8, 16, 32, 64]
/** @type {Record<string, Record<string, (number|string)[]>>} */
const DimSeedChoices = {
    embryo: {
        layers: [4, 5], height1: [1, 2, 4, 8, 16], height2: DimSeedHeights,
        height3: [8, 16, 32, 64, 128], height4: DimSeedHeights, height5: DimSeedHeights
    },
    imprint: { biome: ['minecraft:plains', 'minecraft:desert', 'minecraft:forest', 'minecraft:cherry_grove', 'minecraft:mushroom_fields'] },
    substrate: { surface: [], block1: [], block2: [], block3: [], block4: [], block5: [] },
    factor: { mavity: [0.1, 0.4, 1.5, 2], time_scale: [0.5, 2], color: [16711680, 16766720] }
}

/** @param {Internal.ItemStack} stack */
function ReadDimSeed(stack) {
    var tag = stack.nbt
    if (!tag || String(stack.getId()) !== 'kubejs:dim_seed' || !TetraJSUtils.isModularItem(stack.getItem())) throw new Error('Missing seed')
    /** @type {Record<string, string|number>} */
    var result = {}
    Object.keys(DimSeedVariants).forEach(name => {
        var slot = 'dim_seed/' + name
        if (name !== 'embryo' && !tag.contains(slot) && !tag.contains(slot + '_material')) return
        if (String(tag.getString(slot)) !== slot || String(tag.getString(slot + '_material')) !== 'seed/' + DimSeedVariants[name]) {
            throw new Error('Invalid module: ' + name)
        }
    })
    var blocks = tag.getCompound('dim_seed_blocks')
    tag.getAllKeys().forEach(raw => {
        var key = String(raw)
        if (!key.startsWith('dim_seed/')) return
        var pair = key.substring(9).split(':seed_')
        var choices = DimSeedChoices[pair.length === 1 ? pair[0].replace(/_material$/, '') : pair[0]]
        if (!choices || pair.length > 2) throw new Error('Invalid slot: ' + key)
        if (pair.length === 1) return
        var field = pair[1]
        var level = tag.getInt(key)
        var values = choices[field]
        if (!tag.contains('dim_seed/' + pair[0]) || !Array.isArray(values) || !tag.contains(key, 3) || level < 1) {
            throw new Error('Invalid improvement: ' + key)
        }
        var value = pair[0] === 'substrate' && level === 1 ? String(blocks.getString(field)) : values[level - 1]
        if (!value) throw new Error('Invalid value: ' + key)
        result[field] = value
    })
    blocks.getAllKeys().forEach(key => {
        if (!DimSeedChoices.substrate[key] || !result[key]) throw new Error('Orphan block: ' + key)
    })
    return result
}

Object.assign(global, { readDimSeed: ReadDimSeed })

TetraCustomCraftingEffect.register('dim_seed', ctx => {
    var stack = ctx.upgradedStack()
    if (String(stack.getId()) !== 'kubejs:dim_seed') return
    var tag = stack.getOrCreateTag()
    var key = String(ctx.schematic().getKey())
    var slot = String(ctx.slot())
    if (key === 'remove' || key === 'dim_seed/substrate') {
        if (slot === 'dim_seed/substrate') tag.remove('dim_seed_blocks')
        return
    }
    var field = key === 'dim_seed/retract1' ? 'layers' : key.substring(9)
    var input = String(ctx.preMaterials()[0].getId())
    var blocks = tag.getCompound('dim_seed_blocks')
    if (input === 'minecraft:paper') {
        tag.remove(slot + ':seed_' + field)
        if (slot !== 'dim_seed/substrate') return
        blocks.remove(field)
    } else if (slot === 'dim_seed/substrate') {
        blocks.putString(field, input)
    } else return
    if (blocks.isEmpty()) tag.remove('dim_seed_blocks')
    else tag.put('dim_seed_blocks', /** @type {any} */ (blocks))
})
