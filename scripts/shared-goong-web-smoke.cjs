// Isolated Edge profile + short-lived diagnostic identity. All GraphQL mutations are blocked.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const WebSocket = require('ws');
const { Client } = require('../../Backend/node_modules/pg');
const { JwtService } = require('../../Backend/node_modules/@nestjs/jwt');
require('../../Backend/node_modules/dotenv').config({
  path: path.resolve(__dirname, '../../Backend/.env'),
  quiet: true,
});
const output = process.argv[2];
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function identity() {
  const email = process.env.ROUTESHARE_SMOKE_EMAIL;
  if (!email) throw new Error('Set ROUTESHARE_SMOKE_EMAIL to an explicit approved demo account');
  const c = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: 8000,
  });
  try {
    await c.connect();
    const row = (
      await c.query(
        'SELECT u.id,u.role,u.full_name,u.status FROM users u JOIN driver_profiles p ON p.user_id=u.id WHERE u.email=$1 AND p.verification_status=$2',
        [email, 'APPROVED'],
      )
    ).rows[0];
    if (!row) throw new Error('Demo driver not found');
    return {
      token: new JwtService({ secret: process.env.JWT_SECRET }).sign(
        { sub: row.id, role: row.role },
        { expiresIn: '5m' },
      ),
      user: {
        id: row.id,
        fullName: row.full_name,
        role: row.role,
        status: row.status,
        isDriverApproved: true,
      },
    };
  } finally {
    await c.end();
  }
}
async function main() {
  if (!output) throw new Error('Pass output directory');
  const root = path.resolve(__dirname, '../.codex/goong-web-export');
  if (!fs.existsSync(path.join(root, 'index.html')))
    throw new Error('Build the web export before running smoke');
  const server = http.createServer((req, res) => {
    let target = path.resolve(
      root,
      '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname),
    );
    if (!target.startsWith(root + path.sep) && target !== root) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile())
      target = path.join(root, 'index.html');
    const types = {
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.html': 'text/html',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.json': 'application/json',
    };
    res.setHeader('content-type', types[path.extname(target)] || 'application/octet-stream');
    const stream = fs.createReadStream(target);
    stream.on('error', () => {
      res.statusCode = 500;
      res.end('Export temporarily unavailable');
    });
    stream.pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const profile = path.resolve(__dirname, '../.codex/goong-browser-profile-' + Date.now());
  const edge = spawn(
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    [
      '--headless=new',
      '--remote-debugging-port=9229',
      '--user-data-dir=' + profile,
      '--no-first-run',
      '--no-default-browser-check',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      'about:blank',
    ],
    { windowsHide: true, stdio: 'ignore' },
  );
  let launchError;
  edge.on('error', (error) => {
    launchError = error;
  });
  let ws, send;
  let stage = 'startup';
  try {
    let targets;
    for (let attempt = 0; attempt < 30; attempt++) {
      if (launchError) throw new Error('Edge could not start');
      try {
        targets = await (await fetch('http://127.0.0.1:9229/json/list')).json();
        if (targets.length) break;
      } catch {}
      await delay(500);
    }
    if (!targets?.length) throw new Error('Edge debugger unavailable');
    ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((r, j) => {
      ws.once('open', r);
      ws.once('error', j);
    });
    let id = 0;
    const pending = new Map();
    const operations = {};
    let blockedMutations = 0;
    send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const key = ++id;
        const timer = setTimeout(() => {
          pending.delete(key);
          reject(new Error(method + ' timed out'));
        }, 20000);
        pending.set(key, { resolve, reject, timer });
        ws.send(JSON.stringify({ id: key, method, params }));
      });
    ws.on('message', (raw) => {
      const m = JSON.parse(raw);
      if (m.method === 'Runtime.exceptionThrown')
        console.log(
          'Browser exception:',
          m.params.exceptionDetails.text,
          m.params.exceptionDetails.exception?.description?.split('\n')[0],
        );
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id);
        pending.delete(m.id);
        clearTimeout(p.timer);
        m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
      }
      if (m.method === 'Network.requestWillBeSent' && m.params.request.postData) {
        try {
          const body = JSON.parse(m.params.request.postData);
          if (body.operationName)
            operations[body.operationName] = (operations[body.operationName] || 0) + 1;
        } catch {}
      }
      if (m.method === 'Fetch.requestPaused') {
        let mutation = false;
        try {
          mutation = /^\s*mutation\b/.test(
            JSON.parse(m.params.request.postData || '{}').query || '',
          );
        } catch {}
        if (mutation) {
          blockedMutations++;
          void send('Fetch.failRequest', {
            requestId: m.params.requestId,
            errorReason: 'BlockedByClient',
          }).catch(() => {});
        } else
          void send('Fetch.continueRequest', { requestId: m.params.requestId }).catch(() => {});
      }
    });
    const evaluate = async (expression) => {
      const result = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true,
      });
      if (result.exceptionDetails) throw new Error('Browser evaluation failed');
      return result.result.value;
    };
    const waitFor = async (expression, timeout = 45000) => {
      const start = Date.now();
      while (Date.now() - start < timeout) {
        if (await evaluate(expression)) return;
        await delay(500);
      }
      throw new Error('Expected web UI did not appear');
    };
    const mouseClick = async (expression) => {
      const point = await evaluate(
        `(()=>{const e=${expression};if(!e)throw Error('Missing action');let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){e.scrollIntoView({block:'nearest'});r=e.getBoundingClientRect();}return {x:r.left+r.width/2,y:r.top+r.height/2};})()`,
      );
      const hit = await evaluate(
        `(()=>{const e=document.elementFromPoint(${point.x},${point.y});return {tag:e?.tagName,role:e?.getAttribute('role'),text:e?.textContent?.slice(0,80),pointer:e?getComputedStyle(e).pointerEvents:null};})()`,
      );
      console.log('Web click:', JSON.stringify({ point, hit }));
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
      await send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        button: 'left',
        clickCount: 1,
        ...point,
      });
      await delay(100);
      await send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        button: 'left',
        clickCount: 1,
        ...point,
      });
    };
    const clickLabel = (label) =>
      mouseClick(
        `Array.from(document.querySelectorAll('[aria-label]')).find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)})`,
      );
    const clickText = (text) =>
      mouseClick(
        `Array.from(document.querySelectorAll('button,a,[role="button"],[tabindex]')).find(e=>e.textContent.trim()===${JSON.stringify(text)})`,
      );
    const input = async (text) => {
      await evaluate(
        `(()=>{const e=document.querySelector('input');if(!e)throw Error('Missing input');e.focus();e.select();})()`,
      );
      await send('Input.insertText', { text });
    };
    const choose = (pattern) =>
      mouseClick(
        `Array.from(document.querySelectorAll('[aria-label]')).find(e=>new RegExp(${JSON.stringify(pattern)},'i').test(e.getAttribute('aria-label')||'')&&e.getBoundingClientRect().height>0&&e.getAttribute('aria-disabled')!=='true')`,
      );
    const shot = async (name) => {
      const result = await send('Page.captureScreenshot', { format: 'png' });
      fs.mkdirSync(output, { recursive: true });
      fs.writeFileSync(path.join(output, name + '.png'), Buffer.from(result.data, 'base64'));
    };
    const dragPanel = async (ratio) => {
      const start = await evaluate(
        `(()=>{const e=document.querySelector('[aria-label="Kéo bảng thông tin bản đồ"]');if(!e)throw Error('Missing panel handle');const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`,
      );
      const endY = await evaluate('innerHeight*' + ratio);
      await evaluate(
        `(()=>{window.__panelEvents=[];for(const type of ['pointerdown','gotpointercapture','lostpointercapture','pointerup','pointercancel'])document.addEventListener(type,e=>window.__panelEvents.push({type,target:e.target?.getAttribute('aria-label')||e.target?.tagName,slider:!!e.target?.closest('[role=slider]'),y:e.clientY}),{capture:true,once:true});})()`,
      );
      const hit = await evaluate(
        `(()=>{const e=document.elementFromPoint(${start.x},${start.y});return {tag:e?.tagName,label:e?.getAttribute('aria-label'),text:e?.textContent?.slice(0,80),outer:e?.outerHTML.slice(0,450),ancestors:e?Array.from((function*(n){for(let i=0;n&&i<4;i++,n=n.parentElement)yield n;})(e)).map(n=>({tag:n.tagName,label:n.getAttribute('aria-label'),pointer:getComputedStyle(n).pointerEvents,z:getComputedStyle(n).zIndex})):[],handle:document.querySelector('[aria-label="Kéo bảng thông tin bản đồ"]')?.outerHTML.slice(0,650)};})()`,
      );
      console.log('Web panel drag:', JSON.stringify({ start, endY, hit }));
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...start });
      await send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        button: 'left',
        buttons: 1,
        clickCount: 1,
        ...start,
      });
      for (let step = 1; step <= 12; step++) {
        await send('Input.dispatchMouseEvent', {
          type: 'mouseMoved',
          buttons: 1,
          x: start.x,
          y: start.y + ((endY - start.y) * step) / 12,
        });
        await delay(35);
      }
      await send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        button: 'left',
        clickCount: 1,
        x: start.x,
        y: endY,
      });
      await delay(1500);
      console.log('Panel events:', JSON.stringify(await evaluate('window.__panelEvents')));
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Fetch.enable', { patterns: [{ urlPattern: '*graphql*' }] });
    await send('Emulation.setDeviceMetricsOverride', {
      width: 480,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const auth = await identity();
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `localStorage.setItem('routeshare_jwt_token',${JSON.stringify(auth.token)});localStorage.setItem('routeshare_user_profile',${JSON.stringify(JSON.stringify(auth.user))});`,
    });
    await send('Page.navigate', { url: origin + '/publish' });
    stage = 'publish screen';
    console.log('Web smoke: waiting for publishing screen');
    await waitFor(`document.body.textContent.includes('Tiếp tục: Chọn lộ trình')`);
    await delay(1500);
    await clickText('Tiếp tục: Chọn lộ trình →');
    stage = 'location step';
    await waitFor(`document.body.textContent.includes('Bước 2/4')`);
    await clickLabel('Điểm đón');
    await input('Ben Thanh');
    await waitFor(
      `Array.from(document.querySelectorAll('[aria-label]')).some(e=>/^Bến Thành/.test(e.getAttribute('aria-label')||''))`,
    );
    await choose('^Bến Thành');
    await waitFor(`document.querySelector('input')?.getAttribute('aria-label')==='Điểm đến'`);
    await input('Nha van hoa sinh vien');
    await waitFor(
      `document.body.textContent.includes('Nhà Văn Hóa')||document.body.textContent.includes('Nhà Văn hóa')`,
    );
    await choose('Nhà Văn Hóa|Nhà Văn hóa');
    await waitFor(
      `document.body.textContent.includes('Xem lộ trình & giá')&&!document.querySelector('input')`,
    );
    await shot('web-location-step');
    await clickText('Xem lộ trình & giá →');
    await waitFor(
      `document.body.textContent.includes('Giá vé dự kiến mỗi ghế')&&document.querySelectorAll('canvas').length>0`,
    );
    await delay(5000);
    await shot('web-preview-half');
    const before = operations.ComputeRoute || 0;
    await clickLabel('Đơn giá 1500 đồng mỗi km');
    await delay(1000);
    if ((operations.ComputeRoute || 0) !== before)
      throw new Error('Price change requested routing again');
    await dragPanel(0.88);
    await shot('web-preview-peek');
    const peek = await evaluate(
      `document.querySelector('[aria-label="Kéo bảng thông tin bản đồ"]')?.getAttribute('aria-valuetext')`,
    );
    if (!peek?.includes('14%')) throw new Error('Mouse drag did not reach peek');
    await dragPanel(0.12);
    await shot('web-preview-expanded');
    const expanded = await evaluate(
      `document.querySelector('[aria-label="Kéo bảng thông tin bản đồ"]')?.getAttribute('aria-valuetext')`,
    );
    if (!expanded?.includes('90%')) throw new Error('Mouse drag did not reach expanded');
    if ((operations.ComputeRoute || 0) !== before)
      throw new Error('Panel dragging requested routing again');
    console.log('Web smoke: preview and price update without extra routing');
    await clickText('Quay lại chọn địa điểm');
    await clickLabel('Điểm đón');
    await clickLabel('Chọn trên bản đồ');
    await waitFor(
      `document.body.textContent.includes('Xác nhận điểm đón')&&document.querySelectorAll('canvas').length>0`,
    );
    await delay(5000);
    await shot('web-picker');
    await send('Browser.setPermission', {
      permission: { name: 'geolocation' },
      setting: 'denied',
      origin,
    });
    await clickLabel('Vị trí hiện tại');
    await waitFor(`document.body.textContent.includes('Chưa cấp quyền vị trí')`);
    await clickLabel('Đóng bản đồ');
    await send('Page.navigate', { url: origin + '/search' });
    await waitFor(`document.body.textContent.includes('Tìm chuyến')`);
    await clickLabel('Điểm đón');
    await clickLabel('Chọn trên bản đồ');
    await waitFor(`document.body.textContent.includes('Xác nhận điểm đón')`);
    await delay(4000);
    await shot('web-search-picker');
    console.log(
      JSON.stringify({
        webPreview: true,
        webPicker: true,
        searchPicker: true,
        gpsDenialHandled: true,
        blockedMutations,
        operationCounts: operations,
      }),
    );
    await evaluate(
      `localStorage.removeItem('routeshare_jwt_token');localStorage.removeItem('routeshare_user_profile');`,
    );
  } catch (error) {
    if (send) {
      try {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.mkdirSync(output, { recursive: true });
        fs.writeFileSync(
          path.join(output, 'web-smoke-stopped.png'),
          Buffer.from(shot.data, 'base64'),
        );
        const state = await send('Runtime.evaluate', {
          expression:
            'JSON.stringify({path:location.pathname,body:document.body.textContent.slice(0,700)})',
          returnByValue: true,
        });
        const safe = String(state.result.value)
          .replace(/([?&](?:api_key|access_token)=)[^&\s]+/g, '$1***')
          .replace(/[\w.+-]+@[\w.-]+/g, '***');
        console.log('Web smoke stage:', stage, 'UI:', safe);
      } catch {}
    }
    throw error;
  } finally {
    if (send)
      try {
        await send('Browser.close');
      } catch {}
    if (ws) ws.close();
    edge.kill();
    server.close();
  }
}
main().catch((error) => {
  console.error('Web smoke stopped:', error.message);
  process.exitCode = 1;
});
