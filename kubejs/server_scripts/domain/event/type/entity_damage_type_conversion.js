// priority: 999
const DamageTypeConversionEvent = new DamageTypeConversionEventModel()

/** @param {Internal.DamageTypeConversionEventJS} event */
function EntityDamageTypeConversion(event) {
    DamageTypeConversionEvent.run(event)
}
