import * as T from "three";
import { particleStream } from "./particles";

const V = T.Vector3,
  pi = Math.PI,
  { sin, cos } = Math;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

// A single continuous camera track. Each whole number is a reading position.
export function world(canvas: HTMLCanvasElement, handheld: boolean) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.045, 65);
  const fog = new T.FogExp2(0x080305, 0.071);
  scene.fog = fog;
  scene.background = fog.color;
  let seed = 27;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const target = new T.WebGLRenderTarget(1, 1, {
    type:
      !handheld && renderer.extensions.has("EXT_color_buffer_float")
        ? T.HalfFloatType
        : T.UnsignedByteType,
  });
  const samples = handheld ? 2 : 6;
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    image: { value: target.texture },
    time: { value: 0 },
    rush: { value: 0 },
    flash: { value: 0 },
    pulse: { value: 0 },
    aspect: { value: 1 },
    pointer: { value: new T.Vector2(0.5, 0.5) },
  };
  const plane = new T.PlaneGeometry(2, 2);
  post.add(
    new T.Mesh(
      plane,
      new T.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader:
          "varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: `varying vec2 st;
 uniform sampler2D image;
 uniform float time,rush,flash,pulse,aspect;
 uniform vec2 pointer;
 void main(){
 vec2 d=st-.5;
 vec2 radial=d*vec2(aspect,1.);
 float radius=length(radial);
 float front=radius-pulse;
 float ripple=sin(front*42.)*exp(-abs(front)*13.)*rush;
 vec2 mouse=st-pointer;
 vec2 uv=st+d*(ripple*.11+rush*.17*radius*radius)+mouse*.12*exp(-75.*dot(mouse,mouse));
 vec3 c=texture2D(image,uv).rgb;
 for(int i=1;i<=${samples};i++){
 float k=float(i)/${samples}.;
 vec2 pos=uv-d*rush*k*.22;
 c+=texture2D(image,pos).rgb;
 }
 c/=${samples + 1}.;
 c.r=mix(c.r,texture2D(image,uv+d*(.005+.025*rush)).r,.4);
 c.b=mix(c.b,texture2D(image,uv-d*rush*.028).b,.48);
 c+=abs(ripple)*vec3(.06,.024,.016);
 float noise=fract(sin(dot(st,vec2(126.83,235.32))+time)*43758.54)-.5;
 c=c*(1.04-dot(d,d)*1.48)+flash*vec3(1.,.44,.22);
 gl_FragColor=vec4(pow(max(vec3(0.),c),vec3(.49))+noise*.045,1.);
 }`,
      }),
    ),
  );
  const stage = Array.from({ length: 11 }, (_, i) => {
    const g = new T.Group();
    g.position.set(4 * sin(i * 1.8), 2 * sin(i * 2.4), -18 * i);
    scene.add(g);
    return g;
  });
  const light = new T.DirectionalLight(0xb4caff, 2.2);
  light.position.set(-3, 7, -1);
  scene.add(light, new T.HemisphereLight(0xb8c3df, 0x28191d, 0.42));
  const red = new T.PointLight(0xff1606, 12, 9);
  scene.add(red);
  const hot = new T.MeshBasicMaterial({ color: 0xffdfac });
  const ember = new T.MeshBasicMaterial({ color: 0xff2911 });
  // A travelling highlight follows the UVs of the original 3D thread.
  if (!handheld)
    ember.onBeforeCompile = (shader) => {
      shader.uniforms.flowTime = uniforms.time;
      shader.vertexShader =
        "varying float along;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n along=uv.x;",
        );
      shader.fragmentShader =
        "uniform float flowTime; varying float along;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
      #include <color_fragment>
      float crest = .5+.5*cos(112.*along-4.2*flowTime);
      float glint = pow(crest,16.)+.38*pow(crest,4.);
      diffuseColor.rgb+=vec3(.95,.63,.24)*glint;
    `,
        );
    };
  const rockMat = new T.MeshStandardMaterial({
    color: 0x3a3941,
    roughness: 0.88,
  });
  const metal = new T.MeshStandardMaterial({
    color: 0x777781,
    metalness: 0.4,
    roughness: 0.25,
  });
  const cube = new T.BoxGeometry();
  function box(
    g: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const obj = new T.Mesh(cube, mat);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    g.add(obj);
    return obj;
  }
  // Procedural light falloff in billboard space, occluded by foreground meshes.
  function glow(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: number,
    intensity: number,
    beam = false,
  ) {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        tint: { value: new T.Color(color) },
        power: { value: intensity },
      },
      vertexShader:
        "varying vec2 st; void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 st;uniform vec3 tint;uniform float power;
 void main(){float r=${beam ? "abs(st.y)" : "length(st)"};
 float a=exp(-r*6.)*.24+exp(-r*35.)*.62+exp(-r*150.);
 gl_FragColor=vec4(tint*power,a*smoothstep(0.,.25,1.-abs(st.x))*smoothstep(0.,.45,1.-abs(st.y)));}`,
    });
    const m = new T.Mesh(plane, material);
    m.position.set(x, y, z);
    m.scale.set(w, h, 1);
    g.add(m);
    return m;
  }
  function beam(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    length: number,
    angle: number,
  ) {
    box(g, hot, x, y, z, length, 0.027, 0.03).rotation.z = angle;
    glow(
      g,
      x,
      y,
      z + 0.024,
      length * 0.61,
      1.25,
      0xff2409,
      1.8,
      true,
    ).rotation.z = angle;
    glow(
      g,
      x,
      y,
      z + 0.026,
      length * 0.59,
      0.34,
      0xff723e,
      0.63,
      true,
    ).rotation.z = angle;
  }
  const rocks = Array.from({ length: 6 }, () => {
    const geo = new T.IcosahedronGeometry(1, handheld ? 10 : 24),
      pos = geo.attributes.position;
    const shift = rand() * 8;
    for (let i = 0; i < pos.count; i++) {
      const v = new V().fromBufferAttribute(pos, i);
      const a = v.x,
        b = v.y,
        c = v.z;
      let n = 0;
      for (let f = 3; f < 110; f *= 2)
        n += (0.42 / f) * sin(a * f + shift) * sin(b * f + shift) * cos(c * f);
      v.multiplyScalar((1 + n) / Math.pow(a ** 6 + b ** 6 + c ** 6, 1 / 6));
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  });
  const stones = Array.from({ length: 8 }, (_, i) => {
    const a = (i * pi) / 4 + 0.04;
    const obj = new T.Mesh(rocks[i % 6], rockMat);
    obj.position.set(2.59 * cos(a), 2.59 * sin(a), (rand() - 0.5) * 0.82);
    obj.rotation.set(rand() * 0.9, rand(), a + 0.3);
    obj.scale.setScalar(0.49 + rand() * 0.16);
    stage[0].add(obj);
    return obj;
  });
  beam(stage[0], 0, 0, 0, 5.2, 0);
  beam(stage[0], 0, 0, 0, 5.2, pi / 2);
  const heart = glow(stage[0], 0, 0, 0.1, 8, 8, 0xff1208, 1.9);
  glow(stage[0], 0, 0, 0.13, 1.2, 1.2, 0xff8744, 1.7);
  // The same filament leads from the stone formation through the remaining sets.
  const path: T.Vector3[] = [];
  for (let i = 0; i < 10; i++) {
    const a = stage[i].position,
      b = stage[i + 1].position;
    for (let k = 0; k < 12; k++) {
      const f = k / 12,
        angle = 2 * pi * f + i;
      const point = a.clone().lerp(b, f);
      const r = i === 0 ? Math.min(f * 6, 1) * 2.7 : 2.7;
      point.x += r * sin(angle);
      point.y -= r * cos(angle);
      path.push(point);
    }
  }
  const spline = new T.CatmullRomCurve3(path);
  const wire = new T.Mesh(
    new T.TubeGeometry(spline, 1300, 0.019, 6, false),
    ember,
  );
  const trail = new T.Group();
  scene.add(trail);
  trail.add(wire);
  for (const radius of [0.046, 0.1, 0.22]) {
    trail.add(
      new T.Mesh(
        new T.TubeGeometry(spline, 950, radius, 5, false),
        new T.MeshBasicMaterial({
          color: 0xff1906,
          blending: T.AdditiveBlending,
          transparent: true,
          opacity: 0.018 / radius,
          depthWrite: false,
        }),
      ),
    );
  }
  const dust = new T.BufferGeometry(),
    ps = [],
    cs = [];
  for (let i = 0; i < (handheld ? 9500 : 26000); i++) {
    const z = rand() * 204;
    ps.push(rand() * 22 - 11, rand() * 15 - 7, 10 - z);
    const s = rand() ** 4;
    cs.push(s, s * (0.4 + 0.55 * rand()), s * (0.35 + 0.65 * rand()));
  }
  dust.setAttribute("position", new T.Float32BufferAttribute(ps, 3));
  dust.setAttribute("color", new T.Float32BufferAttribute(cs, 3));
  const specks = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.037,
      transparent: true,
      opacity: 0.78,
      vertexColors: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(specks);
  const sparks = particleStream(rand);
  scene.add(sparks.points);
  // The portrait itself stays outside the lens distortion.
  glow(stage[1], 0.6, 0, -0.35, 7, 6, 0xff3014, 1.4);
  const orbit = new T.Mesh(new T.TorusGeometry(2.35, 0.02, 8, 120), hot);
  stage[1].add(orbit);
  const secondOrbit = new T.Mesh(
    new T.TorusGeometry(2.65, 0.009, 8, 128),
    ember,
  );
  stage[1].add(secondOrbit);
  const plasma = glow(trail, 0, 0, 0, 1.9, 1.9, 0xff6520, 2.4);
  const pulseCore = new T.Mesh(new T.SphereGeometry(0.07, 12, 8), hot);
  trail.add(pulseCore);
  // Campus skyline in a field of glass-green reeds.
  const mint = new T.MeshStandardMaterial({ color: 0x307452, roughness: 0.54 });
  const field = new T.InstancedMesh(cube, mint, handheld ? 2300 : 6800);
  const temp = new T.Object3D();
  for (let i = 0; i < field.count; i++) {
    const x = rand() * 24 - 12,
      z = rand() * 16 - 10;
    temp.position.set(x, -2.05 + 0.22 * sin(x * 1.6 + z) + 0.3 * cos(z), z);
    temp.rotation.z = sin(x + z) * 0.32;
    temp.scale.set(0.022, 0.24 + rand() * 0.66, 0.022);
    temp.updateMatrix();
    field.setMatrixAt(i, temp.matrix);
  }
  const wind = { value: 0 };
  mint.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader =
      "uniform float wind;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 transformed.x+=sin(wind*1.7+instanceMatrix[3].x*.9+instanceMatrix[3].z)*pow(position.y+.5,2.)*5.;
 `,
      );
  };
  stage[2].add(field);
  const ivory = new T.MeshStandardMaterial({ color: 0x9baf96 });
  for (let j = 0; j < 9; j++)
    box(stage[2], ivory, j * 0.51 - 1.45, -0.5, -0.15, 0.29, 3, 0.55);
  for (let j = 0; j < 3; j++)
    box(stage[2], ivory, 0.58, 1.06 + j * 0.17, 0, 5 - j * 0.35, 0.13, 0.91);
  for (let j = 0; j < 4; j++)
    box(
      stage[2],
      ivory,
      0.58,
      -1.74 + j * 0.15,
      0,
      6 - j * 0.35,
      0.15,
      2 - j * 0.23,
    );
  glow(stage[2], 0.7, 1, -1, 11, 9, 0x27ff98, 1.65);
  // Nested aperture.
  const frames = Array.from({ length: 11 }, (_, i) => {
    const frame = new T.Group();
    frame.position.z = 2 - i * 0.68;
    for (const side of [-1, 1]) {
      box(frame, metal, side * 1.78, 0, 0, 0.14, 3.7, 0.16);
      box(frame, metal, 0, side * 1.78, 0, 3.7, 0.14, 0.16);
      beam(frame, 0, side * 1.7, 0.08, 3.45, 0);
    }
    stage[3].add(frame);
    return frame;
  });
  glow(stage[3], 0, 0, -3, 9, 7, 0xff380b, 1.3);
  const colors = [0xff3411, 0x8b59ff, 0x109bff, 0xff6120, 0xf59d22];
  const galleryShards: T.Mesh[] = [];
  for (let i = 4; i < 4 + colors.length; i++) {
    glow(stage[i], 0, 0, -1, 11, 8, colors[i - 4], 1.25);
    for (let j = 0; j < 35; j++) {
      const a = j * 2.4,
        r = 3.5 + rand() * 3;
      const shard = box(
        stage[i],
        metal,
        cos(a) * r,
        sin(a) * r,
        rand() * 6 - 3,
        0.12,
        0.8 * rand(),
        0.5,
      );
      shard.rotation.set(rand() * 4, rand() * 4, a);
      galleryShards.push(shard);
    }
  }
  const shell = new T.Group();
  stage[8].add(shell);
  // Fragmented sphere bursts apart, revealing a portal.
  const fragments = new T.InstancedMesh(cube, metal, 260);
  fragments.instanceMatrix.setUsage(T.DynamicDrawUsage);
  fragments.frustumCulled = false;
  shell.add(fragments);
  const ringTarget = new V();
  const shards = Array.from({ length: fragments.count }, (_, i) => {
    const y = i / 130 - 1,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996;
    const dir = new V(r * cos(a), y, r * sin(a));
    const obj = new T.Object3D();
    obj.lookAt(dir);
    return { obj, dir, speed: rand() + 0.65 };
  });

  for (const side of [-1, 1]) {
    box(stage[9], rockMat, side * 3.5, 0, 0, 4, 8, 1);
    beam(stage[9], side * 1.52, 0, 0.6, 8, pi / 2);
  }
  glow(stage[9], 0, 0, 0.55, 5, 12, 0xff3811, 3);
  // Folded paper glider, modelled around the centre crease.
  const wing = new T.BufferGeometry();
  wing.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [
        0, 0, -1.1, -1, 0.18, 0.7, -0.07, 0, 0.5, 0, 0, -1.1, 1, 0.18, 0.7,
        0.07, 0, 0.5, 0, 0, -1.1, 0, -0.25, 0.61, 0.07, 0, 0.5, 0, 0, -1.1, 0,
        -0.25, 0.61, -0.07, 0, 0.5,
      ],
      3,
    ),
  );
  wing.computeVertexNormals();
  const glider = new T.Mesh(
    wing,
    new T.MeshStandardMaterial({ side: T.DoubleSide, color: 0xffeee2 }),
  );
  scene.add(glider);
  // These light trails follow each glider wing in world space.
  const wakes = [-1, 1].map((side) => {
    const history = Array.from({ length: 40 }, () => new V());
    const positions = new T.BufferAttribute(
      new Float32Array(history.length * 3),
      3,
    );
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", positions);
    geometry.setAttribute(
      "color",
      new T.Float32BufferAttribute(
        history.flatMap((_, i) => {
          const fade = (1 - i / history.length) ** 2;
          return [fade, 0.6 * fade, 0.28 * fade];
        }),
        3,
      ),
    );
    const line = new T.Line(
      geometry,
      new T.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    line.frustumCulled = false;
    scene.add(line);
    return { line, history, positions, side };
  });
  const endOrbit = new T.Mesh(new T.TorusGeometry(2.4, 0.022, 8, 140), hot);
  stage[10].add(endOrbit);
  glow(stage[10], 0, 0, -1, 9, 9, 0xe52b18, 1.5);
  const palette = [
    0x090206, 0x110306, 0x022515, 0x210402, 0x100307, 0x09051c, 0x021125,
    0x190701, 0x110105, 0x130408, 0x07030a,
  ].map((v) => new T.Color(v));
  let bufferWidth = 0;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    uniforms.aspect.value = camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Mobile browser bars animate the viewport height during a swipe.
    // Update projection without reallocating GPU buffers on each resize.
    if (handheld && w === bufferWidth) return;
    bufferWidth = w;
    const dpr = Math.min(
      devicePixelRatio,
      handheld ? 1.15 : 1.5,
      Math.sqrt((handheld ? 480000 : 2100000) / (w * h)),
    );
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    target.setSize(Math.round(w * dpr), Math.round(h * dpr));
  }
  resize();
  return {
    resize,
    render(p: number, t: number, mx: number, my: number, speed: number) {
      const i = Math.min(9, Math.floor(p)),
        f = p - i;
      const a = stage[i],
        b = stage[i + 1];
      const travel = f * f * (3 - 2 * f);
      const transition = sin(f * pi) ** 2;
      for (const [j, s] of stage.entries()) {
        s.visible = Math.abs(p - j) < 1.05;
        s.scale.setScalar(clamp((p - j + 0.78) * 3.6));
      }
      trail.visible = p > 0.01;

      trail.position.z = -Math.pow(1 - clamp(p * 3), 3) * 40;

      fog.color.copy(palette[i]).lerp(palette[i + 1], travel);
      fog.density = 0.059 + transition * 0.042;
      const mobile = camera.aspect < 1;
      const rush = Math.min(1, transition * 0.82 + speed * 2);
      wind.value = t + p * 2;
      uniforms.pointer.value.set(0.5 + mx, 0.5 + my);
      uniforms.pulse.value = (f - 0.24) * 1.36;
      sparks.points.position.lerpVectors(a.position, b.position, travel);
      sparks.update(
        t,
        p,
        rush,
        target.height,
        handheld ? 0 : mx,
        handheld ? 0 : my,
        camera.aspect,
      );
      const lead = clamp((p + 0.32 * sin(t * 1.5)) / 10);
      spline.getPoint(lead, plasma.position);
      pulseCore.position.copy(plasma.position);
      plasma.scale.setScalar(1.3 + 0.75 * sin(t * 3) ** 2);
      stage[0].rotation.z = 0.04 * sin(t * 0.58) + Math.min(p, 0.7) ** 2 * 2.6;
      stage[0].rotation.x = 0.08 * sin(t * 0.72) + Math.min(p, 0.6) * 0.48;
      const reveal = 1 - T.MathUtils.smoothstep(t, 0, 1.6);
      if (t > 0) stage[0].rotation.z -= reveal * 1.1;
      stage[0].scale.setScalar(
        t === 0 ? 1 : 1 + reveal * (handheld && mobile ? 0.04 : 0.6),
      );
      secondOrbit.rotation.set(0.8 * sin(t * 0.67), 1.16, t * 0.65);
      secondOrbit.position.x = orbit.position.x = mobile ? 0 : 1.63;
      secondOrbit.position.y = orbit.position.y = mobile ? 1 : 0;
      for (let j = 0; j < galleryShards.length; j++) {
        const shard = galleryShards[j];
        if (!shard.parent?.visible) continue;
        const spin = t * 0.22 + p * 0.85 + j;
        shard.rotation.x = spin;
        shard.rotation.y = sin(spin) * 2;
        shard.position.z = sin(spin + j * 1.7) * 2.2;
      }

      camera.position.lerpVectors(a.position, b.position, travel);
      camera.position.z += mobile
        ? handheld
          ? Math.max(9.3, 9.45 / camera.aspect)
          : Math.min(18, 8 / camera.aspect)
        : 9.3;
      camera.position.x += sin(pi * f * 2) * transition * 1.9 + mx * 0.32;
      camera.position.y +=
        transition * cos(i * 2) * 1.7 + my * 0.28 - (mobile ? 1.36 : 0);
      // Pass through the opening before banking toward the portrait.
      if (i === 0 && !mobile) {
        const bank = T.MathUtils.smoothstep(f, 0.52, 0.94);
        camera.position.x = b.position.x * bank + mx * 0.32;
        camera.position.y = b.position.y * bank - 0.48 * transition + my * 0.28;
      }
      // Rise above the columns on the way into the aperture.
      if (i === 2 && !mobile) camera.position.y += transition * 4.1;
      camera.rotation.set(
        my * -0.026 + transition * 0.1 * sin(i),
        mx * 0.036 + sin(f * 2 * pi) * transition * 0.19,
        0.016 * sin(t * 0.4) + transition * 0.68 * cos(i * 2),
      );
      camera.fov = 44 + transition * 14;
      camera.updateProjectionMatrix();
      red.position.lerpVectors(a.position, b.position, travel);
      red.position.z += 1;
      red.color.setHex(p > 1.48 && p < 2.55 ? 0x46ffab : 0xff200b);
      red.intensity = 20 + sin(t * 2) * 2;
      heart.material.uniforms.power.value = 2.1 + 0.24 * sin(t * 3);
      stones.forEach((s, j) => {
        s.rotation.y = t * 0.08 + j;
        s.position.z =
          0.33 * sin(t * 0.46 + j * 11) +
          Math.min(p, 0.65) * sin(j * 2.71) * 1.5;
      });
      specks.position.set(
        0.15 * sin(t),
        0.13 * cos(t * 0.51),
        (t % 60) * 0.025,
      );
      orbit.rotation.set(
        0.94 + sin(t) * 0.22,
        0.45 + 0.22 * sin(t * 0.62),
        t * 0.32,
      );
      frames.forEach(
        (g, j) =>
          (g.rotation.z =
            sin(t * 0.56 + j * 0.22) * 0.45 + j * 0.12 + p * 0.35),
      );
      const burst = T.MathUtils.smoothstep(p, 8.03, 8.47);
      shell.visible = p > 8.03;
      shell.scale.setScalar(burst);
      shell.rotation.y = t * 0.27 + burst * 2;

      if (stage[8].visible && shell.visible) {
        shards.forEach(({ obj, dir, speed }, index) => {
          obj.position.copy(dir).multiplyScalar(1.56 + burst * speed * 6);
          const angle = Math.atan2(dir.y, dir.x) + t * 0.31 * speed;
          obj.position.lerp(
            ringTarget.set(cos(angle) * 2.38, sin(angle) * 2.38, dir.z * 1.58),
            1 - burst,
          );
          obj.scale.setScalar(0.13 + 0.07 * cos(t + dir.x * 8));
          obj.rotation.z = burst * speed * 4;
          obj.updateMatrix();
          fragments.setMatrixAt(index, obj.matrix);
        });
        fragments.instanceMatrix.needsUpdate = true;
      }
      glider.visible = p > 8.15;
      glider.position.copy(camera.position);
      glider.position.z -= 3.15;
      glider.position.y += 0.24 * sin(p * 6 + t) - 0.38;
      glider.position.x += (mobile ? 0.12 : 0.36) * sin(t * 0.7 + p * 5);
      glider.rotation.set(
        0.38,
        0.35 * sin(t * 0.65 + p * 5),
        -0.28 * sin(t + p * 6),
      );
      glider.scale.setScalar(
        clamp((p - 8.15) * 3) *
          (mobile
            ? handheld
              ? Math.min(0.41, camera.aspect * 0.8)
              : 0.41
            : 0.71),
      );
      for (const { line, history, positions, side } of wakes) {
        line.visible = glider.visible && t > 0;
        if (!line.visible) continue;
        const tip = glider.localToWorld(new V(side, 0.18, 0.7));
        if (history[0].distanceTo(tip) > 4)
          history.forEach((pt) => pt.copy(tip));
        history.unshift(history.pop()!.copy(tip));
        history.forEach((pt, i) => positions.setXYZ(i, pt.x, pt.y, pt.z));
        positions.needsUpdate = true;
      }
      endOrbit.rotation.set(0.92, 0.52, t * 0.4);
      uniforms.time.value = t;
      uniforms.rush.value = rush;
      uniforms.flash.value = clamp(1 - Math.abs(p - 9.47) * 19) * 0.48;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(post, ortho);
    },
    dispose() {
      const disposed = new Set<T.BufferGeometry | T.Material>();
      for (const root of [scene, post])
        root.traverse((o) => {
          if (o instanceof T.Mesh || o instanceof T.Points) {
            disposed.add(o.geometry);
            disposed.add(o.material);
          }
          if (o instanceof T.InstancedMesh) o.dispose();
        });
      disposed.forEach((r) => r.dispose());

      target.dispose();
      renderer.dispose();
    },
  };
}
