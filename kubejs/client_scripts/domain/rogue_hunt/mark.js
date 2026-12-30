function huntMarkBox(width, height, time) {
    return { x: Math.round((width - 87) / 2), y: Math.round(height / 2 - 114 + Math.sin((time % 3000) * 3.14159265 / 1500) * 2) }
}

function huntMarkHit(box, x, y) {
    const u = x - box.x
    const v = y - box.y
    if (v < 0 || v >= 79) return false
    if (v >= 63) return u >= 0 && u < 87
    return Math.abs(u - 43.5) <= (v < 10 || v > 48 ? 12 : 32)
}

const huntMarkOverlay = Java.loadClass('com.ultramega.playershells.gui.ShellSelectionOverlay').INSTANCE
const huntMarkList = Java.loadClass('java.util.ArrayList')
const huntMarkRadial = Java.loadClass('com.ultramega.playershells.gui.RadialMenuRenderer')
const huntMarkRender = Java.loadClass('com.mojang.blaze3d.systems.RenderSystem')
const huntMarkPriority = Java.loadClass('net.minecraftforge.eventbus.api.EventPriority')
const huntMarkImages = ['mark', 'eyes', 'type_highlight'].map(name => new ResourceLocation('kubejs', 'textures/gui/hunt/' + name + '.png'))
let huntMarkFrame = null

const huntMarkSounds = Java.loadClass('net.minecraft.sounds.SoundEvents')
const huntMarkInstance = Java.loadClass('net.minecraft.client.resources.sounds.SimpleSoundInstance')
let huntMarkHoverAt = 0
let huntMarkConfirmAt = 0
let huntMarkVoices = []

function huntMarkPlay(sound, pitch, volume) {
    let voice = huntMarkInstance.forUI(sound, pitch, volume)
    Client.getSoundManager().play(voice)
    return voice
}

function huntMarkStopHover() {
    huntMarkVoices.forEach(voice => Client.getSoundManager().stop(voice))
    huntMarkVoices = []
}

function huntMarkCue(first, enter, confirm, now) {
    if (first) huntMarkPlay(huntMarkSounds.CONDUIT_ACTIVATE, 0.78, 0.20)
    if (enter && now - huntMarkHoverAt >= 1200) {
        huntMarkHoverAt = now
        huntMarkStopHover()
        huntMarkVoices = [
            huntMarkPlay(huntMarkSounds.END_PORTAL_SPAWN, 0.82, 0.24),
            huntMarkPlay(huntMarkSounds.END_PORTAL_SPAWN, 0.55, 0.15)
        ]
    }
    if (confirm && now - huntMarkConfirmAt >= 500) {
        huntMarkConfirmAt = now
        huntMarkStopHover()
        huntMarkPlay(huntMarkSounds.RESPAWN_ANCHOR_CHARGE, 0.72, 0.34)
        huntMarkPlay(huntMarkSounds.SCULK_CATALYST_BLOOM, 0.82, 0.62)
    }
}

function huntMarkOnly() {
    if (!huntMarkOverlay.isOpened() || Client.screen != null) return false
    const entries = new huntMarkList(huntMarkOverlay.getEntries())
    if (entries.size() !== 1) return false
    const option = entries.get(0).option()
    return option.isPresent() && String(option.get().id()) === 'maa:enter_rogue_hunt'
}

function huntMarkDraw(graphics, box, layer, alpha) {
    if (alpha <= 0) return
    huntMarkRender.setShaderColor(1, 1, 1, alpha)
    graphics.blit(huntMarkImages[layer], box.x, box.y, 0, 0, 87, 79, 87, 79)
}

function huntMarkSparks(graphics, box, elapsed) {
    for (let i = 0; i < 14; i++) {
        let right = i % 2
        let phase = (elapsed / (right ? 1750 : 1900) + (i + 0.5) / 14) % 1
        let drift = 3 * Math.sin(elapsed / 530 + i * 2.4)
        let spread = 26 + (i * 11 % 15) + 11 * phase + drift
        let x = box.x + 43 + (right ? 1 : -1) * Math.round(spread)
        let y = box.y + 57 - Math.round(phase * 54)
        let size = i % 3 === 0 ? 2 : 1
        let alpha = Math.round(238 * Math.min(1, phase * 6, (1 - phase) * 4))
        let color = i % 3 === 0 ? 0x83ffcc : i % 3 === 1 ? 0x2bdbac : 0x54f5da
        graphics.fill(x, y, x + size, y + size, (alpha << 24) | color)
    }
}

