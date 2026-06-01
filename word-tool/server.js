const https = require('https');
const fs = require('fs');
const path = require('path');

async function startServer() {
  let devCerts;
  try {
    devCerts = require('office-addin-dev-certs');
  } catch (err) {
    console.error('未找到 office-addin-dev-certs 依赖，请先运行 npm install。');
    process.exit(1);
  }

  console.log('正在获取/生成 localhost HTTPS 证书...');
  const certs = await devCerts.getHttpsServerOptions();
  
  const server = https.createServer(certs, (req, res) => {
    let filePath = '.' + req.url.split('?')[0]; // 移除 query 参数
    if (filePath === './') {
      filePath = './taskpane.html';
    }
    filePath = path.resolve(__dirname, filePath);
    
    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.xml': 'application/xml',
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    // 允许跨域（Office 加载项需要）
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');

    fs.readFile(filePath, (error, content) => {
      if (error) {
        if (error.code === 'ENOENT') {
          // 如果是 icon 图片缺失，提供一个内置的简易 SVG 返回，避免 404 报错影响加载
          if (extname === '.png') {
            res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
            res.end('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" fill="#0078d4"/><text x="16" y="20" font-family="sans-serif" font-size="14" fill="white" text-anchor="middle">W</text></svg>');
            return;
          }
          res.writeHead(404, { 'Content-Type': 'text/html' });
          res.end('<h1>404 File Not Found</h1>', 'utf-8');
        } else {
          res.writeHead(500);
          res.end('Server Error: ' + error.code);
        }
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });

  const PORT = 3005;
  server.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`  论文排版助手服务已在本地启动!`);
    console.log(`  地址: https://localhost:${PORT}`);
    console.log(`==================================================\n`);
  });
}

startServer().catch(err => {
  console.error('启动服务失败:', err);
});
