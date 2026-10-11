const net = require('net');
const { StringDecoder } = require('string_decoder');
module.exports = function adb(command, transport = true) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: 5037 });
    const decoder = new StringDecoder('utf8');
    let buffer = Buffer.alloc(0),
      phase = transport ? 'transport' : 'status',
      output = '';
    const send = (value) =>
      socket.write(Buffer.byteLength(value).toString(16).padStart(4, '0') + value);
    socket.setTimeout(20000, () => socket.destroy(new Error('ADB timeout')));
    socket.on('connect', () => send(transport ? 'host:transport-any' : command));
    socket.on('error', reject);
    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      if (phase === 'transport' || phase === 'status') {
        if (buffer.length < 4) return;
        const status = buffer.subarray(0, 4).toString();
        buffer = buffer.subarray(4);
        if (status !== 'OKAY') {
          socket.destroy();
          reject(new Error('ADB rejected command'));
          return;
        }
        if (phase === 'transport') {
          phase = 'status';
          send(command);
          return;
        }
        phase = 'body';
      }
      output += decoder.write(buffer);
      buffer = Buffer.alloc(0);
    });
    socket.on('end', () => resolve(output + decoder.end()));
  });
};
