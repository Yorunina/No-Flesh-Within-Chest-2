// priority: 2000
function DamageTypeConversionEventModel() {
    this.eventId = 'entity_damage_type_conversion'
}

DamageTypeConversionEventModel.prototype = {
    /** @param {Internal.DamageTypeConversionEventJS} event */
    run: function (event) {
        if (event.isDamageTypeSelected()) return

        const attacker = event.attacker
        const livingAttacker = attacker && attacker.isLiving()
        const direct = event.source.immediate
        const thrown = direct instanceof $TetraThrownModularItemEntity
        if (!livingAttacker && !thrown) return

        const args = [{}, event]
        if (livingAttacker) {
            const optional = $ChestCavityEntity.of(attacker)
            if (optional.isPresent()) {
                const ccInstance = optional.get().getChestCavityInstance()
                if (ccInstance) {
                    const slotMap = ccInstance.getListenerMap(this.eventId)
                    if (slotMap && slotMap.size() > 0) {
                        this.select(event, CollectOrganEventStrategies(ccInstance, slotMap, this.eventId, args))
                    }
                }
            }
        }
        if (event.isDamageTypeSelected()) return

        const projectileStack = thrown ? direct.getThrownStack() : null
        const owner = thrown ? direct.getOwner() : attacker
        if (owner && owner.isLiving()) {
            this.select(event, CollectTetraEffectEventStrategies(owner, projectileStack, this.eventId, args))
        }
    },
    select: function (event, strategies) {
        for (let strategy of strategies) {
            let func = strategy.getFunc()
            try {
                func.apply(null, strategy.getArgs())
            } catch (err) {
                HandleStrategyError(err, this.eventId, func.name)
            }
            if (event.isDamageTypeSelected()) return
        }
    },
}
