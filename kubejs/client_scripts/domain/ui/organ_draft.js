// priority: 500
const OrganDraftFrames = ['n', 'r', 'sr', 'ssr', 'ur']

NetworkEvents.dataReceived('organ_draft_open', event => {
    const data = event.data
    const n = data.getInt('n')
    const m = data.getInt('m')
    const cards = []
    for (let i = 0; i < n; i++) {
        let rank = data.getInt('rank' + i)
        cards.push({
            item: Item.of(String(data.getString('id' + i))),
            frame: 'kubejs:textures/gui/organ_draft/card_' + OrganDraftFrames[Math.min(4, rank)] + '.png',
            badge: 'T' + rank
        })
    }
    const title = Text.translatable('rc_organ_draft.spec', String(n), String(m))
    OpenRewardDraft(cards, m, title, data.getString('roll'))
})
