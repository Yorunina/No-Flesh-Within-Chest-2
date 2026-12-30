// priority: 500
NetworkEvents.dataReceived('highlight_pos', event => {
    RenderJSEffects.updateBlockHighlights(event.data)
})