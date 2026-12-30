// priority: 500
NetworkEvents.dataReceived('highlight_pos', event => {
    MAAClientEffects.updateBlockHighlights(event.data)
})