# MultiGameAssistant 技能库

[MultiGameAssistant](https://github.com/haaahhhis/MultiGameAssistant) 的脚本包、游戏包和技能。软件只自带维持基本功能的核心技能（游戏资讯、读网页、分析脚本、编排流水线），这些受保护、不能改；某个游戏的活动从哪读、某个脚本怎么装怎么跑，都放在这里，用户在软件的「技能」页里下载、删除。

分三类：

- **脚本包**：文件夹里有 `adg.script.yaml`（脚本怎么装、有哪些任务、跑之前改哪些设置）和 `SKILL.md`（给 agent 的做法）。
- **游戏包**：文件夹里有 `game.yaml`（游戏页的活动来源、时区、画面）和 `SKILL.md`（游戏里怎么看活动）。
- **技能**：只有 `SKILL.md`（和它带的脚本、参考文件）。

## 有哪些

| 名字 | 类别 | 是什么 | 游戏 | 脚本 |
|---|---|---|---|---|
| `game-arknights` | 游戏包 | 明日方舟：活动页、剩余时间、活动商店、任务和剿灭 | arknights | maa |
| `game-endfield` | 游戏包 | 明日方舟：终末地：活动时间来源、游戏里的剩余时间和没做完的事 | endfield | maaend |
| `game-starrail` | 游戏包 | 崩坏：星穹铁道：活动页、剩余时间、每日实训和模拟宇宙积分 | starrail | march7th |
| `maa` | 脚本包 | MAA（明日方舟小助手）的安装、运行、设置和报错处理 | arknights | maa |
| `maa-copilot` | 技能 | 用 MAA 抄作业打活动关、突袭、剿灭：按干员挑作业、下载、运行、核对三星（带脚本，要 Python 3.12） | arknights | maa |
| `maaend` | 脚本包 | MaaEnd（终末地自动化）的安装、运行和报错处理 | endfield | maaend |
| `march7th` | 脚本包 | 三月七小助手（星穹铁道自动化）的安装、运行和报错处理 | starrail | march7th |
| `script-troubleshooting` | 技能 | 脚本出错、卡住时怎么查，用哪些工具，怎么判断原因、派子 agent | 全部 | 全部 |

## 软件怎么用它

- 打开「技能 → 技能库」时读这个仓库（整个仓库打包成一个 zip 下载，不需要装 git；走「设置 → 脚本安装」里的下载镜像），一天最多读一次，点「检查更新」立即读。
- 什么都不会自动下载。打开一个游戏的页面，或者 agent 在对话里开始处理某个游戏、脚本时，软件会弹窗问一次要不要装这里它的游戏包、脚本包和技能（写了 `"default": true` 的默认勾上），用户勾选后才下载；选「不用了」的不再问。也可以在软件的「技能 → 技能库」里自己下载（按游戏、脚本、作者分好）。游戏页上显示哪些游戏由用户在「更多游戏」里选，和这里装没装无关。
- 下载的放在软件自己的数据目录（`skill-hub/skills/<名字>/`），不放 `~/.agents`、`~/.dsh` 这些别的 agent 也读的技能文件夹，agent 马上就能用。
- 仓库里有新版本时，「技能库」和用到这个技能的脚本页上会写「有新版」和这一版改了什么，点「更新」才换。技能是**整个文件夹**：SKILL.md 和旁边的脚本、参考文件，改了哪个都算新版本。
- 下载的可以在「技能」页直接改；更新是整个换成仓库的版本，改过的不保留（要留下的做法，另存成自己的技能）。每个发布过的版本都留着（git 标签 `<技能名>@<版本>`）：在「技能」页的「版本」里可以换成任何一版，往前往后都行（软件按标签下载那一版，不用装 git）；换到旧版后不再提示更新，仓库再有更新的版本才会提示。
- 软件版本太旧、用不了某个技能的新版时（`requires`），不会下载或更新，页面上写需要哪个版本的软件。
- 你自己保存的技能（agent 的 `skill_save`、你自己的技能文件夹）不受这个仓库管，和这里同名时以你的为准，这里的那个不会下载。
- 软件自带的核心技能受保护，不能修改，随软件更新。

## 目录和格式

分四层：游戏 → 脚本 → 作者 → 具体的包，和软件「技能 → 技能库」的分法一样。同一个脚本可以有不同作者的包。

```
index.json                                          清单（软件按它列出）
games/<游戏 id>/_game/<作者>/game-<游戏 id>/          游戏包：game.yaml + SKILL.md（活动来源、界面、任务）
games/<游戏 id>/_game/<作者>/<技能名>/                 游戏本身的其他技能（和哪个脚本都无关）
games/<游戏 id>/<脚本 id>/<作者>/<脚本包 id>/          脚本包：adg.script.yaml + SKILL.md（安装、任务、报错）
games/<游戏 id>/<脚本 id>/<作者>/<技能名>/             用这个脚本的其他技能
general/<作者>/<技能名>/                              不限游戏和脚本的通用技能
```

- **作者**是上传的人的 GitHub 用户名，和 `index.json` 的 `author` 一样；官方的是 `MultiGameAssistant`。
- **名字**全库不能重名（它是对话里的 `/名字`，也是脚本包的 id）：不是官方的，名字以「作者名-」开头（GitHub 用户名转小写），例如 `someone-maa`。官方的不加前缀。
- 最后一层文件夹名就是名字；脚本包的名字就是 `adg.script.yaml` 里的 `id`，游戏包的名字是 `game-<game.yaml 里的 id>`。例如明日方舟：`games/arknights/_game/MultiGameAssistant/game-arknights/`（游戏）和 `games/arknights/maa/MultiGameAssistant/maa/`（MAA）。

每个技能一个文件夹，里面是 `SKILL.md`（需要的话可以放图片等附带文件，SKILL.md 里用相对路径引用）。`SKILL.md` 以 frontmatter 开头：

```markdown
---
name: game-arknights
description: 一两句话：做什么，用户说什么时用（agent 靠它决定什么时候用这个技能）。
---

# 正文：适用场景、一步一步怎么做、怎么判断成功、注意事项
```

`index.json` 里每一项：

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | 是 | 技能名，和 SKILL.md 的 `name` 一致；小写字母、数字、短横线。游戏技能用 `game-<游戏 id>` |
| `path` | 是 | 技能文件夹在仓库里的路径 |
| `title` | 否 | 页面上显示的名字 |
| `kind` | 否 | `game`、`script` 或 `general`（带 `game.yaml` 的写 `game`，带 `adg.script.yaml` 的写 `script`） |
| `default` | 否 | `true`：软件问要不要装这个游戏的包时默认勾上（游戏包总是默认勾上） |
| `author` | 是 | 上传的人的 GitHub 用户名，和路径里的作者文件夹一样；官方的写 `MultiGameAssistant` |
| `games` | 否 | 适用的游戏 id（软件游戏包的 id，例如 `arknights`），用来推荐 |
| `scripts` | 否 | 适用的脚本 / 脚本包 id（例如 `maa`），用来推荐，脚本页按它提示「技能有新版」 |
| `version` | 是* | 这个技能的版本号，`主.次.修订`（例如 `1.2.0`）。改了技能文件夹里的任何文件都要升版本号 |
| `changes` | 否 | 一句话写这一版改了什么，显示在「有新版」旁边 |
| `requires` | 否 | 能用这个技能的软件版本，例如 `>=2.1.0`（技能里用到了新版软件才有的工具时写） |
| `history` | 否 | 以前发布过的版本，从新到旧：`[{ "version": "1.1.0", "changes": "…" }]`。升版本号时把旧的那一版挪进来，用户就能在软件里换回去 |

* 软件不强制，但仓库的检查（`.github/workflows/check.yml`）会拦下没写版本号、改了文件没升版本号、升了版本号没把旧版写进 `history`、目录或作者不对的提交。推送到 main 后，它给每个新版本打标签 `<技能名>@<版本>`，软件按标签下载旧版。

没有 `index.json` 时，软件把仓库里每个 `SKILL.md` 都当作一个技能（描述取自 frontmatter）。

## 贡献

- 新游戏：`games/<游戏 id>/_game/<作者>/game-<游戏 id>/SKILL.md`，写清楚活动、任务、邮件在哪个界面，剩余时间怎么写，哪些操作不能做（不花资源、不点购买）。
- 新游戏包：在游戏的文件夹里放 `game.yaml`（格式见 MultiGameAssistant 的 `packages/pack-schema`）。
- 新脚本：放到它玩的游戏和它自己的文件夹下面，`games/<游戏 id>/<脚本 id>/<作者>/<技能名>/SKILL.md`，写安装要注意的、常用任务、配置文件在哪、常见报错怎么处理；做成脚本包时旁边放 `adg.script.yaml`，文件夹名用它的 `id`。别人已经有这个脚本的包，你也可以放一个自己的（名字带你的前缀），用户自己挑。
- 改了已有技能（SKILL.md 或它文件夹里的任何文件），升它的版本号：

  ```
  node .github/scripts/bump.mjs maa patch "一句话写这一版改了什么"
  ```

  它把 `index.json` 里原来的 `version` 和 `changes` 挪进 `history` 的最前面，写上新的。用户那边会收到「有新版」，也能换回旧版。小修改用 `patch`（1.1.0 → 1.1.1），加了做法用 `minor`，换了做法、要用户重新设置的用 `major`；也可以直接写版本号。同一个 PR 里又改了一次、上一个版本还没发布：加 `--unreleased`，直接改掉它，不写进 history。
- 用到了新版软件才有的工具，写上 `requires`（`bump.mjs` 加 `--requires ">=2.3.0"`），旧版软件就不会拿到这一版。
- **标签不用自己打**：合进 main 后 GitHub 上的检查给每个新版本打 `<技能名>@<版本>`。已经发布的标签不能移动或删除（软件靠它下载那一版），所以发布过的版本有问题，就再升一个版本修掉。
- 提交前可以本地跑一遍检查：`node .github/scripts/check.mjs`（和上一个提交比：`node .github/scripts/check.mjs HEAD~1`）。`bump.mjs` 和检查要看标签，fork 里的标签不会自己更新，先拿一次上游的：

  ```
  git remote add upstream https://github.com/MultiGameAssistant/skills.git   # 只要加一次
  git fetch upstream --tags
  ```

  本地缺标签时检查只提醒，GitHub 上的检查会拦下。
- 只写有确切出处的做法，不放账号、密码、CDK 等私人信息。
