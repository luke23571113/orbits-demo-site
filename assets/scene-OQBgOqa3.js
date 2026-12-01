import{E as e,G as t,K as n,L as r,R as i,T as a,W as o,Y as s,_ as c,a as l,b as u,g as d,j as f,l as p,m,n as h,o as g,p as _,q as v,s as y,t as b,v as x,w as ee,z as S}from"./three.module-D7QziyRC.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var C={space:0,warm:0xffb45e,cool:7324671,starlight:0xe8e6e1},w=`
  varying vec3 vColour;
  uniform float coreWhiteness;

  void main() {
    float fromCentre = length(gl_PointCoord - 0.5) * 2.0;
    float halo = pow(max(1.0 - fromCentre, 0.0), 2.0);
    float core = smoothstep(0.45, 0.2, fromCentre) * coreWhiteness;
    gl_FragColor = vec4(vColour * halo + vec3(core), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function T(e,t,n){return new r({uniforms:{...t,pixelRatio:{value:1},coreWhiteness:{value:n}},vertexShader:e,fragmentShader:w,blending:2,transparent:!0,depthWrite:!1})}function E(e,t){let n=t.uniforms.pixelRatio;n&&(e.onBeforeRender=e=>{n.value=e.getPixelRatio()})}function D(e,t){e.removeFromParent();for(let e of t)e.dispose()}var te=`
  attribute float size;
  attribute vec3 colour;
  uniform float pixelRatio;
  varying vec3 vColour;

  void main() {
    vColour = colour;
    vec3 direction = mat3(viewMatrix) * mat3(modelMatrix) * position;
    gl_Position = projectionMatrix * vec4(direction, 1.0);
    gl_Position.z = gl_Position.w * 0.99999;
    gl_PointSize = size * pixelRatio;
  }
`;function ne(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function re({count:e=1800,seed:t=1}={}){let n=ne(t),r=new Float32Array(e*3),i=new Float32Array(e*3),a=new Float32Array(e),o=new p(C.starlight),s=new p(C.warm),c=new p(C.cool),l=new p;for(let t=0;t<e;t+=1){let e=n()*2-1,u=n()*Math.PI*2,d=Math.sqrt(1-e*e);r[t*3]=d*Math.cos(u),r[t*3+1]=e,r[t*3+2]=d*Math.sin(u);let f=n(),p=.25+.75*n()**3;l.copy(o),f<.2?l.lerp(s,.6):f>.8&&l.lerp(c,.6),l.multiplyScalar(p),i[t*3]=l.r,i[t*3+1]=l.g,i[t*3+2]=l.b,a[t]=1.5+2.5*p}let u=new y;u.setAttribute(`position`,new g(r,3)),u.setAttribute(`colour`,new g(i,3)),u.setAttribute(`size`,new g(a,1));let d=T(te,{},0),m=new f(u,d);return m.frustumCulled=!1,E(m,d),{object:m,dispose:()=>D(m,[u,d])}}var O=1.07,ie={x:-.8,y:.5,z:.33},k=`
  varying vec3 vSurfaceDirection;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vSurfaceDirection = normalize(position);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPosition = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`,ae=`
  uniform vec3 sunDirection;
  uniform vec3 lowland;
  uniform vec3 highland;
  uniform vec3 rim;
  uniform float seed;
  uniform float coastSharpness;
  varying vec3 vSurfaceDirection;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  float hash(vec3 cell) {
    cell = fract(cell * 0.3183099 + 0.1);
    cell *= 17.0;
    return fract(cell.x * cell.y * cell.z * (cell.x + cell.y + cell.z));
  }

  float smoothNoise(vec3 at) {
    vec3 cell = floor(at);
    vec3 within = fract(at);
    within = within * within * (3.0 - 2.0 * within);
    return mix(
      mix(mix(hash(cell), hash(cell + vec3(1, 0, 0)), within.x),
          mix(hash(cell + vec3(0, 1, 0)), hash(cell + vec3(1, 1, 0)), within.x), within.y),
      mix(mix(hash(cell + vec3(0, 0, 1)), hash(cell + vec3(1, 0, 1)), within.x),
          mix(hash(cell + vec3(0, 1, 1)), hash(cell + vec3(1, 1, 1)), within.x), within.y),
      within.z);
  }

  float terrain(vec3 at) {
    float height = 0.0;
    float weight = 0.5;
    for (int octave = 0; octave < 5; octave++) {
      height += weight * smoothNoise(at);
      at *= 2.03;
      weight *= 0.5;
    }
    return height;
  }

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 toCamera = normalize(cameraPosition - vWorldPosition);
    float height = terrain(vSurfaceDirection * 2.2 + seed);
    float land = smoothstep(0.5 - coastSharpness, 0.5 + coastSharpness, height);
    vec3 ground = mix(lowland, highland, land) * (0.8 + 0.4 * terrain(vSurfaceDirection * 6.0 - seed));

    float towardsSun = dot(normal, sunDirection);
    float daylight = smoothstep(-0.12, 0.9, towardsSun);
    float edgeOn = pow(1.0 - max(dot(normal, toCamera), 0.0), 3.0);
    vec3 colour = ground * (0.012 + daylight) + rim * edgeOn * smoothstep(-0.2, 0.5, towardsSun);

    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,oe=`
  uniform vec3 sunDirection;
  uniform vec3 glow;
  uniform float depthAtTheLimb;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 toCamera = normalize(cameraPosition - vWorldPosition);
    float depth = clamp(-dot(normal, toCamera) / depthAtTheLimb, 0.0, 1.0);
    float sunlit = smoothstep(-0.5, 0.5, dot(normal, sunDirection));
    gl_FragColor = vec4(glow * pow(depth, 3.0) * (0.06 + 0.74 * sunlit), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,A={lowland:1721718,highland:8356200,atmosphere:C.cool,coastSharpness:.02,seed:4},se={lowland:5592411,highland:0xa3a19c,atmosphere:null,coastSharpness:.18,seed:9};function j(t,i){let{radius:a=1,seed:o=i.seed,sunDirection:s=ie}=t,c=t.atmosphere===void 0?i.atmosphere:t.atmosphere,l=new n,u=new m,d=new S(a,64,32),f=new r({uniforms:{sunDirection:{value:l},lowland:{value:new p(t.lowland??i.lowland)},highland:{value:new p(t.highland??i.highland)},rim:{value:c===null?new p(0):new p(c).multiplyScalar(.55)},seed:{value:o},coastSharpness:{value:i.coastSharpness}},vertexShader:k,fragmentShader:ae});u.add(new e(d,f));let h=[d,f];if(c!==null){let t=new S(a*O,64,32),n=new r({uniforms:{sunDirection:{value:l},glow:{value:new p(c)},depthAtTheLimb:{value:Math.sqrt(1-1/O**2)}},vertexShader:k,fragmentShader:oe,side:1,blending:2,transparent:!0,depthWrite:!1});u.add(new e(t,n)),h.push(t,n)}function g(e){l.set(e.x,e.y,e.z).normalize()}return g(s),{object:u,setSunDirection:g,dispose:()=>D(u,h)}}function ce(e={}){return j(e,A)}function le(e={}){return j(e,se)}var ue=`
  uniform float size;
  uniform vec3 colour;
  uniform float pixelRatio;
  varying vec3 vColour;

  void main() {
    vColour = colour;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * pixelRatio;
  }
`;function de({colour:e=C.warm,size:t=18}={}){let n=new y;n.setAttribute(`position`,new g(new Float32Array(3),3));let r=T(ue,{size:{value:t},colour:{value:new p(e)}},1),i=new f(n,r);return E(i,r),{object:i,dispose:()=>D(i,[n,r])}}h.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new t},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},b.line={uniforms:o.merge([h.common,h.fog,h.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var M=class extends r{constructor(e){super({type:`LineMaterial`,uniforms:o.clone(b.line.uniforms),vertexShader:b.line.vertexShader,fragmentShader:b.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},N=new l,P=new n,F=class extends d{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new _([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new _([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new c(t,6,1);return this.setAttribute(`instanceStart`,new x(n,3,0)),this.setAttribute(`instanceEnd`,new x(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new c(t,6,1);return this.setAttribute(`instanceColorStart`,new x(n,3,0)),this.setAttribute(`instanceColorEnd`,new x(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new s(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new l);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),N.setFromBufferAttribute(t),this.boundingBox.union(N))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new i),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)P.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(P)),P.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(P));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}},I=new v,L=new n,R=new n,z=new v,B=new v,V=new v,H=new n,U=new a,W=new u,G=new n,K=new l,q=new i,J=new v,Y,X;function Z(e,t,n){return J.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),J.multiplyScalar(1/J.w),J.x=X/n.width,J.y=X/n.height,J.applyMatrix4(e.projectionMatrixInverse),J.multiplyScalar(1/J.w),Math.abs(Math.max(J.x,J.y))}function fe(e,t){let r=e.matrixWorld,i=e.geometry,a=i.attributes.instanceStart,o=i.attributes.instanceEnd,s=Math.min(i.instanceCount,a.count);for(let i=0,c=s;i<c;i++){W.start.fromBufferAttribute(a,i),W.end.fromBufferAttribute(o,i),W.applyMatrix4(r);let s=new n,c=new n;Y.distanceSqToSegment(W.start,W.end,c,s),c.distanceTo(s)<X*.5&&t.push({point:c,pointOnLine:s,distance:Y.origin.distanceTo(c),object:e,face:null,faceIndex:i,uv:null,uv1:null})}}function pe(e,t,r){let i=t.projectionMatrix,a=e.material.resolution,o=e.matrixWorld,s=e.geometry,c=s.attributes.instanceStart,l=s.attributes.instanceEnd,u=Math.min(s.instanceCount,c.count),d=-t.near;Y.at(1,V),V.w=1,V.applyMatrix4(t.matrixWorldInverse),V.applyMatrix4(i),V.multiplyScalar(1/V.w),V.x*=a.x/2,V.y*=a.y/2,V.z=0,H.copy(V),U.multiplyMatrices(t.matrixWorldInverse,o);for(let t=0,s=u;t<s;t++){if(z.fromBufferAttribute(c,t),B.fromBufferAttribute(l,t),z.w=1,B.w=1,z.applyMatrix4(U),B.applyMatrix4(U),z.z>d&&B.z>d)continue;if(z.z>d){let e=z.z-B.z,t=(z.z-d)/e;z.lerp(B,t)}else if(B.z>d){let e=B.z-z.z,t=(B.z-d)/e;B.lerp(z,t)}z.applyMatrix4(i),B.applyMatrix4(i),z.multiplyScalar(1/z.w),B.multiplyScalar(1/B.w),z.x*=a.x/2,z.y*=a.y/2,B.x*=a.x/2,B.y*=a.y/2,W.start.copy(z),W.start.z=0,W.end.copy(B),W.end.z=0;let s=W.closestPointToPointParameter(H,!0);W.at(s,G);let u=ee.lerp(z.z,B.z,s),f=u>=-1&&u<=1,p=H.distanceTo(G)<X*.5;if(f&&p){W.start.fromBufferAttribute(c,t),W.end.fromBufferAttribute(l,t),W.start.applyMatrix4(o),W.end.applyMatrix4(o);let i=new n,a=new n;Y.distanceSqToSegment(W.start,W.end,a,i),r.push({point:a,pointOnLine:i,distance:Y.origin.distanceTo(a),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var me=class extends e{constructor(e=new F,t=new M({color:Math.random()*0xffffff})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)L.fromBufferAttribute(t,e),R.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+L.distanceTo(R);let i=new c(r,2,1);return e.setAttribute(`instanceDistanceStart`,new x(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new x(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;Y=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;X=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),q.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?X*.5:Z(r,Math.max(r.near,q.distanceToPoint(Y.origin)),s.resolution),q.radius+=c,Y.intersectsSphere(q)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),K.copy(o.boundingBox).applyMatrix4(a);let l;l=n?X*.5:Z(r,Math.max(r.near,K.distanceToPoint(Y.origin)),s.resolution),K.expandByScalar(l),Y.intersectsBox(K)!==!1&&(n?fe(this,t):pe(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(I),this.material.uniforms.resolution.value.set(I.z,I.w))}};function Q(e,t,n,r){let i=t*6;e[i]=n.x,e[i+1]=n.y,e[i+2]=n.z,e[i+3]=r.x,e[i+4]=r.y,e[i+5]=r.z}function $(e,t){let n=new Float32Array(e*6),r=new F().setPositions(n),i=new M(t),a=new me(r,i);a.frustumCulled=!1;let o=r.getAttribute(`instanceStart`).data;return{object:a,geometry:r,material:i,segments:n,show(e){r.instanceCount=e,o.needsUpdate=!0},dispose:()=>D(a,[r,i])}}function he(e,{colour:t=C.cool,width:n=1.5,closed:r=!1}={}){let i=e.length;if(i<2)throw RangeError(`An orbit line needs at least two points.`);let a=$(r?i:i-1,{color:t,linewidth:n});function o(e){if(e.length<2||e.length>i)throw RangeError(`This orbit line takes 2 to ${i} points, not ${e.length}.`);let t=0;for(let n=0;n<e.length;n+=1){let i=e[n],o=e[n+1]??(r?e[0]:void 0);i&&o&&(Q(a.segments,t,i,o),t+=1)}a.show(t)}return o(e),{object:a.object,setPoints:o,dispose:a.dispose}}var ge=`gl_FragColor = vec4( diffuseColor.rgb, alpha );`,_e=`gl_FragColor = vec4( diffuse, alpha * vColor.r );`;function ve(e){let t=e.fragmentShader.replace(ge,_e);if(t===e.fragmentShader)throw Error(`The trail cannot fade: the line shader of this three.js no longer has the line it replaces.`);e.fragmentShader=t}function ye(e){let t=new Float32Array(e*6);for(let n=0;n<=e;n+=1){let r=(1-n/e)**2,i=n*6,a=i-3;n<e&&t.fill(r,i,i+3),n>0&&t.fill(r,a,a+3)}return t}function be({length:e=256,colour:t=C.warm,width:r=2}={}){if(e<2)throw RangeError(`A trail keeps at least two positions.`);let i=e-1,a=$(i,{color:t,linewidth:r,vertexColors:!0,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4});ve(a.material),a.geometry.setColors(ye(i)),a.show(0);let o=new n,s=0;return{object:a.object,push(t){s>0&&(a.segments.copyWithin(6,0,a.segments.length-6),Q(a.segments,0,t,o)),o.set(t.x,t.y,t.z),s=Math.min(s+1,e),a.show(s-1)},clear(){s=0,a.show(0)},dispose:a.dispose}}export{ce as a,le as i,he as n,re as o,de as r,C as s,be as t};