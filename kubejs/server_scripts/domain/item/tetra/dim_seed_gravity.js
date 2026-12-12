const DimSeedGravityUUID = UUID.fromString('81db4c5d-349d-4ea1-9297-9f39e752790f')

EntityEvents.spawned(event => {
    const entity = event.entity
    if (!(entity instanceof $LivingEntity)) return
    const level = /** @type {Internal.Level & Internal.InfinityOptionsAccess} */ (event.level)
    const seedWorld = String(level.dimension).startsWith('infinity:pregen_')
    if (!seedWorld && !entity.isPlayer()) return

    const gravity = entity.getAttribute('forge:entity_gravity')
    if (!gravity) return
    if (gravity.getModifier(DimSeedGravityUUID)) gravity.removeModifier(DimSeedGravityUUID)
    if (!seedWorld) return
    const scale = level.infinity$getOptions().getMavity()
    if (scale !== 1) {
        gravity.addTransientModifier(new $AttributeModifier(
            DimSeedGravityUUID, 'DimSeedGravity', scale - 1, $Operation.MULTIPLY_TOTAL))
    }
})
