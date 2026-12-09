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
        let event = args[0]
        if (event.isDamageTypeSelected()) return

        let strategies = TetraEffectStrategyMap.byEvent
            ? TetraEffectStrategyMap.byEvent[this.eventId]
            : Object.keys(TetraEffectStrategyMap)
                .map(effectId => TetraEffectStrategyMap[effectId])
                .filter(model => model.strategyMap[this.eventId])
        if (!strategies || !strategies.length) return

        let projectileStack = null
        if (entity instanceof $Projectile) {
            if (entity instanceof $TetraThrownModularItemEntity) projectileStack = entity.getThrownStack()
            entity = entity.getOwner()
        }
        if (!entity || !entity.isLiving()) return
        let eventArgs = [customData].concat(args)

        let sources = TetraEquipmentEffectCache.getEffectSources(entity, projectileStack)
        let strategyFuncList = []
        let queue = (handler, source) => {
            let model = new PriorityArgsModel(handler, eventArgs.concat(source))
            model.order = strategyFuncList.length
            strategyFuncList.push(model)
        }
        strategies.forEach(strategyModel => {
            let group = sources.get(strategyModel.effectId)
            if (!group) return
            let tetraEventStrategy = strategyModel.strategyMap[this.eventId]

            tetraEventStrategy['only'].forEach(entry => {
                let availableSources = entry.availableSources
                let strongest = null
                group.sources.forEach(source => {
                    if (availableSources && availableSources.length && availableSources.indexOf(source.location) === -1) return
                    if (!strongest || source.level > strongest.level) {
                        strongest = source
                    }
                })
                if (strongest) {
                    queue(entry.handler, strongest)
                }
            })
            tetraEventStrategy['default'].forEach(entry => {
                let availableSources = entry.availableSources
                group.sources.forEach(source => {
                    if (availableSources && availableSources.length && availableSources.indexOf(source.location) === -1) return
                    queue(entry.handler, source)
                })
            })
        })

        strategyFuncList.sort((a, b) => {
            return b.getPriority() - a.getPriority() || a.order - b.order
        })
        for (let model of strategyFuncList) {
            let func = model.getFunc()
            let strategyArgs = model.getArgs()
            try {
                func.apply(null, strategyArgs)
            } catch (err) {
                HandleStrategyError(err, this.eventId, func.name)
            }
            if (event.isDamageTypeSelected()) break
        }
    },
}