// UI smoke only: this script never presses the final publish/booking action.
const adb = require('./lib/adb-client.cjs');
const fs = require('fs');
const path = require('path');
const output = process.argv[2];
const dumpPath = '/sdcard/routeshare-goong-smoke-' + process.pid + '.xml';
if (!output) throw new Error('Pass an output directory inside the workspace');
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function foreground() {
  const activity = await adb('shell:dumpsys activity activities');
  return activity
    .split('\n')
    .some(
      (line) => /ResumedActivity|mFocusedApp/.test(line) && line.includes('com.routeshare.app'),
    );
}
async function nodes() {
  if (!(await foreground())) throw new Error('RouteShare is not foreground; refusing taps');
  await adb('shell:uiautomator dump --compressed ' + dumpPath);
  const xml = await adb('shell:cat ' + dumpPath);
  return [...xml.matchAll(/<node\b([^>]+)>/g)].map((match) => {
    const attributes = Object.fromEntries(
      [...match[1].matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]),
    );
    const bounds = attributes.bounds?.match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
    if (bounds)
      attributes.point = [
        Math.round((Number(bounds[1]) + Number(bounds[3])) / 2),
        Math.round((Number(bounds[2]) + Number(bounds[4])) / 2),
      ];
    return attributes;
  });
}
async function waitNode(predicate, timeout = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const found = (await nodes()).find(predicate);
      if (found) return found;
    } catch {}
    await delay(2000);
  }
  throw new Error('Expected UI element did not appear: ' + predicate.toString().slice(0, 130));
}
async function tap(predicate) {
  const item = await waitNode(predicate);
  if (!item.point || !(await foreground())) throw new Error('Cannot safely tap');
  await adb(`shell:input tap ${item.point[0]} ${item.point[1]}`);
  await delay(600);
}
async function screenshot(name) {
  const encoded = await adb('shell:screencap -p | base64');
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(
    path.join(output, name + '.png'),
    Buffer.from(encoded.replace(/\s/g, ''), 'base64'),
  );
}
const label = (item) => item['content-desc'] || item.text || '';
async function enterPlace(target, query, match) {
  await tap((item) => item['content-desc'] === target && item.clickable === 'true');
  const input = await waitNode((item) => item.class === 'android.widget.EditText');
  await adb(`shell:input tap ${input.point[0]} ${input.point[1]}`);
  await adb('shell:input text ' + query.replace(/ /g, '%s'));
  await tap((item) => item.clickable === 'true' && match(label(item)));
  await delay(2000);
}
(async () => {
  if (process.argv.includes('--picker-cycles')) {
    for (let cycle = 0; cycle < 3; cycle++) {
      await tap((item) => /Chọn trên bản đồ/.test(label(item)) && item.clickable === 'true');
      await waitNode((item) => /Xác nhận điểm đón/.test(label(item)) && item.enabled === 'true');
      await screenshot('android-picker-cycle-' + (cycle + 1));
      await adb('shell:input swipe 430 450 650 530 600');
      await delay(2000);
      await waitNode((item) => /Xác nhận điểm đón/.test(label(item)) && item.enabled === 'true');
      await tap((item) => item['content-desc'] === 'Đóng bản đồ');
      await waitNode((item) => /Chọn trên bản đồ/.test(label(item)) && item.clickable === 'true');
      console.log('Android isolated picker cycle:', cycle + 1);
    }
    await tap((item) => item['content-desc'] === 'Quay lại');
    await tap((item) => /Xem lộ trình/.test(label(item)) && item.enabled === 'true');
    await waitNode((item) => /Lộ trình &amp; chi phí|Lộ trình & chi phí/.test(label(item)));
    await tap((item) => /Tiếp: Chọn giờ xuất phát/.test(label(item)) && item.clickable === 'true');
    await waitNode((item) => /Bước 4\/4/.test(label(item)));
    await screenshot('android-step-four');
    await tap((item) => label(item) === 'Quay lại' && item.clickable === 'true');
    await waitNode((item) => /Lộ trình &amp; chi phí|Lộ trình & chi phí/.test(label(item)));
    console.log('Android: 3 picker cycles, step 4 and back remain interactive');
    console.log(
      (await adb('shell:dumpsys meminfo com.routeshare.app'))
        .split('\n')
        .filter((line) => /TOTAL PSS:|TOTAL RSS:/.test(line))
        .join('\n'),
    );
    return;
  }
  if (process.argv.includes('--recover')) {
    await tap((item) => item['content-desc'] === 'Đóng bản đồ');
    await tap((item) => item['content-desc'] === 'Quay lại');
    await tap((item) => /Xem lộ trình/.test(label(item)) && item.enabled === 'true');
    await waitNode((item) => /Lộ trình &amp; chi phí|Lộ trình & chi phí/.test(label(item)));
  }
  if (
    process.argv.includes('--verify') ||
    process.argv.includes('--recover') ||
    process.argv.includes('--panel-only')
  ) {
    const size = (await adb('shell:wm size')).match(/(\d+)x(\d+)/);
    const width = Number(size[1]),
      height = Number(size[2]);
    const handle = () => waitNode((item) => /Kéo bảng thông tin bản đồ/.test(label(item)));
    const dragPanel = async (ratio, name) => {
      const before = await handle();
      await adb(
        `shell:input swipe ${before.point[0]} ${before.point[1]} ${Math.round(width / 2)} ${Math.round(height * ratio)} 700`,
      );
      await delay(2000);
      const after = await handle();
      await screenshot(name);
      console.log(
        'Android panel:',
        JSON.stringify({ name, from: before.point[1], to: after.point[1], label: label(after) }),
      );
      return after;
    };
    const expanded = await dragPanel(0.12, 'android-preview-expanded');
    const peek = await dragPanel(0.87, 'android-preview-peek');
    if (peek.point[1] - expanded.point[1] < height * 0.5)
      throw Error('Native panel did not move between expanded and peek');
    await dragPanel(0.45, 'android-preview-half');
    if (process.argv.includes('--panel-only')) {
      console.log('Android final panel 14/50/90 verified');
      return;
    }
    const initialMemory = await adb('shell:dumpsys meminfo com.routeshare.app');
    for (let cycle = 0; cycle < 3; cycle++) {
      await tap((item) => item['content-desc'] === 'Sửa lộ trình');
      await tap((item) => item['content-desc'] === 'Điểm đón' && item.clickable === 'true');
      await tap((item) => /Chọn trên bản đồ/.test(label(item)) && item.clickable === 'true');
      await waitNode((item) => /Xác nhận điểm đón/.test(label(item)) && item.enabled === 'true');
      await adb(
        `shell:input swipe ${Math.round(width * 0.4)} ${Math.round(height * 0.25)} ${Math.round(width * 0.65)} ${Math.round(height * 0.28)} 600`,
      );
      await delay(2000);
      await waitNode((item) => /Xác nhận điểm đón/.test(label(item)) && item.enabled === 'true');
      await screenshot('android-picker-cycle-' + (cycle + 1));
      await tap((item) => item['content-desc'] === 'Đóng bản đồ');
      await waitNode((item) => item.class === 'android.widget.EditText');
      await tap((item) => /Quay lại/.test(label(item)) && item.clickable === 'true');
      await tap((item) => /Xem lộ trình/.test(label(item)) && item.enabled === 'true');
      await waitNode((item) => /Lộ trình &amp; chi phí|Lộ trình & chi phí/.test(label(item)));
      console.log('Android picker cycle:', cycle + 1);
    }
    await tap((item) => /Tiếp: Chọn giờ xuất phát/.test(label(item)) && item.clickable === 'true');
    await waitNode((item) => /Bước 4\/4/.test(label(item)));
    await screenshot('android-step-four');
    const memory = await adb('shell:dumpsys meminfo com.routeshare.app');
    const pid = (await adb('shell:pidof com.routeshare.app')).trim();
    const logs = await adb('shell:logcat -d --pid=' + pid + ' -t 1000');
    if (/released\/nullified synthetic event|FATAL EXCEPTION|Fatal signal/.test(logs))
      throw Error('Native errors detected in current Android process');
    console.log(
      JSON.stringify({
        androidPanel: true,
        pickerCycles: 3,
        stepFour: true,
        alive: !!pid,
        before: initialMemory.split('\n').filter((line) => /TOTAL PSS:|TOTAL RSS:/.test(line)),
        after: memory.split('\n').filter((line) => /TOTAL PSS:|TOTAL RSS:/.test(line)),
      }),
    );
    return;
  }
  if (process.argv.includes('--picker')) {
    await tap((item) => item['content-desc'] === 'Sửa lộ trình');
    await tap((item) => item['content-desc'] === 'Điểm đón' && item.clickable === 'true');
    await tap((item) => /Chọn trên bản đồ/.test(label(item)) && item.clickable === 'true');
    await waitNode((item) => /Xác nhận điểm đón/.test(label(item)) && item.enabled === 'true');
    await screenshot('android-picker-half');
    await adb('shell:input swipe 500 450 700 550 600');
    await delay(3000);
    await screenshot('android-picker-drag');
    await tap((item) => item['content-desc'] === 'Đóng bản đồ');
    await waitNode((item) => item.class === 'android.widget.EditText');
    console.log('Android picker: opened, moved map, cancelled without confirming');
    return;
  }
  console.log('Android smoke: restarting RouteShare only');
  await adb('shell:am force-stop com.routeshare.app');
  const launch = await adb('shell:am start -n com.routeshare.app/.MainActivity');
  if (/Error|does not exist/.test(launch)) throw new Error('App launch failed');
  await waitNode((item) => /Đăng chuyến/.test(label(item)), 120000);
  await tap((item) => /Đăng chuyến/.test(label(item)) && item.clickable === 'true');
  await tap((item) => /Tiếp tục: Chọn lộ trình/.test(label(item)) && item.enabled === 'true');
  console.log('Android smoke: step 2');
  await enterPlace('Điểm đón', 'Ben Thanh', (value) => /^Bến Thành/.test(value));
  // Pickup selection moves editing focus to destination automatically.
  const destinationInput = await waitNode((item) => item.class === 'android.widget.EditText');
  await adb(`shell:input tap ${destinationInput.point[0]} ${destinationInput.point[1]}`);
  await adb('shell:input text Nha%svan%shoa%ssinh%svien');
  await tap(
    (item) =>
      item.clickable === 'true' &&
      /Nhà Văn Hóa|Nhà Văn hoá|Nhà Văn Hoá|Nhà Văn hóa/.test(label(item)),
  );
  await waitNode(
    (item) =>
      /Xem lộ trình &amp; giá|Xem lộ trình & giá/.test(label(item)) && item.enabled === 'true',
  );
  await screenshot('android-location-step');
  await tap((item) => /Xem lộ trình/.test(label(item)) && item.enabled === 'true');
  await waitNode((item) => /Lộ trình &amp; chi phí|Lộ trình & chi phí/.test(label(item)));
  await screenshot('android-preview-half');
  console.log('Android smoke: preview rendered');
  const size = (await adb('shell:wm size')).match(/(\d+)x(\d+)/);
  const width = Number(size[1]),
    height = Number(size[2]);
  const title = await waitNode((item) =>
    /Lộ trình &amp; chi phí|Lộ trình & chi phí/.test(label(item)),
  );
  await adb(
    `shell:input swipe ${Math.round(width / 2)} ${Math.max(100, title.point[1] - 85)} ${Math.round(width / 2)} ${Math.round(height * 0.85)} 600`,
  );
  await delay(3000);
  await screenshot('android-preview-peek');
  const pid = (await adb('shell:pidof com.routeshare.app')).trim();
  const memory = await adb('shell:dumpsys meminfo com.routeshare.app');
  console.log(
    JSON.stringify({
      alive: Boolean(pid),
      memory: memory.split('\n').filter((line) => /TOTAL PSS:|TOTAL RSS:/.test(line)),
    }),
  );
  console.log('Android smoke: completed without submitting a trip');
})().catch((error) => {
  console.error('Android smoke stopped:', error.message);
  process.exitCode = 1;
});
