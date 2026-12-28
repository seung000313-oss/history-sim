export const ROOM_W=600, ROOM_H=440;
export const project=(x,y,z=0)=>[300+(x-y)*23,200+(x+y)*10.5-z];
// Four separate lanes. Each is an open rectangular loop, outside furniture
// footprints and with enough separation to avoid walking through another resident.
export const routes=[
 [[.9,3.6],[.9,6.2],[3.0,6.2],[3.0,3.6]],
 [[3.7,.9],[6.4,.9],[6.4,3.1],[3.7,3.1]],
 [[7.2,3.7],[9.1,3.7],[9.1,6.3],[7.2,6.3]],
 [[3.8,7.0],[6.3,7.0],[6.3,9.1],[3.8,9.1]]
];
export const fixtures={left:[1.55,8.15],right:[8.25,1.55],center:[5,5]};
export function walkAt(i,elapsed){
 const route=routes[i%routes.length],travel=2.25,wait=.65,span=travel+wait;
 const t=(Math.max(0,elapsed)+i*.73)%(route.length*span),j=Math.floor(t/span),p=route[j],q=route[(j+1)%route.length],f=Math.min(1,(t-j*span)/travel);
 return {x:p[0]+(q[0]-p[0])*f,y:p[1]+(q[1]-p[1])*f,moving:f<1,facing:Math.sign((q[0]-q[1])-(p[0]-p[1]))||1};
}

export function actorPose(i,seconds,reduced=false){const p=walkAt(i,reduced?0:seconds),[x,y]=project(p.x,p.y),bounce=!reduced&&p.moving?Math.abs(Math.sin(seconds*10+i))*2.5:0;return {...p,depth:p.x+p.y,position:'translate('+x.toFixed(2)+' '+y.toFixed(2)+')',step:'translate(0 '+(-bounce).toFixed(2)+') scale('+p.facing+' 1)'};}

export function clampCamera(v){const zoom=Math.max(1,Math.min(2.5,v.zoom)),bx=ROOM_W*(zoom-1)/2,by=ROOM_H*(zoom-1)/2;return {zoom,x:Math.max(-bx,Math.min(bx,v.x)),y:Math.max(-by,Math.min(by,v.y))};}
export function pinchCamera(start,mid,distance){const zoom=Math.max(1,Math.min(2.5,start.zoom*distance/Math.max(1,start.d))),scale=zoom/start.zoom;return clampCamera({zoom,x:mid[0]-ROOM_W/2-(start.mx-ROOM_W/2-start.x)*scale,y:mid[1]-ROOM_H/2-(start.my-ROOM_H/2-start.y)*scale});}
