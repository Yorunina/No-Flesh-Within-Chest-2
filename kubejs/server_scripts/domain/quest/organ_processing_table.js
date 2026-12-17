PlayerEvents.inventoryOpened(event => {
    const menu = event.inventoryContainer
    if (!(menu instanceof Java.loadClass('com.lowdragmc.lowdraglib2.gui.holder.ModularUIContainerMenu'))) return
    const holder = menu.uiHolder
    if (!(holder instanceof Java.loadClass('com.lowdragmc.lowdraglib2.gui.factory.BlockUIMenuType$BlockUIHolder'))) return
    const block = holder.blockState.block
    if (block.id != 'mbd2:organ_processing_table') return
    const file = Java.loadClass('dev.ftb.mods.ftbquests.quest.ServerQuestFile').INSTANCE
    const team = file['getOrCreateTeamData(net.minecraft.world.entity.Entity)'](event.player)
    file.collect(Java.loadClass('questsadditions.tasks.UseTask')).forEach(task => {
        if (task.checkBlock(block) && team.canStartTasks(task.quest)) {
            task.Use(team, block, false, event.player.mainHandItem)
        }
    })
})
