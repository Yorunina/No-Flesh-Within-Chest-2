// priority: 500
StartupEvents.registry('item', event => {
    var seed = event.create('kubejs:dim_seed', 'TetraJS:BaseModularItem')
        .tjs$isCanHone(false)
        .tjs$addMajorSlot('dim_seed/embryo', -14, 0, true)
        .tjs$addMajorSlot('dim_seed/imprint', 4, 0, false)
        .tjs$addMajorSlot('dim_seed/substrate', -14, 18, false)
        .tjs$addMajorSlot('dim_seed/factor', 4, 18, false)
    // 旧版 Tetra JS 仍可注册全部槽位，仅缺少无模块时的图标和名称兜底。
    var display = /** @type {{ tjs$emptyModel?: (model: string) => void }} */ (seed)
    if (display.tjs$emptyModel) display.tjs$emptyModel('kubejs:item/dim_seed_empty')
})

/** @type {Record<string, string>} */
const DimSeedVariants = { imprint: 'single', substrate: 'layered', factor: 'environment' }
const DimSeedCores = ['flat', 'continent', 'islands']
const DimSeedIslandTweaks = ['island_scale', 'island_density', 'island_thickness', 'island_spread']
const DimSeedOreLimits = [12, 16, 20, 24, 28, 32]
/** @type {Record<string, {slot: string, steps: number, base: number}>} */
const DimSeedTweaks = {
    attempts: { slot: 'substrate', steps: 12, base: 8 },
    size: { slot: 'substrate', steps: 12, base: 8 },
    sea_level: { slot: 'embryo', steps: 16, base: 64 },
    height1: { slot: 'embryo', steps: 8, base: 1 },
    height2: { slot: 'embryo', steps: 16, base: 1 },
    height3: { slot: 'embryo', steps: 16, base: 1 },
    height4: { slot: 'embryo', steps: 16, base: 1 },
    height5: { slot: 'embryo', steps: 16, base: 1 },
    mavity: { slot: 'factor', steps: 10, base: 1 },
    time_scale: { slot: 'factor', steps: 10, base: 1 }
}
const DimSeedHeights = [4, 8, 16, 32, 64]
// 与 biome 图纸的 seed_biome 等级一一对应。
const DimSeedBiomeItems = ['minecraft:wheat', 'minecraft:cactus', 'minecraft:oak_sapling', 'minecraft:cherry_sapling', 'minecraft:red_mushroom']
/** @type {Record<string, Record<string, (number|string)[]>>} */
const DimSeedCommonChoices = {
    imprint: { biome: ['minecraft:plains', 'minecraft:desert', 'minecraft:forest', 'minecraft:cherry_grove', 'minecraft:mushroom_fields'], biome_photo: [1], structures: [1], density: [1, 2] },
    substrate: { surface: [] },
    factor: { mavity: [0.1, 0.4, 1.5, 2], time_scale: [0.5, 2], color: [16711680, 16766720] }
}
/** @type {Record<string, Record<string, (number|string)[]>>} */
const DimSeedFlatChoices = {
    embryo: {
        layers: [4, 5], height1: [1, 2, 4, 8, 16], height2: DimSeedHeights,
        height3: [8, 16, 32, 64, 128], height4: DimSeedHeights, height5: DimSeedHeights
    },
    substrate: { block1: [], block2: [], block3: [], block4: [], block5: [] }
}
/** @type {Record<string, Record<string, (number|string)[]>>} */
const DimSeedTerrainChoices = {
    imprint: { dungeons: [1] },
    substrate: { body: [], ore: [], natural_ores: [1], attempts: DimSeedOreLimits, size: DimSeedOreLimits }
}
const DimSeedSeaLevel = [32, 96]
/** @type {Record<string, string>} */
const DimSeedLegacyStructures = {
    village: 'minecraft:village_plains', coliseum: 'dungeons_arise:coliseum', mansion: 'minecraft:mansion'
}
const DimSeedStructureFields = Object.keys(DimSeedLegacyStructures)
DimSeedStructureFields.forEach(field => DimSeedCommonChoices.imprint[field] = [1])
const DimSeedStringTag = Java.loadClass('net.minecraft.nbt.StringTag')
let DimSeedSites = new $CompoundTag()
let DimSeedBiomes = new $CompoundTag()
const DimSeedBlockItem = Java.loadClass('net.minecraft.world.item.BlockItem')
const DimSeedBlockRegistry = Java.loadClass('net.minecraftforge.registries.ForgeRegistries').BLOCKS

