# Dove

Chrome 速度拨号（Speed Dial）扩展，支持新标签页（Home）与扩展弹窗（Popup），基于 Svelte 5 + Tailwind CSS v4 + Vite 构建。

## 本地开发

```bash
bun install
bun run dev
```

开发模式下内置了浏览器 Mock，可直接访问：
- 新标签页：`http://localhost:5173/?mode=home`
- 弹窗模式：`http://localhost:5173/?mode=popup`
- 深色/浅色预览：`&theme=dark` / `&theme=light`
- 首次选择文件夹：`?onboarding=1`

## 构建与打包

```bash
bun run typecheck   # TypeScript 检查
bun run build       # 构建 dist/home 与 dist/popup
bun run package     # 构建并打包 dove-<version>.zip（自动排除 .DS_Store 与 .map）
```

## GitHub Actions 自动发布到 Chrome 商店（API v2）

仓库已配置 [.github/workflows/publish.yml](.github/workflows/publish.yml)，推送 `v*` 标签或手动触发 `workflow_dispatch` 时会自动完成：
1. 校验 `dist/manifest.json` 版本号与 Git Tag 一致
2. 类型检查、构建并打包 `dove-<version>.zip`
3. 上传构建产物并在 Tag 推送时创建 / 更新 GitHub Release
4. 通过 **Chrome Web Store API v2** 上传并提交发布（支持 `DEFAULT_PUBLISH` / `STAGED_PUBLISH` 及仅上传草稿 `upload_only`）

### 配置 GitHub Repository Secrets

前往 GitHub 仓库 → **Settings → Secrets and variables → Actions** 添加以下密钥：

| Secret 名称 | 必填 | 说明 |
| --- | --- | --- |
| `CWS_PUBLISHER_ID` | 是 | Chrome Web Store 开发者后台 Account 页面中的 Publisher ID |
| `CWS_EXTENSION_ID` | 是 | 商店中的 32 位扩展 ID |
| `CWS_SERVICE_ACCOUNT_JSON` | 推荐（二选一） | Google Cloud Service Account JSON（API v2 推荐，需在商店后台授权该服务账号） |
| `CWS_CLIENT_ID` | 备选（二选一） | OAuth 2.0 Client ID |
| `CWS_CLIENT_SECRET` | 备选（二选一） | OAuth 2.0 Client Secret |
| `CWS_REFRESH_TOKEN` | 备选（二选一） | OAuth 2.0 Refresh Token（scope: `https://www.googleapis.com/auth/chromewebstore`） |

> 首次上架必须在 Chrome Web Store Developer Dashboard 手动提交一次；后续版本均可通过 API v2 自动上传发布。

### 发布新版本

1. 更新 `dist/manifest.json` 与 `package.json` 中的 `version`（例如 `1.4.0`）。
2. 提交代码并推送版本标签：

```bash
git tag v1.4.0
git push origin main --tags
```

也可在 GitHub 的 **Actions → Publish to Chrome Web Store → Run workflow** 中手动触发（可选仅上传草稿 `upload_only` 或分阶段发布 `STAGED_PUBLISH`）。