let huntFocusChain = null
let huntFocusFailed = false
let huntFocusSize = 0
let huntFocusLevel = 0
let huntFocusTime = 0

function huntFocusRelease() {
    if (huntFocusChain) huntFocusChain.close()
    huntFocusChain = null
}

function huntFocusBackground(graphics, opened) {
    if (!opened && !huntFocusLevel) return
    const now = Date.now()
    const dt = Math.min(100, Math.max(0, now - huntFocusTime))
    huntFocusTime = now
    huntFocusLevel = Client.screen != null ? 0 : Math.min(1, Math.max(0, huntFocusLevel + dt / (opened ? 250 : -200)))
    if (!huntFocusLevel) {
        huntFocusRelease()
        return
    }
    if (!huntFocusFailed) {
        let target = null
        try {
            graphics.flush()
            target = Client.getMainRenderTarget()
            let focusDimensions = target.width * 100000 + target.height
            if (huntFocusSize !== focusDimensions) huntFocusRelease()
            if (!huntFocusChain) {
                let Chain = Java.loadClass('net.minecraft.client.renderer.PostChain')
                huntFocusChain = new Chain(Client.getTextureManager(), Client.getResourceManager(), target, new ResourceLocation('kubejs', 'shaders/post/hunt_focus.json'))
                huntFocusChain.resize(target.width, target.height)
                huntFocusSize = focusDimensions
            }
            huntFocusChain.process(0)
        } catch (error) {
            huntFocusFailed = true
            console.warn('Hunt focus: ' + error)
            huntFocusRelease()
        } finally {
            if (target) target.bindWrite(true)
            huntMarkRender.enableDepthTest()
            huntMarkRender.defaultBlendFunc()
        }
    }
}

NativeEvents.onEvent(Java.loadClass('net.minecraftforge.client.event.RenderGuiEvent$Pre'), event => {
    huntFocusBackground(event.getGuiGraphics(), huntMarkOnly())
})

NativeEvents.onEvent(Java.loadClass('net.minecraftforge.client.event.RenderGuiOverlayEvent$Pre'), event => {
    if (String(event.getOverlay().id()) !== 'playershells:shells_selection') return
    const opened = huntMarkOnly()
    if (huntFocusLevel > 0) {
        const canvas = event.getGuiGraphics()
        const shade = huntFocusLevel * huntFocusLevel * (3 - 2 * huntFocusLevel)
        canvas.fill(0, 0, canvas.guiWidth(), canvas.guiHeight(), (Math.round(102 * shade) << 24) | 0x03070a)
    }
    if (!opened) {
        if (huntMarkFrame) huntMarkStopHover()
        huntMarkFrame = null
        return
    }
    const graphics = event.getGuiGraphics()
    const now = Date.now()
    const box = huntMarkBox(graphics.guiWidth(), graphics.guiHeight(), now)
    Client.mouseHandler.releaseMouse()
    const mouse = huntMarkRadial.getMousePos()
    const over = huntMarkHit(box, mouse.x(), mouse.y())
    const prev = huntMarkFrame || { time: now, eyes: 0, type: 0, over: false }
    const delta = Math.max(0, Math.min(now - prev.time, 100)) * (over ? 1 : -1)
    box.time = now
    box.over = over
    box.enter = over && prev.over ? prev.enter : now
    box.eyes = Math.max(0, Math.min(1, prev.eyes + delta / 150))
    box.type = Math.max(0, Math.min(1, prev.type + delta / 250))
    huntMarkRender.enableBlend()
    try {
        huntMarkDraw(graphics, box, 0, 1)
        huntMarkDraw(graphics, box, 1, box.eyes)
        huntMarkDraw(graphics, box, 2, box.type)
    } finally {
        huntMarkRender.setShaderColor(1, 1, 1, 1)
        huntMarkRender.disableBlend()
    }
    if (over) huntMarkSparks(graphics, box, now - box.enter)
    const first = !huntMarkFrame
    huntMarkFrame = box
    event.setCanceled(true)
    if (first || (over && !prev.over)) huntMarkCue(first, over && !prev.over, false, now)
})

NativeEvents.onEvent(huntMarkPriority.HIGHEST, false, Java.loadClass('net.minecraftforge.client.event.InputEvent$MouseButton$Pre'), event => {
    if (event.getButton() !== 0 || event.getAction() !== 1 || !huntMarkOnly()) return
    const mouse = huntMarkRadial.getMousePos()
    if (!huntMarkFrame || !huntMarkHit(huntMarkFrame, mouse.x(), mouse.y())) event.setCanceled(true)
    else huntMarkCue(false, false, true, Date.now())
})