/** @param {Internal.ItemStack} stack */
function ReadDimSeedCore(stack) {
    if (!stack || String(stack.getId()) !== 'kubejs:dim_seed' || !TetraJSUtils.isModularItem(stack.getItem())) throw new Error('Missing seed')
    var tag = stack.nbt
    if (!tag || String(tag.getString('dim_seed/embryo')) !== 'dim_seed/embryo') throw new Error('Missing seed embryo')
    var variant = String(tag.getString('dim_seed/embryo_material'))
    var core = variant.substring(5)
    if (!variant.startsWith('seed/') || DimSeedCores.indexOf(core) < 0) throw new Error('Invalid module: embryo')
    return core
}

/** @param {Internal.ItemStack} stack */
function ReadDimSeed(stack) {
    var core = ReadDimSeedCore(stack)
    var tag = stack.getOrCreateTag()
    var terrain = core === 'flat' ? DimSeedFlatChoices : DimSeedTerrainChoices
    /** @type {Record<string, string|number|string[]>} */
    var result = {}
    var composite = String(tag.getString('dim_seed/imprint_material')) === 'seed/composite'
    if (composite && core === 'flat') throw new Error('Composite imprint requires terrain')
    Object.keys(DimSeedVariants).forEach(name => {
        var slot = 'dim_seed/' + name
        if (!tag.contains(slot) && !tag.contains(slot + '_material')) return
        var variant = name === 'imprint' && composite ? 'composite' : DimSeedVariants[name]
        if (String(tag.getString(slot)) !== slot || String(tag.getString(slot + '_material')) !== 'seed/' + variant) {
            throw new Error('Invalid module: ' + name)
        }
    })
    if (tag.contains('dim_seed_blocks') && !tag.contains('dim_seed_blocks', 10)) throw new Error('Invalid seed blocks')
    var blocks = tag.getCompound('dim_seed_blocks')
    /** @type {Record<string, number>} */
    var tweaks = {}
    tag.getAllKeys().forEach(raw => {
        var key = String(raw)
        if (!key.startsWith('dim_seed/')) return
        var pair = key.substring(9).split(':seed_')
        var name = pair[0]
        var field = pair[1]
        if (name.endsWith('_tweak')) {
            if (pair.length !== 2 || !tag.contains(key, 3)) throw new Error('Invalid tweak: ' + key)
            var step = tag.getInt(key)
            if (field === 'biome_scale') {
                if (!composite || name !== 'imprint_tweak' || Math.abs(step) > 4) throw new Error('Invalid tweak: ' + key)
                result.biome_scale = step
                return
            }
            if (DimSeedIslandTweaks.indexOf(field) >= 0) {
                if (core !== 'islands' || name !== 'embryo_tweak' || Math.abs(step) > 4) throw new Error('Invalid tweak: ' + key)
                result[field] = step
                return
            }
            var tweak = DimSeedTweaks[field]
            if (!tweak || name !== tweak.slot + '_tweak' || Math.abs(step) > tweak.steps) throw new Error('Invalid tweak: ' + key)
            tweaks[field] = step
            return
        }
        var module = pair.length === 1 ? name.replace(/_material$/, '') : name
        if ((module !== 'embryo' && !Object.prototype.hasOwnProperty.call(DimSeedVariants, module)) || pair.length > 2) throw new Error('Invalid slot: ' + key)
        if (pair.length === 1) return
        var level = tag.getInt(key)
        var values = core === 'continent' && name === 'embryo' && field === 'sea_level' ? DimSeedSeaLevel
            : (DimSeedCommonChoices[name] || {})[field] || (terrain[name] || {})[field]
        if (!tag.contains('dim_seed/' + name) || !Array.isArray(values) || !tag.contains(key, 3) || level < 1) {
            throw new Error('Invalid improvement: ' + key)
        }
        var value = values[level - 1]
        if (values.length === 0 && level === 1) {
            value = String(blocks.getString(field))
            if (!/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(value)) throw new Error('Invalid block: ' + field)
        }
        if (!value) throw new Error('Invalid value: ' + key)
        result[field] = value
    })
    blocks.getAllKeys().forEach(raw => {
        var key = String(raw)
        var values = DimSeedCommonChoices.substrate[key] || terrain.substrate[key]
        if (!Array.isArray(values) || values.length !== 0 || !result[key]) throw new Error('Orphan block: ' + key)
    })
    if (!result.ore && (result.attempts || result.size)) throw new Error('Missing ore sample')
    if (composite) {
        if (result.biome || tag.contains('dim_seed_biome')) throw new Error('Unexpected single biome')
        // getList(key, 8) 会把错误元素类型也读成空列表，先检查原始标签。
        if (tag.contains('dim_seed_biomes') && !tag.contains('dim_seed_biomes', 9)) throw new Error('Invalid biome list')
        var list = /** @type {Internal.ListTag} */ (/** @type {unknown} */ (tag.get('dim_seed_biomes')))
        var count = list ? list.size() : 0
        if (!!count !== !!result.biome_photo || (count && list.getElementType() !== 8)) throw new Error('Invalid biome imprint')
        /** @type {string[]} */
        var biomes = []
        for (var b = 0; b < count; b++) {
            var entry = String(list.getString(b))
            if (!DimSeedBiomes.getBoolean(entry) || biomes.indexOf(entry) >= 0) throw new Error('Invalid biome: ' + entry)
            biomes.push(entry)
        }
        if (biomes.length) result.biomes = biomes
        delete result.biome_photo
    } else if (tag.contains('dim_seed_biomes')) {
        throw new Error('Unexpected composite biomes')
    } else if (result.biome_photo || tag.contains('dim_seed_biome')) {
        var biome = String(tag.getString('dim_seed_biome'))
        if (!result.biome_photo || result.biome || !tag.contains('dim_seed_biome', 8) || !DimSeedBiomes.getBoolean(biome)) {
            throw new Error('Invalid biome imprint')
        }
        result.biome = biome
        delete result.biome_photo
    }
    var structures = DimSeedStructureFields.filter(field => result[field]).map(field => DimSeedLegacyStructures[field])
    DimSeedStructureFields.forEach(field => delete result[field])
    if (result.structures || tag.contains('dim_seed_structures')) {
        var records = tag.getList('dim_seed_structures', 8)
        if (!result.structures || !records.size()) throw new Error('Invalid structure imprint')
        for (var i = 0; i < records.size(); i++) {
            var id = String(records.getString(i))
            if (!DimSeedSites.contains(id) || structures.indexOf(id) >= 0) throw new Error('Invalid structure: ' + id)
            structures.push(id)
        }
    }
    if (structures.length) result.structures = structures
    else if (result.density) throw new Error('Missing structure')
    Object.keys(tweaks).forEach(field => {
        var limit = result[field]
        if (typeof limit !== 'number') throw new Error('Missing improvement: ' + field)
        var spec = DimSeedTweaks[field]
        var fraction = (tweaks[field] + spec.steps) / (2 * spec.steps)
        var value = Math.min(limit, spec.base) + Math.abs(limit - spec.base) * fraction
        result[field] = spec.slot === 'factor' ? Math.round(value * 1000) / 1000 : Math.round(value)
    })
    return result
}

