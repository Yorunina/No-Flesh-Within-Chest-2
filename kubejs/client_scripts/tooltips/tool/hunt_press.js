// priority: 0
ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:hunt_seal')
    .addDefault(Text.translatable('hunt_press.seal.source').gray())
    .addDefault(Text.translatable('hunt_press.seal.use').gray())
    .addDefault(Text.translatable('hunt_press.seal.reward').gray()))

/**
 * @param {string} id
 * @param {string} trial
 */
function HuntPressMaterialTooltip(id, trial) {
    let source = trial ? Text.translatable('hunt_press.landmark.source', Text.translatable('hunt.kubejs.trial.' + trial))
        : Text.translatable('hunt_press.crystal.source')
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id)
        .addDefault(source.gray())
        .addDefault(Text.translatable('hunt_press.wild.' + id).gray())
        .addDefault(Text.translatable('hunt_press.material.use', Text.translatable('block.mbd2.specimen_press')).gray())
        .addDefault(Text.translatable('hunt_press.material.pair').gray()))
}

HuntPressMaterialTooltip('rift_crystal', '')
HuntPressMaterialTooltip('feast_salt', 'feast')
HuntPressMaterialTooltip('nursery_bud', 'nursery')
HuntPressMaterialTooltip('rose_thorn', 'rose')
HuntPressMaterialTooltip('furnace_iron', 'factory')
HuntPressMaterialTooltip('pulse_spring', 'dynamo')
