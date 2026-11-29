// Remap a cap of the main sphere into a bulb and tapered neck. The last
// attached frame and the first detached frame share the same head pose.
export function clayVertexShader(base, count) {
  return base.replace('void main() {', `
  uniform vec3 uLaneAxis[${count}];
  uniform vec4 uLaneShape[${count}];
  uniform float uLaneBlend[${count}];

  void main() {`).replace('newPosition *= uScale;', `
    for (int i = 0; i < ${count}; i++) {
      float blend = uLaneBlend[i];
      if (blend <= 0.0) continue;
      vec3 axis = uLaneAxis[i];
      float alignment = clamp(dot(normal, axis), -1.0, 1.0);
      float u = acos(alignment) / 0.53;
      if (u >= 1.0) continue;

      vec4 shape = uLaneShape[i];
      float cap = 0.5 + 0.5 * cos(u * 3.14159265);
      vec3 bump = newPosition + normal * shape.x * cap;
      vec3 tangent = normal - alignment * axis;
      tangent /= max(length(tangent), 0.00001);
      float join = 0.55;
      float tip = 3.14159265 - asin(shape.w / shape.y);
      float center = 0.75 + shape.z;
      vec3 clay;
      if (u < join) {
        float phi = u / join * tip;
        vec3 headNormal = cos(phi) * axis + sin(phi) * tangent;
        float roughness = noise * uDisplacement * 0.12 * (1.0 - smoothstep(0.6, 1.0, u / join));
        clay = center * axis + (shape.y + roughness) * headNormal;
        vNormal = normalize(mix(normal, headNormal, blend));
      } else {
        float t = (u - join) / (1.0 - join);
        float root = dot(newPosition, axis);
        float width = length(newPosition - root * axis);
        clay = mix(center + shape.y * cos(tip), root, t) * axis
          + mix(shape.w, width, pow(t, 2.5)) * tangent;
      }
      newPosition = mix(bump, clay, blend);
      break;
    }
    newPosition *= uScale;`);
}
