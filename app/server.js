const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
function createServer() {
  let requests = 0;
  return http.createServer((req,res)=>{
    const url = new URL(req.url,'http://localhost').pathname;
    if(url==='/metrics'){
      res.setHeader('Content-Type','text/plain; version=0.0.4');
      return res.end('# HELP cloudops_requests_total HTTP requests received\n# TYPE cloudops_requests_total counter\ncloudops_requests_total '+requests+'\n');
    }
    requests++;
    if(url==='/healthz'||url==='/readyz'||url==='/api/status'){
      res.setHeader('Content-Type','application/json');
      return res.end(JSON.stringify({status:'ok',service:'cloudops',instance:process.env.HOSTNAME||'local'}));
    }
    if(url==='/'){
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(fs.readFileSync(path.join(__dirname,'index.html')));
    }
    res.writeHead(404);res.end('Not found');
  });
}
if(require.main===module) createServer().listen(8080,'0.0.0.0');
module.exports={createServer};
