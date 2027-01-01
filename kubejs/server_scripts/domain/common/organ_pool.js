// priority: 800
/** @type {Record<string, Special.Item[]>} */
let OrganBagPools

/** @param {string} kind */
function OrganBagPool(kind) {
    if (!OrganBagPools) {
        let entries = OrganList.filter(organ => !organ.pseudoOrgan).map(organ => ({
            item: Item.of(organ.itemId), rank: organ.rank
        }))
        OrganBagPools = global.OrganBags.index(entries)
    }
    return OrganBagPools[kind]
}