/** @param {Internal.ItemStack} item */
function DimSeedPhotoData(item) {
    if (!item || !item.nbt) return null
    var id = String(item.getId())
    if (id !== 'exposure:photograph' && id !== 'exposure:aged_photograph') return null
    return item.nbt.getCompound('photograph_frame').getCompound('extra_data')
}

/** @param {Internal.ItemStack} item */
function ReadDimSeedPhotoBiome(item) {
    var data = DimSeedPhotoData(item)
    if (!data || !data.contains('biome', 8)) return ''
    var id = String(data.getString('biome'))
    return DimSeedBiomes.getBoolean(id) ? id : ''
}

/** @param {Internal.ItemStack} item */
function ReadDimSeedPhoto(item) {
    var data = DimSeedPhotoData(item)
    if (!data) return []
    var records = data.getList('structures', 8)
    /** @type {string[]} */
    var ids = []
    for (var i = 0; i < records.size(); i++) {
        var id = String(records.getString(i))
        if (DimSeedSites.contains(id) && ids.indexOf(id) < 0) ids.push(id)
    }
    return ids
}

Object.assign(global, {
    readDimSeed: ReadDimSeed, dimSeedCore: ReadDimSeedCore,
    readDimSeedPhoto: ReadDimSeedPhoto, readDimSeedPhotoBiome: ReadDimSeedPhotoBiome,
    getDimSeedBiomes: () => DimSeedBiomes,
    setDimSeedBiomes: /** @param {Internal.CompoundTag} biomes */ biomes => DimSeedBiomes = biomes,
    getDimSeedSites: () => DimSeedSites,
    setDimSeedSites: /** @param {Internal.CompoundTag} sites */ sites => DimSeedSites = sites
})

