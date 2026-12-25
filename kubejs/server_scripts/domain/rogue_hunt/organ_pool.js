// priority: 800
/** @type {Record<string, Special.Item[]>} */
const HuntOrganPools = {}
/** @type {string[]} */
const HuntOrganTypes = []

function HuntBuildOrganPools() {
    if (HuntOrganTypes.length) return
    let cores = global.HuntPressRecipes.filter(recipe => recipe.guide).map(recipe => 'kubejs:' + recipe.result)
    let ordinary = OrganList.filter(o => o.rank >= 0 && o.rank <= 3 && !o.pseudoOrgan && cores.indexOf(String(o.itemId)) < 0)
    global.OrganBagCategories.forEach(category => {
        /** @type {Special.Item[]} */
        let pool = []
        ordinary.forEach(o => {
            let id = /** @type {Special.Item} */ (String(o.itemId))
            if (Item.of(id).hasTag('kubejs:' + category) && pool.indexOf(id) < 0) pool.push(id)
        })
        HuntOrganPools[category] = pool
        if (pool.length) HuntOrganTypes.push(category)
    })
}

/** @returns {string[]} */
function HuntOrganCategories() {
    HuntBuildOrganPools()
    return HuntOrganTypes
}

/** @param {string} category */
function HuntOrganPool(category) {
    HuntBuildOrganPools()
    return HuntOrganPools[category] || []
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {string} category
 * @param {number} count
 */
function HuntGiveTideBag(player, category, count) {
    if (!HuntOrganPool(category).length) return
    const id = /** @type {Special.Item} */ ('kubejs:' + category + '_organ_bag')
    $HuntField.grant(player, Item.of(id, count, { HuntTideBag: true }))
}
