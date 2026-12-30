// priority: 500
NetworkEvents.dataReceived('fire_render', event => {
    const data = event.data
    RenderJSEffects.setNoFireRender(data.getBoolean('noFireRender'))
})
