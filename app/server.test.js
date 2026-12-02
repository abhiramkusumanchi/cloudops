const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createServer}=require('./server');
test('health, readiness, dashboard, metrics and 404',async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{const base='http://127.0.0.1:'+server.address().port;
 for(const route of ['/healthz','/readyz','/api/status']) assert.equal((await (await fetch(base+route)).json()).status,'ok');
 assert.match(await (await fetch(base)).text(),/CloudOps/);
 assert.match(await (await fetch(base+'/metrics')).text(),/cloudops_requests_total 4/);
 assert.equal((await fetch(base+'/missing')).status,404);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
});
