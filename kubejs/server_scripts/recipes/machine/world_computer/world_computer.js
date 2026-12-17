// priority: 500
const WorldComputerMachineStructure = [["AAAAA", "ACCCA", "ACCCA", "ACCCA", "AAAAA"], ["ABBBA", "BFEFB", "BELEB", "BDKOB", "ABmBA"], ["ABBBA", "BH HB", "B N B", "BHMHB", "ABBBA"], ["ABBBA", "BIIIB", "BILIB", "BIIIB", "ABBBA"], ["AAAAA", "ABBBA", "ABBBA", "ABBBA", "AAAAA"]]
const WorldComputerMachineStructureMapping = { "F": "kubejs:computing_core", "I": "kubejs:world_renderer", "M": "biomancy:impermeable_membrane", "B": "createprism:brass_glass_casing", "A": "create:brass_casing", "H": "create_connected:kinetic_battery", "O": "kubejs:entity_simulator", "C": "kubejs:data_compressor", "K": "biomancy:flesh", "L": "kubejs:cerebral_brain_processor", "N": "create_power_loader:brass_chunk_loader", "D": "kubejs:quantum_dimension_resolver", "E": "kubejs:void_diffraction_vault" }
const WorldTokenGameRuleList = ['disableRaids', 'doDaylightCycle', 'doEntityDrops', 'doFireTick', 'doInsomnia', 'doMobLoot', 'doMobSpawning', 'doPatrolSpawning', 'doTraderSpawning', 'doVinesSpread', 'doWardenSpawning', 'doWeatherCycle', 'drowningDamage', 'fallDamage', 'fireDamage', 'freezeDamage', 'keepInventory', 'keepWallet', 'mobExplosionDropDecay', 'mobGriefing', 'naturalRegeneration', 'showDeathMessages', 'tntExplosionDropDecay', 'waterSourceConversion']
const WorldTokenCreativeList = ['create:creative_blaze_cake', 'create:creative_motor', 'minecraft:command_block', 'ars_nouveau:creative_source_jar', 'ars_nouveau:creative_spell_book', 'functionalstorage:max_storage_upgrade', 'sophisticatedbackpacks:stack_upgrade_omega_tier', 'sophisticatedbackpacks:inception_upgrade', 'kubejs:key_to_infinity', 'kubejs:bridge_mod']
const WorldTokenTetraList = ['kubejs:genesis_slate', 'kubejs:genesis_pillar']

