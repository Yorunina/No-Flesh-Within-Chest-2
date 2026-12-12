// priority: 1790

(function () {
    var flat = GetDimensionDefinitionModel('dim_seed/flat')
    if (!flat) throw new Error('Missing flat seed definition')
    var shared = flat.getParameters()
    var enabled = { type: 'integer', enum: [1] }
    var oreCount = { type: 'integer', min: 8, max: 32 }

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

    /** @param {boolean} islands */
    function registerTerrain(islands) {
        /** @type {Record<string, DimensionParameterSpec>} */
        var parameters = {
            biome: { type: 'biome', enum: shared.biome.enum },
            surface: { type: 'block', tag: shared.surface.tag },
            body: { type: 'block', tag: 'kubejs:dimension_body_blocks' },
            ore: { type: 'block', tag: 'kubejs:dimension_ore_blocks' },
            natural_ores: enabled, attempts: oreCount, size: oreCount,
            dungeons: enabled, village: enabled, coliseum: enabled, density: { type: 'integer', enum: [1, 2] },
            mavity: shared.mavity, time_scale: shared.time_scale, color: shared.color
        }
        if (!islands) parameters.sea_level = { type: 'integer', min: 32, max: 96 }
        RegisterDimensionDefinitionModel(new DimensionDefinitionModel({
            id: islands ? 'dim_seed/islands' : 'dim_seed/continent',
            dimension: { type: 'minecraft:overworld', generator: { type: 'minecraft:noise' } },
            parameters: parameters,
            /** @param {any} draft @param {any} values @param {any} context */
            validate: function (draft, values, context) {
                if (!values.ore && (values.attempts || values.size)) throw new Error('Missing ore sample')
                var structures = []
                if (values.village) structures.push('minecraft:village_plains')
                if (values.coliseum) structures.push('dungeons_arise:coliseum')
                if (values.density && !structures.length) throw new Error('Missing structure')
                var generator = draft.dimension.generator
                generator.biome_source = values.biome || islands
                    ? { type: 'minecraft:fixed', biome: values.biome || 'minecraft:plains' }
                    : { type: 'minecraft:multi_noise', preset: 'minecraft:overworld' }
                var settings = JSON.parse(String(/** @type {any} */ (InfinityPortalCreator).seedNoiseSettings(context.server, islands)))
                settings.ore_veins_enabled = !islands && !!values.natural_ores
                if (islands) {
                    settings.default_fluid = { Name: 'minecraft:air' }
                    settings.sea_level = 0
                    settings.aquifers_enabled = false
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
