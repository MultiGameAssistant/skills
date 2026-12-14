---
name: zzz-onedragon
description: 绝区零一条龙（OneDragon-Anything/ZenlessZoneZero-OneDragon）的运行、设置与排错。用户提到绝区零、ZZZ、一条龙日常、清体力、刷本、空洞、咖啡、周纪、驱动盘时使用。
---

# 绝区零一条龙（zzz-onedragon）

## 用户说法 → 任务
- 「绝区零日常 / 一条龙 / 清一下 / 每日」→ `one-dragon`。它是**唯一任务**：按 `config/{实例:02d}/one_dragon/_group.yml` 的 app_list 顺序串跑，当天已完成的 app 跳过（GroupApplication.run_app），所以重复调用只会补没做完的。
- 「只领邮件 / 只喝咖啡 / 只刷体力 / 只清空洞」这类**只做单项**的要求当前做不到：启动器只有 `-o` 一种运行模式，`zzz_application_launcher.main` 固定 `run_application(app_id='one_dragon')`；「应用运行」页只能手动开 GUI 点。不要硬套：告诉用户要么全跑，要么在一条龙界面里临时只勾这一项。
- 只跑某个账号（`-i/--instance`）、运行后关机/休眠/睡眠（`-s`、`--hibernate`、`--sleep`）——脚本支持但脚本包**故意没暴露**：会关机、会改实例选择，由用户在一条龙界面里选。
- 游戏助手页的自动战斗、闪避助手、自动对话不是 app，脚本包跑不到；定时启动也不用（用本软件的流水线定时）。
- 云·绝区零：v2.6.1 不支持（源码没有云游戏/排队逻辑，启动游戏只执行 game_path 的 exe，窗口标题按「绝区零」找）；上游云版 PR #1308 未合并、issue #278 显示模拟器也无官方支持。用户问云版就如实说，不要拿云客户端去填 game_path。

## 两个入口的 argv（2026-11-27 修正脚本包时定，别回退）
- **打开脚本修改设置（`__settings` 会话）**：脚本包没有声明 `launch.settings`，平台就用 `launch.exe` + `launch.args`；现在 `launch.args: []`，所以 argv 是 `OneDragon-RuntimeLauncher.exe` **不带任何参数**。按 exe_launcher.main，没有 `--onedragon` → `run_gui_mode()`：`_sync_code()` → `_hide_console()` → `zzz_od.gui.app.main()`（一条龙自己的配置界面）。
- **日常任务 `one-dragon`**：argv 是 `OneDragon-RuntimeLauncher.exe --onedragon -c` → `run_onedragon_mode()` → `zzz_application_launcher.main(['--close-game'])`。
- **上一版的问题**：`--onedragon` 原来写在全局 `launch.args` 里，设置会话也带着它，于是一「打开脚本修改设置」就先同步代码、再进一条龙模式去跑日常、报「未配置游戏路径」，根本出不来配置界面。`--onedragon` 和 `-c` 只能放在任务 args 里；要给多个任务共用参数，就逐个任务写。
- 边界：`-c/--close-game`（及 `-s/-i/--hibernate/--sleep`）只能和 `--onedragon` 同用，exe_launcher.py:57-59 否则报错 exit 1。