ServerEvents.recipes(event => {
    MBDWork.on('mbd2:world_computer/r37', 'check', ctx => ProcessWorldTokenTetraRecipe(ctx, false))
    MBDWork.on('mbd2:world_computer/r37', 'start', ctx => ProcessWorldTokenTetraRecipe(ctx, false))
    MBDWork.on('mbd2:world_computer/r37', 'finish', ctx => ProcessWorldTokenTetraRecipe(ctx, true))
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 63,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "count": 16, "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "count": 16, "anyNbt": true}, {"slot": 0, "item": "kubejs:world_token_tetra", "anyNbt": true, "consume": false}],
        outputs: [],
        jei: true,
        structure: mbd2Pattern(WorldComputerMachineStructure, WorldComputerMachineStructureMapping)
    }).id('mbd2:world_computer/r37')

    MBDWork.on('mbd2:world_computer/r38', 'start', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            data.putInt('resource_bar', 512)
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r38', 'tick', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let resourceBar = data.getInt('resource_bar')
            let ccItem = machine.getItemStored('input_2')
            if (ccItem.is('create:chromatic_compound')) {
                let ccCount = ccItem ? ccItem.getCount() : 0
                data.putInt('resource_bar', Math.min(resourceBar + ccCount * 512, 1000000))
                machine.setItemStored('input_2', Item.empty)
            }
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r38', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let resourceBar = data.getInt('resource_bar')
            data.putInt('resource_bar', 0)
            if (Math.random() < Math.pow(resourceBar / 1000000, 2)) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 62,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "anyNbt": true}, {"slot": 0, "item": "kubejs:circuit_board", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:world_renderer"}],
        jei: true,
        minRPM: 128
    }).id('mbd2:world_computer/r38')

    MBDWork.on('mbd2:world_computer/r39', 'start', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            data.putInt('resource_bar', 1024)
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r39', 'tick', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let needUpdate = false
            let resourceBar = data.getInt('resource_bar')
            let ccItem = machine.getItemStored('input_2')
            if (ccItem.is('create:chromatic_compound')) {
                let ccCount = ccItem ? ccItem.getCount() : 0
                resourceBar = resourceBar + ccCount * 1024
                machine.setItemStored('input_2', Item.empty)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 20 == 0) {
                resourceBar = Math.floor(resourceBar * 0.98)
                needUpdate = true
            }
            if (needUpdate) {
                data.putInt('resource_bar', Math.min(resourceBar, 1000000))
            }
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r39', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let resourceBar = data.getInt('resource_bar')
            data.putInt('resource_bar', 0)
            if (Math.random() < Math.pow(resourceBar / 1000000, 2)) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 61,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "anyNbt": true}, {"slot": 0, "item": "kubejs:data_bus", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:data_compressor"}],
        jei: true,
        minRPM: 128
    }).id('mbd2:world_computer/r39')

    MBDWork.on('mbd2:world_computer/r40', 'check', ctx => {
        return ctx.getRemainingTime() < 3600 || ctx.getItemStored('input_2').getCount() >= 16
    })
    MBDWork.on('mbd2:world_computer/r40', 'start', ctx => {
            ctx.getItemStored('input_2').shrink(15)
            const machine = ctx.getMachine()
            const data = machine.getData()
            data.putInt('resource_bar', 8192)
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r40', 'tick', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let needUpdate = false
            let resourceBar = data.getInt('resource_bar')
            let ccItem = machine.getItemStored('input_2')
            if (ccItem.is('create:chromatic_compound')) {
                let ccCount = ccItem ? ccItem.getCount() : 0
                resourceBar = resourceBar + ccCount * 512
                machine.setItemStored('input_2', Item.empty)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 20 == 0) {
                resourceBar = Math.floor(resourceBar - 1024)
                if (resourceBar <= 0) {
                    data.putInt('resource_bar', 0)
                    return ctx.abortBatch()
                }
                needUpdate = true
            }
            if (needUpdate) {
                data.putInt('resource_bar', Math.min(resourceBar, 1000000))
            }
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r40', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let resourceBar = data.getInt('resource_bar')
            data.putInt('resource_bar', 0)
            if (Math.random() < Math.pow(resourceBar / 1000000, 2)) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 60,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "count": 1, "anyNbt": true}, {"slot": 0, "item": "biomancy:flesh", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:cerebral_brain_processor"}],
        jei: true,
        minRPM: 128
    }).id('mbd2:world_computer/r40')

    MBDWork.on('mbd2:world_computer/r41', 'start', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            tile.setPowerLevel(0)
            data.putInt('resource_bar', 1024)
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r41', 'tick', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let needUpdate = false
            let resourceBar = data.getInt('resource_bar')
            let ccItem = machine.getItemStored('input_2')
            if (ccItem.is('create:chromatic_compound')) {
                let ccCount = ccItem ? ccItem.getCount() : 0
                resourceBar = resourceBar + ccCount * 1024
                machine.setItemStored('input_2', Item.empty)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 20 == 0) {
                resourceBar = Math.floor(resourceBar * 0.99)
                needUpdate = true
            }
            if (needUpdate) {
                data.putInt('resource_bar', Math.min(resourceBar, 1000000))
                tile.setPowerLevel(Math.floor(resourceBar / 1000000 * 16))
            }
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r41', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let resourceBar = data.getInt('resource_bar')
            data.putInt('resource_bar', 0)
            tile.setPowerLevel(0)
            if (Math.random() < Math.pow((resourceBar > 500000) ? (2 - resourceBar / 500000) : (resourceBar / 500000), 2)) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 59,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "anyNbt": true}, {"slot": 0, "item": "createprism:brass_glass_casing", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:void_diffraction_vault"}],
        jei: true,
        minRPM: 128
    }).id('mbd2:world_computer/r41')

    MBDWork.on('mbd2:world_computer/r42', 'start', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            tile.setPowerLevel(0)
            data.putInt('resource_bar', 2048)
            data.putInt('target_resource', Math.floor(Math.random() * 1000000))
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r42', 'tick', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let needUpdate = false
            let resourceBar = data.getInt('resource_bar')
            let ccItem = machine.getItemStored('input_2')
            if (ccItem.is('create:chromatic_compound')) {
                let ccCount = ccItem ? ccItem.getCount() : 0
                resourceBar = resourceBar + ccCount * 2048
                machine.setItemStored('input_2', Item.empty)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 20 == 0) {
                resourceBar = Math.floor(resourceBar * 0.99)
                needUpdate = true
            }
            if (needUpdate) {
                let targetResource = data.getInt('target_resource')
                data.putInt('resource_bar', Math.min(resourceBar, 1000000))
                tile.setPowerLevel(Math.floor(Math.abs((resourceBar - targetResource)) / 1000000 * 16))
            }
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r42', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let resourceBar = data.getInt('resource_bar')
            data.putInt('resource_bar', 0)
            tile.setPowerLevel(0)
            let targetResource = data.getInt('target_resource')
            if (Math.random() < Math.pow((resourceBar > targetResource) ? (1000000 - resourceBar) / (1000000 - targetResource) : (resourceBar / targetResource), 2)) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 58,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "anyNbt": true}, {"slot": 0, "item": "kubejs:timing_module", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:computing_core"}],
        jei: true,
        minRPM: 128
    }).id('mbd2:world_computer/r42')

    MBDWork.on('mbd2:world_computer/r43', 'start', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            tile.setPowerLevel(0)
            data.putInt('resource_bar', 2048)
            data.putInt('target_resource', Math.floor(Math.random() * 1000000))
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r43', 'tick', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let needUpdate = false
            let resourceBar = data.getInt('resource_bar')
            let ccItem = machine.getItemStored('input_2')
            if (ccItem.is('create:chromatic_compound')) {
                let ccCount = ccItem ? ccItem.getCount() : 0
                resourceBar = resourceBar + ccCount * 2048
                machine.setItemStored('input_2', Item.empty)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 20 == 0) {
                resourceBar = Math.floor(resourceBar * 0.99)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 600 == 0 && ctx.getRemainingTime() != 3600) {
                let targetResource = data.getInt('target_resource')
                if (Math.abs(targetResource - resourceBar) > 150000) {
                    data.putInt('resource_bar', 0)
                    data.remove('target_resource')
                    tile.setPowerLevel(0)
                    return ctx.abortBatch()
                }
                data.putInt('target_resource', Clamp(targetResource + Math.floor(Math.random() * 300000) - 150000, 0, 1000000))
                needUpdate = true
            }
            if (needUpdate) {
                let targetResource = data.getInt('target_resource')
                data.putInt('resource_bar', Math.min(resourceBar, 1000000))
                tile.setPowerLevel(Math.floor(Math.abs((resourceBar - targetResource)) / 1000000 * 16))
            }
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r43', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let resourceBar = data.getInt('resource_bar')
            data.putInt('resource_bar', 0)
            tile.setPowerLevel(0)
            let targetResource = data.getInt('target_resource')
            if (Math.random() < Math.pow((resourceBar > targetResource) ? (1000000 - resourceBar) / (1000000 - targetResource) : (resourceBar / targetResource), 2)) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 57,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "anyNbt": true}, {"slot": 0, "item": "kubejs:spatial_stabilizer", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:quantum_dimension_resolver"}],
        jei: true,
        minRPM: 128
    }).id('mbd2:world_computer/r43')

    MBDWork.on('mbd2:world_computer/r44', 'start', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            tile.setPowerLevel(0)
            data.putInt('resource_bar', 2048)
            data.putInt('target_resource', Math.floor(Math.random() * 1000000))
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r44', 'tick', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let needUpdate = false
            let resourceBar = data.getInt('resource_bar')
            let ccItem = machine.getItemStored('input_2')
            if (ccItem.is('create:chromatic_compound')) {
                let ccCount = ccItem ? ccItem.getCount() : 0
                resourceBar = resourceBar + ccCount * 2048
                machine.setItemStored('input_2', Item.empty)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 20 == 0) {
                resourceBar = Math.floor(resourceBar * 0.99)
                needUpdate = true
            }
            if (ctx.getRemainingTime() % 600 == 0 && ctx.getRemainingTime() != 3600) {
                let targetResource = data.getInt('target_resource')
                data.putInt('target_resource', Clamp(targetResource + Math.floor(Math.random() * 300000) - 150000, 0, 1000000))
                needUpdate = true
            }
            if (needUpdate) {
                let targetResource = data.getInt('target_resource')
                data.putInt('resource_bar', Math.min(resourceBar, 1000000))
                tile.setPowerLevel(Math.floor(Math.abs((resourceBar - targetResource)) / 1000000 * 16))
            }
            return ctx.success()
        })
    MBDWork.on('mbd2:world_computer/r44', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const tile = ctx.getTile()
            const block = ctx.getBlock()
            const level = block.getLevel()
            let resourceBar = data.getInt('resource_bar')
            data.putInt('resource_bar', 0)
            tile.setPowerLevel(0)
            let targetResource = data.getInt('target_resource')
            if (Math.random() < Math.pow((resourceBar > targetResource) ? (1000000 - resourceBar) / (1000000 - targetResource) : (resourceBar / targetResource), 2)) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 56,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "anyNbt": true}, {"slot": 0, "item": "minecraft:ender_eye", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:entity_simulator"}],
        jei: true,
        minRPM: 128
    }).id('mbd2:world_computer/r44')

    const weatherTypes = ['clear', 'rain', 'thunder']
    function weatherType(ctx) {
        return weatherTypes[ctx.getItemStored('input_1').getOrCreateTag().getInt('state')]
    }
    MBDWork.on('mbd2:world_computer/r45', 'check', ctx => !!weatherType(ctx))
    MBDWork.on('mbd2:world_computer/r45', 'finish', ctx => {
        ctx.getLevel().server.runCommandSilent('weather ' + weatherType(ctx))
        return ctx.success()
    })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 55,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "count": 16, "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "count": 16, "anyNbt": true}, {"slot": 0, "item": "kubejs:world_token_weather", "anyNbt": true, "consume": false}],
        outputs: [],
        jei: true,
        structure: mbd2Pattern(WorldComputerMachineStructure, WorldComputerMachineStructureMapping)
    }).id('mbd2:world_computer/r45')

    MBDWork.on('mbd2:world_computer/r46', 'check', ctx => ctx.getItemStored('input_1').getOrCreateTag().getInt('state') >= 0 && ctx.getItemStored('input_1').getOrCreateTag().getInt('state') < WorldTokenGameRuleList.length)
    MBDWork.on('mbd2:world_computer/r46', 'finish', ctx => {
            const block = ctx.getBlock()
            const level = block.getLevel()

            const machine = ctx.getMachine()
            const tokenItem = machine.getItemStored('input_1')
            const nbt = tokenItem.getOrCreateTag()

            const gameRuleStr = WorldTokenGameRuleList[nbt.getInt('state')]
            let res = level.gameRules.kjs$getBoolean(gameRuleStr)
            level.gameRules.set(gameRuleStr, res ? 'false' : 'true')
            return ctx.success()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 54,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "count": 16, "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "count": 16, "anyNbt": true}, {"slot": 0, "item": "kubejs:world_token_gamerule", "anyNbt": true, "consume": false}],
        outputs: [],
        jei: true,
        structure: mbd2Pattern(WorldComputerMachineStructure, WorldComputerMachineStructureMapping)
    }).id('mbd2:world_computer/r46')

    MBDWork.on('mbd2:world_computer/r47', 'check', ctx => ctx.getItemStored('output_1').isEmpty() && ctx.getItemStored('input_1').getOrCreateTag().getInt('state') >= 0 && ctx.getItemStored('input_1').getOrCreateTag().getInt('state') < WorldTokenCreativeList.length)
    MBDWork.on('mbd2:world_computer/r47', 'finish', ctx => {
            const machine = ctx.getMachine()
            const tokenItem = machine.getItemStored('input_1')
            const nbt = tokenItem.getOrCreateTag()
            const creativeItem = WorldTokenCreativeList[nbt.getInt('state')]
            machine.setItemStored('output_1', Item.of(creativeItem))
            return ctx.success()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 3600,
        scripted: true,
        priority: 53,
        inputs: [{"slot": 2, "item": "kubejs:reverse_causality_chip", "count": 16, "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "count": 16, "anyNbt": true}, {"slot": 0, "item": "kubejs:world_token_creative", "anyNbt": true, "consume": false}],
        outputs: [],
        jei: true,
        structure: mbd2Pattern(WorldComputerMachineStructure, WorldComputerMachineStructureMapping)
    }).id('mbd2:world_computer/r47')

    MBDWork.on('mbd2:world_computer/r48', 'check', ctx => {
            let input = ctx.getItemStored('input_1')
            let out = ctx.getItemStored('output_1')
            return validWorldMantleInputTarget(input) && (out.isEmpty() || (out.is(input) && out.getCount() < out.getMaxStackSize()))
        })
    MBDWork.on('mbd2:world_computer/r48', 'finish', ctx => {
            const machine = ctx.getMachine()
            const outputExtract = machine.getItemStored('output_1')
            const inputTarget = machine.getItemStored('input_1')
            if (!validWorldMantleInputTarget(inputTarget)) return ctx.success()
            let outputItem = inputTarget.withCount(1)
            if (!outputExtract || outputExtract.isEmpty()) {
                machine.setItemStored('output_1', outputItem)
            } else if (outputExtract.is(outputItem) && outputExtract.getCount() < outputItem.getMaxStackSize()) {
                machine.setItemStored('output_1', outputItem.withCount(Math.min(outputExtract.getCount() + 1, outputItem.getMaxStackSize())))
            }
            return ctx.success()
        })
    event.custom({
        type: "mbd2:world_computer",
        duration: 6000,
        scripted: true,
        priority: 52,
        inputs: [{"slot": 2, "item": "kubejs:source_focus_crystal", "anyNbt": true}, {"slot": 1, "item": "create:chromatic_compound", "count": 16, "anyNbt": true}],
        outputs: [],
        jei: true,
        structure: mbd2Pattern(WorldComputerMachineStructure, WorldComputerMachineStructureMapping)
    }).id('mbd2:world_computer/r48')

})

