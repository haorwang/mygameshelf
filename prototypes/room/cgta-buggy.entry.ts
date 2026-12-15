// 从 cartoongta 搬来的沙滩车（buggy）车身和越野轮，原样打包给卧室首页当遥控车用。
import * as THREE from 'three';
import { OFFROAD_BODIES, knobbyWheel } from '../cartoongta/src/vehicles/OffroadModels';
import { nightGlow } from '../cartoongta/src/render/materials';
export const BUGGY = { halfW: 0.95, halfH: 0.35, halfL: 1.55, wheelX: 0.92, wheelFrontZ: 1.15, wheelRearZ: -1.0, wheelY: 0.05, wheelRadius: 0.5, suspensionRest: 0.5, maxSteer: 0.68 } as any;
export function buildBuggy(color: string) {
  const parts = OFFROAD_BODIES.buggy!(color, BUGGY);
  const root = new THREE.Group(); root.add(parts.group);
  const wheels: { g: THREE.Group; spin: THREE.Object3D; front: boolean }[] = [];
  for (const [x, z, front] of [[BUGGY.wheelX, BUGGY.wheelFrontZ, true], [-BUGGY.wheelX, BUGGY.wheelFrontZ, true], [BUGGY.wheelX, BUGGY.wheelRearZ, false], [-BUGGY.wheelX, BUGGY.wheelRearZ, false]] as [number, number, boolean][]) {
    const w = knobbyWheel(BUGGY.wheelRadius, true); w.position.set(x, 0, z); root.add(w);
    wheels.push({ g: w, spin: w.children[0], front });
  }
  return { root, body: parts.group, wheels, tail: parts.tail, reverse: parts.reverse, glows: nightGlow };
}
