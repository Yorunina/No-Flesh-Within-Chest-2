// priority: 800
const HuntOrganPools = {}
const HuntOrganTypes = []

function HuntBuildOrganPools() {
    let cores = global.HuntPressRecipes.filter(recipe => recipe.guide).map(recipe => 'kubejs:' + recipe.result)
    let ordinary = OrganList.filter(o => o.rank >= 0 && o.rank <= 3 && !o.pseudoOrgan && cores.indexOf(String(o.itemId)) < 0)
    global.OrganBagCategories.forEach(category => {
        let pool = []
        ordinary.forEach(o => {
            let id = String(o.itemId)
            if (Item.of(id).hasTag('kubejs:' + category) && pool.indexOf(id) < 0) pool.push(id)
        })
        HuntOrganPools[category] = pool
        if (pool.length) HuntOrganTypes.push(category)
    })
}

/** @returns {string[]} */
function HuntOrganCategories() {
    if (!HuntOrganTypes.length) HuntBuildOrganPools()
    return HuntOrganTypes
}

/** @returns {string | null} */
function HuntRollOrgan() {
    const types = HuntOrganCategories()
    if (!types.length) return null
    let category = types[Math.floor(Math.random() * types.length)]
    let pool = HuntOrganPools[category]
    return pool[Math.floor(Math.random() * pool.length)]
}
