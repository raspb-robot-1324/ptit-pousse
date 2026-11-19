import * as THREE from 'three';
import { buildModule } from './geo.mts';
const b = (e: number) => {
  const box = new THREE.Box3();
  for (const p of buildModule('core')) {
    if (!p.geometry.boundingBox) p.geometry.computeBoundingBox();
    box.union(p.geometry.boundingBox!.clone().translate(new THREE.Vector3(
      p.rest.x + p.explode.x*e, p.rest.y + p.explode.y*e, p.rest.z + p.explode.z*e)));
  }
  return box;
};
const T = [0, -0.045, 0];
function frac(box: THREE.Box3, W: number, H: number, pos: number[]) {
  const cam = new THREE.PerspectiveCamera(26, W/H, 0.01, 20);
  cam.position.set(pos[0], pos[1], pos[2]); cam.lookAt(new THREE.Vector3(T[0], T[1], T[2]));
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9; const v = new THREE.Vector3();
  for (const xi of [0,1]) for (const yi of [0,1]) for (const zi of [0,1]) {
    v.set(xi?box.max.x:box.min.x, yi?box.max.y:box.min.y, zi?box.max.z:box.min.z).project(cam);
    minX=Math.min(minX,v.x); maxX=Math.max(maxX,v.x); minY=Math.min(minY,v.y); maxY=Math.max(maxY,v.y);
  }
  return `w ${(((maxX-minX)/2)*100).toFixed(0)}% h ${(((maxY-minY)/2)*100).toFixed(0)}%`;
}
for (const [W,H,label] of [[1161,798,'lg 1161x798'],[660,454,'mobile 660x454']] as [number,number,string][]) {
  for (const d of [0.3, 0.34, 0.38, 0.42]) {
    const az = 28*Math.PI/180, el = 14*Math.PI/180;
    const pos = [Math.sin(az)*Math.cos(el)*d, T[1]+Math.sin(el)*d, Math.cos(az)*Math.cos(el)*d];
    console.log(`${label} d=${d} [${pos.map(n=>+n.toFixed(3)).join(', ')}] e0 ${frac(b(0),W,H,pos)} | e1 ${frac(b(1),W,H,pos)}`);
  }
}
