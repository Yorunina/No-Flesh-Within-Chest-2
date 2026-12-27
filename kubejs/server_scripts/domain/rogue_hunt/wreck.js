// priority: 500
const $HuntWreckModules = Java.loadClass('se.mickelus.tetra.module.ModuleRegistry')
const HuntWreckPools = [
    {
        min: 30, max: 60, gear: [
            { base: 'iron_sword', part: 'sword/basic_blade', variant: 'basic_blade/iron', mods: ['blade/serrated', 'blade/tempered'], level: 1 },
            { base: 'iron_axe', part: 'double/basic_axe_left', variant: 'basic_axe/iron', mods: ['head_hone/damage', 'head_hone/speed'], level: 1 },
            { base: 'bow', part: 'bow/straight_stave', variant: 'straight_stave/stick', mods: ['stave_hone/speed'], level: 1 },
            { base: 'iron_helmet', part: 'armor/helmet/sallet', variant: 'sallet/iron', mods: ['wear_hone/armor'], level: 1 },
            { base: 'iron_boots', part: 'armor/boots/plate_body', variant: 'plate_body/iron', mods: ['wear_hone/agility'], level: 1 }
        ]
    },
    {
        min: 15, max: 40, gear: [
            { base: 'iron_sword', part: 'sword/katana', variant: 'katana/dark_iron', mods: ['sword/slash', 'blade_hone/speed'], level: 1 },
            { base: 'iron_sword', part: 'sword/flamberge_blade', variant: 'flamberge_blade/brass', mods: ['blade/burns', 'sword/slash'], level: 1 },
            { base: 'iron_axe', part: 'double/basic_axe_left', variant: 'basic_axe/brass', mods: ['head_hone/damage', 'head_hone/speed'], level: 2 },
            { base: 'bow', part: 'bow/long_stave', variant: 'long_stave/stick', mods: ['bow/piercing'], level: 1 },
            { base: 'iron_chestplate', part: 'armor/chest/cuirass', variant: 'cuirass/brass', mods: ['wear_hone/armor', 'wear_hone/toughness'], level: 1 }
        ]
    },
    {
        min: 5, max: 20, gear: [
            { base: 'iron_sword', part: 'sword/flamberge_blade', variant: 'flamberge_blade/black_steel', mods: ['blade/burns'], level: 2 },
            { base: 'iron_sword', part: 'sword/katana', variant: 'katana/black_steel', mods: ['blade_hone/speed'], level: 1 },
            { base: 'iron_axe', part: 'double/gula_scythe_left', variant: 'gula_scythe/dark_iron', mods: ['scythe/devour_blood'], level: 1 },
            { base: 'bow', part: 'bow/mechanical_stave', variant: 'mechanical_stave/stick', mods: ['stave/seeking_arrow'], level: 1 },
            { base: 'iron_boots', part: 'armor/boots/plate_body', variant: 'plate_body/dark_iron', mods: ['wear_hone/agility', 'wear_hone/armor'], level: 2 }
        ]
    }
]

/** @param {number} ticket */
function HuntWreckTier(ticket) {
    return HuntWreckPools[ticket < 6 ? 0 : ticket < 9 ? 1 : 2]
}

/**
 * @param {number} maxDamage
 * @param {{min: number, max: number}} tier
 * @param {Internal.RandomSource} random
 */
function HuntWreckRemaining(maxDamage, tier, random) {
    const low = Math.max(2, Math.ceil(maxDamage * tier.min / 100))
    const high = Math.floor(maxDamage * tier.max / 100)
    return high < low ? 0 : low + random.nextInt(high - low + 1)
}

/** @param {Internal.RandomSource} random */
function CreateHuntWreckGear(random) {
    const tier = HuntWreckTier(random.nextInt(10))
    const rule = tier.gear[random.nextInt(tier.gear.length)]
    const improvement = rule.mods[random.nextInt(rule.mods.length)]
    const part = $HuntWreckModules.instance.getModule(new ResourceLocation('tetra', rule.part))
    if (!part) return null
    const template = TetraJSUtils.tool(Item.of(/** @type {Special.Item} */ ('minecraft:' + rule.base))).build()
    if (!template) return null
    const slot = part.getSlot()
    const item = /** @type {Internal.Item & Internal.IModularItem} */ (template.getItem())
    const current = item.getModuleFromSlot(template, slot)
    if (!current) return null
    current.removeModule(template)
    part.addModule(template, rule.variant, /** @type {any} */ (null))
    const stack = TetraJSUtils.tool(template).improveAt(slot, improvement, rule.level).build()
    if (!stack || $IModularItem.getIntegrityCost(stack) > $IModularItem.getIntegrityGain(stack)) return null
    const variant = (/** @type {any} */ (part))['getVariantData(net.minecraft.world.item.ItemStack)'](stack)
    if (!variant || variant.key != rule.variant) return null
    const max = stack.getMaxDamage()
    const remaining = HuntWreckRemaining(max, tier, random)
    if (!remaining) return null
    stack.setDamageValue(max - remaining)
    return stack
}

LootJS.modifiers(event => {
    const table = /** @type {any} */ ('kubejs:chests/hunt_wreck')
    event.addLootTableModifier(table)
        .randomChance(0.05)
        .apply(ctx => ctx.addLoot(LootEntry.of(CreateMutatedSavingsJar())))
    event.addLootTableModifier(table)
        .randomChance(0.35)
        .apply(ctx => {
            if (String(ctx.level.dimension) != 'kubejs:rogue_hunt') return
            const gear = CreateHuntWreckGear(ctx.random)
            if (gear) ctx.addLoot(LootEntry.of(gear))
        })
})
