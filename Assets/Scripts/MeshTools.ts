/** Small mesh and visual helpers shared by the torso and the site grids. */
export class MeshData {
  readonly vertices: number[] = []
  readonly indices: number[] = []

  vertex(p: vec3, n: vec3 = new vec3(0, 0, 1)): number {
    this.vertices.push(p.x, p.y, p.z, n.x, n.y, n.z, 0, 0)
    return this.vertices.length / 8 - 1
  }

  quad(a: number, b: number, c: number, d: number): void {
    this.indices.push(a, b, c, a, c, d)
  }

  build(): RenderMesh {
    const builder = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3, normalized: true},
      {name: "texture0", components: 2}
    ])
    builder.topology = MeshTopology.Triangles
    builder.indexType = MeshIndexType.UInt16
    builder.appendVerticesInterleaved(this.vertices)
    builder.appendIndices(this.indices)
    builder.updateMesh()
    return builder.getMesh()
  }
}

export function ringMesh(inner: number, outer: number, segments: number = 40): RenderMesh {
  const mesh = new MeshData()
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    mesh.vertex(new vec3(Math.cos(a) * inner, Math.sin(a) * inner, 0))
    mesh.vertex(new vec3(Math.cos(a) * outer, Math.sin(a) * outer, 0))
    if (i > 0) mesh.quad(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2)
  }
  return mesh.build()
}

/** Adds a mesh with its own copy of the material, so its color can change alone. */
export function addVisual(object: SceneObject, mesh: RenderMesh, material: Material, color: vec4, order: number): RenderMeshVisual {
  const visual = object.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  visual.mesh = mesh
  visual.mainMaterial = material.clone()
  visual.mainMaterial.mainPass.baseColor = color
  visual.setRenderOrder(order)
  return visual
}

export function childOf(parent: SceneObject, name: string): SceneObject {
  const object = global.scene.createSceneObject(name)
  object.setParent(parent)
  object.layer = parent.layer
  return object
}
