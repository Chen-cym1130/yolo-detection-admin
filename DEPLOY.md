# YOLOv3 目标检测管理系统 — 部署指南

> 技术栈：React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui  
> CI/CD：GitHub Actions → 阿里云 OSS 静态托管

---

## 一、GitHub 创建仓库

### 1. 在 GitHub 新建仓库

访问 https://github.com/new ，填写：

| 字段 | 值 |
|------|----|
| Repository name | `yolo-detection-admin` |
| Visibility | Public 或 Private（均可） |
| Initialize with README | **不要勾选**（我们已有代码） |

点击 **Create repository**，复制仓库地址（如 `https://github.com/<你的用户名>/yolo-detection-admin.git`）。

### 2. 推送本地代码

在本地项目目录（`app/`）执行：

```bash
# 关联远程仓库（替换为你的真实仓库地址）
git remote add origin https://github.com/<你的用户名>/yolo-detection-admin.git

# 推送代码
git push -u origin main
```

---

## 二、阿里云 OSS 配置

### 1. 开通 OSS 并创建 Bucket

1. 登录 [阿里云 OSS 控制台](https://oss.console.aliyun.com/)
2. 点击 **创建 Bucket**，填写：

| 字段 | 推荐值 |
|------|-------|
| Bucket 名称 | `yolo-detection-admin`（全局唯一） |
| 地域 | 离用户最近的地区（如华东 - 上海） |
| 存储类型 | 标准存储 |
| 读写权限 | **公共读**（静态网站必须） |

3. 点击 **确定** 创建。

### 2. 开启静态网站托管

进入 Bucket → **基础设置** → **静态页面**：

| 字段 | 值 |
|------|----|
| 默认首页 | `index.html` |
| 默认 404 页 | `index.html`（SPA 路由需要） |

点击 **保存**。

### 3. 记录以下信息（后续填入 GitHub Secrets）

| 信息 | 如何获取 |
|------|---------|
| **AccessKey ID** | 阿里云控制台右上角头像 → AccessKey 管理 → 创建 AccessKey |
| **AccessKey Secret** | 同上，创建时仅显示一次，请立即保存 |
| **Bucket 名称** | 你创建的 Bucket 名 |
| **Endpoint** | Bucket 概览页查看，如 `oss-cn-shanghai.aliyuncs.com` |

⚠️ **安全提示**：推荐为 CI/CD 创建子账号（RAM 用户），只授予 OSS 写入权限，不要使用主账号 AccessKey。

---

## 三、配置 GitHub Secrets

1. 打开 GitHub 仓库页面
2. 点击 **Settings** → **Secrets and variables** → **Actions**
3. 点击 **New repository secret**，依次添加：

| Secret 名称 | 值 |
|-------------|-----|
| `ALIYUN_ACCESS_KEY_ID` | 你的 AccessKey ID |
| `ALIYUN_ACCESS_KEY_SECRET` | 你的 AccessKey Secret |
| `OSS_BUCKET` | Bucket 名称（如 `yolo-detection-admin`） |
| `OSS_ENDPOINT` | 如 `oss-cn-shanghai.aliyuncs.com` |

---

## 四、触发自动部署

配置完成后，每次向 `main` 分支推送代码都会自动触发：

```
代码 push → GitHub Actions → npm run build → 上传 dist/ → 阿里云 OSS
```

**查看部署状态：** 仓库页面 → **Actions** 标签 → 查看最新 workflow 运行结果

---

## 五、访问地址

部署完成后，访问地址格式为：

```
http://<Bucket名称>.<Endpoint>
```

例如：`http://yolo-detection-admin.oss-cn-shanghai.aliyuncs.com`

### 绑定自定义域名（可选）

1. 进入 Bucket → **传输管理** → **自定义域名**
2. 填写你的域名（如 `detection.example.com`）
3. 在域名注册商处添加 CNAME 记录，指向 OSS 默认域名
4. 开启 **HTTPS**（推荐）

---

## 六、目录结构说明

```
yolo-detection-admin/
├── .github/
│   └── workflows/
│       └── deploy.yml       ← CI/CD 工作流
├── src/
│   ├── sections/            ← 页面组件
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── ImageDetectPage.tsx
│   │   ├── VideoDetectPage.tsx
│   │   ├── TasksPage.tsx
│   │   └── SettingsPage.tsx
│   ├── hooks/               ← 自定义 Hook
│   └── types/               ← TypeScript 类型定义
├── dist/                    ← 构建产物（自动生成，不提交）
├── .gitignore
└── package.json
```

---

## 七、本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产包
npm run build

# 预览构建结果
npm run preview
```

---

## 八、快速命令速查

```bash
# 推送更新（触发自动部署）
git add .
git commit -m "feat: your feature description"
git push origin main

# 手动触发 Actions（在 GitHub 仓库页面 Actions → 选择 workflow → Run workflow）
```