/**
 *
 * @param {Internal.ItemStack} input
 */
function validWorldMantleInputTarget(input) {
    if (input.hasTag('forge:raw_materials')) return true
    if (input.hasTag('forge:gems')) return true
    if (input.hasTag('minecraft:flowers')) return true
    if (input.isEdible()) return true
    if (input.hasTag('forge:books')) return true
    if (String(input.id) == 'minecraft:potion') return true
    return false
}

/**
 * 检查工匠令牌及空输出栏；开始加工和写入产物前共用。
 * @param {Internal.Context} ctx
 * @param {boolean} produce 是否在检查通过后产出
 * @returns {Internal.Result}
 */
function ProcessWorldTokenTetraRecipe(ctx, produce) {
    let machine = ctx.getMachine()
    if (!machine.getItemStored('output_1').isEmpty()) {
        return ctx.error(Text.translatable('message.kubejs.world_token_tetra.output_occupied'))
    }
    let token = machine.getItemStored('input_1')
    if (!token.is('kubejs:world_token_tetra')) {
        return ctx.error(Text.translatable('message.kubejs.world_token_tetra.invalid_state'))
    }
    let state = token.getOrCreateTag().getInt('state')
    if (state < 0 || state >= WorldTokenTetraList.length) {
        return ctx.error(Text.translatable('message.kubejs.world_token_tetra.invalid_state'))
    }
    if (produce) machine.setItemStored('output_1', Item.of(WorldTokenTetraList[state]))
    return ctx.success()
}