// priority: 1800

/** @param {any} values @returns {Record<string, any>} */
function BuildDimSeedWorldgen(values) {
    var structures = values.structures || []
    if (values.density && !structures.length) throw new Error('Missing structure')
    return {
        natural_ores: !!values.natural_ores, dungeons: !!values.dungeons,
        structures: structures, density: 1 + (values.density || 0)
    }
}

(function () {
    var defaultLayerCount = 3
    var defaultSurface = 'minecraft:grass_block'
    var defaultBiome = 'minecraft:plains'
    var body = [
        { block: 'minecraft:dirt', height: 4, maxHeight: 16 },
        { block: 'minecraft:stone', height: 32, maxHeight: 64 },
        { block: 'minecraft:deepslate', height: 64, maxHeight: 128 },
        { block: 'minecraft:stone', height: 16, maxHeight: 64 },
        { block: 'minecraft:stone', height: 16, maxHeight: 64 }
    ]

    /**
     * @param {number} count
     * @param {string} surface
     * @param {Object<string, any>} resolved
     */
    function buildLayers(count, surface, resolved) {
        var layers = [{ block: 'minecraft:bedrock', height: 1 }]
        for (var i = body.length; i > 0; i--) {
            var block = resolved['block' + i]
            var height = resolved['height' + i]
            if (i > count) {
                if (block !== undefined || height !== undefined) {
                    var field = (block !== undefined ? 'block' : 'height') + i
                    throw new Error('Inactive body layer ' + i + ': cannot set ' + field + ' with layers=' + count)
                }
                continue
            }
            layers.push({
                block: block === undefined ? body[i - 1].block : block,
                height: height === undefined ? body[i - 1].height : height
            })
        }
        layers.push({ block: surface, height: 1 })
        return layers
    }

    /** @type {Object<string, DimensionParameterSpec>} */
    var parameters = {
        layers: {
            type: 'integer', enum: [3, 4, 5], default: defaultLayerCount,
            /** @param {any} draft @param {number} count @param {Object<string, any>} resolved */
            apply: function (draft, count, resolved) {
                draft.dimension.generator.settings.layers = buildLayers(count, resolved.surface, resolved)
            }
        },
        surface: { type: 'block', tag: 'kubejs:dimension_surface_blocks', default: defaultSurface },
        biome: {
            type: 'biome', default: defaultBiome,
            /** @param {any} draft @param {string} value */
            apply: function (draft, value) {
                draft.dimension.generator.settings.biome = value
            }
        },
        structures: { type: 'resource_list' },
        density: { type: 'integer', enum: [1, 2] },
        mavity: {
            type: 'number', min: 0.1, max: 2,
            /** @param {any} draft @param {number} value */
            apply: function (draft, value) {
                draft.options.mavity = value
            }
        },
        time_scale: {
            type: 'number', min: 0.5, max: 2,
            /** @param {any} draft @param {number} value */
            apply: function (draft, value) {
                draft.options.time_scale = value
            }
        },
        color: {
            type: 'integer', enum: [16711680, 16766720],
            /** @param {any} draft @param {number} value */
            apply: function (draft, value) {
                draft.options.portal_color = { type: 'simple', value: value }
            }
        }
    }
    // Apply body defaults during assembly so explicit values for inactive layers remain detectable.
    for (var i = 0; i < body.length; i++) {
        parameters['block' + (i + 1)] = { type: 'block', tag: 'kubejs:dimension_body_blocks' }
        parameters['height' + (i + 1)] = { type: 'integer', min: 1, max: body[i].maxHeight }
    }

    RegisterDimensionDefinitionModel(new DimensionDefinitionModel({
        id: 'dim_seed/flat',
        dimension: {
            type: 'minecraft:overworld',
            generator: {
                type: 'minecraft:flat',
                settings: {
                    biome: defaultBiome,
                    lakes: false,
                    features: false,
                    layers: buildLayers(defaultLayerCount, defaultSurface, {}),
                    structure_overrides: []
                }
            }
        },
        parameters: parameters,
        /** @param {any} draft @param {any} values */
        validate: function (draft, values) {
            if (values.structures || values.density) draft.options.seed_worldgen = BuildDimSeedWorldgen(values)
        }
    }))
})()
