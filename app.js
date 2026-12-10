const http = require('node:http');

function createApp() {
  const {Registry, Counter, collectDefaultMetrics} = require('prom-client');
  const registry = new Registry();
  collectDefaultMetrics({register: registry});
  const requests = new Counter({
    name: 'http_requests_total',
    help: 'Completed HTTP requests',
    labelNames: ['path', 'status'],
    registers: [registry],
  });
    
  return http.createServer(async (request, response) => {
    const path = ['/', '/health', '/metrics'].includes(request.url) ? request.url : 'other';
    response.once('finish', () => requests.inc({path, status: String(response.statusCode)}));
    
    if (request.method === 'GET' && request.url === '/') {
      return response.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8'}).end('DevOps Final Project');
    }
    if (request.method === 'GET' && request.url === '/health') {
      return response.writeHead(200, {'Content-Type': 'application/json'}).end('{"status":"ok"}');
    }
    if (request.method === 'GET' && request.url === '/metrics') {
      response.writeHead(200, {'Content-Type': registry.contentType});
      return response.end(await registry.metrics());
    }
    
    return response.writeHead(404).end();
  });
}

if (require.main === module) {
  createApp().listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}
module.exports = { createApp };
