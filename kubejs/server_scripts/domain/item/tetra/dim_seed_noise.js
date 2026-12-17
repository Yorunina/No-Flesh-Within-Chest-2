// priority: 1790

(function () {
    var flat = GetDimensionDefinitionModel('dim_seed/flat')
    if (!flat) throw new Error('Missing flat seed definition')
    var shared = flat.getParameters()
    var enabled = { type: 'integer', enum: [1] }
    var oreCount = { type: 'integer', min: 8, max: 32 }

    var seed = /** @type {any} */ (global)
    /** @param {Internal.MinecraftServer} server */
    function refreshImprints(server) {
        var sites = new $CompoundTag()
        var registries = server.registryAccess()
        var structures = registries.registryOrThrow($Registries.STRUCTURE)
        registries.registryOrThrow($Registries.STRUCTURE_SET).forEach(set => {
            set.structures().forEach(entry => {
                var id = structures.getKey(entry.structure().value())
                if (id) sites.putBoolean(String(id), true)
            })
        })
        var biomes = new $CompoundTag()
        registries.registryOrThrow($Registries.BIOME).keySet().forEach(id => biomes.putBoolean(String(id), true))
        if (sites.equals(seed.getDimSeedSites()) && biomes.equals(seed.getDimSeedBiomes())) return
        seed.setDimSeedSites(sites)
        seed.setDimSeedBiomes(biomes)
        server.getPlayerList().getPlayers().forEach(syncImprints)
    }
    /** @param {Player|Internal.ServerPlayer} player */
    function syncImprints(player) {
        player.sendData('dim_seed_sites', seed.getDimSeedSites())
        player.sendData('dim_seed_biomes', seed.getDimSeedBiomes())
    }
    ServerEvents.loaded(event => refreshImprints(event.server))
    LevelEvents.loaded(event => {
        if (event.server.isReady() && String(event.level.dimension).startsWith('infinity:')) refreshImprints(event.server)
    })
    PlayerEvents.loggedIn(event => syncImprints(event.player))

    /** @param {any} rule @param {string} body */
    function replaceRock(rule, body) {
        if (rule.type === 'minecraft:sequence') {
            rule.sequence.forEach(/** @param {any} child */ child => replaceRock(child, body))
        } else if (rule.type === 'minecraft:condition') {
            replaceRock(rule.then_run, body)
        } else if (rule.type === 'minecraft:block' && (rule.result_state.Name === 'minecraft:stone' || rule.result_state.Name === 'minecraft:deepslate')) {
            rule.result_state = { Name: body }
        }
    }

    /** @param {Record<string, number>} values */
    function islandDensity(values) {
        /** @param {any} a @param {any} b */
        function add(a, b) { return { type: 'minecraft:add', argument1: a, argument2: b } }
        /** @param {number} factor @param {any} field */
        function mul(factor, field) { return { type: 'minecraft:mul', argument1: factor, argument2: field } }
        /** @param {any} field @param {number} limit */
        function clamp(field, limit) { return { type: 'minecraft:clamp', input: field, min: -limit, max: limit } }
        /** @param {string} id @param {number} scale */
        function horizontal(id, scale) {
            return { type: 'minecraft:cache_2d', argument: { type: 'minecraft:noise', noise: id, xz_scale: scale, y_scale: 0 } }
        }

        var scale = 256 / (96 * Math.pow(2, values.island_scale / 4))
        var threshold = 0.16 - 0.032 * values.island_density
        var thickness = 13 + 2 * values.island_thickness
        var spread = 10 * (4 + values.island_spread)
        var footprint = clamp(mul(3, add(-threshold, horizontal('minecraft:pillar_rareness', scale))), 1)
        var shift = mul(spread, clamp(horizontal('minecraft:cave_layer', scale / 3), 0.65))
        var height = { type: 'minecraft:y_clamped_gradient', from_y: 0, to_y: 256, from_value: -112, to_value: 144 }
        var distance = { type: 'minecraft:abs', argument: { type: 'minecraft:half_negative', argument: add(height, shift) } }
        var detail = clamp(mul(0.45, 'minecraft:end/base_3d_noise'), 0.22)
        var shape = add(add(footprint, detail), mul(-1 / thickness, distance))
        var density = { type: 'minecraft:interpolated', argument: { type: 'minecraft:blend_density', argument: shape } }
        return { type: 'minecraft:squeeze', argument: mul(0.64, density) }
    }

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
        var entries = ids.map((id, i) => {
            if (ids.indexOf(id) !== i) throw new Error('Duplicate biome: ' + id)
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
                var structures = values.structures || []
                if (values.density && !structures.length) throw new Error('Missing structure')
                var generator = draft.dimension.generator
                var settings = JSON.parse(String(/** @type {any} */ (InfinityPortalCreator).seedNoiseSettings(context.server, islands)))
                var biomes = values.biomes || []
                if (values.biome && biomes.length) throw new Error('Conflicting biome imprints')
                var biome = values.biome || biomes[0]
                if (biomes.length > 1) generator.biome_source = compositeBiomes(settings.noise_router, biomes, values.biome_scale)
                else if (biome || islands) generator.biome_source = { type: 'minecraft:fixed', biome: biome || 'minecraft:plains' }
                else generator.biome_source = { type: 'minecraft:multi_noise', preset: 'minecraft:overworld' }
                settings.ore_veins_enabled = !islands && !!values.natural_ores
                if (islands) {
                    settings.default_fluid = { Name: 'minecraft:air' }
                    settings.sea_level = 0
                    settings.aquifers_enabled = false
                    settings.noise_router.final_density = islandDensity(values)
                } else if (values.sea_level) settings.sea_level = values.sea_level
                if (values.body) {
                    settings.default_block = { Name: values.body }
                    replaceRock(settings.surface_rule, values.body)
                }
                if (values.ore === settings.default_block.Name) throw new Error('Ore matches the terrain material')
                if (values.surface) {
                    var top = {
                        type: 'minecraft:condition',
                        if_true: { type: 'minecraft:stone_depth', surface_type: 'floor', offset: 0, add_surface_depth: false, secondary_depth_range: 0 },
                        then_run: { type: 'minecraft:block', result_state: { Name: values.surface } }
                    }
                    settings.surface_rule = { type: 'minecraft:sequence', sequence: [
                        islands ? top : { type: 'minecraft:condition', if_true: { type: 'minecraft:above_preliminary_surface' }, then_run: top },
                        settings.surface_rule
                    ] }
                }
                generator.settings = settings
                /** @type {Record<string, any>} */
                var rules = draft.options.seed_worldgen = {
                    natural_ores: !!values.natural_ores, dungeons: !!values.dungeons,
                    structures: structures, density: 1 + (values.density || 0)
                }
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
