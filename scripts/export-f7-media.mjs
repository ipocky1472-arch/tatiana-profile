// Read-only export of selected nodes through the local TalkToFigma socket.
// Run with FIGMA_CHANNEL set to the channel shown by the desktop plugin.
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const channel = process.env.FIGMA_CHANNEL;
if (!channel) throw new Error('Set FIGMA_CHANNEL to the active plugin channel');

const output = new URL('../dist/projects/f7/assets/media-v23/', import.meta.url);
await mkdir(output, { recursive: true });
const exports = [
  ['1:5549', 'icons-before.png', 3],
  ['1:5553', 'icons-after.png', 3],
  ['1:5479', 'icon-favorite.png', 3],
  ['1:5473', 'icon-recent.png', 3],
  ['1:5502', 'icon-radio.png', 3],
  ['1:5488', 'icon-local.png', 3],
  ['1:5526', 'icon-category.png', 3],
  ['1:5513', 'icon-account.png', 3],
  ['1:5462', 'music-card.png', 2],
  ['1:5729', 'music-home.png', 1.5],
  ['1:5735', 'music-player-states.png', 1.5],
  ['1:7112', 'member-before.png', 2],
  ['1:7133', 'member-after.png', 1.5],
  ['1:7114', 'member-levels.png', 2],
];

const socket = new WebSocket('ws://127.0.0.1:3055');
const pending = new Map();
let joined;
const joinedPromise = new Promise((resolve, reject) => { joined = { resolve, reject }; });
socket.addEventListener('open', () => socket.send(JSON.stringify({ id: randomUUID(), type: 'join', channel })));
socket.addEventListener('message', ({ data }) => {
  const packet = JSON.parse(data);
  if (packet.type === 'system' && packet.message?.result?.startsWith('Connected to channel:')) joined.resolve();
  const response = packet.message;
  if (response?.id && pending.has(response.id)) {
    const { resolve, reject, timeout } = pending.get(response.id);
    clearTimeout(timeout);
    pending.delete(response.id);
    if (response.error) reject(new Error(response.error)); else resolve(response.result);
  }
});
socket.addEventListener('error', event => joined.reject(event.error || new Error('Socket error')));
await joinedPromise;

function exportNode(nodeId, scale) {
  return new Promise((resolve, reject) => {
    const id = randomUUID();
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out exporting ${nodeId}`)); }, 60000);
    pending.set(id, { resolve, reject, timeout });
    socket.send(JSON.stringify({
      id, type: 'message', channel,
      message: { id, command: 'export_node_as_image', params: { nodeId, format: 'PNG', scale, commandId: id } },
    }));
  });
}

try {
  for (const [nodeId, filename, scale] of exports.filter(([, filename]) => !process.argv[2] || filename.startsWith(process.argv[2]))) {
    const result = await exportNode(nodeId, scale);
    if (!result.imageData) throw new Error(`Figma returned no image data for ${nodeId}`);
    await writeFile(new URL(filename, output), Buffer.from(result.imageData, 'base64'));
    console.log(`${nodeId} -> ${filename}`);
  }
} finally {
  socket.close();
}
