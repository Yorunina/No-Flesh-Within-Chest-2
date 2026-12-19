// priority: 1790

(function () {
    var flat = GetDimensionDefinitionModel('dim_seed/flat')
    if (!flat) throw new Error('Missing flat seed definition')
    var shared = flat.getParameters()
    var enabled = { type: 'integer', enum: [1] }
    var oreCount = { type: 'integer', min: 8, max: 32 }

    /** @param {any} router @param {string[]} ids @param {number} step */
    function compositeBiomes(router, ids, step) {
        var scale = 0.5 * Math.pow(2, -step / 2)
        /** @param {string} noise */
        function climate(noise) {
            return { type: 'minecraft:cache_2d', argument: { type: 'minecraft:noise', noise: noise, xz_scale: scale, y_scale: 0 } }
        }
        router.temperature = climate('minecraft:surface')
        router.vegetation = climate('minecraft:surface_secondary')
        // 沿温湿度平面的单位圆均分，避免群系越多，首尾两项占地越大。
        var angleStep = 2 * Math.acos(-1) / ids.length
        if (new Set(ids).size !== ids.length) throw new Error('Duplicate biome')
        var entries = ids.map((id, i) => {
            var angle = angleStep * i
            return { biome: id, parameters: {
                temperature: Math.cos(angle), humidity: Math.sin(angle),
                continentalness: 0, erosion: 0, depth: 0, weirdness: 0, offset: 0
            } }
        })
        return { type: 'minecraft:multi_noise', biomes: entries }
    }

    /** @param {boolean} islands */
    function registerTerrain(islands) {
        /** @type {Record<string, DimensionParameterSpec>} */
        var parameters = {
            biome: { type: 'biome' }, biomes: { type: 'resource_list' },
            biome_scale: { type: 'integer', min: -4, max: 4, default: 0 },
            surface: { type: 'block', tag: shared.surface.tag },
            body: { type: 'block', tag: 'kubejs:dimension_body_blocks' },
            ore: { type: 'block', tag: 'kubejs:dimension_ore_blocks' },
            natural_ores: enabled, attempts: oreCount, size: oreCount,
            structures: shared.structures, density: shared.density, dungeons: enabled,
            mavity: shared.mavity, time_scale: shared.time_scale, color: shared.color
        }
        if (islands) {
            var step = { type: 'integer', min: -4, max: 4, default: 0 }
            parameters.island_scale = step
            parameters.island_density = step
            parameters.island_thickness = step
            parameters.island_spread = step
        } else parameters.sea_level = { type: 'integer', min: 32, max: 96 }
        RegisterDimensionDefinitionModel(new DimensionDefinitionModel({
            id: islands ? 'dim_seed/islands' : 'dim_seed/continent',
            dimension: { type: 'minecraft:overworld', generator: { type: 'minecraft:noise' } },
            parameters: parameters,
            /** @param {any} draft @param {any} values @param {any} context */
            validate: function (draft, values, context) {
                if (!values.ore && (values.attempts || values.size)) throw new Error('Missing ore sample')
                var rules = draft.options.seed_worldgen = BuildDimSeedWorldgen(values)
                var generator = draft.dimension.generator
                var settings = JSON.parse(String(/** @type {any} */ (InfinityPortalCreator).seedNoiseSettings(
                    context.server, islands, values.body || null, values.surface || null,
                    values.sea_level || 0, !!values.natural_ores,
                    values.island_scale || 0, values.island_density || 0,
                    values.island_thickness || 0, values.island_spread || 0)))
                var biomes = values.biomes || []
                if (values.biome && biomes.length) throw new Error('Conflicting biome imprints')
                var biome = values.biome || biomes[0]
                if (biomes.length > 1) generator.biome_source = compositeBiomes(settings.noise_router, biomes, values.biome_scale)
                else if (biome || islands) generator.biome_source = { type: 'minecraft:fixed', biome: biome || 'minecraft:plains' }
                else generator.biome_source = { type: 'minecraft:multi_noise', preset: 'minecraft:overworld' }
                if (values.ore === settings.default_block.Name) throw new Error('Ore matches the terrain material')
                generator.settings = settings

                if (values.ore) {
                    rules.ore = values.ore
                    rules.attempts = values.attempts || 8
                    rules.size = values.size || 8
                }
            }
        }))
    }
    registerTerrain(false)
    registerTerrain(true)
})()
