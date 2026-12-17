// priority: 500
/**
 * @param {Player} owner
 */
function IncrGrowthVatRuns(owner) {
    if (!owner) return
    owner.stats.add(global.STAT_GROWTH_VAT_RUNS, 1)
}

const GrowthVatOutputSlotsList = ['slot_1', 'slot_2', 'slot_3', 'slot_4', 'slot_5', 'slot_6']
ServerEvents.recipes(event => {
    MBDWork.on('mbd2:growth_vat/r05', 'check', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            if (fluid.hasTag('kubejs:nutrients_fluid') && fluid.getAmount() >= 250) return ctx.success()
            return ctx.error('')
        })
    MBDWork.on('mbd2:growth_vat/r05', 'finish', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            GrowthVatOutputSlotsList.forEach(pSlotId => {
                let item = machine.getItemStored(pSlotId)
                if (!item || item.isEmpty()) return
                UnformedTumorGrowth(machine, item, pSlotId)
            })
            IncrGrowthVatRuns(machine.getOwner())
            machine.removeFluidFromTank('nutrient_solution', 250, false)
            return ctx.success()
        })
    event.custom({
        type: "mbd2:growth_vat",
        duration: 900,
        scripted: true,
        priority: 95,
        inputs: [{"slot": 3, "item": "kubejs:simple_culture_medium", "anyNbt": true, "consume": false}],
        outputs: []
    }).id('mbd2:growth_vat/r05')

    MBDWork.on('mbd2:growth_vat/r06', 'check', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            if (fluid.hasTag('kubejs:nutrients_fluid') && fluid.getAmount() >= 250) return ctx.success()
            return ctx.error('')
        })
    MBDWork.on('mbd2:growth_vat/r06', 'finish', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            GrowthVatOutputSlotsList.forEach(pSlotId => {
                let item = machine.getItemStored(pSlotId)
                if (!item || item.isEmpty()) {
                    SpawnUnformedTumor(machine, fluid, pSlotId)
                } else {
                    UnformedTumorGrowth(machine, item, pSlotId)
                }
            })
            IncrGrowthVatRuns(machine.getOwner())
            machine.removeFluidFromTank('nutrient_solution', 250, false)
            return ctx.success()
        })
    event.custom({
        type: "mbd2:growth_vat",
        duration: 900,
        scripted: true,
        priority: 94,
        inputs: [{"slot": 3, "item": "kubejs:culture_medium", "anyNbt": true, "consume": false}],
        outputs: []
    }).id('mbd2:growth_vat/r06')

    MBDWork.on('mbd2:growth_vat/r07', 'check', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            if (fluid.hasTag('kubejs:nutrients_fluid') && fluid.getAmount() >= 250) return ctx.success()
            return ctx.error('')
        })
    MBDWork.on('mbd2:growth_vat/r07', 'finish', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            GrowthVatOutputSlotsList.forEach(pSlotId => {
                let item = machine.getItemStored(pSlotId)
                if (item && !item.isEmpty()) {
                    UnformedTumorMutationGrowth(machine, fluid, item, pSlotId)
                }
            })
            IncrGrowthVatRuns(machine.getOwner())
            machine.removeFluidFromTank('nutrient_solution', 250, false)
            return ctx.success()
        })
    event.custom({
        type: "mbd2:growth_vat",
        duration: 900,
        scripted: true,
        priority: 93,
        inputs: [{"slot": 3, "item": "kubejs:mutation_culture_medium", "anyNbt": true, "consume": false}],
        outputs: []
    }).id('mbd2:growth_vat/r07')

    MBDWork.on('mbd2:growth_vat/r08', 'check', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            if (fluid.hasTag('kubejs:nutrients_fluid') && fluid.getAmount() >= 250) return ctx.success()
            return ctx.error('')
        })
    MBDWork.on('mbd2:growth_vat/r08', 'finish', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            /**@type {Internal.ItemStack[]} */
            let outputItems = []
            let emptySlots = []
            GrowthVatOutputSlotsList.forEach(pSlotId => {
                let item = machine.getItemStored(pSlotId)
                if (!item || item.isEmpty()) {
                    emptySlots.push(pSlotId)
                } else {
                    outputItems = outputItems.concat(ProliferateTumor(machine, fluid, item, pSlotId))
                }
            })
            if (outputItems.length > emptySlots.length) {
                outputItems = outputItems.slice(0, emptySlots.length)
            }
            emptySlots.forEach((pSlotId, index) => {
                let pOutput = outputItems[index]
                if (pOutput && !pOutput.isEmpty()) {
                    machine.setItemStored(pSlotId, pOutput)
                }
            })
            IncrGrowthVatRuns(machine.getOwner())
            machine.removeFluidFromTank('nutrient_solution', 250, false)
            return ctx.success()
        })
    event.custom({
        type: "mbd2:growth_vat",
        duration: 900,
        scripted: true,
        priority: 92,
        inputs: [{"slot": 3, "item": "kubejs:proliferation_culture_medium", "anyNbt": true, "consume": false}],
        outputs: []
    }).id('mbd2:growth_vat/r08')

    MBDWork.on('mbd2:growth_vat/r09', 'check', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            if (fluid.hasTag('kubejs:nutrients_fluid') && fluid.getAmount() >= 250) return ctx.success()
            return ctx.error('')
        })
    MBDWork.on('mbd2:growth_vat/r09', 'finish', ctx => {
            const machine = ctx.getMachine()
            if (machine.getFluidAmount() < 250) return false
            let fluid = Fluid.of(machine.getFluidId(), machine.getFluidAmount())
            let unformedTumorList = []
            GrowthVatOutputSlotsList.forEach(pSlotId => {
                let item = machine.getItemStored(pSlotId)
                if (!item || item.isEmpty()) return
                if (!item.is('kubejs:unformed_tumor')) return
                unformedTumorList.push({ item: item, slotId: pSlotId })
            })
            MixUnformedTumorAttri(machine, fluid, unformedTumorList)
            IncrGrowthVatRuns(machine.getOwner())
            machine.removeFluidFromTank('nutrient_solution', 250, false)
            return ctx.success()
        })
    event.custom({
        type: "mbd2:growth_vat",
        duration: 900,
        scripted: true,
        priority: 91,
        inputs: [{"slot": 3, "item": "kubejs:mixed_culture_medium", "anyNbt": true, "consume": false}],
        outputs: []
    }).id('mbd2:growth_vat/r09')

})
