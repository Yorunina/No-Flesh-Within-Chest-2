// priority: 1800

(function () {
    var defaultLayerCount = 3
    var defaultSurface = 'minecraft:grass_block'
    var defaultBiome = 'minecraft:plains'
    var body = [
        { block: 'minecraft:dirt', height: 4, heights: [1, 2, 4, 8, 16] },
        { block: 'minecraft:stone', height: 32, heights: [4, 8, 16, 32, 64] },
        { block: 'minecraft:deepslate', height: 64, heights: [8, 16, 32, 64, 128] },
        { block: 'minecraft:stone', height: 16, heights: [4, 8, 16, 32, 64] },
        { block: 'minecraft:stone', height: 16, heights: [4, 8, 16, 32, 64] }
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
            enum: [defaultBiome, 'minecraft:desert', 'minecraft:forest', 'minecraft:cherry_grove', 'minecraft:mushroom_fields'],
            /** @param {any} draft @param {string} value */
            apply: function (draft, value) {
                draft.dimension.generator.settings.biome = value
            }
        },
        mavity: {
            type: 'number', enum: [0.1, 0.4, 1.5, 2],
            /** @param {any} draft @param {number} value */
            apply: function (draft, value) {
                draft.options.mavity = value
            }
        },
        time_scale: {
            type: 'number', enum: [0.5, 2],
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
        parameters['height' + (i + 1)] = { type: 'integer', enum: body[i].heights }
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
        parameters: parameters
    }))
})()
