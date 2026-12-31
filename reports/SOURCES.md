# 嘉定风云 4.8 音效来源

新增音效离线嵌入 takes.json 和 world.json。原录音、剪辑与游戏混音分别列出。音效包包含录音、剪辑加工和引擎循环，不保证每一轨都是原始现场录音。

| 游戏使用 | 文件 | 来源与许可 |
|---|---|---|
| 手枪、冲锋枪 | p226、mp5 各两段近场和一段中距离尾音 | [Hard Lines](https://github.com/yegors/hard-lines/blob/main/public/audio/README.md)，CC0，The Free Firearm Sound Library 的 PPQ、M45 |
| 步枪 | D_32P 两段直接声、D_24P 一段尾音 | [FPS Asset Kit](https://github.com/petroulacl/fps-asset-kit/tree/main/sfx/firearm_sfx)，CC0，[The Free Firearm Sound Library](https://opengameart.org/content/the-free-firearm-sound-library)，AR-15。采集者 Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney。 |
| 水泥地脚步 | step-hard-0 到 3 | 同 Hard Lines，Joseph Sardin，BigSoundBank，CC0 |
| 换弹机械声 | springyspringo-pump.wav | SpringySpringo，[Gun reload sounds](https://opengameart.org/content/gun-reload-sounds)，[来源副本](https://github.com/transitive-bullshit/ai-safety-doom/blob/main/public/game/audio/README.md)，CC0，分成两个动作并按武器变速 |
| 发动机、风、轮胎 | loop_0 至 loop_5_0、wind_desert、tires_gravel | [Border Run 音效清单](https://github.com/yashimosh/border-run/blob/main/CREDITS.md)，CC0，OpenGameArt 引擎循环及 Freesound 147777、251661。风和砂石截取并交叉淡化。 |
| 碰撞、碎裂、落地 | crash.pack 内 10 类各两段 | [Rallybench 音效清单](https://github.com/matthewthedude/rallybench/blob/main/docs/sounds.md)，CC0 实录经编辑且部分混入合成声，作者信息见 rally.md。项目 MIT 许可见 rally-LICENSE.txt，同样嵌入游戏。 |

在 reports 下运行 python rifle.py 生成枪声采样，运行 node trim.cjs 使用 Edge 离线裁切其他采样。随后在项目根目录运行 node build.cjs 和 node feedback-test.cjs。仅导入音效，未导入任何歌曲。

## 4.8 追逐声场

Freesound 的高质量 MP3 预览，下载时逐页核对 CC0 标记。游戏中使用裁剪、单声道、交叉淡化和分层混音后的版本。

- 火箭发射两次采样来自 [qubodup 182794](https://freesound.org/people/qubodup/sounds/182794/)，原素材为美国政府发布的火箭发射视频音轨，并非特定型号单兵发射器实录。
- 两架直升机共用 [qubodup 184412](https://freesound.org/people/qubodup/sounds/184412/) 的 OH-58 循环录音，独立变速、声像和距离。
- 爆炸使用 [qubodup 162261](https://freesound.org/people/qubodup/sounds/162261/) 起爆段与 [Félix Blume 475780](https://freesound.org/people/felix.blume/sounds/475780/) 智利露天矿爆破尾声。
- 警笛使用 [Qvantor 882916](https://freesound.org/people/Qvantor/sounds/882916/) 的循环音效与 [egomassive 536773](https://freesound.org/people/egomassive/sounds/536773/) 编辑的 MultiMax2121 双短鸣。未确认循环音效的原始录制方式。

在项目根目录执行 node reports/dispatch.cjs，再执行 python reports/dispatch.py，生成 reports/dispatch.json。node build.cjs 重新打包，node feedback-test.cjs 输出 14 秒试听。