const DimSeedRequirement = /** @type {any} */ (TetraCustomRequirement)
// 图纸条件控制工作台可见性；实际扣料前也要检查种胚、印记及已有样本。
/** @param {string} key @param {Internal.ItemStack} stack @param {Internal.ItemStack} input */
function AcceptDimSeedMaterial(key, stack, input) {
    if (!stack || String(stack.getId()) !== 'kubejs:dim_seed') return false
    var tag = stack.nbt
    // 层状图纸也负责从空白种子安装第一枚种胚。
    if (key === 'embryo' && (!tag || !tag.contains('dim_seed/embryo'))) {
        return !tag || (!tag.contains('dim_seed/imprint') && !tag.contains('dim_seed/imprint_material'))
    }
    var values = ReadDimSeed(stack)
    var flat = String(tag.getString('dim_seed/embryo_material')) === 'seed/flat'
    var variant = String(tag.getString('dim_seed/imprint_material'))
    var composite = variant === 'seed/composite'
    if (key === 'embryo') return !flat && !composite
    if (key === 'imprint') return variant !== 'seed/single'
    if (key === 'composite') return !flat && !composite
    if (!variant) return false

    var id = String(input.getId())
    var clear = id === 'minecraft:paper'
    if (key === 'dungeons') return !flat && (clear ? !!values.dungeons : !values.dungeons)
    if (key === 'density') {
        if (!values.structures) return false
        return clear ? !!values.density : values.density !== (id === 'minecraft:brick' ? 1 : 2)
    }
    if (key === 'structures') {
        var ids = /** @type {string[]} */ (values.structures || [])
        return clear ? ids.length > 0 : ReadDimSeedPhoto(input).some(site => ids.indexOf(site) < 0)
    }
    if (composite) {
        var biomes = /** @type {string[]} */ (values.biomes || [])
        if (clear) return biomes.length > 0
        var entry = ReadDimSeedPhotoBiome(input)
        return !!entry && biomes.indexOf(entry) < 0
    }
    if (clear) return !!values.biome
    var index = DimSeedBiomeItems.indexOf(id)
    var biome = index < 0 ? ReadDimSeedPhotoBiome(input) : DimSeedCommonChoices.imprint.biome[index]
    return !!biome && biome !== values.biome
}

;['embryo', 'imprint', 'composite', 'biome', 'structures', 'density', 'dungeons'].forEach(key => {
    DimSeedRequirement.registerMaterial('dim_seed/' + key, /** @param {Internal.ItemStack} stack @param {Internal.ItemStack} input */ (stack, input) => {
        try {
            return AcceptDimSeedMaterial(key, stack, input)
        } catch (error) {
            return false
        }
    })
})

/** @param {Internal.CompoundTag} tag @param {string} slot @param {string} field */
function ClearDimSeedChoice(tag, slot, field) {
    tag.remove(slot + ':seed_' + field)
    tag.remove(slot + '_tweak:seed_' + field)
}

/** @param {Internal.CompoundTag} tag @param {Internal.CompoundTag} blocks @param {string} core */
function ClearDimSeedIncompatibleChoices(tag, blocks, core) {
    var incompatible = core === 'flat' ? DimSeedTerrainChoices : DimSeedFlatChoices
    Object.keys(incompatible).forEach(slot => {
        Object.keys(incompatible[slot]).forEach(field => {
            ClearDimSeedChoice(tag, 'dim_seed/' + slot, field)
            if (incompatible[slot][field].length === 0) blocks.remove(field)
        })
    })
    if (core !== 'continent') ClearDimSeedChoice(tag, 'dim_seed/embryo', 'sea_level')
}

