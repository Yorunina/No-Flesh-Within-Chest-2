// priority: 500
/** @param {string} kind @param {string} filter */
function RegisterOrganBagTip(kind, filter) {
    const id = 'kubejs:' + kind + '_organ_bag'
    ApplyMultiStateTooltip(new MultiStateTooltip(id)
        .setShiftDescription(Text.translatable('rc_organ_draft.shift'))
        .setShiftHoldingDescription(Text.translatable('rc_organ_draft.details'))
        .addDefault((text, item) => {
            let tag = item.getNbt()
            if (kind == 'common' && tag && tag.getBoolean('OrganDraft')) {
                text.set(0, Text.translatable('organ_draft.name').gold())
                return [Text.translatable('organ_draft.hint').gray()]
            }
            let size = OrganBagSizes[id]
            if (size === 1) return [Text.translatable('rc_organ_draft.only').gray()]
            let spec = global.OrganBags.read(tag, size == undefined ? 6 : size)
            return [Text.translatable('rc_organ_draft.pick', String(spec.n), String(spec.m))]
        })
        .addShift((text, item) => {
            if (kind == 'common' && item.hasNBT() && item.getNbt().getBoolean('OrganDraft')) {
                return [Text.translatable('organ_draft.choice')]
            }
            let tags = /** @type {Record<string, Internal.MutableComponent>} */ (OrganTagMap)
            return [Text.translatable('rc_organ_draft.filter', tags['kubejs:' + filter]),
                Text.translatable('rc_organ_draft.keep')]
        })
    )
}

global.OrganBags.ranks.forEach((kind, rank) => RegisterOrganBagTip(kind, 'rank_' + rank))
global.OrganBagCategories.forEach(category => RegisterOrganBagTip(category, category))
