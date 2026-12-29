// priority: 500
ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:common_organ_bag')
    .addDefault((text, item) => {
        if (!item.hasNBT() || !item.getNbt().getBoolean('OrganDraft')) {
            return [Text.translatable('tooltips.kubejs.common_organ_bag.default.1').gray()]
        }
        text.set(0, Text.translatable('organ_draft.name').gold())
        return [Text.translatable('organ_draft.hint').gray()]
    })
    .addShift((text, item) => {
        let draft = item.hasNBT() && item.getNbt().getBoolean('OrganDraft')
        return [Text.translatable(draft ? 'organ_draft.choice' : 'tooltips.kubejs.common_organ_bag.shift.1')]
    })
)

ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:fine_organ_bag')
    .addDefault(Text.translatable('tooltips.kubejs.fine_organ_bag.default.1').gray())
    .addShift(Text.translatable('tooltips.kubejs.fine_organ_bag.shift.1'))
)

ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:rare_organ_bag')
    .addDefault(Text.translatable('tooltips.kubejs.rare_organ_bag.default.1').gray())
    .addShift(Text.translatable('tooltips.kubejs.rare_organ_bag.shift.1'))
)

ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:epic_organ_bag')
    .addDefault(Text.translatable('tooltips.kubejs.epic_organ_bag.default.1').gray())
    .addShift(Text.translatable('tooltips.kubejs.epic_organ_bag.shift.1'))
)

ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:legendary_organ_bag')
    .addDefault(Text.translatable('tooltips.kubejs.legendary_organ_bag.default.1').gray())
    .addShift(Text.translatable('tooltips.kubejs.legendary_organ_bag.shift.1'))
)

/**
 * @param {Internal.List<any>} text
 * @param {Internal.ItemStack} item
 */
function OrganBagCategoryTip(text, item) {
    if (item.hasNBT() && item.getNbt().getBoolean('HuntTideBag')) return [Text.translatable('hunt.kubejs.tide_bag').gold()]
    return [Text.translatable('tooltips.kubejs.tag_organ_bag.default.1').gray()]
}

global.OrganBagCategories.forEach(category => {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + category + '_organ_bag')
        .addDefault(OrganBagCategoryTip)
        .addShift(Text.translatable('tooltips.kubejs.tag_organ_bag.shift.1', OrganTagMap['kubejs:' + category]))
    )
})
