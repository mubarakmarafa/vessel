'use strict'

// The Mac renderer supplies the underlying films. Pointer strokes and a
// visitor's local audio drive the flow and refraction in the browser.
window.vesselTouch = (() => {
  const kinds = ['night-swim', 'ink-bloom', 'after-rain', 'caldera', 'nebula-flight']
  const fullscreen = `#version 300 es
    out vec2 uv;
    void main() {
      vec2 p=vec2((gl_VertexID << 1)&2,gl_VertexID&2);
      uv=p;
      gl_Position=vec4(p*2.-1.,0.,1.);
    }`
  const shared = `#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 result;
    uniform sampler2D field;
    uniform vec2 px;
    uniform int kind;
    uniform float time;
    const float zero=128./255.;
    float hash(vec2 p) {
      vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
      q+=dot(q,q.yzx+19.19);
      return fract((q.x+q.y)*q.z);
    }
    vec2 perp(vec2 v) { return vec2(-v.y,v.x); }
    float noise(vec2 p) {
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
        mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
    }
  `
  const simulate = shared + `
    uniform vec4 brush;
    uniform float pressure;
    uniform mat3 music;
    float splat(vec3 point, vec2 falloff) {
      vec2 d=(uv-point.xy)/px;
      return point.z*exp(-dot(d*d,falloff));
    }
    float plume(vec3 point, float slope, float phase) {
      vec2 d=(uv-point.xy)/px;
      d.y+=slope*d.x+5.*sin(d.x*.106+phase)+2.4*sin(d.x*.21-phase);
      return point.z*exp(-.00052*d.x*d.x-.024*d.y*d.y);
    }
    void main() {
      // All distances are in fluid cells, independent of the device pixel ratio.
      vec2 a=(uv-brush.xy)/px, stepV=(brush.zw-brush.xy)/px;
      vec2 r=a-stepV*clamp(dot(a,stepV)/max(.001,dot(stepV,stepV)),0.,1.);
      vec4 cell=texture(field,uv);
      vec4 av=.25*(texture(field,uv+vec2(px.x,0))+texture(field,uv-vec2(px.x,0))
        +texture(field,uv+vec2(0,px.y))+texture(field,uv-vec2(0,px.y)));
      float d=length(r);
      float core=pressure*exp(-d*d*.095);
      float spread=pressure*exp(-d*d*.006);
      vec2 plane=uv/px;
      bool sounding=music[0].z+music[1].z+music[2].z>0.;
      if (kind==1) {
        // Ink stores velocity in RG and the two pigments in BA. Backtrace
        // through the flow and split each stroke into counter-rotating curls.
        vec2 vel=(cell.xy-zero)*6.;
        vec2 jitter=vec2(sin(plane.y*.15+time),cos(plane.x*.14-time))*.115;
        vec4 back=texture(field,uv-px*(vel+jitter));
        vec2 adv=(mix(back.xy,av.xy,.045)-zero)*.975;
        vec2 impulse=stepV*.023/(1.+.11*length(stepV));
        adv+=spread*impulse+perp(r)*.014*spread*sin(dot(plane,vec2(.092,.061))+time);
        vec2 dye=mix(back.zw,av.zw,.055)*.993-.002;
        float side=smoothstep(-.65,.65, sin(uv.x*6.2+3.1+dot(r,vec2(.09,.13)))+.13*cos(time));
        dye=max(dye,vec2(side,1.-side)*(.28*core+.64*spread));
        if(sounding) {
          // Two jets enter from opposite banks. The mids shear the boundary.
          float l=plume(music[0],.26,time*1.6);
          float m=plume(music[1],.1,-time*1.8);
          float h=plume(music[2],.33,time*1.7+1.9);
          adv+=vec2(.089*(l-h),.024*(h-l)+.048*m*sin(plane.x*.11));
          adv+=.025*vec2(cos(plane.y*.17),sin(plane.x*.12))*(h+m+l);
          dye=max(dye,vec2(h,l)*.74+vec2(side,1.-side)*m*.47);
        }
        result=vec4(clamp(adv,-.49,.49)+zero,dye);
        return;
      }
      // Damped 2D wave equation. Height and vertical velocity are signed.
      // Pigment travels with the ripples and decays more slowly than the impact.
      if (kind==2) {
        // Pull falling drops into ellipses in the plane of the street.
        float dx=texture(field,uv-vec2(px.x,0)).x+texture(field,uv+vec2(px.x,0)).x;
        float dy=texture(field,uv-vec2(0,px.y)).x+texture(field,uv+vec2(0,px.y)).x;
        av.x=.39*dx+.11*dy;
        vec2 tip=a-stepV;
        core=pressure*exp(-.27*dot(tip,tip));
        spread=pressure*exp(-.052*dot(tip,tip));
      }
      if(sounding) {
        if(kind==2) {
          float drop=splat(music[0],vec2(.064,.25))+splat(music[1],vec2(.1,.42))+splat(music[2],vec2(.22,.6));
          core+=drop*1.42;
          spread+=drop*.5;
        } else {
          vec2 size=kind==0 ? vec2(.0027,.016) : vec2(.0015);
          float wide=splat(music[0],size)+splat(music[1],size*1.64)+splat(music[2],size*2.5);
          float narrow=splat(music[0],size*9.)+splat(music[1],size*12.)+splat(music[2],size*14.);
          spread+=wide;
          core+=narrow*.72;
        }
      }
      float v=(cell.y-zero)*.962 + (av.x-cell.x)*1.64;
      v+=core*.168-spread*.018;
      float h=((cell.x-zero)+v)*.993;
      vec2 drift=vec2(sin(plane.y*.072+.7*time),cos(plane.x*.107+.8*time));
      float turbulence=noise(plane*.18+.2*time);
      float dye=texture(field,uv-px*drift*.32).b;
      dye=mix(dye,av.b,.085)*.987-.002;
      dye=max(dye,(.48*core+.65*spread)*(.52+.48*turbulence));
      float heat=max(cell.a*.987-.002,spread);
      result=vec4(clamp(vec2(h,v),-.49,.49)+zero,dye,heat);
    }`
  const shade = shared + `
    uniform sampler2D film;
    uniform vec4 fit;
    uniform vec3 impact;
    uniform float fade;
    const vec3 ice=vec3(.065,.51,1.);
    const vec3 coral=vec3(1.,.305,.058);
    float stars(vec2 p) {
      vec2 i=floor(p);
      float seed=hash(i);
      vec2 x=fract(p)-.16-.68*vec2(hash(i+27.2),hash(i+51.6));
      float flicker=.54+.46*cos(seed*75.+time*(2.2+seed*9.));
      return smoothstep(.64,1.,seed)*flicker*exp(-dot(x,x)*56.);
    }
    float crack(vec2 p) {
      vec2 n=floor(p), f=fract(p);
      float a=9.,b=9.;
      for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
        vec2 g=vec2(x,y);
        vec2 d=g+.15+.7*vec2(hash(n+g),hash(n+g+63.))-f;
        float q=dot(d,d);
        b=min(b,max(q,a));
        a=min(a,q);
      }
      return b-a;
    }
    void main() {
      vec4 f=texture(field,uv);
      vec2 slope=vec2(texture(field,uv+vec2(px.x,0)).r-texture(field,uv-vec2(px.x,0)).r,
        texture(field,uv+vec2(0,px.y)).r-texture(field,uv-vec2(0,px.y)).r);
      vec2 pos=uv/px;
      float force=length(slope);
      // A tap needs to travel beyond a thumb, even on the first frame of a swipe.
      float ring=0.;
      if((kind==0||kind==2) && impact.z<1.) {
        vec2 d=(uv-impact.xy)/px;
        d.y*=1.9;
        float t=impact.z;
        float radius=4.+34.*(1.-(1.-t)*(1.-t));
        float gap=length(d)-radius;
        ring=exp(-gap*gap*.22)*(1.-t*t);
        slope+=ring*.053*d/max(length(d),.01);
        f.b+=ring*.76;
      }
      float strength=max(max(f.b,f.a),4.*force);
      if(strength<.012) {result=vec4(0);return;}
      vec2 photosite=fit.xy+uv*fit.zw;
      vec2 offset=px*slope*8.;
      vec3 added=vec3(0.);
      float alpha=min(strength*2.6,1.);
      if(kind==0) {
        float water=1.-smoothstep(.55,.59,uv.y);
        vec3 coast=texture(film,photosite).rgb;
        float clearWater=smoothstep(.037,.145,dot(coast,vec3(.18,.43,.39)));
        float rockBand=smoothstep(.19,.26,uv.y)*(1.-smoothstep(.49,.57,uv.y));
        alpha*=mix(1.,max(clearWater,ring*.64),rockBand);
        offset*=water;
        vec2 q=pos*vec2(1.,1.75)+slope*4.;
        float cells=noise(q*.27+time*.25);
        float streak=noise(q*vec2(.56,1.4)+cells*2.);
        float light=f.b*(.19+cells*cells*1.25+streak*streak*.29)+force*.53;
        float plankton=stars(q*.77+vec2(.14,.21)*time)+stars(q*.43)*.74;
        added=ice*light*vec3(.88,1.14,1.)+vec3(.79,1.,1.)*(plankton*4.6*f.b+light*light*.32);
        added=mix(vec3(.7,.8,1.)*f.b*(.13+stars(pos*.28)*4.),added,water);
      } else if(kind==1) {
        offset=px*(f.xy-zero)*24.;
        float veins=noise(pos*.93+noise(pos*.18+offset*80.)*4.);
        float ridge=pow(.5+.5*sin(f.b*21.-f.a*17.+veins*3.),4.);
        added=(ice*f.a+coral*f.b)*(.61+ridge*.43+veins*.27)
          +vec3(.37,.38,.39)*(f.b*f.b+f.a*f.a)*ridge;
      } else if(kind==2) {
        offset*=vec2(1.1,2.2);
        vec3 neon=mix(vec3(.09,.87,1.),vec3(1.,.1,.54),smoothstep(.3,.7,uv.x));
        float glitter=noise(pos*vec2(.28,1.26));
        added=neon*(force*3.9+abs(f.r-zero)*.64+f.b*.32)*(.2+1.7*glitter);
        added+=vec3(.71,.8,1.)*max(0.,slope.y)*2.8;
      } else if(kind==3) {
        offset*=.54;
        vec2 q=pos*.089+vec2(0.,time*.035);
        float rock=noise(q*4.)*.23+noise(q*13.)*.12;
        float seam=crack(q+rock);
        float fire=f.a*(.42+.7*rock)+.95*f.b*exp(-seam*7.);
        added=coral*fire*1.5+vec3(.67,.64,.35)*pow(fire,3.);
        alpha*=smoothstep(0.,.15,f.a);
      } else {
        offset+=px*(uv-.5)*f.a*26.;
        vec2 q=pos+slope*1.5+offset/px;
        float spark=stars(q*.18)+stars(q*.46)*.8+stars(q*.88)*.36;
        added=mix(vec3(.37,.56,1.),vec3(1.,.29,.56),noise(pos*.031+time*.17))*f.b;
        added+=vec3(1.,.91,.73)*spark*f.a*6.;
      }
      vec3 base=texture(film,photosite+offset*fit.zw).rgb;
      result=vec4(base+added,alpha*fade);
    }`

  function gpu(canvas) {
    const gl = canvas.getContext('webgl2', {
      alpha: true, antialias: false, depth: false, premultipliedAlpha: false, powerPreference: 'low-power'
    })
    if (!gl) return null
    function shader(type, src) {
      const part = gl.createShader(type)
      gl.shaderSource(part, src)
      gl.compileShader(part)
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(part))
      return part
    }
    const vertex = shader(gl.VERTEX_SHADER, fullscreen)
    function program(source) {
      const p = gl.createProgram()
      const frag = shader(gl.FRAGMENT_SHADER, source)
      gl.attachShader(p, vertex)
      gl.attachShader(p, frag)
      gl.linkProgram(p)
      gl.deleteShader(frag)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
      const slots = {}
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const key = gl.getActiveUniform(p, i).name
        slots[key] = gl.getUniformLocation(p, key)
      }
      return {p, ...slots}
    }
    const sim = program(simulate)
    const draw = program(shade)
    gl.deleteShader(vertex)
    function texture() {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR)
      for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE)
      return t
    }
    const a = [texture(), texture()]
    const fb = [gl.createFramebuffer(), gl.createFramebuffer()]
    const frame = texture()
    const silence = new Float32Array(9)
    let cur = 0
    let w, h, lastSource, lastFrame
    function clear() {
      const cell = Math.max(canvas.width, canvas.height) / 520
      w = Math.round(canvas.width / cell)
      h = Math.round(canvas.height / cell)
      gl.clearColor(128/255, 128/255, 0, 0)
      a.forEach((t, i) => {
        gl.bindTexture(gl.TEXTURE_2D, t)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb[i])
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
      })
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    function sweep(pass, mode, now) {
      gl.useProgram(pass.p)
      gl.uniform1i(pass.kind, mode)
      gl.uniform1f(pass.time, now)
      gl.uniform2f(pass.px, 1 / w, 1 / h)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, a[cur])
      gl.uniform1i(pass.field, 0)
    }
    function render(mode, now, input, n, fade, source) {
      gl.viewport(0, 0, w, h)
      for (let i = 0; i < n; i++) {
        sweep(sim, mode, now)
        gl.uniform4f(sim.brush, input.x0, input.y0, input.x, input.y)
        gl.uniform1f(sim.pressure, i === 0 ? input.power : 0)
        gl.uniformMatrix3fv(sim.music, false, i === 0 ? input.tones : silence)
        cur = 1 - cur
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb[cur])
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      sweep(draw, mode, now)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, frame)
      // The sim often advances twice for the same film frame. Reuse that
      // texture, and upload a static poster only once per exposure.
      const serial = source.videoWidth ? source.getVideoPlaybackQuality?.().totalVideoFrames || source.currentTime : 0
      if (source !== lastSource || serial !== lastFrame) {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        lastSource = source
        lastFrame = serial
      }
      gl.uniform1i(draw.film, 1)
      gl.uniform1f(draw.fade, fade)
      gl.uniform3f(draw.impact, input.ix, input.iy, input.age)
      // Match object-fit and position exactly when sampling the underlying film.
      const css = getComputedStyle(source)
      const [x, y] = css.objectPosition.split(' ').map(v => parseFloat(v) / 100)
      const width = source.videoWidth || source.naturalWidth
      const height = source.videoHeight || source.naturalHeight
      const ratio = css.objectFit === 'cover' ? canvas.width * height / (canvas.height * width) : 1
      const ax = Math.min(1,ratio), ay = Math.min(1,1/ratio)
      gl.uniform4f(draw.fit, x*(1-ax), (1-y)*(1-ay), ax, ay)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    return { clear, render }
  }

  // If WebGL is unavailable, paint short-lived wakes with the 2D canvas.
  function echoes(canvas) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    const colors = ['63,184,255', '250,115,43', '110,227,255', '255,83,10', '173,151,255']
    const taps = []
    function clear() { taps.length = 0 }
    function render(mode, now, pt, n, fade) {
      const w = canvas.width, h = canvas.height
      ctx.clearRect(0,0,w,h)
      if (pt.power > 0) taps.push({x: w*pt.x, y: h*(1-pt.y), t: now, power: 1})
      for (let i=0; i<9; i+=3) {
        if (pt.tones[i+2] > .1 && (mode === 2 || now - (taps.at(-1)?.t || 0) > .045)) {
          taps.push({x: w*pt.tones[i], y: h*(1-pt.tones[i+1]), t: now, power: pt.tones[i+2]})
        }
      }
      while (taps.length && now - taps[0].t > 1.65) taps.shift()
      ctx.globalCompositeOperation = 'lighter'
      for (const {x,y,t,power} of taps) {
        const progress = (now-t)/1.65
        const r = Math.max(w,h) * (.008 + .103*(1-(1-progress)**2))
        const k = (1-progress)**2 * fade * power
        const c = 'rgba(' + colors[mode] + ','
        const light = ctx.createRadialGradient(x,y,0,x,y,r)
        light.addColorStop(0,c + k*.21 + ')')
        light.addColorStop(1,c + '0)')
        ctx.fillStyle = light
        ctx.fillRect(x-r,y-r,r*2,r*2)
        ctx.strokeStyle = c + k*.48 + ')'
        ctx.lineWidth = Math.max(1, w/1060)
        ctx.beginPath()
        ctx.ellipse(x,y,r,r*(mode === 0 || mode === 2 ? .48 : .87),0,0,Math.PI*2)
        ctx.stroke()
        ctx.fillStyle = c + k*.85 + ')'
        for (let i=0; i<18; i++) {
          const angle = i * 2.39996 + t, size = i%4 === 0 ? 2 : 1
          ctx.fillRect(x+.047*i*r*Math.sin(angle), y+.025*i*r*Math.cos(angle), size, size)
        }
      }
    }
    return { clear, render }
  }

  return function attach(holder, exposure) {
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    let layer = canvas
    let effect
    try { effect = gpu(canvas) } catch (err) { console.warn('Falling back to 2D wakes.', err) }
    function fallback() {
      layer = canvas.cloneNode()
      effect = echoes(layer)
      canvas.replaceWith(layer)
    }
    if (!effect) fallback()
    if (!effect) return null
    canvas.addEventListener('webglcontextlost', () => { stop(); fallback() })
    holder.append(layer)
    layer.hidden = true
    let raf = null, fading = null
    let last, touched, x0, y0, x, y, power, mode, ix, iy, began
    const tones = new Float32Array(9)
    const dropTimes = [-1, -1, -1]
    function stop() {
      cancelAnimationFrame(raf)
      fading?.cancel()
      fading = null
      layer.hidden = true
      raf = null
      power = 0
    }
    function dissolve() {
      if (layer.hidden) { stop(); return }
      cancelAnimationFrame(raf)
      raf = null
      if (fading) return
      fading = layer.animate([{opacity: 1}, {opacity: 0}], {duration: 260, easing: 'ease-in-out'})
      fading.onfinish = stop
    }
    function tick(now) {
      const age = now - touched
      if (age > 2650) { stop(); return }
      raf = requestAnimationFrame(tick)
      const n = Math.floor((now-last)*.06)
      if (n < 1) return
      const el = exposure()
      const video = el.querySelector('video')
      const source = video.readyState >= 2 && video.classList.contains('ready') ? video : el.querySelector('img')
      if (!(source.videoWidth || source.naturalWidth)) return
      const fade = Math.min(1, (2650-age)/640)
      last += n/.06
      const ageOfTap = Math.max(0, now - began) / 860
      effect.render(mode, now*.001, {x0,y0,x,y,power,ix,iy,age:ageOfTap,tones}, Math.min(3,n), fade, source)
      layer.hidden = false
      tones.fill(0)
      x0=x; y0=y; power=0
    }
    function begin() {
      if (!effect) return false
      touched = performance.now()
      if (raf !== null) return false
      stop()
      tones.fill(0)
      x = x0 = ix = y = y0 = iy = 0
      began = touched - 900
      const {clientWidth: w, clientHeight: h} = holder
      const scale = Math.min(2,devicePixelRatio,Math.sqrt(1680000/(w*h)))
      mode = kinds.indexOf(exposure().dataset.art)
      layer.width = Math.max(1,Math.round(w*scale))
      layer.height = Math.max(1,Math.round(h*scale))
      effect.clear()
      last = touched-17
      raf = requestAnimationFrame(tick)
      return true
    }
    function point(px, py, strength, start) {
      const fresh = begin()
      x = px/holder.clientWidth
      y = 1-py/holder.clientHeight
      if (start || fresh) {
        ix=x0=x; iy=y0=y
        began=strength > 1 ? touched : touched-900
      }
      power = strength
    }
    // Each column is a source position and its strength. Drive the fluid
    // itself so motion survives a pause between notes and combines with touch.
    function music(low, mid, high, t) {
      begin()
      const {cos, sin} = Math
      if (mode === 0) {
        tones.set([.5+.31*sin(.7*t),.22+.08*cos(1.4*t),low,
          .5+.4*sin(.93*t+3),.31+.06*sin(t*2.91),mid,
          .5+.29*cos(1.9*t),.38+.064*cos(t*2.25),high])
      } else if (mode === 1) {
        tones.set([.24+.08*sin(.71*t),.49+.11*sin(t),low,
          .5,.46+.08*cos(1.88*t),mid,.76+.08*cos(.6*t),.52+.13*cos(1.37*t),high])
      } else if (mode === 2) {
        // A strong note can strike the surface again sooner than a quiet one.
        const bands = [low, mid, high]
        for (let i=0; i<3; i++) {
          const v = bands[i]
          if (v < .038 || t >= dropTimes[i] && t-dropTimes[i] < .42-.31*v) continue
          dropTimes[i] = t
          tones.set([.5+.39*sin(23*t+i),.37+.22*cos(36*t-i),Math.sqrt(v)*1.6],3*i)
        }
      } else if (mode === 3) {
        const a = .5+.22*sin(t*.56), b = .5+.24*cos(t), c = .5+.29*sin(t*1.67+2)
        tones.set([a,.84-.72*a,low,b,.89-.72*b,mid,c,.77-.72*c,high])
      } else {
        tones.set([.5+.12*cos(t),.42+.08*sin(t),low,.5+.25*sin(.71*t),.4+.19*cos(.75*t),mid,
          .5+.34*cos(1.32*t),.44+.27*sin(1.27*t),high])
      }
    }
    window.addEventListener('resize', stop)
    return {point, music, dissolve, stop}
  }
})()
