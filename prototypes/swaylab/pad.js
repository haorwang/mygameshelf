// 调参台用的手柄（和 room/room.js 里的 gamepad 一模一样，单独拷一份，省得把整个房间都加载进来）
import { FB } from './kit.js';
export function gamepad(c) {
  const f = new FB();
  f.b(0.42, 0.06, 0.2, c, 0, 0, 0); for (const sx of [-1, 1]) f.ball(0.1, c, sx * 0.18, 0.04, 0.05, 0);
  f.b(0.1, 0.03, 0.03, '#2a2933', -0.12, 0.06, 0, false); f.b(0.03, 0.03, 0.1, '#2a2933', -0.12, 0.06, 0, false);
  f.cyl(0.025, 0.03, '#e04e5b', 0.1, 0.06, 0.02, 6); f.cyl(0.025, 0.03, '#e04e5b', 0.16, 0.06, -0.03, 6);
  f.b(0.06, 0.015, 0.03, '#8c8996', 0, 0.06, 0.02, false);
  return f.g;
}
