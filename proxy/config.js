// 代理服务器配置文件
module.exports = {
  // 代理服务器端口
  port: 8080,
  
  // 前端应用地址（用于CORS配置）
  frontendUrl: 'http://localhost:3100',
  
  // 目标服务器配置
  targets: {
    // 使用正常工作的服务器
    yantsing: {
      url: 'http://thingsboard.yantsing.com',
      description: 'Yantsing ThingsBoard服务器'
    },
    // 默认目标：ThingsBoard Demo服务器
    demo: {
      url: 'https://demo.thingsboard.io',
      description: 'ThingsBoard官方Demo服务器'
    },
    // 备用目标：ThingsBoard Cloud
    cloud: {
      url: 'https://thingsboard.cloud',
      description: 'ThingsBoard Cloud服务器'
    }
  },
  
  // 当前使用的目标服务器 - 改为yantsing
  currentTarget: 'yantsing',
  
  // 代理路径配置
  proxyPaths: ['/api'],
  
  // 日志配置
  logging: {
    enabled: true,
    level: 'debug' // 改为debug以便调试
  }
};