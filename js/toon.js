/* Cartoon look: every lit surface is reduced to three flat tones with a cool shadow, and figures get an ink outline. */
const Toon = (() => {
  const T = THREE, C = T.ShaderChunk;
  C.opaque_fragment = `
#ifdef STANDARD
  { vec3 LW = vec3(0.2126, 0.7152, 0.0722); vec3 alb = diffuseColor.rgb; float aL = max(dot(alb, LW), 0.001);
    float lit = dot(totalDiffuse, LW) / aL, fw = max(fwidth(lit), 0.012);
  #ifdef TOON_RIM
    fw = max(fw, 0.07);
  #endif
    float b1 = smoothstep(0.40 - fw, 0.40 + fw, lit), b2 = smoothstep(0.73 - fw, 0.73 + fw, lit);
    vec3 band = mix(mix(vec3(0.46, 0.50, 0.74), vec3(0.80, 0.82, 0.93), b1), vec3(1.05, 1.03, 0.99), b2);
      #ifdef TOON_RIM
    band = mix(mix(vec3(0.62, 0.58, 0.72), vec3(0.84, 0.80, 0.87), b1), vec3(1.05, 1.03, 1.0), b2);
  #endif
  #ifdef TOON_BAG
    b1 = smoothstep(0.28, 0.58, lit); b2 = smoothstep(0.55, 0.98, lit); band = mix(mix(vec3(0.42, 0.42, 0.52), vec3(0.76, 0.76, 0.83), b1), vec3(1.06, 1.05, 1.02), b2);
  #endif
  #ifdef TOON_RIM
    { float g1 = smoothstep(0.16, 0.6, lit), g2 = smoothstep(0.5, 1.0, lit); band = mix(mix(vec3(0.60, 0.61, 0.76), vec3(0.86, 0.87, 0.94), g1), vec3(1.04, 1.03, 1.01), g2);   // brushed shading, dark to light without a hard line
    #ifdef TOON_SKIN
      band = mix(mix(vec3(0.74, 0.56, 0.50), vec3(0.94, 0.84, 0.78), g1), vec3(1.05, 1.03, 1.0), g2);
    #endif
    }
    vec3 rich = max(mix(vec3(aL), alb, 1.05), 0.0);
  #else
    vec3 rich = max(mix(vec3(aL), alb, 1.16), 0.0);
  #endif
    outgoingLight = rich * band + totalEmissiveRadiance;
  #ifdef TOON_RIM
    float edge = 1.0 - max(dot(normal, normalize(vViewPosition)), 0.0); outgoingLight += rich * 0.16 * smoothstep(0.55, 0.8, edge) * b1;
  #endif
  #ifdef TOON_SHINE
    outgoingLight += vec3(0.32) * smoothstep(0.16, 0.2, dot(totalSpecular, LW));
  #endif
  }
#endif
` + C.opaque_fragment;
  const inks = {};
  function ink(color = '#14235a', w = 1) {                     // shared outline material: the same mesh, pushed out along its normals and seen from behind
    const key = color + w; if (inks[key]) return inks[key]; const m = new T.MeshBasicMaterial({ color, side: T.BackSide, fog: true, polygonOffset: true, polygonOffsetFactor: 5, polygonOffsetUnits: 60 });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  { float far = -(modelViewMatrix * vec4(position, 1.0)).z; transformed += normalize(normal) * clamp(far * 0.0017, 0.0022, 0.013) * ${w.toFixed(2)}; }`); };
    m.customProgramCacheKey = () => 'ink' + w; m.userData.shared = 1; return inks[key] = m;
  }
  function outline(mesh, color, w) {
    const m = ink(color, w); let o; if (mesh.isSkinnedMesh) { o = new T.SkinnedMesh(mesh.geometry, m); o.bind(mesh.skeleton, mesh.bindMatrix); if (mesh.morphTargetInfluences) o.morphTargetInfluences = mesh.morphTargetInfluences; mesh.parent.add(o); } else { o = new T.Mesh(mesh.geometry, m); mesh.add(o); }
    o.castShadow = o.receiveShadow = false; o.frustumCulled = mesh.frustumCulled; o.userData.keep = true; return o;
  }
  return { ink, outline };
})();
