import * as T from 'three'

// A single depth-aware pass. Mip levels of the HDR image supply a soft halo,
// and a short camera ray integrates dust lit by the tall garden windows.
export function daylight(renderer, camera) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  if (!hdr) return { draw: (scene) => renderer.render(scene, camera), resize: () => {} }
  const buffer = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    depthTexture: new T.DepthTexture(1, 1),
    samples: Math.min(2, renderer.capabilities.maxSamples),
  })
  const uniforms = {
    picture: { value: buffer.texture },
    depthMap: { value: buffer.depthTexture },
    lens: { value: camera.projectionMatrixInverse },
    world: { value: camera.matrixWorld },
    bright: { value: 1 },
    sunSlope: { value: new T.Vector2() },
    pixel: { value: new T.Vector2() },
  }
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
   varying vec2 vUv;
   uniform sampler2D picture,depthMap;
   uniform mat4 lens,world;
   uniform float bright;
   uniform vec2 sunSlope,pixel;
   float Z(vec2 uv){return 5.2/(130.-texture2D(depthMap,uv).x*129.96);}
   float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
   void main(){
    float noise=grain(gl_FragCoord.xy);
    vec3 c=texture2D(picture,vUv).rgb;
    float z=Z(vUv);
    vec4 ray=lens*vec4(2.*vUv-1.,0.,1.);
    vec3 dir=mat3(world)*(ray.xyz/-ray.z);
    vec3 origin=world[3].xyz;
    // Only darken surfaces when opposite depth samples form a concave corner.
    float contact=0.;
    vec2 v=vec2(.704,.71);
    for(int i=0;i<6;i++){
     vec2 offset=pixel*v*(.75+float(i)*.5+noise)*clamp(8./z,1.,7.);
     float a=z-Z(vUv+offset),b=z-Z(vUv-offset);
     contact+=smoothstep(.004,.12,a+b)*(1.-smoothstep(.14,.64,max(abs(a),abs(b))));
     v=mat2(.362,.932,-.932,.362)*v;
    }
    c*=1.-.098*contact;
    vec3 wide=textureLod(picture,vUv,5.).rgb;
    vec3 haze=textureLod(picture,vUv,6.5).rgb;
    vec3 close=textureLod(picture,vUv,3.).rgb;
    c+=max(close-.47,0.)*.16+max(wide-.29,0.)*.16+max(haze-.22,0.)*.26;
    float volume=0.;
    float stepLength=min(z,11.)/14.;
    for(int i=0;i<14;i++){
      vec3 q=origin+dir*((float(i)+noise)*stepLength);
      vec2 window=q.xy+sunSlope*(q.z+5.);
      float aperture=abs(mod(window.x+5.,10.)-5.);
      float shaft=(1.-smoothstep(1.2,2.1,aperture))*smoothstep(.5,1.2,window.y)*(1.-smoothstep(3.25,4.2,window.y));
      volume+=shaft*smoothstep(-5.1,-4.65,q.z)*(1.-smoothstep(4.,5.,q.z));
    }
    c+=vec3(1.,.72,.35)*bright*volume*stepLength*.048;
    c+=vec3(.009,.005,.004);
    c=mix(c,vec3(dot(c,vec3(.26,.65,.09))),.04);
    vec2 corner=2.*vUv-1.;
    c*=1.-.42*smoothstep(.29,1.94,dot(corner,corner));
    c=c*(1.+c*.17)/(.87+c*.51);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise-.5)*.009;
   }`,
    })
  )
  quad.frustumCulled = false
  const scene = new T.Scene()
  scene.add(quad)
  const flat = new T.Camera()
  function resize() {
    const size = renderer.getDrawingBufferSize(new T.Vector2())
    buffer.setSize(size.x, size.y)
    uniforms.pixel.value.set(1 / size.x, 1 / size.y)
  }
  function draw(scene3d, ch, enabled) {
    if (!enabled) {
      renderer.render(scene3d, camera)
      return
    }
    uniforms.bright.value = ch === 5 ? 0 : ch === 3 ? 0.32 : 1
    uniforms.sunSlope.value.set(0.36, ch === 0 ? 0.63 : 0.49)
    renderer.setRenderTarget(buffer)
    renderer.render(scene3d, camera)
    renderer.setRenderTarget(null)
    renderer.render(scene, flat)
  }
  return { resize, draw }
}
