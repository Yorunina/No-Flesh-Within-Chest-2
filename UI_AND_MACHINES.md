# RibCage 界面与机器：玩法设计与开发边界

适用：Minecraft 1.20.1 Forge，KubeJS 6，`ai-dev` 自 R27 起。**新界面用 LDLib2，新机器用 Multiblocked2（MBD2）；ApricityUI（AUI）、Custom Machinery 及其动力、魔源附属已退出主包。** 不从旧 HTML 或机器 JSON 开始新需求。

变化不只是换了显示效果。玩家可以在独立页面中浏览、筛选、选择；机器可以在加工中读取自身数据、处理持续补料、改变信号、按玩家属性调整供能。过去已有的多方块、动力和魔源玩法得到保留，新的优势是能在项目自己的机器源码和脚本里控制这些过程。界面与机器可分开用，不要求给每个页面造一台机器。

## 先从玩家要做的事选入口

| 玩家要做什么 | 现有做法与证据 | 还需要设计什么 |
|---|---|---|
| 边走边看身体负荷、侵蚀或警告 | **已实装**：服务端提供数据，客户端用 LDLib2 画常驻界面（HUD）。参考[五格效果栏](kubejs/client_scripts/domain/ui/organ_effect_overlay.js)和[服务端槽位](kubejs/server_scripts/domain/painter/effect_slot.js)。 | 新指标的来源、刷新时机与同步；只显示既有器官效果时沿用 `organ_effect_sync`，不改效果计算。 |
| 打开图鉴、诊断报告或研究目录 | **原型实测**：KubeJS 用 `ModularUIScreen` 打开独立页面，分类、选中、滚动、详情和紧凑布局已跑通。 | 原型只读静态样例，未随包交付，不接真实配方，也不替代游戏内配方查看器 JEI。属性来源、换装预估、研究存档和解锁校验另做。 |
| 放入物品、观察进度、取回或收货 | **已实装**：[机器注册与面板](kubejs/startup_scripts/mbd2_machines.js)定义命名槽、过滤、贴图、仪表、动画、储液显示及配置入口；MBD2 用 LDLib2 真实容器处理库存和同步。 | 现有六机中五台有面板，应力精炼机无面板。任意控制按钮、拖拽编排、跨机器操作不是现成的机器脚本接口。 |
| 按当前起源开放配方或交互 | **通用能力已实装**：用 [AStages 起源能力](https://github.com/Yorunina/AStages/blob/1.20.X-fix/docs/origins.md) `astages:grant_stage` 授予个人阶段。规则写法可参考[生物锻造配方](kubejs/server_scripts/recipes/biomancy/bio_forging.js)和[右键种植](kubejs/server_scripts/recipes/biomancy/bloomberry_right.js)，这两处现用任务阶段，不是起源专属。 | 主包未默认绑定起源。新机器需明确检查操作者还是所有者、离线与自动化如何处理。隐藏 JEI 配方不能代替服务端校验。 |
| 先生产部件，扩建后解锁高级加工 | **已实装**：[器官加工台](kubejs/server_scripts/recipes/machine/organ_processing_table.js)和[大世界计算机](kubejs/server_scripts/recipes/machine/world_computer/world_computer.js)按配方要求结构和动力，可保留不需要完整结构的基础配方。 | 用[结构转换函数](kubejs/server_scripts/mbd2_pattern.js)描述固定布局，`m` 是控制器，空格不检查。任意扩展舱计数、动态加成需另评估。 |
| 持续补料、调节目标、决定品质或失败 | **已实装**：大世界计算机读写本机资源和目标、输出红石信号并按过程结算；[培养仓](kubejs/server_scripts/recipes/machine/growth_vat/growth_vat.js)处理培养、营养消耗和变异。 | 定义每阶段的数据、付费时机、暂停和失败条件。多阶段融合可以试用回调与本机数据表达，不等于有通用流程编辑器。 |
| 让机器与身体或外部网络联动 | **已实装**：[应力精炼机](kubejs/server_scripts/recipes/machine/stress_extract.js)按所有者胸腔属性调整 Create 供能；[地幔能提取器](kubejs/server_scripts/recipes/machine/mantle_energy_extractor/mantle_energy_extractor.js)绑定魔源罐，收开工费并逐刻消耗，可分批供给。 | 所有者是数据来源，不是使用权限。新机器需要定义无主、离线、断供、恢复和拆机行为。已有动力、魔源和储液能力不代表支持任意能源或管网。 |

## 如何组合：以器官基因编译器为例

这是**设计示例，不是已实装内容或排期**。同一思路可用于手术台、活体反应堆或试炼配置终端。

1. **预览**：客户端展示母体器官、候选特性、稳定性和消耗。可先用独立页面验证选择体验；真实投料和收货走机器容器。
2. **确认**：玩家提交选择，服务端重新检查机器、材料、可选特性和费用。先验证现有交互能否把选择可靠地传到对应机器；缺接口再补。不能让客户端指定最终产物或成功率。
3. **加工**：用配方检查结构、动力和材料，运行中更新本机稳定性，结算时按实际投入生成结果。提前约定哪些中断可续作、哪些会失败，以及重启后如何避免重复扣费或出货。

**估算开发范围时分三档：**

- **优先脚本和素材**：沿用现有槽位、仪表和加工条件，添加配方、常驻条、只读图鉴或筛选页。新内容仍需实测。
- **先做最小验证，再决定是否补 Java**：复杂手术指令、可拖拽研究树、三维预览、多机监控和动态结构加成。先验脚本能否调用控件，再验服务端校验、同步和保存。不要因为上游有某个类就承诺本包可用。
- **另立项目评估**：通用管网、移动多方块、完整图形编辑器、复杂三维机械动画。当前是按主包需要回迁的子集，不具备上游全部功能；机器编辑器未排期。

## 实施与验收速查

- **常驻界面**：LDLib2 管控件、布局和交互；ModpackActuallyAdditions（MAA）仅为此提供客户端挂载及生命周期管理：`MAAHud.mount(id, modularUI)`、`has(id)`、`setVisible(id, visible)`、`unmount(id)`。独立页无需经 MAA 挂载。检查缩放、背包关闭首帧、F1、重载和重连；[Gnetum 默认配置](config/gnetum.json)只关闭 `maa:script_hud` 图层缓存。
- **机器和配方**：`MBDRegistryEvents.machine` 注册机器，沿用 `mbd2:` 标识；注册和面板改动需双端完整重启。`ServerEvents.recipes` 中通过 `event.custom` 定义配方，按需用 `MBDWork.on` 绑定 `check`（条件）、`start`（开工）、`tick`（运行）、`finish`（结算）。改配方用 `/reload`，核对实际配方表和出货，不只看脚本零报错。JEI 另核可见性、工具、动态产物和附加条件。
- **中断与联机**：缺结构、动力或魔源通常暂停续作；量子维度解算器超差、脑处理器耗尽资源则结束本轮并允许重开。区分 `abortBatch()`（中止本批）与 `miss()`（本次不出货）。测试双人、漏斗并发、拆机、区块卸载和重启，核对材料、费用、进度和产物。
- **版本边界**：R27 开发交付为主包 `28953df3`、MBD2 `eb940fe`、MAA `8ba1ae3`，仅新存档、整包替换，不等于公开发布。双端使用 `ldlib2-forge-1.20.1-2.3.5-ribcage.1.jar`，仅将 `ReloadableResourceManagerMixin` 移到客户端组，保留服务端数据重载。这是随包交付的配置修订，不是独立源码 Fork，也不是新接口来源；不能用未修订的同版 JAR 直接覆盖。
- **验证范围**：R26 同一候选六机 48/48 条实际成功；R27 全新安装验证注册、联机、抽样加工、效果栏和重启，并非逐条再跑。JEI 只展示其中 28 条。本机验收证据见 `ribcage-dev/context/LDLIB_MBD2_MIGRATION.md`，不随 Git 同步。后续改动以当前分支源码、实装依赖和实机结果为准。
