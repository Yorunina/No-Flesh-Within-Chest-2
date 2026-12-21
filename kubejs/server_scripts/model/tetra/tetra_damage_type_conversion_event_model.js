// priority: 2000

/**
 * @param {string} eventId
 */
function TetraDamageTypeConversionEventModel(eventId) {
    this.eventId = eventId
    return this
}

TetraDamageTypeConversionEventModel.prototype = {
    /**
     * 策略按优先级执行，首次有效选型后停止分发。
     * @param {Internal.Entity} entity effect 来源实体
     * @param {Object} customData 本次分发的临时数据
     * @param {any[]} args 事件及附加参数
     */
    run: function (entity, customData, args) {
        const event = args[0]
        if (event.isDamageTypeSelected()) return

        const strategies = TetraEffectStrategyMap.byEvent[this.eventId]
        if (!strategies || !strategies.length) return

        let projectileStack = null
        if (entity instanceof $Projectile) {
            if (entity instanceof $TetraThrownModularItemEntity) projectileStack = entity.getThrownStack()
            entity = entity.getOwner()
        }
        if (!entity || !entity.isLiving()) return

        const eventArgs = [customData].concat(args)
        const sources = TetraEquipmentEffectCache.getEffectSources(entity, projectileStack)
        const strategyFuncList = CollectTetraEffectStrategies(this.eventId, strategies, sources, eventArgs)
        for (let model of strategyFuncList) {
            let func = model.getFunc()
            try {
                func.apply(null, model.getArgs())
            } catch (err) {
                HandleStrategyError(err, this.eventId, func.name)
            }
            if (event.isDamageTypeSelected()) break
        }
    },
}