const $IPowerContainer = Java.loadClass('io.github.edwinmindcraft.apoli.api.component.IPowerContainer')
const preventChestCavityReplacement = new ResourceLocation('kubejs:prevent_chest_cavity_replacement')

ChestCavityEvents.canReplaceChestCavity(event => {
    const powers = $IPowerContainer.get(event.entity).resolve().orElse(null)
    if (powers && powers.hasPower(preventChestCavityReplacement)) event.cancel()
})