TetraCustomCraftingEffect.register('dim_seed', ctx => {
    var stack = ctx.upgradedStack()
    if (String(stack.getId()) !== 'kubejs:dim_seed') return
    var tag = stack.getOrCreateTag()
    var key = String(ctx.schematic().getKey())
    var slot = String(ctx.slot())
    var replaceCore = key === 'dim_seed/embryo' || key === 'dim_seed/continent' || key === 'dim_seed/islands'
    if (key === 'remove' || key === slot || key === 'dim_seed/composite' || replaceCore) {
        Object.keys(DimSeedTweaks).forEach(field => {
            if ('dim_seed/' + DimSeedTweaks[field].slot === slot) tag.remove(slot + '_tweak:seed_' + field)
        })
        if (slot === 'dim_seed/embryo') DimSeedIslandTweaks.forEach(field => tag.remove(slot + '_tweak:seed_' + field))
        if (slot === 'dim_seed/imprint') {
            tag.remove('dim_seed_biome')
            tag.remove('dim_seed_biomes')
            tag.remove(slot + '_tweak:seed_biome_scale')
            tag.remove('dim_seed_structures')
            Object.keys(DimSeedCommonChoices.imprint).forEach(field => ClearDimSeedChoice(tag, slot, field))
            Object.keys(DimSeedTerrainChoices.imprint).forEach(field => ClearDimSeedChoice(tag, slot, field))
        }
        if (slot === 'dim_seed/substrate') tag.remove('dim_seed_blocks')
        if (!replaceCore) return
    }
    var blocks = tag.getCompound('dim_seed_blocks')
    if (replaceCore) {
        ClearDimSeedIncompatibleChoices(tag, blocks, ReadDimSeedCore(stack))
    } else {
        var field = key === 'dim_seed/retract1' ? 'layers' : key.substring(9)
        var input = ctx.preMaterials()[0]
        var choices = DimSeedCommonChoices.substrate[field] || DimSeedFlatChoices.substrate[field] || DimSeedTerrainChoices.substrate[field]
        var blockField = slot === 'dim_seed/substrate' && Array.isArray(choices) && choices.length === 0
        if (field === 'biome') {
            var biome = ReadDimSeedPhotoBiome(input)
            if (String(tag.getString(slot + '_material')) === 'seed/composite') {
                if (!biome) {
                    ClearDimSeedChoice(tag, slot, 'biome_photo')
                    tag.remove('dim_seed_biomes')
                } else {
                    var biomes = tag.getList('dim_seed_biomes', 8)
                    biomes.add(/** @type {any} */ (DimSeedStringTag.valueOf(biome)))
                    tag.put('dim_seed_biomes', /** @type {any} */ (biomes))
                }
            } else if (biome) {
                ClearDimSeedChoice(tag, slot, 'biome')
                tag.putString('dim_seed_biome', biome)
            } else {
                ClearDimSeedChoice(tag, slot, 'biome_photo')
                tag.remove('dim_seed_biome')
                if (String(input.getId()) === 'minecraft:paper') ClearDimSeedChoice(tag, slot, 'biome')
            }
            return
        }
        if (field === 'structures') {
            if (String(input.getId()) === 'minecraft:paper') {
                tag.remove('dim_seed_structures')
                DimSeedStructureFields.forEach(name => ClearDimSeedChoice(tag, slot, name))
                ClearDimSeedChoice(tag, slot, 'structures')
                ClearDimSeedChoice(tag, slot, 'density')
            } else {
                var ids = /** @type {string[]} */ (ReadDimSeed(stack).structures || [])
                ReadDimSeedPhoto(input).forEach(id => {
                    if (ids.indexOf(id) < 0) ids.push(id)
                })
                var records = new $ListTag()
                ids.forEach(id => records.add(/** @type {any} */ (DimSeedStringTag.valueOf(id))))
                DimSeedStructureFields.forEach(name => ClearDimSeedChoice(tag, slot, name))
                tag.putInt(slot + ':seed_structures', 1)
                tag.put('dim_seed_structures', /** @type {any} */ (records))
            }
            return
        }
        if (String(input.getId()) === 'minecraft:paper') {
            ClearDimSeedChoice(tag, slot, field)
            if (field === 'ore') {
                ClearDimSeedChoice(tag, slot, 'attempts')
                ClearDimSeedChoice(tag, slot, 'size')
            }
            if (!blockField) return
            blocks.remove(field)
        } else if (DimSeedTweaks[field]) {
            var spec = DimSeedTweaks[field]
            var improvement = slot + ':seed_' + field
            if (field === 'attempts' || field === 'size') {
                tag.putInt(improvement, Math.min(DimSeedOreLimits.length, tag.getInt(improvement) + 1))
            }
            var level = tag.getInt(improvement)
            var low = field === 'sea_level' && level === 1 || spec.slot === 'factor' && Number(DimSeedCommonChoices.factor[field][level - 1]) < 1
            tag.putInt(slot + '_tweak:seed_' + field, low ? -spec.steps : spec.steps)
            return
        } else if (blockField) {
            var item = input.getItem()
            if (!(item instanceof DimSeedBlockItem)) return
            var id = DimSeedBlockRegistry.getKey(item.getBlock())
            if (!id) return
            blocks.putString(field, String(id))
        } else return
    }
    if (blocks.isEmpty()) tag.remove('dim_seed_blocks')
    else tag.put('dim_seed_blocks', /** @type {any} */ (blocks))
})