## 操作要点
- 只支持 **PC 版客户端**；`game_path` 必须指到 `……/games/ZenlessZoneZero Game/ZenlessZoneZero.exe`（open_game.py:28-33 只跑这个 exe），填启动器会失败。
- 一条龙**自己启动游戏**（OpenGame：禁用 Auto HDR → `cmd /c start` 跑 game_path → 等窗口 60×1s → 激活窗口 → 恢复 HDR），所以 manifest 写了 `game.selfLaunch: always`，平台不要重复启动；每个 app 默认 `need_check_game_win=True`，窗口不在会先走 OpenAndEnterGame。游戏已经在运行时不会再开一个（只检查窗口）。
- 真实点击/移动鼠标、按键（desktop），运行期间别和别的桌面脚本抢输入；跑的时候不要截屏、不要抢焦点。
- 需要管理员：`exe_launcher.main` 里 `pyuac.isUserAdmin()` 为假会 `runAsAdmin(wait=False)` 后 `sys.exit(0)`——那个原进程以 0 退出**既不算成功也不算失败**，也不算「跑完了」，日志里会先出现一条启动器记录再重来。GUI 模式和一条龙模式都一样。
- 退出码语义：`main()` 全程 try/finally，异常都不会让进程非 0 退出；**成功、失败都是 0**。所以 success 用 `done-log`（`指令[ 一条龙 ] 执行成功`），不要改成 exit-code。
- 启动器每次启动都先 `_sync_code()`（GUI 与一条龙两种模式都走）：`auto_update_code` 关闭时只打「未开启代码自动更新，跳过」；打开时会尝试 GitHub→CNB→Gitee，各 10~30 秒超时，全失败打警告「暂时无法获取更新, 继续使用当前版本」。**首次运行**同步失败会 `sys.exit(1)`（「请稍后重试或切换代码源」）。所以打开设置界面前也可能看到同步日志，属正常。
- 配置文件位置（脚本第一次启动后才生成 `config/`）：`config/one_dragon.yml`（instance_list、instance_run、after_done）、`config/{实例:02d}/game_account.yml`（game_path、game_region、use_custom_win_title、force_login_before_run）、`config/{实例:02d}/game.yml`（type_input_way、launch_argument、screen_size、full_screen、popup_window、monitor）、`config/{实例:02d}/one_dragon/_group.yml`（app_list）、`config/{实例:02d}/one_dragon/{app_id}.yml`（各功能设置）。脚本包**没有 patches**；config.files 现在登记的 5 份都写死 01（见「限制」），平台可以读写；但脚本运行时自己会改 run_times 等字段，跑完由平台还原。勾选、顺序、路径仍建议在一条龙界面里改；体力计划可以直接改 `config/01/one_dragon/charge_plan.yml`（改前先读、改后回读）。

## 核验依据（v2.6.1，2026-11-27 安装在 adg/tools/zzz-onedragon/2.6.1）
- 启动参数：`OneDragon-RuntimeLauncher.exe --help`（PE 子系统 3 = console，输出 UTF-8）曾实测，与所列一致（`-o/--onedragon`、`-c`、`-s`、`-i`、`--hibernate`、`--sleep`）；**不要再跑 `--help`**——它会触发首次代码同步、动安装目录。分支行为以源码为准：`exe_launcher.py` 52-69 行、`launcher_base.py` 24-31 行、`runtime_launcher.py` 118-140 行、`zzz_od/win_exe/runtime_launcher.py` 26-32 行、`zzz_od/application/zzz_application_launcher.py`。
- 本软件的 argv 规则（2026-11-27 对照代码）：`pack-schema/src/render.ts:56` 任务 args = `launch.args` + 任务 args；`runner/src/runs.ts:619-623` 用 renderTask 的结果 spawn；`runs.ts:679-695` 设置会话在没有 `launch.settings` 时用 `launch.exe` + `launch.args`；`script-registry/src/capability.ts:158-172` 程序图标优先取 `launch.settings?.exe`，否则 `launch.exe`。
- 日志：`log_utils.get_log_file_path` → 工作目录（exe 所在目录）下 `.log/log.txt`，TimedRotatingFileHandler 按天切、保留 3 份，格式 `[HH:MM:SS.mmm] [文件 行号] [LEVEL]: 消息`。官方 FAQ 也写「日志文件位于 .log/log.txt」、F11 截图在 `.debug/images`。状态文字见 operation.py:451/700/702、one_dragon_finalizer、application_run_context.py:483。；logs.rules 里要命中这两行必须转义方括号：`指令\[ 一条龙 \] 执行成功`、`指令\[ 一条龙 \] 执行失败`（YAML 单引号里只写一个反斜杠；写成 `指令[ 一条龙 ]` 会被当字符组，永远不命中，导致跑成功却被判「没有看到完成标志」）。
- 任务与功能清单：官方文档 feat_one_dragon/onedragon.html；app_id 与 APP_NAME 取自各 `*_const.py`；一条龙固定跑 app_id=`one_dragon`（application_const）。
- 首次设置与运行要求：one-dragon.com quickstart / config / gui_guide / resource_management / setting_game / setting_notify / faq。

