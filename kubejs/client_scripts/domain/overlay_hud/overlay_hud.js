// priority: 3000
/**
 * @type {string[]}
 */
const OverlayHudOrganScores = []

/**
 * @param {string} id
 */
function RegistryOverlayHudOrganScore(id) {
    OverlayHudOrganScores.push(id)
}

ChestCavityEvents.overlayHud(event => {
    event.setScoreTitle(
        Text.translatable('tooltips.kubejs.overlay.scores')
            .font('kubejs:fusion_pixel')
    )
    event.setTagTitle(
        Text.translatable('tooltips.kubejs.overlay.tags')
            .font('kubejs:fusion_pixel')
    )
    for (let i = 0; i < OverlayHudOrganScores.length; i++) {
        OverlayOrganScore(event, OverlayHudOrganScores[i])
    }
})

/**
 * @param {Internal.OverlayHudJS} event
 * @param {string} id
 */
function OverlayOrganScore(event, id) {
    event.addScore(id, line => {
        const key = `tooltips.organ_score.${id}`
        line.text(
            Text.translatable(key)
                .append(Text.of(` ${RoundFix(line.value, 2)}`))
                .font('kubejs:fusion_pixel')
        )
            .hover([
                Text.translatable(key).gold(),
                Text.translatable(`tooltips.organ_score.hover.${id}`)
            ])
    })
}

/**
 * @param {Internal.OverlayHudJS} event
 * @param {string} id
 * @param {number[]} tiers
 */
function OverlayTagLine(event, id, tiers) {
    event.addTag(id, line => {
        if (tiers.length <= 0) return
        const n = line.count
        const nameKey = `tooltips.kubejs.tag.${id}`
        const hover = [Text.translatable(nameKey).gold()]
        for (let i = 0; i < tiers.length; i++) {
            let tier = tiers[i]
            hover.push(
                Text.translatable(`tooltips.kubejs.overlay.${id}.${tier}`)
                    .color(n >= tier ? 'gold' : 'dark_gray')
            )
        }
        line.text(
            Text.translatable(nameKey).append(Text.of(` ${n}/${tiers[tiers.length - 1]}`))
                .font('kubejs:fusion_pixel')
                .color(n >= tiers[0] ? 'gold' : 'dark_gray')
        )

        line.hover(hover)
    })
}

/**
 * 组合标签（如 A + B）悬浮 HUD 行。
 * 仅当组合内每个标签均至少拥有 1 件器官时显示（由 Java OverlayHudPanel 控制）。
 * @param {Internal.OverlayHudJS} event
 * @param {string} id 组合羁绊 ID，对应 tooltips.kubejs.tag.<id> 与 tooltips.kubejs.overlay.<id>.<nA_nB>
 * @param {Object<string, number>[]} tiers 按挡位升序排列的标签件数要求，如 [{ 'kubejs:infected': 4, 'kubejs:rose': 4 }]
 */
function OverlayComboTagLine(event, id, tiers) {
    if (!tiers || tiers.length <= 0) return
    const tagIds = []
    const maxNeeds = {}
    for (let i = 0; i < tiers.length; i++) {
        let keys = Object.keys(tiers[i])
        for (let j = 0; j < keys.length; j++) {
            let tagId = keys[j]
            let need = tiers[i][tagId] || 0
            if (tagIds.indexOf(tagId) == -1) {
                tagIds.push(tagId)
                maxNeeds[tagId] = need
            } else if (need > maxNeeds[tagId]) {
                maxNeeds[tagId] = need
            }
        }
    }
    if (tagIds.length <= 0) return

    event.addTagCombo(id, tagIds, line => {
        const nameKey = `tooltips.kubejs.tag.${id}`
        const hover = [Text.translatable(nameKey).gold()]
        const firstTier = tiers[0]
        const counts = {}
        const progressParts = []
        let detailLine = Text.empty()
        let active = true

        for (let i = 0; i < tagIds.length; i++) {
            let tagId = tagIds[i]
            let n = line.getTagCount(tagId)
            let maxNeed = maxNeeds[tagId] || 0
            let firstNeed = firstTier[tagId] || 0
            counts[tagId] = n
            if (n < firstNeed) active = false
            progressParts.push(`${n}/${maxNeed}`)
            if (i > 0) detailLine = detailLine.append(Text.of(' + ').darkGray())
            detailLine = detailLine.append(
                Text.translatable(`tooltips.kubejs.tag.${tagId}`)
                    .append(Text.of(` ${n}/${maxNeed}`))
                    .color(n >= firstNeed ? 'gold' : 'gray')
            )
        }
        hover.push(detailLine)

        for (let i = 0; i < tiers.length; i++) {
            let tier = tiers[i]
            let met = true
            let keyParts = []
            for (let j = 0; j < tagIds.length; j++) {
                let tagId = tagIds[j]
                let need = tier[tagId] || 0
                keyParts.push(String(need))
                if (counts[tagId] < need) met = false
            }
            hover.push(
                Text.translatable(`tooltips.kubejs.overlay.${id}.${keyParts.join('_')}`)
                    .color(met ? 'gold' : 'dark_gray')
            )
        }

        line.text(
            Text.translatable(nameKey).append(Text.of(` ${progressParts.join(' + ')}`))
                .font('kubejs:fusion_pixel')
                .color(active ? 'gold' : 'dark_gray')
        )
        line.hover(hover)
    })
}
