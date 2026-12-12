// priority: 800
ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:dim_seed')
    .addDefault(Text.translatable('dim_seed.intro').gray())
    .addShift((text, item) => {
        var t = Text.translatable
        try {
            var values = /** @type {any} */ (global).readDimSeed(item)
            var layers = values.layers || 3
            var result = [t('dim_seed.profile', String(layers), t('biome.' + (values.biome || 'minecraft:plains').replace(':', '.')))]
            var defaults = ['grass_block', 'dirt', 'stone', 'deepslate', 'stone', 'stone']
            var heights = [1, 4, 32, 64, 16, 16]
            for (var i = 0; i < defaults.length; i++) {
                var block = values[i === 0 ? 'surface' : 'block' + i]
                var height = values['height' + i]
                if (i > layers) {
                    if (block !== undefined || height !== undefined) return [t('dim_seed.invalid')]
                    continue
                }
                if (block && !/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(block)) return [t('dim_seed.invalid')]
                var stack = Item.of(block || 'minecraft:' + defaults[i])
                if (stack.isEmpty()) return [t('dim_seed.invalid')]
                result.push(t('dim_seed.stratum', t('dim_seed.layer.' + i), stack.getHoverName(), String(height || heights[i])))
            }
            if (values.mavity) result.push(t('dim_seed.mavity.' + values.mavity))
            if (values.time_scale) result.push(t('dim_seed.time.' + values.time_scale))
            if (values.color !== undefined) result.push(t('dim_seed.color.' + values.color))
            result.push(t('dim_seed.use').gray())
            return result
        } catch (error) {
            return [t('dim_seed.invalid')]
        }
    })
)
