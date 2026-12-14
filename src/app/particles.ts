import * as T from "three";

// Each spark has an orbital phase, depth and lifetime. The camera moves
// through the stream as the current scene gives way to the next.
export function particleStream(random: () => number) {
  const geometry = new T.BufferGeometry();
  const seeds = new Float32Array(4800 * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = random();
  geometry.setAttribute("position", new T.BufferAttribute(seeds, 3));
  const uniforms = {
    time: { value: 0 },
    flow: { value: new T.Vector3() },
    phase: { value: 0 },
    rush: { value: 0 },
    tint: { value: new T.Color() },
    resolution: { value: 1 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: true,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader: `
 uniform float time,phase,rush,resolution;
 uniform vec3 flow;
 varying float brightness;
 void main(){
 float age=fract(position.z+time*.061+phase*1.85);
 float a=position.x*6.283185+time*(.1+.25*position.y)+age*1.5+phase*2.;
 float r=.19+position.y*position.y*6.8+age*1.55;
 r+=.28*sin(a*3.+age*9.+time)*position.y;
 vec3 point=vec3(cos(a)*r,sin(a)*r*.78,age*9.-4.);
 point.z+=sin(2.*a+time*.5)*.8;
 vec4 mv=modelViewMatrix*vec4(point,1.);
 gl_Position=projectionMatrix*mv;
 // Swirl sparks in a small wake around the pointer in screen space.
 vec2 diff=gl_Position.xy/max(.01,gl_Position.w)-flow.xy;
 diff.x*=flow.z;
 float wake=exp(-dot(diff,diff)*14.)*min(1.,length(flow.xy)*8.);
 vec2 curl=vec2(-diff.y,diff.x)*.75+diff*.38;
 gl_Position.xy+=curl*vec2(1./flow.z,1.)*wake*gl_Position.w;
 float light=(.5+.5*sin(position.x*714.+time*2.8));
 brightness=sin(age*3.14159)*(.05+light*light)*(.26+rush*1.1+wake*1.8);
 gl_PointSize=clamp(resolution*(.023+.055*light)/(max(.8,-mv.z)),1.5,22.);
 }`,
    fragmentShader: `
 uniform vec3 tint;
 varying float brightness;
 void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float glow=exp(-5.*r)+.38*(1.-smoothstep(.05,.35,r));
 gl_FragColor=vec4(tint,glow*brightness);
 }`,
  });
  const points = new T.Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    update(
      time: number,
      p: number,
      rush: number,
      height: number,
      mx: number,
      my: number,
      aspect: number,
    ) {
      uniforms.time.value = time;
      uniforms.flow.value.set(mx * 2, my * 2, aspect);
      uniforms.phase.value = p;
      uniforms.resolution.value = height;
      uniforms.rush.value = rush;
      uniforms.tint.value.setHex(
        p > 1.5 && p < 2.5
          ? 0x72ffcb
          : p > 4.5 && p < 6.5
            ? 0x86baff
            : 0xff9574,
      );
    },
  };
}
