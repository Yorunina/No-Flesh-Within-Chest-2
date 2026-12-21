// priority: 2000

/** @typedef {{stack: Internal.ItemStack, level: number, efficiency: number, location: TetraEffectSourceLocation}} TetraEffectSource */

/**
 * @param {string} eventId
 * @param {TetraEffectStrategyModel[]} strategies
 * @param {{get(id: string): {sources: TetraEffectSource[]} | null}} sources
 * @param {any[]} eventArgs
 */
function CollectTetraEffectStrategies(eventId, strategies, sources, eventArgs) {
    const strategyFuncList = []
    const queue = (handler, source) => {
        const model = new PriorityArgsModel(handler, eventArgs.concat(source))
        model.order = strategyFuncList.length
        strategyFuncList.push(model)
    }
    strategies.forEach(strategyModel => {
        const group = sources.get(strategyModel.effectId)
        if (!group) return
        const entries = strategyModel.strategyMap[eventId]
        const candidates = group.sources

        entries['only'].forEach(entry => {
            const allowed = entry.availableSources
            let strongest = null
            candidates.forEach(source => {
                if (allowed && allowed.length && allowed.indexOf(source.location) === -1) return
                if (!strongest || source.level > strongest.level) strongest = source
            })
            if (strongest) queue(entry.handler, strongest)
        })
        entries['default'].forEach(entry => {
            const allowed = entry.availableSources
            candidates.forEach(source => {
                if (allowed && allowed.length && allowed.indexOf(source.location) === -1) return
                queue(entry.handler, source)
            })
        })
    })
    return strategyFuncList.sort((a, b) => b.getPriority() - a.getPriority() || a.order - b.order)
}

/**
 * @param {string} eventId
 */
function TetraEffectEventModel(eventId) {
    this.eventId = eventId
    /**@type {function[]} */
    this.inits = []
    /**@type {function[]} */
    this.defers = []
    return this
}

TetraEffectEventModel.prototype = {
    /**
     * @param {function(...any): void} initFunc
     */
    addInit: function (initFunc) {
        this.inits.push(initFunc)
        return this
    },
    /**
     * @param {function(...any): void} deferFunc
     */
    addDefer: function (deferFunc) {
        this.defers.push(deferFunc)
        return this
    },
    /**
     * 策略按优先级执行，事件取消后停止分发。
     * @param {Internal.Entity} entity effect 来源实体
     * @param {Object} customData 本次分发的临时数据
     * @param {any[]} args 事件及附加参数
     */
    run: function (entity, customData, args) {
        const event = args[0]
        let projectileStack = null
        if (entity instanceof $Projectile) {
            if (entity instanceof $TetraThrownModularItemEntity) projectileStack = entity.getThrownStack()
            entity = entity.getOwner()
        }
        if (!entity || !entity.isLiving()) return
        const eventArgs = [customData].concat(args)
        this.inits.forEach(init => {
            init.apply(null, eventArgs)
        })

        const strategies = TetraEffectStrategyMap.byEvent[this.eventId]
        if (strategies) {
            let sources = TetraEquipmentEffectCache.getEffectSources(entity, projectileStack)
            let strategyFuncList = CollectTetraEffectStrategies(this.eventId, strategies, sources, eventArgs)
            for (let model of strategyFuncList) {
                if (event && event.isCanceled && event.isCanceled()) break
                let func = model.getFunc()
                try {
                    func.apply(null, model.getArgs())
                } catch (err) {
                    HandleStrategyError(err, this.eventId, func.name)
                }
            }
        }
        this.defers.forEach(defer => {
            defer.apply(null, eventArgs)
        })
    },
}