## 限制
- manifest 只有 1 个任务、0 个参数；想只做某一项功能时没有对应的任务。
- `-c`（运行后关游戏）写死在任务 args 里：完成或失败都会 WM_CLOSE 关游戏，全程没点开始（NOT_STARTED）不关；会和一条龙设置里的「运行后动作」（after_done）叠加。
- `stopAfterDone: false`：程序不会自己退；看到完成/失败日志后由平台结束进程，所以 after_done 若设了关机/休眠会先执行，让用户别设。
- 本软件里跑完后游戏窗口会被关掉，用户想继续玩要自己重开；用户要求「暂停但别关游戏」时不要跑这个任务。
- 多账号（instance_run=全部实例）时会依次跑所有实例，第二个实例会切换账号（可能重新登录及重新启动游戏），不在脚本包控制范围。
- config.files 声明了 5 份配置、全部写死 01 实例（2026-12-14 起）：`config/one_dragon.yml`、`config/01/game_account.yml`、`config/01/game.yml`、`config/01/one_dragon/_group.yml`、`config/01/one_dragon/charge_plan.yml`。原来写成 `config/*/...` 的中间层通配在导入/注入/更新搬运时不展开，等于没登记，所以改成写死 01。体力计划可以直接改 charge_plan.yml；其余功能（email、lost_void 等）的 app 配置仍未登记，只在界面改。
- 这次只改了脚本包：没启动 exe、没点「打开脚本修改设置」、没跑日常，安装目录、上游分支、脚本自己的配置都没动。

## 待确认
- **无参数的 GUI 入口没有实跑过**（按要求不启动 exe、不点设置入口）：argv 与分支是源码推的（无 `--onedragon` → `run_gui_mode` → `zzz_od.gui.app.main`），首次真的打开设置界面时要确认：窗口出来、能改设置并保存回本地配置、进程不会自己退出、关闭后平台能正常结束它。
- 2026-11-27 凌晨「自主配置」四次不出窗，**真正原因没有确诊**：当时 argv 都带着 `--onedragon`（或 `-o`）是已证实的，进一条龙模式后可能先报「未配置游戏路径」直接结束（这部分解释得通），但也不能排除别的 GUI 初始化问题（首次同步、管理员弹窗、内嵌运行时）。修好后若仍不出窗，按新现象重查，不要当成已解决。
- 没有真实的一条龙运行日志：完成/失败/其它规则按源码文字写，首次成功后要回读 `.log/log.txt` 校准；`stallAfter` 按文档暂不设（子任务本来会有几分钟安静期）。
- `--onedragon` 在无控制台时 stdout 为 None、`logging.StreamHandler` 不崩溃的前提没实测；若本软件里 stdout 为空，以 `.log/log.txt` 为准。
- `OneDragonConfig` 里 `current_instance_force_login` 是 property、`current_instance_should_force_login` 却写了 `instance.force_login_before_run`——疑似上游 bug，是否影响「强制重新登录」没验证。
- 首次同步拉的是 main 分支代码，可能比 2.6.1 新；版本见 `src/one_dragon/version.py`。
- 任务耗时没实测（expectedDuration 60m 是估的）；模拟器没验证（官方不支持，issue #278）。

## 依据
- 项目主页 README：https://github.com/OneDragon-Anything/ZenlessZoneZero-OneDragon
- 官方文档站（2026-11-27 读取）：项目简介 /zzz/zh/home.html、快速开始 /zzz/zh/quickstart.html、界面导航 /zzz/zh/gui_guide.html、必要设置 /zzz/zh/config.html、功能说明-一条龙 /zzz/zh/feat/feat_one_dragon/onedragon.html、资源管理 /zzz/zh/resource_management.html、设置-游戏设置 /zzz/zh/setting/setting_game.html、设置-通知 /zzz/zh/setting/setting_notify.html、常见问题 /zzz/zh/faq.html、安装运行常见问题 /other/zh/common_qa.html
- 源码（v2.6.1）：launcher 三件套 + zzz_od 启动器、operation.py / application_base.py / one_dragon_app.py / group_application.py / application_run_context.py / one_dragon_finalizer.py、log_utils.py / os_utils.py、open_game.py / open_and_enter_game.py / zzz_context.py、各 config 类、各 `*_const.py`、GUI 设置界面文案。
- 本软件：packages/pack-schema/src/render.ts、packages/runner/src/runs.ts、packages/script-registry/src/capability.ts（2026-11-27 核对 argv 合并与设置会话）。
