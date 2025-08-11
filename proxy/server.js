const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const config = require('./config');

const app = express();
const PORT = config.port;
const currentTarget = config.targets[config.currentTarget];

// 日志函数
const log = {
  info: (msg) => config.logging.enabled && console.log(`[INFO] ${new Date().toISOString()} - ${msg}`),
  debug: (msg) => config.logging.enabled && config.logging.level === 'debug' && console.log(`[DEBUG] ${new Date().toISOString()} - ${msg}`),
  warn: (msg) => config.logging.enabled && console.warn(`[WARN] ${new Date().toISOString()} - ${msg}`),
  error: (msg) => console.error(`[ERROR] ${new Date().toISOString()} - ${msg}`)
};

// 启用CORS
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// 请求日志中间件
app.use((req, res, next) => {
  log.debug(`收到请求: ${req.method} ${req.url}`);
  next();
});

// 代理配置
const proxyOptions = {
  target: currentTarget.url,
  changeOrigin: true,
  secure: currentTarget.url.startsWith('https'),
  logLevel: config.logging.level,
  // 添加路径重写，确保正确的路径映射
  pathRewrite: {
    '^/api': '/api' // 保持路径不变，但确保只有一个/api
  },
  onProxyReq: (proxyReq, req, res) => {
    // 修正可能的路径重复问题
    const originalUrl = req.url;
    if (originalUrl.startsWith('/api/api/')) {
      const correctedUrl = originalUrl.replace('/api/api/', '/api/');
      proxyReq.path = correctedUrl;
      log.warn(`修正路径重复: ${originalUrl} -> ${correctedUrl}`);
    }
    
    log.info(`代理请求: ${req.method} ${req.url} -> ${currentTarget.url}${proxyReq.path || req.url}`);
    
    // 设置必要的请求头
    proxyReq.setHeader('Host', new URL(currentTarget.url).host);
    proxyReq.setHeader('Origin', currentTarget.url);
    
    // 如果是yantsing服务器，设置正确的referer
    if (currentTarget.url.includes('yantsing.com')) {
      proxyReq.setHeader('Referer', `${currentTarget.url}/login`);
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    log.debug(`代理响应: ${proxyRes.statusCode} ${req.url}`);
    
    // 添加CORS头
    res.header('Access-Control-Allow-Origin', config.frontendUrl);
    res.header('Access-Control-Allow-Credentials', 'true');
  },
  onError: (err, req, res) => {
    log.error(`代理错误: ${err.message} - ${req.url}`);
    res.status(500).json({ 
      error: '代理服务器错误', 
      message: err.message,
      target: currentTarget.url,
      originalUrl: req.url
    });
  }
};

// 设置代理中间件
config.proxyPaths.forEach(path => {
  app.use(path, createProxyMiddleware(proxyOptions));
  log.info(`设置代理路径: ${path} -> ${currentTarget.url}`);
});

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: '代理服务器运行正常',
    config: {
      port: PORT,
      target: currentTarget,
      proxyPaths: config.proxyPaths,
      frontendUrl: config.frontendUrl
    },
    timestamp: new Date().toISOString()
  });
});

// 配置信息端点
app.get('/proxy-config', (req, res) => {
  res.json({
    currentTarget: config.currentTarget,
    availableTargets: config.targets,
    proxyPaths: config.proxyPaths
  });
});

// 切换目标服务器端点（用于开发调试）
app.post('/switch-target/:targetName', (req, res) => {
  const targetName = req.params.targetName;
  if (config.targets[targetName]) {
    config.currentTarget = targetName;
    log.info(`切换目标服务器到: ${targetName} (${config.targets[targetName].url})`);
    res.json({ 
      success: true, 
      message: `已切换到 ${targetName}`,
      target: config.targets[targetName]
    });
  } else {
    res.status(400).json({ 
      success: false, 
      message: `未知的目标服务器: ${targetName}`,
      availableTargets: Object.keys(config.targets)
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 ThingsBoard 代理服务器启动成功！');
  console.log('='.repeat(60));
  console.log(`📡 服务端口: ${PORT}`);
  console.log(`🎯 代理目标: ${currentTarget.description} (${currentTarget.url})`);
  console.log(`🌐 前端地址: ${config.frontendUrl}`);
  console.log(`📋 代理路径: ${config.proxyPaths.join(', ')}`);
  console.log(`🔍 健康检查: http://localhost:${PORT}/health`);
  console.log(`⚙️  配置信息: http://localhost:${PORT}/proxy-config`);
  console.log('='.repeat(60));
});

// 优雅关闭
process.on('SIGTERM', () => {
  log.info('收到SIGTERM信号，正在关闭服务器...');
  process.exit(0);
});

process.on('SIGINT', () => {
  log.info('收到SIGINT信号，正在关闭服务器...');
  process.exit(0);
});