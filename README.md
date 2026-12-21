# GitHub Desktop 简体中文汉化补丁（Windows · 3.6.11）

对 **Windows 版 GitHub Desktop 3.6.11(beta1)** 的界面做简体中文本地化。补丁直接改写应用内置的
`main.js` / `renderer.js` 两个打包文件里的界面字符串，不改动程序逻辑，支持一键安装与一键还原。

> 本补丁适配版本号以 `app-3.6.11*` 开头的安装目录（含 `3.6.11`、`3.6.11-beta1`）。

---

## 一、目录结构

```
ghd-zh/
├── 安装汉化.bat          双击即可安装汉化（Windows）
├── 恢复英文.bat          双击即可还原英文（Windows）
├── dict/
│   └── zh-CN.mjs         汉化词典：英->中 对照、模板替换、禁用词条
├── tools/
│   ├── patch.mjs         补丁主程序（安装 / 还原 / 状态 / 校验）
│   └── *.mjs             词典提取与安全审计脚本（供后续版本适配参考）
└── README.md             本说明
```

## 二、快速使用（Windows 用户）

1. 先**完全退出** GitHub Desktop（任务栏图标右键 → 退出，确保进程已结束）。
2. 双击 **`安装汉化.bat`**，等待提示“语法校验通过”。
3. 重新打开 GitHub Desktop，即可看到简体中文界面。

如需还原：同样先退出应用，双击 **`恢复英文.bat`** 即可。

## 三、命令行用法（高级）

需安装 [Node.js](https://nodejs.org/)（≥ 18）。安装目录会自动探测
`%LOCALAPPDATA%\GitHubDesktop\app-3.6.11*`，也可用 `--dir` 指定：

```bat
node tools\patch.mjs apply              :: 安装汉化
node tools\patch.mjs apply --dry-run    :: 仅统计匹配数，不写文件
node tools\patch.mjs restore            :: 还原英文
node tools\patch.mjs status             :: 查看当前状态
node tools\patch.mjs apply --dir "C:\...\app-3.6.11"   :: 指定安装目录
```

### 工作原理

- 首次 `apply` 时，程序会把原始 `main.js`、`renderer.js` 备份到
  `resources\app\.ghd-zh-backup\`（含 `manifest.json` 记录版本与时间），随后执行替换并做
  `node --check` 语法校验。
- `restore` 用备份覆盖回原文件；备份目录保留，可再次 `apply` 恢复汉化。

## 四、汉化范围

- **主菜单 / 右键菜单**：文件、编辑、视图、仓库、分支、帮助，以及克隆/新建/推送/拉取/合并/变基/压缩等。
- **主界面**：仓库列表、更改、历史、分支、差异视图、提交流程、工具栏（推送/拉取/获取/发布）。
- **对话框**：克隆、新建仓库、添加仓库、发布、创建分支、删除分支/标签、放弃更改、暂存、复刻、登录等。
- **设置/首选项**：外观、集成、通知、Copilot、账户、Git、高级等。
- **动态文本**：`正在合并 X 到 Y`、`推送 origin`、`拉取 origin`、`获取 origin` 等模板字符串。

词典共 **600+ 条**界面词条 + 16 条模板规则，命中约 **640 处**替换（其中 `renderer.js` 约 810 处、`main.js` 约 75 处）。

## 五、安全说明

补丁**只替换“整段字符串字面量”**，并已通过审计脚本剔除与程序逻辑冲突的条目
（例如 `Merge` / `Rebase` / `Squash` / `Cherry-pick` / `Reorder` 是跨进程 git 操作的类型枚举值，
`Error` / `Delete` / `Type` 等是状态值或键盘键名，`Unified` / `Split` 是 diff 模式数据值，
均**不会**被替换，以免破坏合并/变基等操作或 diff 显示）。

## 六、验证状态

- ✅ 替换后 `main.js` / `renderer.js` 通过 `node --check` 语法校验。
- ✅ 抽检确认中文已正确写入两个打包文件（“仓库/提交/分支/更改/历史/设置/合并/变基…”等均已命中）。
- ⚠️ 本机自动化环境无法弹出图形界面（原版程序同样立即退出），**请在桌面会话中自行打开
  GitHub Desktop 目视确认**；如发现个别界面仍为英文，可用 `apply --dry-run` 查看未命中词条，
  并在 `dict/zh-CN.mjs` 中补充对应原文后重新 `apply`。

## 七、常见问题

- **提示“备份已存在”**：先运行 `restore`（或手动删除 `.ghd-zh-backup`）后再 `apply`。
- **升级 GitHub Desktop 后汉化失效**：新版本会装在新的 `app-x.y.z` 目录，旧补丁不生效；请按需
  在 `dict/zh-CN.mjs` 中增补词条后重新运行（可参考 `tools/` 下的提取脚本适配新版本）。
- **想彻底清除补丁**：运行 `restore` 后，删除 `resources\app\.ghd-zh-backup` 目录即可。
