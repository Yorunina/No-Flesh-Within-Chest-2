// priority: 3000
/**
 * @param {number} num 
 * @returns
 */
function SetDaySpeed(num) {
    $HourglassConfig.SERVER_CONFIG.daySpeed.set(num)
}
/**
 * @param {number} num 
 * @returns 
 */
function SetNightSpeed(num) {
    $HourglassConfig.SERVER_CONFIG.nightSpeed.set(num)
}

function GetDaySpeed() {
    return $HourglassConfig.SERVER_CONFIG.daySpeed.get()
}

function GetNightSpeed() {
    return $HourglassConfig.SERVER_CONFIG.nightSpeed.get()
}


/**
 * 获取chunkPos对应的所有结构资源键
 * @param {Internal.ServerLevel} level 
 * @param {Internal.ChunkPos} chunkPos 
 * @returns {Internal.ResourceKey[]}
 */
function GetChunkStructureResourceKeys(level, chunkPos) {
    let result = []
    let structList = level.structureManager().startsForStructure(chunkPos, _ => true)
    structList.forEach(pStruct => {
        let key = $ResourceKey.create($Registries.STRUCTURE, level.registryAccess().registryOrThrow($Registries.STRUCTURE).getKey(pStruct.getStructure()))
        result.push(key)
    })
    return result
}

/**
 * 获取某维度的某坐标对应的Chunk信息
 * @param {Internal.Level} level
 * @param {BlockPos | Vec3d} pos
 * @returns {Internal.LevelChunk}
 */
function GetChunkAccess(level, pos) {
    return level.getChunkAt(MAAPos.block(pos))
}



/**
 * @param {Internal.Level} level 
 * @param {Object<string, Internal.ChunkAccess>} chunkMap 
 * @param {BlockPos | Vec3d} pos
 */
function GetChunkFromMap(level, chunkMap, pos) {
    const point = MAAPos.block(pos)
    let chunkX = Math.floor(point.x / 16)
    let chunkZ = Math.floor(point.z / 16)
    let chunkKey = chunkX + ',' + chunkZ
    let chunkAccess = chunkMap[chunkKey]
    if (!chunkAccess) {
        chunkAccess = level.getChunk(chunkX, chunkZ, 'full', true)
        chunkMap[chunkKey] = chunkAccess
    }
    return chunkAccess
}


/**
 * 在某区块设定生态群系
 * @param {Internal.ServerLevel} level 
 * @param {BlockPos | Vec3d} pos
 * @param {string} biomeName
 */
function SetBiomeByPosChunk(level, pos, biomeName) {
    const point = MAAPos.block(pos)
    const chunkX = Math.floor(point.x / 16)
    const chunkZ = Math.floor(point.z / 16)
    const minX = chunkX * 16
    const minZ = chunkZ * 16
    const maxX = minX + 15
    const maxZ = minZ + 15
    const aabb = AABB.of(minX, level.getMinBuildHeight(), minZ, maxX + 1, level.getMaxBuildHeight(), maxZ + 1)
    MAAUtils.setBiomeInArea(level, aabb, biomeName)
}

/**
 * 检查目标位置是否在任何结构中
 * @param {Internal.ServerLevel} level 
 * @param {BlockPos | Vec3d} targetPos
 * @returns {Internal.ResourceKey}
 */
function GetPosInSturcture(level, targetPos) {
    const point = MAAPos.block(targetPos)
    const x = point.x
    const y = point.y
    const z = point.z

    let chunkPos = new $ChunkPos(x >> 4, z >> 4)
    let structList = level.structureManager().startsForStructure(chunkPos, _ => true)
    for (let pStruct of structList) {
        let key = $ResourceKey.create($Registries.STRUCTURE, level.registryAccess().registryOrThrow($Registries.STRUCTURE).getKey(pStruct.getStructure()))
        if ($LocationPredicate.inStructure(key).matches(level, x, y, z)) {
            return key
        }
    }
    return null
}


/**
 * 
 * @param {Internal.Level} level 
 * @param {BlockPos | Vec3d} origin
 * @param {number} maxSteps 
 * @returns {number}
 */
function GetGroundLevel(level, origin, maxSteps) {
    let start = MAAPos.vec(origin)
    if (!level.getBlockState(BlockPos.containing(start)).isAir()) {
        for (let i = 0; i < maxSteps; i++) {
            start = start.add(0, 1, 0)
            if (level.getBlockState(BlockPos.containing(start)).isAir()) {
                break
            }
        }
    }
    let lower = level.clip(new $ClipContext(start, start.add(0, maxSteps * -2, 0), 'collider', 'none', null)).getLocation()
    return lower.y()
}