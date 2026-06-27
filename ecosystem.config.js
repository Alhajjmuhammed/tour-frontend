module.exports = {
  apps: [{
    name: 'tanzania-frontend',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/tanzania-tourism/frontend',
    env: {
      NODE_ENV: 'production',
      PORT: '3006'
    }
  }]
}
