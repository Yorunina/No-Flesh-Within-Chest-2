// priority: 500
/**
 * 增加器官加工台完成次数统计。
 * @param {Internal.ServerPlayer | null} owner
 * @returns {void}
 */
function incrORGANPROCESSINGTABLERuns(owner) {
    if (!owner) return
    owner.stats.add(global.STAT_ORGAN_PROCESSING_TABLE_RUNS, 1)
}
const organProcessingTableStructure = [
    ['BAB', 'AAA', 'B B'],
    ['DCD', 'C C', 'DmD'],
    ['BAB', 'AAA', 'BAB']
]
const organProcessingTableStructureMapping = {
    A: 'biomancy:smooth_primal_flesh',
    B: 'kubejs:flesh_casing',
    C: 'biomancy:primal_permeable_membrane',
    D: 'biomancy:ornate_flesh'
}
ServerEvents.recipes(event => {
    MBDWork.on('mbd2:organ_processing_table/r13', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const nutritionitem = machine.getItemStored('input_3')
            if (nutritionitem.getId() != 'biomancy:nutrient_paste') return ctx.error('')
            let nutritioncount = nutritionitem.getCount()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar + nutritioncount * 3 > 1000) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r13', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const nutritionitem = machine.getItemStored('input_3')
            let nutritioncount = nutritionitem.getCount()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar + nutritioncount * 3)
            nutritionitem.shrink(nutritioncount)
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 1,
        scripted: true,
        priority: 87,
        inputs: [],
        outputs: []
    }).id('mbd2:organ_processing_table/r13')

    MBDWork.on('mbd2:organ_processing_table/r14', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 20) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r14', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 20)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 86,
        inputs: [{"slot": 0, "item": "create:water_wheel", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:water_wheel"}],
        jei: true,
        minRPM: 256
    }).id('mbd2:organ_processing_table/r14')

    MBDWork.on('mbd2:organ_processing_table/r15', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_1')
            if (!item.nbt?.CapturedEntity?.ChestCavity?.Inventory) return ctx.error('')
            const hasSaw = item.nbt?.CapturedEntity?.ChestCavity?.Inventory?.some(slot => slot.id === 'create:mechanical_saw')
            if (!hasSaw) return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 100) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r15', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 100)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 85,
        inputs: [{"slot": 0, "item": "create_biotech:large_cardboard_box", "nbt": "{CapturedEntity:{id:\"crittersandcompanions:otter\"},CapturedEntityDescId:\"entity.crittersandcompanions.otter\"}"}, {"slot": 1, "item": "kubejs:flesh_mechanism", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:mechanical_saw"}],
        jei: true,
        minRPM: 256
    }).id('mbd2:organ_processing_table/r15')

    MBDWork.on('mbd2:organ_processing_table/r16', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_1')
            if (!item.nbt?.CapturedEntity?.ChestCavity?.Inventory) return ctx.error('')
            const hasSaw = item.nbt?.CapturedEntity?.ChestCavity?.Inventory?.some(slot => slot.id === 'create:encased_fan')
            if (!hasSaw) return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 100) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r16', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 100)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 84,
        inputs: [{"slot": 0, "item": "create_biotech:large_cardboard_box", "nbt": "{CapturedEntity:{id:\"cataclysm:netherite_ministrosity\"},CapturedEntityDescId:\"entity.cataclysm.netherite_ministrosity\"}"}, {"slot": 1, "item": "kubejs:flesh_mechanism", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:encased_fan"}],
        jei: true,
        minRPM: 256
    }).id('mbd2:organ_processing_table/r16')

    MBDWork.on('mbd2:organ_processing_table/r17', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_1')
            if (!item.nbt?.CapturedEntity?.ChestCavity?.Inventory) return ctx.error('')
            const hasSaw = item.nbt?.CapturedEntity?.ChestCavity?.Inventory?.some(slot => slot.id === 'create:mechanical_mixer')
            if (!hasSaw) return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 100) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r17', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 100)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 83,
        inputs: [{"slot": 0, "item": "create_biotech:large_cardboard_box", "nbt": "{CapturedEntity:{id:\"minecraft:warden\"},CapturedEntityDescId:\"entity.minecraft.warden\"}"}, {"slot": 1, "item": "kubejs:flesh_mechanism", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:mechanical_mixer"}],
        jei: true,
        minRPM: 256
    }).id('mbd2:organ_processing_table/r17')

    MBDWork.on('mbd2:organ_processing_table/r18', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_1')
            if (!item.nbt?.CapturedEntity?.ChestCavity?.Inventory) return ctx.error('')
            const hasSaw = item.nbt?.CapturedEntity?.ChestCavity?.Inventory?.some(slot => slot.id === 'create:deployer')
            if (!hasSaw) return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 200) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r18', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 200)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 82,
        inputs: [{"slot": 0, "item": "create_biotech:large_cardboard_box", "nbt": "{CapturedEntity:{id:\"cataclysm:the_prowler\"},CapturedEntityDescId:\"entity.cataclysm.the_prowler\"}"}, {"slot": 1, "item": "kubejs:flesh_mechanism", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:deployer"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r18')

    MBDWork.on('mbd2:organ_processing_table/r19', 'check', ctx => {
            const machine = ctx.getMachine()
            if (!machine.getOwner() || !machine.getItemStored('output_1').isEmpty()) return false
            const data = machine.getData()
            const item = machine.getItemStored('input_1')
            let nbt = item.getNbt()
            if (nbt === null) return ctx.error('')
            if (!nbt.contains('chestcavity:organ_compatibility')) return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 30) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r19', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_1')
            let nbt = item.getNbt()
            nbt.remove('chestcavity:organ_compatibility')
            machine.setItemStored('output_1', item.copyAndClear())
            item.shrink(1)
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 30)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            if (!AStages.playerHasStage(machine.getOwner(), 'ftb_advance_organ_processing_table_2')) {
                AStages.addStageToPlayer(machine.getOwner(), 'ftb_advance_organ_processing_table_2')
            }
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 81,
        inputs: [],
        outputs: [],
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r19')

    MBDWork.on('mbd2:organ_processing_table/r20', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_2')
            if (item.getId() != 'kubejs:factory_heart') return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r20', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 80,
        inputs: [{"slot": 0, "item": "create:belt_connector", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:belt_connecter"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r20')

    MBDWork.on('mbd2:organ_processing_table/r21', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r21', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 79,
        inputs: [{"slot": 0, "item": "create:smart_chute", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:smart_chute"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r21')

    MBDWork.on('mbd2:organ_processing_table/r22', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r22', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 78,
        inputs: [{"slot": 0, "item": "create:brass_funnel", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:brass_funnel"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r22')

    MBDWork.on('mbd2:organ_processing_table/r23', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r23', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 77,
        inputs: [{"slot": 0, "item": "kubejs:animal_stomach", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:magnetic_stomach"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r23')

    MBDWork.on('mbd2:organ_processing_table/r24', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item2 = machine.getItemStored('input_2')
            if (item2.getId() != 'kubejs:factory_ingot') return ctx.error('')
            const item1 = machine.getItemStored('input_1')
            if (item1.isEmpty()) return ctx.error('')
            if (item1.getMod() != 'create') return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 10) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r24', 'finish', ctx => {
            const machine = ctx.getMachine()
            machine.getItemStored('input_1').shrink(1)
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 10)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            let chance = Math.floor(Math.random() * 101)
            if (chance == 100) {
                return ctx.success()
            }
            return ctx.miss()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 100,
        scripted: true,
        priority: 76,
        inputs: [],
        outputs: [{"slot": 0, "item": "kubejs:search_everything"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r24')

    MBDWork.on('mbd2:organ_processing_table/r25', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_2')
            const entity = machine.getOwner()
            if (!entity || !entity.chestCavityInstance || entity.playerType == 'playershells:innate') return false
            const chestCavity = entity.chestCavityInstance
            if (chestCavity.getInventoryType() == 'kubejs:factory') return ctx.error('')
            if (item.getId() != 'kubejs:factory_heart') return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 980) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r25', 'finish', ctx => {
            const machine = ctx.getMachine()
            const entity = machine.getOwner()
            if (!entity || !entity.chestCavityInstance || entity.playerType == 'playershells:innate') return ctx.error('')
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 980)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            const chestCavity = entity.chestCavityInstance
            chestCavity.setInventoryType('kubejs:factory')
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 1200,
        scripted: true,
        priority: 75,
        inputs: [{"slot": 0, "item": "create:cogwheel", "count": 64, "anyNbt": true}],
        outputs: [],
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r25')

    MBDWork.on('mbd2:organ_processing_table/r26', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_2')
            if (item.getId() != 'kubejs:wrench') return ctx.error('')
            if (TetraJSUtils.getImprovementLevel(item, 'wrench/cogwheel', 'wrench_sensor') != 4) return ctx.error('')
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 800) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r26', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            const item = machine.getItemStored('input_2')
            if (item.getId() != 'kubejs:wrench') return ctx.error('')
            if (TetraJSUtils.getImprovementLevel(item, 'wrench/cogwheel', 'wrench_sensor') != 4) return ctx.error('')
            item.shrink(1)
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 800)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 1200,
        scripted: true,
        priority: 74,
        inputs: [{"slot": 0, "item": "create:experience_nugget", "count": 64, "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:enchanting_stresssourse"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r26')

    MBDWork.on('mbd2:organ_processing_table/r27', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r27', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 73,
        inputs: [{"slot": 0, "item": "kubejs:animal_intestine", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:teleport_intestine"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r27')

    MBDWork.on('mbd2:organ_processing_table/r28', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r28', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 72,
        inputs: [{"slot": 0, "item": "kubejs:animal_spleen", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:recovery_spleen"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r28')

    MBDWork.on('mbd2:organ_processing_table/r29', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r29', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 71,
        inputs: [{"slot": 0, "item": "kubejs:animal_muscle", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:wrench_muscle"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r29')

    MBDWork.on('mbd2:organ_processing_table/r30', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r30', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 70,
        inputs: [{"slot": 0, "item": "kubejs:belt_connecter", "anyNbt": true}, {"slot": 1, "item": "kubejs:worm_larva", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:gula_belt"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r30')

    MBDWork.on('mbd2:organ_processing_table/r31', 'check', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            if (nutritionbar < 300) return ctx.error('')
            return ctx.success()
        })
    MBDWork.on('mbd2:organ_processing_table/r31', 'finish', ctx => {
            const machine = ctx.getMachine()
            const data = machine.getData()
            let nutritionbar = data.getInt('nutrition_bar')
            data.putInt('nutrition_bar', nutritionbar - 300)
            incrORGANPROCESSINGTABLERuns(machine.getOwner())
            return ctx.success()
        })
    event.custom({
        type: "mbd2:organ_processing_table",
        duration: 200,
        scripted: true,
        priority: 69,
        inputs: [{"slot": 0, "item": "kubejs:belt_connecter", "anyNbt": true}, {"slot": 1, "item": "kubejs:flame_crystal", "anyNbt": true}],
        outputs: [{"slot": 0, "item": "kubejs:mechanized_belt"}],
        jei: true,
        minRPM: 256,
        structure: mbd2Pattern(organProcessingTableStructure, organProcessingTableStructureMapping)
    }).id('mbd2:organ_processing_table/r31')

})
