// priority: 500
ServerEvents.recipes(event => {
    function tier(id, low, high, torque) {
        MBDWork.on(id, 'check', ctx => {
            let owner = ctx.getOwner()
            if (!owner || !owner.chestCavityInstance) return false
            let score = owner.chestCavityInstance.getOrganScore('kubejs:stress')
            return score > low && score <= high
        })
        event.custom({type: 'mbd2:stress_extract', duration: 1200, inputs: [], outputs: [], scripted: true, torque: torque}).id(id)
    }
    tier('mbd2:stress_extract/r32', 0, 5, 32)
    tier('mbd2:stress_extract/r33', 5, 10, 64)
    tier('mbd2:stress_extract/r34', 10, 15, 96)
    tier('mbd2:stress_extract/r35', 15, 20, 128)
    tier('mbd2:stress_extract/r36', 20, Infinity, 576)
})
