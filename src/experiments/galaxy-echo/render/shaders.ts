export const GALAXY_STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aBrightness;
  attribute vec3 aColor;

  uniform float uPixelRatio;
  uniform float uTime;
  uniform vec3 uObserver;
  uniform float uShellRadius;
  uniform float uShellWidth;
  uniform float uShellActive;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vRingBoost;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mvPos = viewMatrix * worldPos;
    float viewDist = max(8.0, -mvPos.z);

    // 距离观测点的光程（1 场景单位 = 1,000 光年）
    float obsDist = length(worldPos.xyz - uObserver);
    float delta = abs(obsDist - uShellRadius);
    float ringHit = exp(-(delta * delta) / max(0.25, uShellWidth * uShellWidth));

    // 光速球壳内侧保留清晰可见，球壳外侧轻微压暗，壳面本层微微提亮为暗黄铜暖白
    float outside = smoothstep(uShellRadius - uShellWidth * 0.4, uShellRadius + uShellWidth * 1.6, obsDist);
    float mask = mix(1.0, mix(0.86, 0.24, outside), uShellActive);

    float twinkle = 0.94 + 0.06 * sin(uTime * 0.9 + position.x * 1.7 + position.z * 2.3);
    vec3 brass = vec3(0.95, 0.84, 0.62);

    vRingBoost = ringHit * uShellActive;
    vColor = mix(aColor, brass, vRingBoost * 0.72);
    vAlpha = aBrightness * twinkle * clamp(mask + vRingBoost * 0.85, 0.08, 1.0);

    float sizeScale = 1.0 + vRingBoost * 0.78;
    float pointSize = aSize * sizeScale * uPixelRatio * (210.0 / viewDist);
    gl_PointSize = clamp(pointSize, 1.15, 22.0);
    gl_Position = projectionMatrix * mvPos;
  }
`

export const GALAXY_STAR_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vRingBoost;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered) * 2.0;
    if (dist > 1.0) discard;

    // 锐利星核 + 极克制柔和光晕，避免廉价过曝大圆斑
    float core = pow(max(0.0, 1.0 - dist), 3.6);
    float halo = pow(max(0.0, 1.0 - dist), 1.55) * (0.28 + vRingBoost * 0.26);
    float alpha = (core + halo) * vAlpha;

    vec3 finalColor = mix(vColor, vec3(0.99, 0.96, 0.9), core * 0.35);
    gl_FragColor = vec4(finalColor, alpha);
  }
`

export const DUST_LANE_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aOpacity;

  uniform float uPixelRatio;

  varying float vOpacity;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float viewDist = max(12.0, -mvPos.z);
    vOpacity = aOpacity;
    gl_PointSize = clamp(aSize * uPixelRatio * (240.0 / viewDist), 6.0, 96.0);
    gl_Position = projectionMatrix * mvPos;
  }
`

export const DUST_LANE_FRAGMENT = /* glsl */ `
  varying float vOpacity;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered) * 2.0;
    if (dist > 1.0) discard;

    float falloff = pow(max(0.0, 1.0 - dist), 2.2);
    gl_FragColor = vec4(vec3(0.045, 0.042, 0.046), falloff * vOpacity);
  }
`

export const BACKGROUND_STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;

  uniform float uPixelRatio;

  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * 1.15, 1.0, 3.6);
    gl_Position = projectionMatrix * mvPos;
  }
`

export const BACKGROUND_STAR_FRAGMENT = /* glsl */ `
  varying vec3 vColor;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered) * 2.0;
    if (dist > 1.0) discard;
    float alpha = pow(max(0.0, 1.0 - dist), 2.4);
    gl_FragColor = vec4(vColor, alpha);
  }
`

export const LIGHT_SHELL_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

export const LIGHT_SHELL_FRAGMENT = /* glsl */ `
  uniform float uOpacity;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(max(0.0, 1.0 - abs(dot(normalize(vNormalWorld), viewDir))), 3.4);
    vec3 brass = vec3(0.79, 0.69, 0.50);
    float alpha = fresnel * uOpacity;
    gl_FragColor = vec4(brass, alpha);
  }
`
