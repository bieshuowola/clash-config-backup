# Clash Verge Rev / Mihomo 配置备份（Antigravity 遥测精准拦截与网络优化）

本仓库用于长期保存、跨电脑迁移和快速重新部署 Clash Verge Rev（Mihomo 内核）的全局扩展规则与网络优化配置，核心解决 Antigravity 后台诊断/遥测流量异常消耗代理流量的问题，同时完整保留国内开发源直连、Steam 国内 CDN 直连、NVIDIA 与 Windows 更新直连等既有优化。

---

## 文件清单

| 文件 | 说明 |
| :--- | :--- |
| `antigravity-telemetry-block.yaml` | 独立、可复用的三条 Antigravity 进程级遥测拦截规则（不依赖特定机场、订阅或本机路径） |
| `Script.js` | Clash Verge Rev 全局扩展脚本（Global Extended Script），包含遥测拦截及全部前置分流优化 |
| `Merge.yaml` | Clash Verge Rev 全局扩展覆写配置（Global Extended Merge），启用进程识别与节点记忆 |
| `README.md` | 本说明文档 |

---

## 规则用途与实际使用成果

### 核心拦截规则
```yaml
- AND,((DOMAIN,play.googleapis.com),(PROCESS-NAME,language_server.exe)),REJECT
- AND,((DOMAIN,play.googleapis.com),(PROCESS-NAME,language_server_windows_x64.exe)),REJECT
- AND,((DOMAIN,play.googleapis.com),(PROCESS-NAME,agy.exe)),REJECT
```

- **精准拦截**：仅阻断 Antigravity 相关进程（`language_server.exe`、`language_server_windows_x64.exe`、`agy.exe`）向 `play.googleapis.com` 发送的后台遥测/诊断请求。
- **不扩大范围**：不全局封禁 `play.googleapis.com`，不影响 Gemini 模型服务、账号认证、Google Play 及其他正常网络功能。
- **既有网络优化**：`Script.js` 同时保留了 NVIDIA 遥测拦截、国内开发包镜像（npmmirror、清华、中科大、阿里、腾讯、goproxy）直连、Steam 国内 CDN 直连，以及 NVIDIA 驱动/Windows 传递优化直连。
- **实际使用成果**：经过完整一天的实际使用验证，Antigravity 异常遥测导致的巨额代理流量消耗问题已彻底解决；日常对话、模型调用、Agent 开发及各类网络连接均正常，未发现任何功能异常。

---

## 适用环境与前提要求

- **客户端**：Clash Verge Rev（实测版本 `2.5.10`）或任何支持 Mihomo（Clash Meta）内核与复合规则 `AND` 的客户端。
- **内核**：Mihomo Meta（实测版本 `v1.19.33`，Windows `amd64`）。
- **进程识别要求**：必须在配置中启用 `find-process-mode: always`（已包含在 `Merge.yaml` 中），否则 `PROCESS-NAME` 条件无法匹配。
- **规则优先级**：上述三条规则必须位于 `rules` 列表最前方（前置规则），确保优先于机场订阅自带的 `DOMAIN-SUFFIX,googleapis.com` 或 `MATCH` 规则命中。

---

## 跨电脑迁移与部署方法

> **重要提示**：迁移到新电脑或已有其他自定义规则的环境时，**请优先合并规则，不要直接覆盖新电脑的全部配置**，以免丢失现有订阅或本地自定义规则。

### 方式一：仅合并 Antigravity 遥测拦截规则（推荐用于已有自定义配置的环境）
1. 在 Clash Verge Rev 中打开 **订阅（Profiles） -> 全局扩展覆写配置（Global Merge）**，确认已包含：
   ```yaml
   find-process-mode: always
   ```
2. 打开 **全局扩展脚本（Global Script）**（或你的前置规则列表），将 `antigravity-telemetry-block.yaml` 中的三条规则添加到 `prependRules` 的最顶部。
3. 保存并重新加载配置（或重启 Clash Verge Rev）。

### 方式二：完整复用本仓库的全局扩展配置（适用于全新环境）
1. 在新电脑安装并配置好 Clash Verge Rev 与机场订阅。
2. 将 `Merge.yaml` 的内容合并到 Clash Verge Rev 的 **全局扩展覆写配置（Global Merge）**。
3. 将 `Script.js` 的内容合并到 Clash Verge Rev 的 **全局扩展脚本（Global Script）**。
4. 刷新/重启 Clash Verge Rev，使全局扩展生效（订阅更新、客户端重启或系统重启均会自动保留，不会丢失）。

---

## 验证方法

1. **检查运行时配置**：查看 Clash Verge Rev 生成的运行时配置文件 `clash-verge.yaml`，确认 `rules:` 顶部前 3 条即为上述三条 `AND` 规则，且已包含 `find-process-mode: always`。
2. **校验语法**：使用 Mihomo 内核执行配置测试：
   ```powershell
   verge-mihomo.exe -t -f clash-verge.yaml -d <配置目录>
   ```
   输出 `test is successful` 即表示语法无误。
3. **验证正常功能**：测试代理连通性，并在 Antigravity 中进行正常对话与 Agent 工具调用，确认不受影响。
4. **观测拦截日志**：在 Clash Verge Rev 的连接/日志面板中，如出现 `play.googleapis.com` 来自上述进程的连接，应显示命中 `REJECT`。

---

## 回滚方式

- **若使用全局扩展脚本**：打开 Clash Verge Rev 的 **全局扩展脚本（Global Script）**，删除或注释上述三条 `AND` 规则并保存，重新加载配置即可立即生效。
- **若使用本地备份文件**：将修改前备份的 `Script.js` 覆盖回 Clash Verge Rev 配置目录下的 `profiles\Script.js` 并重启客户端。
