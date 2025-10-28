module.exports = {
  apps: [{
    name: 'medicine-supply-chain',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000,
      MONGODB_URI: 'mongodb://localhost:27017/medicine-supply-chain-dev',
      JWT_SECRET: 'dev-secret-key',
      LOG_LEVEL: 'debug'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000,
      MONGODB_URI: 'mongodb://localhost:27017/medicine-supply-chain',
      JWT_SECRET: process.env.JWT_SECRET || 'change-this-in-production',
      JWT_EXPIRES_IN: '24h',
      JWT_REFRESH_EXPIRES_IN: '7d',
      BCRYPT_ROUNDS: 12,
      RATE_LIMIT_WINDOW_MS: 900000,
      RATE_LIMIT_MAX_REQUESTS: 100,
      LOG_LEVEL: 'info',
      FRONTEND_URL: process.env.FRONTEND_URL || 'https://yourdomain.com',
      CORS_ORIGIN: process.env.CORS_ORIGIN || 'https://yourdomain.com'
    },
    env_staging: {
      NODE_ENV: 'staging',
      PORT: 3000,
      MONGODB_URI: 'mongodb://localhost:27017/medicine-supply-chain-staging',
      JWT_SECRET: process.env.JWT_SECRET || 'staging-secret-key',
      LOG_LEVEL: 'debug'
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024',
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'uploads'],
    max_restarts: 10,
    min_uptime: '10s',
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000
  }],

  deploy: {
    production: {
      user: 'deploy',
      host: ['your-server.com'],
      ref: 'origin/main',
      repo: 'git@github.com:yourusername/medicine-supply-chain.git',
      path: '/var/www/medicine-supply-chain',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    },
    staging: {
      user: 'deploy',
      host: ['staging-server.com'],
      ref: 'origin/develop',
      repo: 'git@github.com:yourusername/medicine-supply-chain.git',
      path: '/var/www/medicine-supply-chain-staging',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env staging'
    }
  }
};