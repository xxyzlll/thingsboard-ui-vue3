# ThingsBoard Vue3 UI 代理服务器

这是一个用于ThingsBoard Vue3 UI项目的本地代理服务器，用于解决跨域问题并提供统一的API代理服务。

## 功能特性

- 🔄 支持多个目标服务器切换
- 🌐 自动处理CORS跨域问题
- 📝 详细的请求日志记录
- 🔍 健康检查和配置查看端点
- ⚙️ 灵活的配置管理
- 🛡️ 错误处理和恢复机制

## 快速开始

### 1. 安装依赖
```bash
cd proxy
npm install
```

### 2. 启动代理服务器
```bash
# 生产模式
npm start

# 开发模式（自动重启）
npm run dev
```

### 3. 验证服务
- 健康检查: http://localhost:8080/health
- 配置信息: http://localhost:8080/proxy-config

## 配置说明

### 目标服务器
- `demo`: ThingsBoard官方Demo服务器
- `cloud`: ThingsBoard Cloud服务器  
- `local`: 本地开发服务器

### 切换目标服务器
```bash
# 切换到demo服务器
curl -X POST http://localhost:8080/switch-target/demo

# 切换到cloud服务器
curl -X POST http://localhost:8080/switch-target/cloud
```

## 前端配置

确保前端项目的 `.env.development` 文件配置如下：
```bash
VITE_PROXY = [["/api","http://127.0.0.1:8080/api",false]]
```

## 日志级别
- `debug`: 显示所有日志
- `info`: 显示信息和错误日志
- `warn`: 显示警告和错误日志
- `error`: 仅显示错误日志