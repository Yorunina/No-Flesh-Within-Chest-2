// priority: 1900

const DimensionDefinitionAssembler = (function () {
    var SUPPORTED_PARAM_TYPES = {
        block: true,
        biome: true,
        dimension_type: true,
        status_effect: true,
        resource: true,
        resource_list: true,
        integer: true,
        number: true,
        boolean: true,
        string: true
    }

    var AIR_BLOCK_IDS = {
        'minecraft:air': true,
        'minecraft:cave_air': true,
        'minecraft:void_air': true
    }

    var KNOWN_INSTANT_EFFECTS = {
        'minecraft:instant_health': true,
        'minecraft:instant_damage': true,
        'minecraft:saturation': true
    }

    var STATIC_DIMENSION_TYPE_TRAITS = {
        'minecraft:overworld': { hasFixedTime: false, effectsLocation: 'minecraft:overworld' },
        'minecraft:overworld_caves': { hasFixedTime: false, effectsLocation: 'minecraft:overworld' },
        'minecraft:the_nether': { hasFixedTime: true, effectsLocation: 'minecraft:the_nether' },
        'minecraft:the_end': { hasFixedTime: true, effectsLocation: 'minecraft:the_end' },
        'infinity:default': { hasFixedTime: false, effectsLocation: 'minecraft:overworld' }
    }

    var ALLOWED_OPTION_KEYS = {
        seed_worldgen: true,
        portal_color: true,
        mavity: true,
        time_scale: true,
        haunted: true,
        haunting_ticks: true,
        min_haunting_ticks: true,
        max_haunting_ticks: true,
        pitch_shift: true,
        effect: true,
        shader: true,
        sky_type: true,
        horizon_shading_ratio: true,
        end_sky_like: true,
        dawn: true,
        solar_size: true,
        solar_tilt: true,
        solar_tint: true,
        solar_texture: true,
        num_stars: true,
        star_size_base: true,
        star_size_modifier: true,
        stellar_tilt_y: true,
        stellar_tilt_z: true,
        stellar_velocity: true,
        star_brightness_day: true,
        star_brightness_night: true,
        stellar_color: true,
        lunar_texture: true,
        moons: true
    }

    var SKY_OPTION_KEYS = [
        'sky_type',
        'horizon_shading_ratio',
        'end_sky_like',
        'dawn',
        'solar_size',
        'solar_tilt',
        'solar_tint',
        'solar_texture',
        'num_stars',
        'star_size_base',
        'star_size_modifier',
        'stellar_tilt_y',
        'stellar_tilt_z',
        'stellar_velocity',
        'star_brightness_day',
        'star_brightness_night',
        'stellar_color',
        'lunar_texture',
        'moons'
    ]

    var CELESTIAL_AND_DAWN_KEYS = [
        'dawn',
        'solar_size',
        'solar_tilt',
        'solar_tint',
        'solar_texture',
        'num_stars',
        'star_size_base',
        'star_size_modifier',
        'stellar_tilt_y',
        'stellar_tilt_z',
        'stellar_velocity',
        'star_brightness_day',
        'star_brightness_night',
        'stellar_color',
        'lunar_texture',
        'moons'
    ]

    var ALLOWED_MOON_KEYS = {
        lunar_size: true,
        lunar_tilt_y: true,
        lunar_tilt_z: true,
        lunar_tint: true,
        lunar_texture: true,
        lunar_velocity: true,
        lunar_offset: true
    }

    /** @param {any} obj @param {string} key */
    function hasOwn(obj, key) {
        return Object.prototype.hasOwnProperty.call(obj, key)
    }

    /** @param {any} value */
    function isPlainObject(value) {
        return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
    }

    /** @param {any} value */
    function isFiniteNumber(value) {
        return typeof value === 'number' && isFinite(value)
    }

    /** @param {any} value */
    function isIntegerNumber(value) {
        return isFiniteNumber(value) && Math.floor(value) === value
    }

    /** @param {any} value */
    function isColorInt(value) {
        return isIntegerNumber(value) && value >= 0 && value <= 16777215
    }

    /** @param {any} value */
    function isResourceId(value) {
        if (typeof value !== 'string' || value.indexOf('..') !== -1) {
            return false
        }
        return /^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(value)
    }

    /** @param {any} value */
    function isIdentifierLike(value) {
        if (typeof value !== 'string' || value.indexOf('..') !== -1) {
            return false
        }
        return /^([a-z0-9_.-]+:)?[a-z0-9_./-]+$/.test(value)
    }

    /** @param {any} value */
    function cloneJson(value) {
        return JSON.parse(JSON.stringify(value))
    }

    /** @param {any} value */
    function containsNull(value) {
        var i
        var keys
        if (value === null || value === undefined) {
            return true
        }
        if (Array.isArray(value)) {
            for (i = 0; i < value.length; i++) {
                if (containsNull(value[i])) {
                    return true
                }
            }
            return false
        }
        if (typeof value === 'object') {
            keys = Object.keys(value)
            for (i = 0; i < keys.length; i++) {
                if (containsNull(value[keys[i]])) {
                    return true
                }
            }
        }
        return false
    }

    /** @param {any} obj @param {string[]} keyList */
    function hasAnyKey(obj, keyList) {
        var i
        for (i = 0; i < keyList.length; i++) {
            if (hasOwn(obj, keyList[i])) {
                return true
            }
        }
        return false
    }

    function hasForgeRegistries() {
        return typeof $ForgeRegistries !== 'undefined' && typeof ResourceLocation !== 'undefined'
    }

    /** @param {any} modelOrId */
    function resolveModel(modelOrId) {
        var found
        if (typeof modelOrId === 'string') {
            found = typeof GetDimensionDefinitionModel === 'function' ? GetDimensionDefinitionModel(modelOrId) : null
            if (!found) {
                throw new Error('Unknown dimension definition: ' + modelOrId)
            }
            return found
        }
        if (!modelOrId || typeof modelOrId.getId !== 'function' || typeof modelOrId.getDimension !== 'function') {
            throw new Error('assemble requires a DimensionDefinitionModel or registered definition id')
        }
        return modelOrId
    }

    /** @param {any} blockId @param {any} requiredTag @param {any} context @param {string} label @param {boolean} allowFluidOrAir */
    function validateBlockId(blockId, requiredTag, context, label, allowFluidOrAir) {
        var rl
        var block
        var state
        var tagKey
        if (!isResourceId(blockId)) {
            throw new Error('Invalid block id for ' + label + ': ' + blockId)
        }
        if (!allowFluidOrAir && hasOwn(AIR_BLOCK_IDS, blockId)) {
            throw new Error('Air block is not allowed for ' + label + ': ' + blockId)
        }
        if (hasForgeRegistries()) {
            rl = new ResourceLocation(blockId)
            if (!$ForgeRegistries.BLOCKS.containsKey(rl)) {
                throw new Error('Unregistered block for ' + label + ': ' + blockId)
            }
            block = $ForgeRegistries.BLOCKS.getValue(rl)
            state = block.defaultBlockState()
            if (!allowFluidOrAir && state.isAir()) {
                throw new Error('Air block is not allowed for ' + label + ': ' + blockId)
            }
            if (state.hasBlockEntity()) {
                throw new Error('BlockEntity block is not allowed for ' + label + ': ' + blockId)
            }
            if (!allowFluidOrAir && state.liquid()) {
                throw new Error('Liquid block is not allowed for ' + label + ': ' + blockId)
            }
            if (requiredTag) {
                tagKey = $TagKey.create($Registries.BLOCK, new ResourceLocation(requiredTag))
                if (!$ForgeRegistries.BLOCKS.tags().getTag(tagKey).contains(block)) {
                    throw new Error('Block ' + blockId + ' does not match required tag ' + requiredTag + ' for ' + label)
                }
            }
        } else if (context && isPlainObject(context.blocks)) {
            if (!hasOwn(context.blocks, blockId)) {
                throw new Error('Unregistered block for ' + label + ': ' + blockId)
            }
            state = context.blocks[blockId]
            if (!allowFluidOrAir && state.isAir) {
                throw new Error('Air block is not allowed for ' + label + ': ' + blockId)
            }
            if (state.hasBlockEntity) {
                throw new Error('BlockEntity block is not allowed for ' + label + ': ' + blockId)
            }
            if (!allowFluidOrAir && state.liquid) {
                throw new Error('Liquid block is not allowed for ' + label + ': ' + blockId)
            }
            if (requiredTag && (!Array.isArray(state.tags) || state.tags.indexOf(requiredTag) === -1)) {
                throw new Error('Block ' + blockId + ' does not match required tag ' + requiredTag + ' for ' + label)
            }
        }
    }

    /** @param {any} biomeId @param {any} context @param {string} label */
    function validateBiomeId(biomeId, context, label) {
        var biomeRegistry
        var rl
        if (!isResourceId(biomeId)) {
            throw new Error('Invalid biome id for ' + label + ': ' + biomeId)
        }
        if (context && context.server && typeof $Registries !== 'undefined' && typeof ResourceLocation !== 'undefined') {
            biomeRegistry = context.server.registryAccess().registryOrThrow($Registries.BIOME)
            rl = new ResourceLocation(biomeId)
            if (!biomeRegistry.containsKey(rl)) {
                throw new Error('Unregistered biome for ' + label + ': ' + biomeId)
            }
        } else if (context && isPlainObject(context.biomes) && !hasOwn(context.biomes, biomeId)) {
            throw new Error('Unregistered biome for ' + label + ': ' + biomeId)
        }
    }

    /** @param {any} dimTypeId @param {any} context @param {string} label */
    function inspectDimensionType(dimTypeId, context, label) {
        var dimRegistry
        var rl
        var dimType
        if (!isResourceId(dimTypeId)) {
            throw new Error('Invalid dimension_type id for ' + label + ': ' + dimTypeId)
        }
        if (context && context.server && typeof $Registries !== 'undefined' && typeof ResourceLocation !== 'undefined') {
            dimRegistry = context.server.registryAccess().registryOrThrow($Registries.DIMENSION_TYPE)
            rl = new ResourceLocation(dimTypeId)
            if (!dimRegistry.containsKey(rl)) {
                throw new Error('Unregistered dimension_type for ' + label + ': ' + dimTypeId)
            }
            dimType = dimRegistry.get(rl)
            return {
                hasFixedTime: Boolean(dimType.hasFixedTime()),
                effectsLocation: String(dimType.effectsLocation().toString())
            }
        }
        if (context && isPlainObject(context.dimensionTypes)) {
            if (!hasOwn(context.dimensionTypes, dimTypeId)) {
                throw new Error('Unregistered dimension_type for ' + label + ': ' + dimTypeId)
            }
            return context.dimensionTypes[dimTypeId]
        }
        return hasOwn(STATIC_DIMENSION_TYPE_TRAITS, dimTypeId) ? STATIC_DIMENSION_TYPE_TRAITS[dimTypeId] : null
    }

    /** @param {any} effectId @param {any} context @param {string} label */
    function validateStatusEffectId(effectId, context, label) {
        var rl
        var effect
        var info
        if (!isResourceId(effectId)) {
            throw new Error('Invalid status_effect id for ' + label + ': ' + effectId)
        }
        if (hasOwn(KNOWN_INSTANT_EFFECTS, effectId)) {
            throw new Error('Instant status_effect is not allowed for ' + label + ': ' + effectId)
        }
        if (hasForgeRegistries()) {
            rl = new ResourceLocation(effectId)
            if (!$ForgeRegistries.MOB_EFFECTS.containsKey(rl)) {
                throw new Error('Unregistered status_effect for ' + label + ': ' + effectId)
            }
            effect = $ForgeRegistries.MOB_EFFECTS.getValue(rl)
            if (effect.isInstantenous()) {
                throw new Error('Instant status_effect is not allowed for ' + label + ': ' + effectId)
            }
        } else if (context && isPlainObject(context.statusEffects)) {
            if (!hasOwn(context.statusEffects, effectId)) {
                throw new Error('Unregistered status_effect for ' + label + ': ' + effectId)
            }
            info = context.statusEffects[effectId]
            if (info && info.instant) {
                throw new Error('Instant status_effect is not allowed for ' + label + ': ' + effectId)
            }
        }
    }

    /** @param {string} name @param {number} value @param {any} definition */
    function validateNumericRange(name, value, definition) {
        if (definition.min !== undefined && value < definition.min) {
            throw new Error('Parameter ' + name + ' below minimum ' + definition.min + ': ' + value)
        }
        if (definition.max !== undefined && value > definition.max) {
            throw new Error('Parameter ' + name + ' above maximum ' + definition.max + ': ' + value)
        }
    }

    /** @param {string} name @param {any} value @param {any} definition @param {any} context */
    function validateParameter(name, value, definition, context) {
        var paramType = definition.type
        if (!paramType || !hasOwn(SUPPORTED_PARAM_TYPES, paramType)) {
            throw new Error('Unsupported parameter type for ' + name + ': ' + paramType)
        }
        if (definition.apply !== undefined && typeof definition.apply !== 'function') {
            throw new Error('Parameter ' + name + ' apply must be a function')
        }

        if (paramType === 'integer') {
            if (!isIntegerNumber(value)) {
                throw new Error('Invalid integer for parameter ' + name + ': ' + value)
            }
            validateNumericRange(name, value, definition)
        } else if (paramType === 'number') {
            if (!isFiniteNumber(value)) {
                throw new Error('Invalid number for parameter ' + name + ': ' + value)
            }
            validateNumericRange(name, value, definition)
        } else if (paramType === 'boolean') {
            if (typeof value !== 'boolean') {
                throw new Error('Invalid boolean for parameter ' + name + ': ' + value)
            }
        } else if (paramType === 'string') {
            if (typeof value !== 'string') {
                throw new Error('Invalid string for parameter ' + name)
            }
        } else if (paramType === 'resource') {
            if (!isResourceId(value)) {
                throw new Error('Invalid resource id for parameter ' + name + ': ' + value)
            }
        } else if (paramType === 'resource_list') {
            if (!Array.isArray(value) || !value.length || !value.every(isResourceId)) {
                throw new Error('Invalid resource list for parameter ' + name)
            }
        } else if (paramType === 'block') {
            validateBlockId(value, definition.tag, context, 'parameter ' + name, false)
        } else if (paramType === 'biome') {
            validateBiomeId(value, context, 'parameter ' + name)
        } else if (paramType === 'dimension_type') {
            inspectDimensionType(value, context, 'parameter ' + name)
        } else if (paramType === 'status_effect') {
            validateStatusEffectId(value, context, 'parameter ' + name)
        }

        if (Array.isArray(definition.enum) && definition.enum.indexOf(value) === -1) {
            throw new Error('Value not allowed for parameter ' + name + ': ' + value)
        }
        if (typeof definition.validate === 'function') {
            if (definition.validate(value, context) === false) {
                throw new Error('Custom validation failed for parameter ' + name + ': ' + value)
            }
        }
    }

    /** @param {any} blockSpec @param {string} label */
    function extractBlockStateId(blockSpec, label) {
        if (typeof blockSpec === 'string') {
            return blockSpec
        }
        if (isPlainObject(blockSpec) && typeof blockSpec.Name === 'string') {
            return blockSpec.Name
        }
        throw new Error('Invalid block state specification at ' + label)
    }

    /** @param {any} biomeSource @param {any} context */
    function validateBiomeSource(biomeSource, context) {
        var i
        var entry
        if (!isPlainObject(biomeSource) || !isResourceId(biomeSource.type)) {
            throw new Error('generator.biome_source must be an object with a namespaced type')
        }
        if (biomeSource.type === 'minecraft:fixed') {
            validateBiomeId(biomeSource.biome, context, 'generator.biome_source.biome')
        } else if (biomeSource.type === 'minecraft:checkerboard') {
            if (!Array.isArray(biomeSource.biomes) || biomeSource.biomes.length < 2) {
                throw new Error('minecraft:checkerboard biome_source requires at least 2 biomes')
            }
            for (i = 0; i < biomeSource.biomes.length; i++) {
                validateBiomeId(biomeSource.biomes[i], context, 'generator.biome_source.biomes[' + i + ']')
            }
        } else if (biomeSource.biomes !== undefined) {
            if (!Array.isArray(biomeSource.biomes) || biomeSource.biomes.length === 0) {
                throw new Error('generator.biome_source.biomes must be a non-empty array')
            }
            for (i = 0; i < biomeSource.biomes.length; i++) {
                entry = biomeSource.biomes[i]
                if (typeof entry === 'string') {
                    validateBiomeId(entry, context, 'generator.biome_source.biomes[' + i + ']')
                } else if (isPlainObject(entry) && typeof entry.biome === 'string') {
                    validateBiomeId(entry.biome, context, 'generator.biome_source.biomes[' + i + '].biome')
                } else {
                    throw new Error('Inline or malformed biome entry is not allowed at generator.biome_source.biomes[' + i + ']')
                }
            }
        }
    }

    /** @param {any} dimension @param {any} context */
    function validateDimension(dimension, context) {
        var generator
        var settings
        var i
        var layer
        if (!isPlainObject(dimension) || containsNull(dimension)) {
            throw new Error('Assembled dimension must be a non-null JSON object without null fields')
        }
        inspectDimensionType(dimension.type, context, 'dimension.type')

        generator = dimension.generator
        if (!isPlainObject(generator) || !isResourceId(generator.type)) {
            throw new Error('dimension.generator must be an object with a namespaced type')
        }

        if (generator.biome_source !== undefined) {
            validateBiomeSource(generator.biome_source, context)
        }

        settings = generator.settings
        if (generator.type === 'minecraft:flat') {
            if (!isPlainObject(settings)) {
                throw new Error('minecraft:flat generator.settings must be an object')
            }
            if (settings.biome !== undefined) {
                validateBiomeId(settings.biome, context, 'flat settings.biome')
            }
            if (!Array.isArray(settings.layers) || settings.layers.length === 0) {
                throw new Error('minecraft:flat settings.layers must be a non-empty array')
            }
            for (i = 0; i < settings.layers.length; i++) {
                layer = settings.layers[i]
                if (!isPlainObject(layer) || !isIntegerNumber(layer.height) || layer.height < 1) {
                    throw new Error('Invalid flat layer height at index ' + i)
                }
                validateBlockId(layer.block, null, context, 'flat settings.layers[' + i + '].block', true)
            }
        } else if (settings !== undefined) {
            if (typeof settings === 'string') {
                if (!isResourceId(settings)) {
                    throw new Error('generator.settings string must be a namespaced resource id: ' + settings)
                }
            } else if (isPlainObject(settings)) {
                if (settings.default_block !== undefined) {
                    validateBlockId(extractBlockStateId(settings.default_block, 'settings.default_block'), null, context, 'settings.default_block', false)
                }
                if (settings.default_fluid !== undefined) {
                    validateBlockId(extractBlockStateId(settings.default_fluid, 'settings.default_fluid'), null, context, 'settings.default_fluid', true)
                }
            } else {
                throw new Error('Invalid generator.settings value')
            }
        }
    }

    /** @param {any} portalColor */
    function validatePortalColor(portalColor) {
        var i
        if (isColorInt(portalColor)) {
            return
        }
        if (!isPlainObject(portalColor) || typeof portalColor.type !== 'string') {
            throw new Error('Invalid options.portal_color')
        }
        if (portalColor.type === 'simple') {
            if (!isColorInt(portalColor.value)) {
                throw new Error('options.portal_color simple requires integer value in [0, 16777215]')
            }
        } else if (portalColor.type === 'checker') {
            if (!Array.isArray(portalColor.values) || portalColor.values.length === 0) {
                throw new Error('options.portal_color checker requires non-empty values array')
            }
            for (i = 0; i < portalColor.values.length; i++) {
                if (!isColorInt(portalColor.values[i])) {
                    throw new Error('Invalid color integer at options.portal_color.values[' + i + ']')
                }
            }
        } else if (portalColor.type !== 'random' && portalColor.type !== 'random_hue') {
            throw new Error('Unsupported options.portal_color.type: ' + portalColor.type)
        }
    }

    /** @param {any} effectOpt @param {any} context */
    function validateEffectOption(effectOpt, context) {
        if (!isPlainObject(effectOpt) || typeof effectOpt.id !== 'string') {
            throw new Error('options.effect must be an object with string id')
        }
        validateStatusEffectId(effectOpt.id, context, 'options.effect.id')
        if (effectOpt.duration !== undefined && (!isIntegerNumber(effectOpt.duration) || effectOpt.duration < 1)) {
            throw new Error('options.effect.duration must be an integer >= 1')
        }
        if (effectOpt.amplifier !== undefined && (!isIntegerNumber(effectOpt.amplifier) || effectOpt.amplifier < 0 || effectOpt.amplifier > 255)) {
            throw new Error('options.effect.amplifier must be an integer in [0, 255]')
        }
        if (effectOpt.cooldown !== undefined && (!isIntegerNumber(effectOpt.cooldown) || effectOpt.cooldown < 1 || effectOpt.cooldown > 100)) {
            throw new Error('options.effect.cooldown must be an integer in [1, 100]')
        }
    }

    /** @param {any} moons */
    function validateMoonsOption(moons) {
        var i
        var j
        var moon
        var moonKeys
        var mKey
        if (!Array.isArray(moons)) {
            throw new Error('options.moons must be an array')
        }
        for (i = 0; i < moons.length; i++) {
            moon = moons[i]
            if (!isPlainObject(moon)) {
                throw new Error('options.moons[' + i + '] must be an object')
            }
            moonKeys = Object.keys(moon)
            for (j = 0; j < moonKeys.length; j++) {
                mKey = moonKeys[j]
                if (!hasOwn(ALLOWED_MOON_KEYS, mKey)) {
                    throw new Error('Unknown moon option field at options.moons[' + i + '].' + mKey)
                }
            }
            if (moon.lunar_texture !== undefined && !isIdentifierLike(moon.lunar_texture)) {
                throw new Error('Invalid lunar_texture at options.moons[' + i + ']')
            }
            if (moon.lunar_tint !== undefined && !isColorInt(moon.lunar_tint)) {
                throw new Error('Invalid lunar_tint at options.moons[' + i + ']')
            }
            if (moon.lunar_size !== undefined && !isFiniteNumber(moon.lunar_size)) {
                throw new Error('Invalid lunar_size at options.moons[' + i + ']')
            }
            if (moon.lunar_tilt_y !== undefined && !isFiniteNumber(moon.lunar_tilt_y)) {
                throw new Error('Invalid lunar_tilt_y at options.moons[' + i + ']')
            }
            if (moon.lunar_tilt_z !== undefined && !isFiniteNumber(moon.lunar_tilt_z)) {
                throw new Error('Invalid lunar_tilt_z at options.moons[' + i + ']')
            }
            if (moon.lunar_velocity !== undefined && !isFiniteNumber(moon.lunar_velocity)) {
                throw new Error('Invalid lunar_velocity at options.moons[' + i + ']')
            }
            if (moon.lunar_offset !== undefined && !isFiniteNumber(moon.lunar_offset)) {
                throw new Error('Invalid lunar_offset at options.moons[' + i + ']')
            }
        }
    }

    /** @param {any} options @param {any} dimension @param {any} context */
    function normalizeAndValidateOptions(options, dimension, context) {
        var keys
        var i
        var key
        var floatKeys
        var dimTypeTraits
        if (options === null || options === undefined) {
            return null
        }
        if (!isPlainObject(options)) {
            throw new Error('Assembled options must be an object')
        }
        keys = Object.keys(options)
        if (keys.length === 0) {
            return null
        }
        if (containsNull(options)) {
            throw new Error('Assembled options must not contain null values')
        }

        for (i = 0; i < keys.length; i++) {
            key = keys[i]
            if (!hasOwn(ALLOWED_OPTION_KEYS, key)) {
                throw new Error('Unknown options field: ' + key)
            }
        }

        if (options.mavity !== undefined && (!isFiniteNumber(options.mavity) || options.mavity < 0 || options.mavity > 16)) {
            throw new Error('options.mavity must be a number in [0, 16]')
        }
        if (options.time_scale !== undefined && (!isFiniteNumber(options.time_scale) || options.time_scale < 0 || options.time_scale > 256)) {
            throw new Error('options.time_scale must be a number in [0, 256]')
        }
        if (options.portal_color !== undefined) {
            validatePortalColor(options.portal_color)
        }
        if (options.haunted !== undefined && typeof options.haunted !== 'boolean') {
            throw new Error('options.haunted must be a boolean')
        }
        if (options.haunting_ticks !== undefined && (!isIntegerNumber(options.haunting_ticks) || options.haunting_ticks < 1)) {
            throw new Error('options.haunting_ticks must be an integer >= 1')
        }
        if (options.min_haunting_ticks !== undefined && (!isIntegerNumber(options.min_haunting_ticks) || options.min_haunting_ticks < 1)) {
            throw new Error('options.min_haunting_ticks must be an integer >= 1')
        }
        if (options.max_haunting_ticks !== undefined && (!isIntegerNumber(options.max_haunting_ticks) || options.max_haunting_ticks < 1)) {
            throw new Error('options.max_haunting_ticks must be an integer >= 1')
        }
        if (options.min_haunting_ticks !== undefined && options.max_haunting_ticks !== undefined && options.min_haunting_ticks > options.max_haunting_ticks) {
            throw new Error('options.min_haunting_ticks must be <= options.max_haunting_ticks')
        }
        if (options.pitch_shift !== undefined && (!isPlainObject(options.pitch_shift) || typeof options.pitch_shift.type !== 'string')) {
            throw new Error('options.pitch_shift must be an object with string type')
        }
        if (options.effect !== undefined) {
            validateEffectOption(options.effect, context)
        }
        if (options.shader !== undefined && !isPlainObject(options.shader)) {
            throw new Error('options.shader must be an object')
        }
        if (options.sky_type !== undefined && options.sky_type !== 'empty' && options.sky_type !== 'rainbow') {
            throw new Error('options.sky_type must be empty or rainbow')
        }
        if (options.end_sky_like !== undefined && typeof options.end_sky_like !== 'boolean') {
            throw new Error('options.end_sky_like must be a boolean')
        }
        if (options.dawn !== undefined && typeof options.dawn !== 'boolean') {
            throw new Error('options.dawn must be a boolean')
        }
        if (options.solar_tint !== undefined && !isColorInt(options.solar_tint)) {
            throw new Error('options.solar_tint must be an integer in [0, 16777215]')
        }
        if (options.stellar_color !== undefined && !isColorInt(options.stellar_color)) {
            throw new Error('options.stellar_color must be an integer in [0, 16777215]')
        }
        if (options.solar_texture !== undefined && !isIdentifierLike(options.solar_texture)) {
            throw new Error('Invalid options.solar_texture: ' + options.solar_texture)
        }
        if (options.lunar_texture !== undefined && !isIdentifierLike(options.lunar_texture)) {
            throw new Error('Invalid options.lunar_texture: ' + options.lunar_texture)
        }
        if (options.num_stars !== undefined && (!isIntegerNumber(options.num_stars) || options.num_stars < 0)) {
            throw new Error('options.num_stars must be an integer >= 0')
        }

        floatKeys = [
            'horizon_shading_ratio',
            'solar_size',
            'solar_tilt',
            'star_size_base',
            'star_size_modifier',
            'stellar_tilt_y',
            'stellar_tilt_z',
            'stellar_velocity',
            'star_brightness_day',
            'star_brightness_night'
        ]
        for (i = 0; i < floatKeys.length; i++) {
            key = floatKeys[i]
            if (options[key] !== undefined && !isFiniteNumber(options[key])) {
                throw new Error('options.' + key + ' must be a finite number')
            }
        }

        if (options.moons !== undefined) {
            validateMoonsOption(options.moons)
        }

        dimTypeTraits = inspectDimensionType(dimension.type, context, 'dimension.type')
        if (dimTypeTraits) {
            if (options.time_scale !== undefined && dimTypeTraits.hasFixedTime) {
                throw new Error('options.time_scale is incompatible with fixed_time dimension_type: ' + dimension.type)
            }
            if (hasAnyKey(options, SKY_OPTION_KEYS) && dimTypeTraits.effectsLocation !== 'minecraft:overworld') {
                throw new Error('Sky options require overworld sky effects and are incompatible with dimension_type: ' + dimension.type)
            }
        }
        if (options.end_sky_like === true && hasAnyKey(options, CELESTIAL_AND_DAWN_KEYS)) {
            throw new Error('options.end_sky_like is mutually exclusive with dawn and celestial body options')
        }

        return options
    }

    return {
        /**
         * @param {DimensionDefinitionModel | string} modelOrId
         * @param {Object<string, any>} [values]
         * @param {Object} [context]
         * @returns {{dimension: Object, options: Object | null, dimensionJson: string, optionsJson: string | null}}
         */
        assemble: function (modelOrId, values, context) {
            var model = resolveModel(modelOrId)
            var inputValues = values === undefined ? {} : values
            var parameterDefinitions
            var valueKeys
            var unknownKeys = []
            var paramKeys
            var resolved = {}
            var i
            var key
            var definition
            var rawValue
            var candidateValue
            var baseOptions
            var draft
            var modelValidator
            var finalOptions

            if (!isPlainObject(inputValues)) {
                throw new Error('Dimension parameter values must be an object')
            }

            parameterDefinitions = model.getParameters()
            valueKeys = Object.keys(inputValues)
            for (i = 0; i < valueKeys.length; i++) {
                key = valueKeys[i]
                if (!hasOwn(parameterDefinitions, key)) {
                    unknownKeys.push(key)
                }
            }
            if (unknownKeys.length > 0) {
                throw new Error('Unknown or incompatible parameter(s) for definition ' + model.getId() + ': ' + unknownKeys.join(', '))
            }

            paramKeys = Object.keys(parameterDefinitions)
            for (i = 0; i < paramKeys.length; i++) {
                key = paramKeys[i]
                definition = parameterDefinitions[key]
                if (!isPlainObject(definition)) {
                    throw new Error('Invalid parameter definition for ' + key)
                }
                candidateValue = undefined
                if (hasOwn(inputValues, key)) {
                    rawValue = inputValues[key]
                    if (rawValue === undefined || rawValue === null) {
                        throw new Error('Invalid empty value for parameter ' + key)
                    }
                    candidateValue = cloneJson(rawValue)
                } else if (hasOwn(definition, 'default') && definition.default !== undefined) {
                    if (definition.default === null) {
                        throw new Error('Invalid null default for parameter ' + key)
                    }
                    candidateValue = cloneJson(definition.default)
                } else if (definition.required === true) {
                    throw new Error('Missing required dimension parameter: ' + key)
                }

                if (candidateValue !== undefined) {
                    validateParameter(key, candidateValue, definition, context)
                    resolved[key] = candidateValue
                }
            }

            baseOptions = model.getOptions()
            draft = {
                dimension: cloneJson(model.getDimension()),
                options: baseOptions ? cloneJson(baseOptions) : {}
            }

            for (i = 0; i < paramKeys.length; i++) {
                key = paramKeys[i]
                definition = parameterDefinitions[key]
                if (hasOwn(resolved, key) && typeof definition.apply === 'function') {
                    definition.apply(draft, resolved[key], resolved)
                }
            }

            modelValidator = model.getValidator()
            if (typeof modelValidator === 'function') {
                modelValidator(draft, resolved, context)
            }

            validateDimension(draft.dimension, context)
            finalOptions = normalizeAndValidateOptions(draft.options, draft.dimension, context)

            return {
                dimension: draft.dimension,
                options: finalOptions,
                dimensionJson: JSON.stringify(draft.dimension),
                optionsJson: finalOptions ? JSON.stringify(finalOptions) : null
            }
        },

        /**
         * @param {Internal.ItemStack} itemStack
         * @param {string | null} [requiredTag]
         * @returns {string}
         */
        resolveBlockIdFromStack: function (itemStack, requiredTag) {
            var item
            var block
            var blockKey
            var blockId
            if (!itemStack || itemStack.isEmpty()) {
                throw new Error('Material ItemStack is empty')
            }
            item = itemStack.getItem()
            if (typeof $BlockItem === 'undefined' || !(item instanceof $BlockItem)) {
                throw new Error('Material ItemStack is not a BlockItem')
            }
            block = item.getBlock()
            blockKey = $ForgeRegistries.BLOCKS.getKey(block)
            if (!blockKey) {
                throw new Error('Unregistered block on BlockItem')
            }
            blockId = String(blockKey.toString())
            validateBlockId(blockId, requiredTag || null, null, 'material stack', false)
            return blockId
        },

        /**
         * @param {Internal.ServerLevel} level
         * @param {BlockPos} pos
         * @param {DimensionDefinitionModel | string} modelOrId
         * @param {Object<string, any>} [values]
         * @returns {ResourceLocation | null}
         */
        createPortal: function (level, pos, modelOrId, values) {
            var payload = this.assemble(modelOrId, values, { server: level.getServer() })
            return InfinityPortalCreator.tryCreateCustomPortal(level, pos, payload.dimensionJson, payload.optionsJson)
        }
    }
})()
