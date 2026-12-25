// priority: 500
for (let id of ['headhunter', 'anatomist', 'challenger']) {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id + '_necklace')
        .addDefault(Text.translatable('hunt.kubejs.tip.tide').gray())
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id).gray()))
}
for (let id of ['swarm_specimen', 'heavy_specimen']) {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id)
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id).gray()))
}
