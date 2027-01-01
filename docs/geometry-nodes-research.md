# Geometry Nodes research for Vessel

Reference build [Blender 5.0.1](https://github.com/blender/blender/tree/a3db93c5b2595a79f65f304114c23aeef8c2139f), evaluated locally with the matching arm64 bpy module. These measurements describe Blender. See the [current Vessel implementation](../README.md#under-the-hood) for supported features and limits.

See [Procedural modeling in Vessel](procedural-modeling.md) for the current tools, five editable studies, Blender comparisons and performance measurements.

## First patch to reproduce

Make a field of spheres whose radii change independently. The following graph ran in Blender.

- Grid with size 10 × 6 and 11 × 7 vertices feeds the Points socket of Instance on Points.
- A unit Ico Sphere with subdivision level 2 feeds Instance. One sphere mesh serves all 77 points.
- For reproducible sample data, store a float called `level` on the grid's point domain. Its value is `sin(0.72 * Index + Seconds * π/4)`. Read it with Named Attribute, map −1…1 to 0.07…0.46 with clamping, and connect the result to Scale. Scalar scale applies equally to all three axes.
- Connect Instances directly to Group Output. Vessel would use Render → Output here.

After saving and reopening the Blender file, the dependency graph contained 77 instances. Temporarily realizing them for measurement produced 3,234 vertices and 6,160 triangles. At 24 fps the first sphere's radius went from 0.27138 on frame 1 to 0.45990 on frame 49. All 77 radii matched the starting frame within 0.00002 on frame 193. Play frames 1–192 for an eight-second loop.

For real data, replace the generated level with one value per point. One CPU average broadcast to all points gives a synchronized pulse. A rolling buffer of 77 CPU samples gives a history, with each point reading one sample by Index. A spectrum could give each point a frequency band. Neither history nor spectrum was used for the Blender test. Vessel now includes [CPU History and Spectrum](reactivity.md).

## What to preserve from Blender

| Source at v5.0.1 | Consequence for Vessel |
| --- | --- |
| [GeometrySet](https://github.com/blender/blender/blob/v5.0.1/source/blender/blenkernel/BKE_geometry_set.hh#L126-L148) and [Instances](https://github.com/blender/blender/blob/v5.0.1/source/blender/blenkernel/BKE_instances.hh#L110-L168) | Geometry can contain multiple components. Share read-only mesh buffers across branches. Store a prototype reference and transform per instance. |
| [Graph evaluation](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/intern/geometry_nodes_lazy_function.cc#L6-L23) and [field evaluation](https://github.com/blender/blender/blob/v5.0.1/source/blender/functions/intern/field.cc#L770-L798) | Pull the requested output. A field is evaluated against the consuming node's incoming geometry and domain. Evaluate Selection first. A constant can be broadcast. A varying field must retain the context in which it is sampled. |
| [Grid](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_mesh_primitive_grid.cc), [Cube](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_mesh_primitive_cube.cc), [Ico Sphere](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_mesh_primitive_ico_sphere.cc) | Grid is a mesh in XY. A 2 × 2 vertex Grid is a plane. Any mesh's vertices can supply points. Cube has vector Size and per-axis vertex counts. Ico Sphere has Radius and Subdivisions. |
| [Instance on Points](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_instance_on_points.cc#L20-L158) | Points and Instance are independent geometry inputs. Selection, Rotation and Scale evaluate on source points. Point attributes propagate to instances. Pick Instance and Instance Index handle a list of prototypes and can follow later. |
| [Set Position](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_set_position.cc#L106-L162) and [Realize Instances](https://github.com/blender/blender/blob/v5.0.1/source/blender/geometry/intern/realize_instances.cc#L2456-L2535) | Position defaults to the current position. Offset adds to it. Before realization, moving an instance moves its origin. After realization, mesh vertices are editable individually. Preserve operation order. |
| [Rotate Instances](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_rotate_instances.cc#L15-L84) and [Transform Geometry](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_transform_geometry.cc#L77-L101) | Local Space defaults on for Rotate Instances. Transform Geometry acts on the entire result. Drive rotation with Scene Time and Math so the patch owns the motion. |

## Small regression cases measured in Blender

Start with the default Grid (9 vertices, 12 edges, 4 quads) and default Cube (8 vertices, 12 edges, 6 quads). Instance the cube at scale 0.2 on every grid vertex. Measure the realized mesh for each independent variant.

| Variant | Expected result |
| --- | --- |
| No geometry connected to Instance | Empty mesh |
| All nine points | 72 vertices, 108 edges, 54 faces. X bounds ±0.6 |
| Selection is Index < 4 | 32 vertices, 48 edges, 24 faces |
| Set Position with Position wired to Offset before realization | X bounds ±1.1, Z bounds ±0.1 |
| Same operation after realization | X bounds ±1.2, Z bounds ±0.2 |
| Rotate Instances 45° about Z at zero pivot | X bounds ±0.6414 locally, ±0.8485 with Local Space off |
| Two consecutive Set Position nodes on the bare grid, each using Position as Offset | X and Y bounds ±2. Each node reads the result of the preceding one. |

The default Ico Sphere has 12 vertices and 20 triangles. Level 2 has 42 vertices and 80 triangles. Keep logical topology separate from any GPU triangulation or split normals.

## Original implementation proposal

1. Replace the single upstream chain and one value per node with named, typed input sockets, defaults, independent links and ordered evaluation. Keep old patches readable. Migrate the old implicit dot shape to an explicit point sprite prototype so unconnected new Instance inputs can behave like Blender.
2. Implement Grid, Cube and Ico Sphere as reusable meshes. Add perspective, a depth attachment and simple lighting in the Metal renderer. Render the prototype directly or through an instanced draw.
3. Reproduce the sphere graph with Index, Scene Time, Math, Map Range and field-driven Scale. Start with point and instance domains. Test selection and ordered transforms against the table above.
4. Expose sampled data to fields. Start with a CPU history buffer and a fixed snapshot for replay. Keep expensive realization explicit when it becomes necessary.

Use Blender as a separately run reference. Implement Vessel independently in Blood with embedded Metal shaders. [Blender's licensing notes](https://www.blender.org/about/license/) explain the GPL terms for its source. No Blender code or runtime is included in Vessel.
