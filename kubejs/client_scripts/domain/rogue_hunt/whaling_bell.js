const BellAxis = Java.loadClass('com.mojang.math.Axis')
const BellInteger = Java.loadClass('java.lang.Integer')
let bellParts = null

function bellAngles(t) {
    if (t < 0 || t >= 70) return [0, 0, 0]
    let draw = Math.min(1, t / 5)
    let hit = Math.max(0, t - 5)
    let fade = Math.pow(1 - hit / 65, 2)
    let rim = (-2 * draw * Math.exp(-hit * 0.48) + 23.5 * Math.sin(hit * 0.354)) * fade
    let hammer = (26 * draw * draw * Math.cos(hit * 0.56) - 4 * Math.sin(hit * 0.354)) * fade
    let knot = (15 * Math.sin(draw * 3.14) + 18 * Math.sin(hit * 0.69) - hammer * 0.68) * fade
    return [rim, hammer, knot]
}

global.drawWhalingBell = (renderer, ctx) => {
    let bell = ctx.blockEntityJS
    if (!bellParts) bellParts = [1,2,3].map(n => bell.getBlockState().setValue(BlockProperties.AGE_3, BellInteger.valueOf(JavaMath.toIntExact(n))))
    let t = bell.data.contains('ringStart') ? bell.level.time - bell.data.getLong('ringStart') + ctx.partialTick : -1
    let angles = bellAngles(t)
    let pose = ctx.poseStack
    pose.pushPose()
    try {
        for (let i = 0; i < 3; i++) {
            if (angles[i]) {
                let h = [13, 10.75, 4.5][i] / 16
                pose.translate(0.5, h, 0.5)
                pose.mulPose(BellAxis.XP.rotationDegrees(angles[i]))
                pose.translate(-0.5, -h, -0.5)
            }
            renderer.blockRenderDispatcher.renderSingleBlock(bellParts[i], pose, ctx.bufferSource, ctx.packedLight, ctx.packedOverlay)
        }
    } finally {
        pose.popPose()
    }
}
