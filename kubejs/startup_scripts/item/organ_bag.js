// priority: 1000
global.OrganBagCategories = ['rose', 'food', 'nature', 'machine', 'infected', 'plant', 'magic', 'nether', 'ender', 'relics', 'factory']

global.OrganBags = {
    ranks: ['common', 'fine', 'rare', 'epic', 'legendary'],
    spec(size, requested, picks) {
        const n = size <= 2 ? size : Math.min(5, Math.max(2, requested || 3), size - 1)
        return { n: n, m: n > 2 && picks >= 2 ? 2 : 1 }
    },
    read(tag, size) {
        const draft = tag && tag.getCompound('OrganDraftRoll')
        const n = tag && (draft.getInt('n') || tag.getInt('DraftN'))
        const m = tag && (draft.getInt('m') || tag.getInt('DraftM'))
        return this.spec(size, n, m)
    },
    create(kind, n, m) {
        const id = /** @type {Special.Item} */ ('kubejs:' + kind + '_organ_bag')
        return !n || (n == 3 && m == 1) ? Item.of(id) : Item.of(id, { DraftN: n, DraftM: m })
    },
    index(entries) {
        const pools = {}
        const seen = new Set()
        this.ranks.concat(global.OrganBagCategories).forEach(kind => pools[kind] = [])
        entries.forEach(entry => {
            let id = String(entry.item.id)
            if (seen.has(id) || entry.rank < 0 || entry.rank >= 6) return
            seen.add(id)
            let rank = this.ranks[entry.rank]
            if (rank) pools[rank].push(id)
            global.OrganBagCategories.forEach(kind => {
                if (entry.item.hasTag('kubejs:' + kind)) pools[kind].push(id)
            })
        })
        return pools
    }
}

StartupEvents.registry('item', event => {
    const rarities = { fine: 'uncommon', rare: 'rare', epic: 'epic' }
    global.OrganBags.ranks.concat(global.OrganBagCategories).forEach(kind => {
        let id = kind + '_organ_bag'
        event.create('kubejs:' + id)
            .maxStackSize(16)
            .rarity(rarities[kind] || 'common')
            .texture('kubejs:item/tools/' + id)
            .tag('kubejs:organ_bag')
    })
})
