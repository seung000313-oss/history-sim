export const ROOM_SIZE=16, ROOM_W=850, ROOM_H=570;
export const project=(x,y,z=0)=>[425+(x-y)*23,200+(x+y)*10.5-z];
// Furniture uses 5x5 anchor points, which always leave fixed circulation aisles.
// Six non-intersecting resident walks are preserved on either side of the aisles.
export const routes=[];
for(const y of [[.6,6.5],[9.5,15.4]])for(const x of [[.6,3.5],[6.5,9.5],[12.5,15.4]])routes.push([[x[0],y[0]],[x[0],y[1]],[x[1],y[1]],[x[1],y[0]]]);
export const fixtures={left:[2,14],right:[14,2],center:[8,8]};
export function walkAt(i,elapsed){
 const route=routes[i%routes.length],dur=route.map((p,j)=>Math.hypot(p[0]-route[(j+1)%route.length][0],p[1]-route[(j+1)%route.length][1])/1.35+.65),total=dur.reduce((a,b)=>a+b,0);
 let t=(Math.max(0,elapsed)+i*.73)%total,j=0;while(t>=dur[j]&&j<3)t-=dur[j++];
 const p=route[j],q=route[(j+1)%route.length],f=Math.min(1,t/(dur[j]-.65));
 return {x:p[0]+(q[0]-p[0])*f,y:p[1]+(q[1]-p[1])*f,moving:f<1,facing:Math.sign((q[0]-q[1])-(p[0]-p[1]))||1};
}
export function actorPose(i,seconds,reduced=false){const p=walkAt(i,reduced?0:seconds),[x,y]=project(p.x,p.y),bounce=!reduced&&p.moving?Math.abs(Math.sin(seconds*10+i))*2.5:0;return {...p,depth:p.x+p.y,position:'translate('+x.toFixed(2)+' '+y.toFixed(2)+')',step:'translate(0 '+(-bounce).toFixed(2)+') scale('+p.facing+' 1)'};}
export function clampCamera(v){const zoom=Math.max(1,Math.min(2.5,v.zoom)),bx=ROOM_W*(zoom-1)/2,by=ROOM_H*(zoom-1)/2;return {zoom,x:Math.max(-bx,Math.min(bx,v.x)),y:Math.max(-by,Math.min(by,v.y))};}
export function pinchCamera(start,mid,distance){const zoom=Math.max(1,Math.min(2.5,start.zoom*distance/Math.max(1,start.d))),scale=zoom/start.zoom;return clampCamera({zoom,x:mid[0]-ROOM_W/2-(start.mx-ROOM_W/2-start.x)*scale,y:mid[1]-ROOM_H/2-(start.my-ROOM_H/2-start.y)*scale});}
