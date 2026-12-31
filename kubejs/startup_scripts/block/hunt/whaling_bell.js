StartupEvents.registry('block', event => {
    let bell = event.create('kubejs:whaling_bell')
        .unbreakable().noDrops().noItem().defaultCutout().lightLevel(0.55)
        .property(BlockProperties.AGE_3)
        .textureAll('kubejs:block/whaling_bell')
        .box(0, 0, 2, 3, 3, 14).box(13, 0, 2, 16, 3, 14)
        .box(0, 3, 6, 2, 14, 10).box(14, 3, 6, 16, 14, 10)
        .box(0, 13, 6, 16, 16, 10).box(3, 4, 3, 13, 13, 13)
        .blockEntity(info => info.enableSync())
    bell.blockstateJson = {variants: {
        'age=0': {model: 'kubejs:block/whaling/rack'},
        'age=1': {model: 'kubejs:block/whaling/cup'},
        'age=2': {model: 'kubejs:block/whaling/hammer'},
        'age=3': {model: 'kubejs:block/whaling/cord'}
    }}
})

if (Platform.isClientEnvironment()) {
    NativeEvents.onEvent(Java.loadClass('net.minecraftforge.client.event.EntityRenderersEvent$RegisterRenderers'), event => {
        let registry = Java.loadClass('net.minecraftforge.registries.ForgeRegistries')
        let type = registry.BLOCK_ENTITY_TYPES.getValue(new (Java.loadClass('net.minecraft.resources.ResourceLocation'))('kubejs:whaling_bell'))
        event.registerBlockEntityRenderer(type, context => RenderJSBlockEntityRenderer.create(context)
            .setCustomRender((renderer, ctx) => {
                if (global.drawWhalingBell) global.drawWhalingBell(renderer, ctx)
            }))
    })
}
