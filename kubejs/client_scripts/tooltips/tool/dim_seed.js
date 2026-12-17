// priority: 800
NetworkEvents.dataReceived('dim_seed_sites', event => {
    ;(/** @type {any} */ (global)).setDimSeedSites(event.data)
})

NetworkEvents.dataReceived('dim_seed_biomes', event => {
    ;(/** @type {any} */ (global)).setDimSeedBiomes(event.data)
})

ItemEvents.tooltip(tooltip => {
    var t = Text.translatable
    const violet = Color.of('#d5b3ff')
    const mint = Color.of('#8de4d2')
    const label = Color.of('#afb2c4')

    var seed = /** @type {any} */ (global)

    /** @param {string[]} fields */
    function sites(fields) {
        return t('dim_seed.structures', namesOf('structure', fields)).color(violet)
    }

    /** @param {string} type @param {string[]} fields */
    function namesOf(type, fields) {
        var names = fields.slice(0, 3).map(id => {
            var key = type + '.' + id.replace(/[:/]/g, '.')
            var name = String(t(key).getString())
            return Text.of(name === key ? id : name.replace(/^\[[^\]]+\]\s*/, '')).white()
        })
        if (fields.length > names.length) names.push(Text.of('+' + (fields.length - names.length)).color(mint))
        return JoinWithSeparator(' · ', names).color(label)
    }

    tooltip.addAdvanced(['exposure:photograph', 'exposure:aged_photograph'], (item, advanced, text) => {
        var fields = seed.readDimSeedPhoto(item)
        text.add(1, fields.length ? sites(fields) : t('dim_seed.no_structures').gray())
        var biome = seed.readDimSeedPhotoBiome(item)
        if (biome) text.add(1, t('dim_seed.biome.photo', namesOf('biome', [biome])).color(violet))
    })

    tooltip.addAdvanced('kubejs:dim_seed', (item, advanced, text) => {
        var details = tooltip.isShift()
        if (details && tooltip.isCtrl()) return
        text.remove(t(details ? 'item.tetra.tooltip_expanded' : 'item.tetra.tooltip_expand'))
        if (!item.nbt || !item.nbt.contains('dim_seed/embryo')) {
            text.add(1, t('dim_seed.intro').color(violet))
            text.add(2, t('dim_seed.empty').gray())
            return
        }
        var lines = getSeedDetails(item, details)
        if (!lines) {
            text.add(1, t('dim_seed.invalid').red())
            return
        }
        if (details) {
            var modular = /** @type {Internal.ModularItem} */ (item.getItem())
            text.removeAll(modular.getPartsTooltip(item))
            lines.push(t('dim_seed.parts', Text.of('[Ctrl + Shift]').color(violet)).gray())
        } else {
            lines.push(t('dim_seed.intro').gray())
            lines.push(t('dim_seed.details', Text.of('[Shift]').color(violet)).gray())
        }
        text.addAll(1, lines)
    })

    /** @param {number|string} value */
    function number(value) {
        return Text.of(String(value)).color(mint)
    }

    /** @param {Internal.MutableComponent[]} list */
    function joined(list) {
        return JoinWithSeparator('   ·   ', list).color(label)
    }

    /** @param {Internal.ItemStack} item @param {boolean} details */
    function getSeedDetails(item, details) {
        try {
            var core = seed.dimSeedCore(item)
            var values = seed.readDimSeed(item)
            var biomes = values.biomes || []
            var biome = values.biome || biomes[0] || (core === 'continent' ? null : 'minecraft:plains')
            var biomeName = biome ? namesOf('biome', [biome]) : t('dim_seed.biome.natural')
            if (biomes.length > 1) biomeName = t('dim_seed.biome.count', number(biomes.length))
            var title = [t('dim_seed.core.' + core).color(violet)]
            var layers = values.layers || 3
            if (core === 'flat') title.push(t('dim_seed.layers', String(layers)).color(violet))
            title.push(biomeName.white())
            var result = [joined(title)]
            if (!details) return result
            /** @param {Internal.MutableComponent} line */
            var detail = line => {
                result.push(JoinWithSeparator('', [Text.of('    '), line]).color(label))
            }
            if (core === 'flat') {
                var defaults = ['grass_block', 'dirt', 'stone', 'deepslate', 'stone', 'stone']
                var heights = [1, 4, 32, 64, 16, 16]
                for (var i = 0; i < defaults.length; i++) {
                    var block = values[i === 0 ? 'surface' : 'block' + i]
                    var height = values['height' + i]
                    if (i > layers) {
                        if (block !== undefined || height !== undefined) return null
                        continue
                    }
                    var stack = Item.of(block || 'minecraft:' + defaults[i])
                    if (stack.isEmpty()) return null
                    var depth = height || heights[i]
                    var padding = depth < 10 ? '    ' : depth < 100 ? '  ' : ''
                    detail(t('dim_seed.stratum', t('dim_seed.layer.' + i), number(padding + depth), stack.getHoverName().copy().white()))
                }
            } else {
                if (biomes.length > 1) {
                    detail(namesOf('biome', biomes))
                    detail(t('dim_seed.biome.scale', number(values.biome_scale || 0)))
                }
                if (core === 'islands') {
                    var fields = ['island_scale', 'island_density', 'island_thickness', 'island_spread']
                    if (fields.some(field => values[field])) {
                        var steps = fields.map(field => {
                            var step = values[field] || 0
                            return t('dim_seed.' + field, step ? number(step > 0 ? '+' + step : step) : Text.of('0').gray())
                        })
                        detail(joined(steps.slice(0, 2)))
                        detail(joined(steps.slice(2)))
                    } else detail(t('dim_seed.island_default'))
                }
                var samples = []
                var materials = ['surface', 'body']
                for (var i = 0; i < materials.length; i++) {
                    var field = materials[i]
                    if (!values[field]) continue
                    var stack = Item.of(values[field])
                    if (stack.isEmpty()) return null
                    samples.push(t('dim_seed.' + field, stack.getHoverName().copy().white()))
                }
                if (samples.length) detail(joined(samples))
                if (values.sea_level) detail(t('dim_seed.sea_level', number(values.sea_level)))
                if (values.ore) {
                    var ore = Item.of(values.ore)
                    if (ore.isEmpty()) return null
                    result.push(t('dim_seed.ore', ore.getHoverName().copy().white()).color(violet))
                    detail(t('dim_seed.ore_rate', number(values.attempts || 8), number(values.size || 8)))
                }
                var features = ['natural_ores', 'dungeons']
                    .filter(field => values[field]).map(field => t('dim_seed.' + field).white())
                if (features.length) result.push(t('dim_seed.features', JoinWithSeparator(' · ', features).color(label)).color(violet))
            }
            if (values.structures) result.push(sites(values.structures))
            if (values.density) detail(t('dim_seed.density', number(values.density)))
            /** @type {Internal.MutableComponent[]} */
            var environment = []
            ;['mavity', 'time_scale'].forEach(field => {
                if (values[field] === undefined) return
                var multiplier = Number(Number(values[field]).toPrecision(12))
                environment.push(t('dim_seed.' + field, number('×' + multiplier)))
            })
            if (values.color !== undefined) {
                var tint = t('dim_seed.color.' + values.color).color(Color.of(values.color === 16711680 ? '#ff8585' : '#ffda80'))
                environment.push(t('dim_seed.portal', tint))
            }
            if (environment.length) result.push(t('dim_seed.environment', joined(environment.slice(0, 2))).color(violet))
            if (environment.length > 2) detail(environment[2])
            result.push(Text.empty(), t('dim_seed.use').gray())
            return result
        } catch (error) {
            return null
        }
    }
})
