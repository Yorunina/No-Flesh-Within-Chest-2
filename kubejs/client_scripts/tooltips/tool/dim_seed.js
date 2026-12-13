// priority: 800
ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:dim_seed')
    .addDefault(Text.translatable('dim_seed.intro').gray())
    .addShift((text, item) => {
        var t = Text.translatable
        try {
            var seed = /** @type {any} */ (global)
            var core = seed.dimSeedCore(item)
            var values = seed.readDimSeed(item)
            var biome = values.biome || (core === 'continent' ? null : 'minecraft:plains')
            var biomeName = biome ? t('biome.' + biome.replace(':', '.')) : t('dim_seed.biome.natural')
            var result = []
            if (core === 'flat') {
                var layers = values.layers || 3
                result.push(t('dim_seed.profile', String(layers), biomeName))
                var defaults = ['grass_block', 'dirt', 'stone', 'deepslate', 'stone', 'stone']
                var heights = [1, 4, 32, 64, 16, 16]
                for (var i = 0; i < defaults.length; i++) {
                    var block = values[i === 0 ? 'surface' : 'block' + i]
                    var height = values['height' + i]
                    if (i > layers) {
                        if (block !== undefined || height !== undefined) return [t('dim_seed.invalid')]
                        continue
                    }
                    var stack = Item.of(block || 'minecraft:' + defaults[i])
                    if (stack.isEmpty()) return [t('dim_seed.invalid')]
                    result.push(t('dim_seed.stratum', t('dim_seed.layer.' + i), stack.getHoverName(), String(height || heights[i])))
                }
            } else {
                result.push(t('dim_seed.terrain_profile', t('dim_seed.core.' + core), biomeName))
                if (core === 'islands') {
                    ;['island_scale', 'island_density', 'island_thickness', 'island_spread'].forEach(field => {
                        var step = values[field] || 0
                        var label = t('tetra.tweak.seed_' + field + '.label')
                        result.push(step === 0 ? t('dim_seed.island_step.default', label)
                            : t('dim_seed.island_step', label, step > 0 ? '+' + step : String(step)))
                    })
                }
                var samples = ['surface', 'body', 'ore']
                for (var i = 0; i < samples.length; i++) {
                    var field = samples[i]
                    if (!values[field]) continue
                    var stack = Item.of(values[field])
                    if (stack.isEmpty()) return [t('dim_seed.invalid')]
                    result.push(t('dim_seed.' + field, stack.getHoverName()))
                }
                ;['natural_ores', 'dungeons', 'village', 'coliseum'].forEach(field => {
                    if (values[field]) result.push(t('dim_seed.' + field))
                })
                if (values.ore) {
                    result.push(t('dim_seed.attempts', String(values.attempts === undefined ? 8 : values.attempts)))
                    result.push(t('dim_seed.size', String(values.size === undefined ? 8 : values.size)))
                }
                ;['density', 'sea_level'].forEach(field => {
                    if (values[field]) result.push(t('dim_seed.' + field, String(values[field])))
                })
            }
            ;['mavity', 'time_scale'].forEach(field => {
                if (values[field] === undefined) return
                var multiplier = Number(Number(values[field]).toPrecision(12))
                result.push(t('dim_seed.' + field, String(multiplier)))
            })
            if (values.color !== undefined) result.push(t('dim_seed.color.' + values.color))
            result.push(t('dim_seed.use').gray())
            return result
        } catch (error) {
            return [t('dim_seed.invalid')]
        }
    })
)
