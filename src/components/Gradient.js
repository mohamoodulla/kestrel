import * as THREE from 'three'
import { Component, define } from '../core/Component.js'
import { gsap, ScrollTrigger } from '../core/gsap.js'

const noise = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+2.0*C.xxx;
  vec3 x3=x0-1.0+3.0*C.xxx;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

const vertex = /* glsl */ `
uniform float uTime;
uniform vec2 uFreq;
uniform float uAmount;
uniform vec3 uColor[5];
varying vec3 vColor;
${noise}
void main(){
  vec4 pos = modelMatrix * vec4(position, 1.0);
  vec2 nc = uv * uFreq;
  pos.y += snoise(vec3(nc.x + uTime * 0.02, nc.y, uTime * 0.04)) * uAmount;
  vColor = uColor[4];
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float n = smoothstep(0.1, 0.6 + fi * 0.08, snoise(vec3(
      nc.x * 0.3 + uTime * (0.0002 + fi * 0.05),
      nc.y * 0.6,
      uTime * (0.0001 + fi * 0.03) + 1.0 + fi * 10.0)));
    vColor = mix(vColor, uColor[i], n);
  }
  gl_Position = projectionMatrix * viewMatrix * pos;
}`

const fragment = /* glsl */ `
precision mediump float;
varying vec3 vColor;
void main(){ gl_FragColor = vec4(vColor, 1.0); }`

/** WebGL noise gradient used as a living background behind dark sections. */
class Gradient extends Component {
  mount() {
    const colors = (this.dataset.colors || '#000000,#1d1916,#2a201b,#3a3633,#4a4a4a').split(',')
    const w = this.clientWidth || 1
    const h = this.clientHeight || 1
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100)
    this.camera.position.set(0, 0.75, 0.5)
    this.camera.lookAt(0, 0, 0)
    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    this.renderer.setSize(w, h, false)
    this.appendChild(this.renderer.domElement)

    this.uniforms = {
      uTime: { value: 0 },
      uFreq: { value: new THREE.Vector2(4.1, 6) },
      uAmount: { value: 0.03 },
      uColor: { value: colors.map((c) => new THREE.Color(c)) },
    }
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5, 96, 96),
      new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: vertex, fragmentShader: fragment }),
    )
    this.mesh.rotation.x = -Math.PI / 2
    this.scene.add(this.mesh)

    this.render = this.render.bind(this)
    this.resize = this.resize.bind(this)
    this.ro = new ResizeObserver(this.resize)
    this.ro.observe(this)
    this.last = -1

    const trigger = this.closest('.c-steps') || this.closest('section') || this
    this.st = ScrollTrigger.create({
      trigger,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => (s.isActive ? gsap.ticker.add(this.render) : gsap.ticker.remove(this.render)),
    })
    this.draw()
  }

  resize() {
    const w = this.clientWidth
    const h = this.clientHeight
    if (!w || !h) return
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h, false)
    this.draw()
  }

  render() {
    const t = gsap.ticker.time
    if (t - this.last < 1 / 24) return
    this.last = t
    this.draw()
  }

  draw() {
    this.uniforms.uTime.value = gsap.ticker.time
    this.renderer.render(this.scene, this.camera)
  }

  unmount() {
    gsap.ticker.remove(this.render)
    this.st?.kill()
    this.ro?.disconnect()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}

define('c-gradient', Gradient)
