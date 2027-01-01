# Procedural modeling in Vessel

Bend the guide in [Viaduct](../examples/modeling/Viaduct.vessel) and the sleepers, train, piers and arches all follow it. Each has its own spacing, orientation and size. The train is an assembly of meshes, including smaller arrays of objects. The same tools place leaves on a twig or windows on a tower.

[Build a train](#try-a-nine-car-train) · [Sweep an I-beam](#sweep-an-i-beam) · [Explore the five scenes](#five-editable-studies) · [Compare with Blender](#what-carries-over-from-geometry-nodes) · [Troubleshoot](#when-the-result-surprises-you) · [Reproduce measurements](#reproduce-the-checks) · [Plan for performance](#cost-and-practical-limits)

## Try a nine-car train

1. Add **Bézier Segment**. Keep its four default XYZ positions. Connect it to **Curve Tube** with Radius 0.03 and 8 sides to see the center line.
2. Branch the original Bézier into **Curve to Points**. Set Count to 9, Size to 12%, Align to Z tangent and Spacing to zero. Wire the result to **Points** on **Instance on Points**.
3. Stretch a unit **Cube** to 55% along Y and 175% along Z. Wire the last Stretch to **Instance**. Keep the instance multiplier at 100%.
4. Use **Join Geometry** to combine the instances with the tube. Connect the result through **Render** to **Output**. Orbit the result. The path bends in depth and each box points along its own tangent.
5. Move Handle 1 Z, then wire a **Control** to it. A 50% control halves that signed coordinate. Try a slowly changing signal in its place. Set Speed on Curve to Points to 4% per second. At the end of an open guide each copy wraps to the start. A 360° **Arc** makes a continuous track.

The guide uses local units. An untransformed Bézier starts at (−1, −0.35, 0), uses handles at (−0.4, 0.95, 0.7) and (0.4, −0.95, −0.7), and ends at (1, 0.35, 0). The handles are absolute positions. The curve generally passes through neither handle. In a file, a Curve Tube radius of 0.03 is stored as `value = 3`. Spacing and Frame span are already in path units.

### Choose which objects move together

| What to change | Where to put the node |
| --- | --- |
| Shape or pivot of each copy | Transform or deform the prototype before the Instance socket. Put a root, wheel contact or hinge at the local origin. |
| Placement without bending the copies | Transform the point source. Offset Curve gives each rail its own guide. |
| One assembly repeated many times | Join the parts, including their materials and any internal instances, then connect the Join to Instance. |
| One continuous bend through a whole assembled object | Put Bend downstream of Instance on Points. |
| Shape of a mesh before it is sampled | Edit or deform it first, then branch the edited result to the renderer and point source. |
| One continuous budget of scattered objects on several surfaces | Join the meshes first, then use a single Distribute Points on Faces. |

**Source space** on Curve to Points, Mesh to Points and Distribute Points on Faces sets how to measure the source. **Display** (the default, `source_space = 0`) follows the object as rendered directly. **Local** (`source_space = 1`) uses prototype dimensions. Both keep your transforms and deformations. This setting changes placement coordinates, leaving the size of each copy under its own control.

For example, join a tube to beads on the same Bézier. Render the pair directly with Display. To repeat the pair around a hoop, wire that Join into a second Instance on Points and switch the beads’ Curve to Points to Local. Otherwise the bead centers sit 15% farther from the curve origin than the tube. On a Join with different mesh types Local removes the display scale separately for each child, before its transform. A single scale on the completed assembly cannot do this.

**Count** includes both ends on a stationary open path. At full span a loop or circulating train omits the duplicate endpoint. Positive **Spacing** replaces Count. Vessel divides the available length by Spacing, rounds the number of intervals down, then spreads the sites evenly over the available span. This keeps the ends anchored. **Offset** moves the start, **Span** sets the occupied fraction, and **Speed** advances that window. The live player integrates changes in speed. A frozen frame with no motion history uses its supplied time and current speed.

**Align** selects which local axis follows a tangent or surface normal. The first three modes use Z, X and Y. **Fixed** keeps a common orientation. **Upright** holds Y vertical and projects the direction into the ground plane, useful on sloping banks. **Z track** aims Z along the full direction while keeping Y as vertical as possible. At a pole the guide frame supplies a reference. **Roll** turns around the selected direction, or yaws an upright copy. A Step roll of 90° alternates chain links.

## Sweep an I-beam

![A Bézier route and an I-shaped SVG path feed the two Curve Tube sockets.](profiles/beam-board.png)

Open the [six-node beam](profiles/beam.vessel) or build it from scratch. The **Curve** input of Curve Tube sets the route. Its optional **Profile Curve** input sets the cross section. Search for *Curve to Mesh* to find the card.

1. Create a **Bézier Segment** and connect it to **Curve** at the top of **Curve Tube**. Set Radius to 0.14 and **Profile sides** to 12. Look at the round beam through Render and Output.
2. Add **SVG Path** and use **Load SVG** to import [this I-beam outline](profiles/beam.svg). Connect its Curve outlet to the jack beside **Profile sides**. Both inputs can now be edited independently. Change either Bézier handle to bend the beam, or open **Edit Profile** to change its web or flanges.
3. Insert **Set Curve Radius** on the route and try half a turn of Twist. Put a **Control** on Twist to vary the turn without moving the ends of the guide. Branch the resulting mesh to **Mesh to Points** for attachment sites, or add **Mesh Bevel** before the material to soften sharp edges.
4. Replace the section with an open **Bézier Segment** to make a channel. Try endpoints (−1, 0, 0) and (1, 0, 0), with handles (−1, 0.8, 0.27) and (1, 0.8, 0.27). X and Y span the moving cross section. Z advances a point along the route's tangent. Increase the side count for a smoother arch.

The section origin is the guide, even on asymmetric shapes. Radius multiplies the profile coordinates. A closed section on an open guide gets one polygon per end. An open section makes a sheet. A full loop shares its first and last ring. Trim the guide to animate the reveal. A trimmed section must stay continuous.

**Profile sides** gives the number of intervals, from 3 to 32. A directly connected SVG Path keeps each authored anchor when there are enough intervals. Extra intervals split long spans. A smaller budget samples the parameter range and can round off corners. Use a simple closed outline in XY for solid beams. Vessel checks this projection for crossings. It does not test whether the finished sweep intersects itself at tight bends.

## Five editable studies

[Open the illustrated gallery](../examples/modeling/README.md) for all eight scenes, including the [Armillary material study](materials.md) and [Overtime's animated rig](scene.md).

The graphs are original Vessel constructions. The [Blender demo collection](https://www.blender.org/download/demo-files/) supplied examples to inspect. I loaded just the node groups from the linked files with automatic script execution disabled in Blender 5.0.1. Group sizes below describe that import. I inspected sockets, links and defaults. I did not run or render the downloaded scenes. The tutorial connections below come from the authors' published explanations, descriptions or chapter lists. The numerical tests later in this guide use separate small graphs built and evaluated locally.

### Hawser · one guide, two levels of winding

Open [Hawser](../examples/modeling/Hawser.vessel) and reduce **Twist**. Watch the main plies separate visually from their finer strands. Then move either handle in depth. The end fittings follow the new tangents.

[BlenderDude's rope bridge chapters](https://www.youtube.com/watch?v=BXTB1VNqYV8) separate the guide ropes, profile thickness, boards and mounts. [Customizable Rope](https://www.youtube.com/watch?v=PJSMoIJ8oAI) is another useful reference for exposing a curve as the main control. Hawser explores the construction of the cable itself.

- Start with one spatial Bézier at resolution 384. Send it to three **Offset Curve** nodes. Use distance 0.07, phases 0°, 120° and 240°, and the same Turns input on each. A single Scene Time signal adds the same change of phase to all three.
- Give each ply a core tube of radius 0.03. For the smaller strands, take six offsets of 0.04 around that ply at 60° intervals, with −21 turns. Sweep a radius of 0.02 with nine sides. The opposite winding makes the two scales legible.
- Take two sites on the original guide for the sleeves and rings. Build each fitting around the local forward axis. Join before instancing so all parts keep their relative offsets.

A side vector carried from sample to sample keeps the plies together through an inflection where a curvature-derived normal could flip. The frame spreads residual roll along a closed loop. An offset that ends away from its start becomes open. Large distances on tight bends can still make strands intersect. There is no collision solver.

### Daisybank · ground, blades and a flower built from smaller copies

Open [Daisybank](../examples/modeling/Daisybank.vessel). Lower **Wind** to zero to inspect the stems. Raise **Relief** and watch the flowers follow the surface. Wire an audio envelope to the same Bend inputs as Wind for a responsive meadow.

Jesse Miettinen's [Ball in Grass](https://download.blender.org/demo/geometry-nodes/fields/ball-in-grass.blend) has 92 nodes and 94 links in `Grass_Movement`. It scatters on faces, varies scale, resamples and tapers a line, realizes copies, moves points and sweeps a four-sided section. Blender Studio's [Flower Scattering](https://download.blender.org/demo/geometry-nodes/fields/flower_scattering.blend) separates `Grass Scattering` (17 nodes) from `Flower System` (50). MiRA's [repeat-zone flower](https://download.blender.org/demo/geometry-nodes/repeat_zone_flower_by_MiRA.blend) builds a petal from a deformed grid and repeats it around a circle.

Daisybank uses a cheaper blade suitable for many copies. Displace a Grid, then branch it to two **Distribute Points on Faces** nodes. One tries 4,440 blade sites with 39% size variation and a full turn of roll variation. The other uses a lower budget, a maximum slope of 46° and minimum spacing of 0.139. The number of flowers that survive depends on the ground and mask.

Use **Set Curve Radius** on a short Bézier with Tip 1%, Power 1.9 and Twist 0.12 turns. Sweep a **Ribbon**. Bend in the local growth direction, sampling a traveling Wave at the placement. The root stays fixed and the tip moves. For a petal, feed **Spline Parameter** through **Float Curve** into Profile to widen the middle and narrow the ends. Repeat 11 petals around an Arc, add a second ring of 8 pollen elements, then join the flower and stem before scattering. This leaves both rings editable inside the bloom.

### Equinox · branch hierarchy and a seasonal canopy

Open [Equinox](../examples/modeling/Equinox.vessel) and set **Leaf size** to zero. The bare structure makes it easier to trace one twig back to the trunk. Restore Leaf size and scrub **Season**. A field changes the palette and how many fallen leaves appear below the crown. **Wind** affects the branches and leaf flutter.

Renzatic's [GeoTree development notes](https://blenderartists.org/t/geotree-procedural-trees-in-geometry-nodes/1301810/1089) describe organizing branches into levels with their own pivot choices. [Nino's plant tutorial](https://www.youtube.com/watch?v=a1g6NBxHf5A) breaks out sub-branch guides, alignment, variation and droop. In Simon Thommes and Blender Studio's [Tree, leaves and grass](https://download.blender.org/demo/geometry-nodes/fields/tree_leaves_moss_geo-nodes-demo.blend), the imported `Tree Leaves` group has 39 nodes and `Moss` has 59. The leaf group scatters from a surface and uses orientation and scale variation when choosing instances.

Equinox grows from the smallest part outward. Use a tapered, twisted Ribbon as a leaf. At each branch level, split the guide into two **Set Curve Radius** nodes. One tapers the visible tube to a fine point. The other varies the size of child instances more gently, so tip leaves stay visible. Apply **Curve to Points** to that second branch. Start partway along the stem, stagger copies with Step roll and join them with the visible stem.

The default hierarchy gives 11 leaves per shoot, 6 shoots per twig and 7 twigs per limb. Nine limbs plus one crown give **4,620 canopy leaves**. The trunk's 137.508° Step roll keeps successive limbs out of simple radial rows. Changing one small count near the trunk multiplies all the levels above it. The model shares geometry and draws intersections at branch junctions. It does not fuse the bark into a watertight trunk.

### Viaduct · assemblies with a wheelbase

Open [Viaduct](../examples/modeling/Viaduct.vessel). Turn on **Audio → System audio** or **Test bands**. In Express, Spectrum feeds Stretch between two transforms. The music changes the height of the body and the wheels stay on the rails. Try **Height** and **Sensitivity** separately.

The light rig includes a world, a directional light and three lanterns. Page through the controls to try **Lanterns**, **Mist** and **Bass**. [Cartoon Viaduct](stylization.md) reuses this geometry and rig for six finishes.

Choose **Edit** in Output. [Drag a handle in the picture](scene.md#redirect-the-train) to reshape the shared Bézier. To study the wheels, set **Speed** to zero, move a handle and compare the wheel contacts with Frame span set to 0 and 0.19. The rail and sleepers follow the same curve. **Banks** and **Forest** change the surrounding landscape independently.

[Point Cloud's railroad tutorial](https://www.youtube.com/watch?v=rGCOdBpyQGA) calls out the issue of curve tilt. For a rigid carriage there is a second problem. At a tight bend the tangent touches the path at the car's center while the wheels sit on the outside of the turn. Blender's [Sample Curve](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/curve/sample/sample_curve.html) provides the ingredients for a two-contact frame.

1. Lay the Bézier in XZ. The four XZ pairs are (−2, 0.12), (−0.45, −1.72), (0.57, 1.72) and (2, −0.12). Offset the rails by 0.05 at phases −90° and 90°. Sweep the rail heads and use **Solidify** on a Ribbon for the deck.
2. Place sleepers at Spacing 0.078. Put 11 piers at the endpoints and intermediate tenths of the path. Center 10 arch assemblies in the gaps with Offset 5%, Span 90% and Frame span 0.46. An arch of wedge-shaped stones and the masonry cutout repeat as one span.
3. Build one carriage with its long axis along Z. Use small grids and **Mesh to Points** for repeated windows, vents and wheel details. Join the parts. Put the assembly on 12 moving sites at Size 14% and Roll −90°.
4. Sample the path at arc distances `s − h/2` and `s + h/2`. Use their midpoint for the center and their difference for the forward direction. **Frame span** is `h`. The wheelbase in this model is about 0.217 display units. The path's 1.15 display scale makes 0.19 path units a close fit. A value of zero restores the tangent. Complete loops wrap at the seam. Open ends extend along the last tangent. Wrapped open trims keep each piece separate.

I sampled the cubic in double precision at 131,072 intervals and evaluated 201 car centers across 5–95% of its length. For each axle, I measured distance to its intended point on the track. The worst predicted error fell from 0.006189 to 0.000249 display units. That is a geometric estimate. A separate Metal readback checks the center and orientation against Blender at a tight part of the bend. Neither test simulates suspension, wheel contact forces or coupling.

### Headland · a coast, a modular building and a moving flock

Open [Headland](../examples/modeling/Headland.vessel). Change **Tower** and follow the lantern and windows. Change **Flight** to move the gulls independently of the wave on each wing. **Tide** raises the water and **Flowers** changes the planting budget.

Luke Tudor's [island construction notes](https://www.blendernation.com/2023/09/18/170738/) describe shaping a subdivided plane, extruding it, refining the coast and distributing assets. Blender Studio's [rock scattering example](https://studio.blender.org/training/geometry-nodes-from-scratch/example-simple-rock-scattering/) is useful for deciding where a scatter should stop. The [procedural buildings demo](https://download.blender.org/demo/geometry-nodes/blender-geometry-nodes_procedural-buildings.blend) separates window and roof points from the modules placed on them. Some of its legacy nodes import as undefined in 5.0.1, so only its group structure informs this recipe. [Easy Modular Buildings](https://www.youtube.com/watch?v=Aa-o46CjIpE) provides another example of reusing small building parts.

- Start with a 3 × 3 Grid. Subdivide one level with the limit surface on. Lay it flat, raise the region 0.36 along Y, bevel the rim and refine two more levels with Roundness 58%. Displace the denser mesh. Region extrusion of an open sheet leaves an open underside. Water conceals it here.
- Branch the **same displaced mesh** into the scatter nodes. Use the angle from +Y to keep flowers off cliff walls. Use a different slope range for rock columns. Seed, height, slope and minimum distance give different distributions on the same landform.
- Start the tower from a 16-sided Cylinder. Select the upward cap by height and extrude that face along Y with 32% Inset. **Mesh to Points** in Faces mode gives one center on the cap. A slope limit of 18° keeps the lantern there. A second branch picks the tapered wall faces between 53° and 89°. A Wave on Index selects periodic windows.
- Make one bird with a pair of **Bend** nodes for the wings. Feed them a sine wave with Scene Time and Index so the birds flap out of phase. Place four copies along a second guide. Elsewhere, use Upright for vertical fence posts and Z track where stones should follow the path's incline.

## What carries over from Geometry Nodes

Blender evaluates a field where a consumer needs it. Vessel uses a smaller set of domains and named sockets. Wire a scalar signal to change the whole operation, for example to change how far the tower grows. Wire a field to vary it over the domain, for example to choose which faces can grow. The same field can produce a different pattern on vertices, faces or point sites because its index and position change.

| Blender reference | Decision in Vessel |
| --- | --- |
| [Bézier Segment](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/curve/primitives/bezier_segment.html) and [its control storage](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_curve_primitive_bezier_segment.cc#L62-L96) | The manual's introduction says 2D. Its Position mode, the three-component inputs and the measured nonzero Z positions all support a spatial curve. Use absolute controls on all three axes. |
| [Curve to Points](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/curve/operations/curve_to_points.html), [rotation construction](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_curve_to_points.cc#L78-L88) and [Align Rotation to Vector](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/utilities/rotation/align_rotation_to_vector.html) | Carry an orthogonal frame per site. A tangent alone leaves roll undefined. Vessel's default Z follows the tangent. The side axis comes from its transported frame and can differ from Blender's normal. |
| [Spline Parameter](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/curve/read/spline_parameter.html), [Set Curve Radius](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/curve/write/set_curve_radius.html), [Set Curve Tilt](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/curve/write/set_curve_tilt.html) | Use measured distance over the profile, with Roll and Twist on Set Curve Radius. Radius affects tubes, ribbon width and instance size. Profile before Trim. Away from a curve, Spline Parameter falls back to normalized site index. |
| [Curve to Mesh](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/curve/operations/curve_to_mesh.html) and [profile handling](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_curve_to_mesh.cc#L120-L149) | Sweep a circular tube, ribbon, solid strip or a second curve. Blender's [profile transform](https://github.com/blender/blender/blob/v5.0.1/source/blender/blenkernel/intern/curve_to_mesh_convert.cc#L182-L229) carries all three coordinates into the local frame. Vessel also lets a radius field on the section scale those coordinates. It handles one profile at a time and has no general named attributes or face sets. |
| [Instance on Points](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/instances/instance_on_points.html), [instance references](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_instance_on_points.cc#L46-L110) and [Join Geometry](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/geometry/join_geometry.html) | Share prototypes and keep nested transforms. Join combines separate branches. It neither welds coincident points nor computes a Boolean union. Instancing a Join repeats the whole assembly. |
| [Mesh to Points](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/mesh/operations/mesh_to_points.html) and [domain evaluation](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_mesh_to_points.cc#L147-L197) | Choose a vertex, an edge midpoint or the arithmetic mean of a polygon's vertices. Selection must exceed 0.5. In Z normal mode local X follows the edge or a face's first edge. Mesh to Points on a cube gives 6 face sites. Distribute Points on Faces in Centers mode gives 12 triangle sites. |
| [Distribute Points on Faces](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/point/distribute_points_on_faces.html) and [random sampling](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_distribute_points_on_faces.cc#L126-L151) | Blender's Random mode converts density and triangle area into a probabilistically rounded point count per triangle. Vessel uses a fixed upper budget, an area scan over triangles, seeded barycentric samples, then a probability mask. The same seed does not predict Blender's exact sites. |
| [Extrude Mesh](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/mesh/operations/extrude_mesh.html) and [individual face generation](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_extrude_mesh.cc#L1208-L1264) | Height multiplies the Offset field at each face center. Use Individual for panels with their own side walls and Inset. Region moves shared points together and adds walls only at the selected boundary. |
| [Subdivision Surface](https://docs.blender.org/manual/en/5.0/modeling/geometry_nodes/mesh/operations/subdivision_surface.html) and [subdivision settings](https://github.com/blender/blender/blob/v5.0.1/source/blender/nodes/geometry/nodes/node_geo_subdivision_surface.cc#L178-L230) | Each old corner produces a quad. Roundness interpolates between simple splits and Catmull–Clark. Limit moves refined points toward the limiting surface. Shading changes normals independently of positions. |
| [Bevel modifier](https://docs.blender.org/manual/en/5.0/modeling/modifiers/generate/bevel.html) and [Blender 5.2 Mesh Bevel source](https://github.com/blender/blender/blob/v5.2.0/source/blender/nodes/geometry/nodes/node_geo_mesh_bevel.cc#L90-L135) | Weight is sampled at shared edge midpoints. Angle skips shallow bends. Width sets the inset in the adjacent faces. Use 1 segment for a chamfer and more for round strips. Open boundaries stay open. Custom profiles, asymmetric offsets and arbitrary miter modes are unsupported. |

### When the result surprises you

- **Seeds move on changing terrain.** Area weights the displaced triangles. Switch to Attached for a deforming surface whose triangle order stays fixed. On a joined surface, child transforms and edits form the combined mesh first. Attached then ignores deformation applied to the Join for its weighting. Rebuilding the topology can change site identities.
- **Fewer flowers appear than Count.** Slope is measured from +Y in the source space. Density, slope and visibility can reject candidates. Minimum distance thins the survivors using a spatial hash. Area and Attached favor earlier samples. For regular rows and rings a bit-reversed ordering and a second round avoid a cascade of adjacent rejections. This conservative filter may leave gaps and does not attempt Blender's Poisson disk distribution.
- **A trim separates into two objects.** Crossing the end of an open guide splits it into independently capped pieces. A full, closed curve needs no cap. Feather or zero radius can collapse a section to a tip. A pinched profile creates separate fans to avoid an edge shared by four faces.
- **A half turn leaves an open seam.** A thin single-sided strip cannot join opposite sides with consistent winding. Add Solidify after Ribbon on a full Arc to connect the opposite skins. For a profiled or trimmed closed curve, the sweep rounds the twist to whole turns for seam continuity.
- **A bend folds back on itself.** Bend is curvature in degrees per local unit. A 90° bend gives one unit of neutral line a quarter turn. Keep the root at coordinate zero and the cross-section within the bend radius. Sample the field per placement for a stiff blade or per local vertex for shape modulation. Use a negative Weight to reverse direction.
- **A surface edit changes a pattern.** Model in local space, then set materials. The edit consumes raw geometry, including upstream transforms, into one polygon mesh. A surface query on a Join in Display space samples each child with its own display scale and transforms. Material wrappers can stay in the latter graph. Already-instanced branches cannot be turned back into polygon inputs.

## Reproduce the checks

The local reference used [Blender 5.0.1, build a3db93c5b259](https://github.com/blender/blender/tree/a3db93c5b2595a79f65f304114c23aeef8c2139f) through its arm64 Python module. I constructed new node trees, evaluated the dependency graph and counted the result after triangulation. For instance counts I temporarily used Realize Instances in Blender. The bevel case used the **modifier** in 5.0.1. The newer Mesh Bevel implementation linked above was a source reference only. No Blender code, downloaded geometry or materials are bundled here.

For the nine-site graph, set Blender's Bézier Segment to Position mode with the four XYZ triples above and resolution 512. Connect Curve to Points in Count mode. Instance a 0.1-long local +Z line, wiring Rotation to Rotation. Realize the lines and use Curve to Mesh without a profile to read edge endpoints. The first center is (−1, −0.35, 0) and its unit direction is approximately (0.376474, 0.815693, 0.439219). Site three, counting from one, lies near (−0.598534, 0.105160, 0.202067). In [the placement tests](../model_instances_tests.blood) the Metal centers include Vessel's 1.15 curve display scale. The nine centers and Z directions agree within 0.0001 display units and 0.001 in vector length respectively.

The [source space tests](../source_space_tests.blood) compare the nine Metal placements in a nested assembly with the centers of the eight-sided tube rings. They also check both mesh samplers on a cube and an Ico Sphere, separately and joined. The cube’s direct display scale is 1.15, the sphere’s is 0.78 and both are 1 in Local space.

For Viaduct, use resolution 2,048 and two Sample Curve nodes in Length mode. At 79.25% of the measured 4.59327022 path length, sample 0.095 on either side. Blender returned (1.149669, 0, 0.438138) and (1.335910, 0, 0.402676). The GPU test compares the midpoint after display scaling and the unit chord direction to within 0.0001 each. The direction test compares unit vectors, so it catches a reversed axis.

### Polygon checks

The table gives reference counts verified by the [mesh topology](../mesh_topology_tests.blood) and [sweep](../sweep_cages_tests.blood) tests. The tube counts describe editable cages. The direct circular tube draw uses a center fan at each cap and can submit more triangles. A custom profile draws the cage itself. See the [profile tests](../profile_curve_tests.blood) for the six line and loop cases and the imported beam.

| Input and operation | Vertices | Edges | Faces | Triangles |
| --- | ---: | ---: | ---: | ---: |
| 32-segment circle, 8-sided circular profile | 256 | 512 | 256 | 512 |
| 512-segment open Bézier, 8 sides, filled caps | 4,104 | 8,200 | 4,098 | 8,204 |
| 32-segment open guide, 8-segment open arch | 297 | 552 | 256 | 512 |
| 32-segment loop, same open arch | 288 | 544 | 256 | 512 |
| 32-segment open guide, hexagon with caps | 198 | 390 | 194 | 392 |
| 32-segment loop, same hexagon | 192 | 384 | 192 | 384 |
| 32-segment open guide, five-point star with caps | 330 | 650 | 322 | 656 |
| 32-segment loop, same star | 320 | 640 | 320 | 640 |
| Unit cube, subdivision level 1 | 26 | 48 | 24 | 48 |
| Unit cube, subdivision level 2 | 98 | 192 | 96 | 192 |
| Unit cube, bevel width 0.1, 1 segment | 24 | 48 | 26 | 44 |
| Same bevel, 3 segments | 96 | 192 | 98 | 188 |
| Same bevel, 8 segments | 488 | 972 | 486 | 972 |
| Grid of 4 × 3 vertices, raise every face 0.2 individually | 36 | 65 | 30 | 60 |
| Same grid, raise as one region | 22 | 37 | 16 | 32 |
| Unit cube, all faces extruded individually by 0.2 | 32 | 60 | 30 | 60 |
| Same cube, all faces extruded as one region | 8 | 12 | 6 | 12 |

Counts alone can hide geometry errors. With Limit off, each coordinate of a unit cube's original positive corner moves to 0.277778 after one subdivision. With Limit on, it reaches 0.25. The bevel tests also check winding, shared edges and distance to the inner box. The Metal sweep test compares sampled control vertices with the actual draw shader on analytical curves, SVG, trimmed spatial curves and solid strips. It caught an endpoint discrepancy caused by estimating a spline tangent from adjacent samples. The evaluator now differentiates the cubic.

For the profile tests in Blender 5.0.1 I swept the arch from the beam recipe, a six-point circle of radius 0.76, and a five-point star with inner and outer radii 0.35 and 1. The routes were a straight unit Bézier along Z and a circle of radius 0.76. I set Scale to 0.12 and enabled Fill Caps. At the arch midpoint I measured 0.072 across the guide and 0.0243 along it. The matching Vessel test checks every sample in the first ring within 0.000002 local units. The comparison uses radial distance because the initial roll can differ.

A fan from the first corner can cover a notch in a star or I-beam. For planar faces up to 128 corners, Vessel uses [ear clipping](https://www.geometrictools.com/Documentation/TriangulationByEarClipping.pdf) if the fan would reverse a triangle or give it zero area. The [triangulation tests](../mesh_triangulation_tests.blood) check both windings and keep a folded quad's original diagonal. A nonplanar face or one with no safe ear retains the original fan.

### Placement checks

- **Sharing.** Join two cubes, place that pair at nine curve sites, then repeat on an eight-point circle. Blender produced 144 cubes, 1,152 vertices and 1,728 triangles on realization. Vessel submits two draws of 72 instances. Each leaf addresses the same 9 + 8 sites. Drawing still costs the product of the counts.
- **Stability.** Blender's Random distribution on a unit 4 × 3 Grid at seed 3 yielded 65 sites at density 64 and retained those 65 among 127 sites at density 128. [Vessel's surface tests](../face_sites_tests.blood) grow a separate seeded budget from 1,024 to 1,536, check the existing prefix and verify that the positions follow the triangles of a deformed 17 × 13 Grid.
- **Domains.** Blender Mesh to Points on a cube yields 8 vertices, 12 edges or 6 faces. [The domain tests](../mesh_sites_tests.blood) also verify outward normals. [The joined surface tests](../joined_surfaces_tests.blood) compare each object alone and in a Join, then scatter 4,096 points over two transformed grids with a 3 to 1 area ratio.
- **Spacing.** A naive lowest-index rule on a regular row can remove every point after the first. [The spacing tests](../mesh_spacing_tests.blood) check both distance and survivor counts. A ring of 16 keeps 8 and a 16 × 16 grid keeps 128 at the tested radii.

## Cost and practical limits

Start at the outermost count or the most repeated prototype when simplifying a slow graph. Reusing a prototype saves memory. It still has to be transformed, shaded and potentially drawn into the shadow map for every copy. Turning a narrow ribbon into a many-sided tube is particularly expensive in a meadow.

- A Bézier has 4–512 draw segments. The moving frame uses 257 samples with cubic Hermite interpolation. The spatial arc-length lookup uses 1,024 intervals. The draw resolution and placement count are independent. Up to 8 curve profile operations can precede a trim.
- Curve to Points allows 4,096 sites. Surface queries support 65,536 candidate points and the area scan supports 65,536 input triangles. The counters describe sites before masking. A joined prototype adds one copy per leaf mesh to the scene count.
- A polygon edit accepts up to 131,072 shared points and 262,144 corners. The input graph budget is 64 nodes, including joined branches. Each field has a 32-instruction budget. A mesh supports 16 deformation stages. Five subdivision levels or eight bevel segments may hit the mesh limit well before reaching those settings.
- A scene can traverse 256 branches and submit 64 draws, with up to 8 instance levels, 12 million submitted vertex or index entries and a 64 MiB tracking budget. The CPU keeps a separate bounded 32 MiB cache for packed mesh data. An over-budget graph reports a warning. Reduce the busiest count or one level of subdivision.
- Direct paths, circular tubes, ribbons and shading remain GPU work. Custom sections, topology edits, curve frame construction and polygon-domain point frames run in Blood on the CPU. Static mesh inputs can reuse an indexed upload. Driving a topology control from Scene Time can make it rebuild every frame. Prefer moving the finished mesh or modulating a downstream field when that gives the intended result.

### Local optimization experiments

These are paired diagnostic runs on an Apple M4 with Blood 0.0.26, using Vessel's Metal benchmark at 1,728 × 1,080. Each run used 20 warm-up frames followed by 180 measured frames over eight seconds of scene time, external inputs off. Each number is the mean of two run medians, with build order A, B, B, A. The fixtures below were development variants. The results describe GPU work on that machine. They exclude graph editing, CPU evaluation and display presentation.

| Change tested | Workload | Before | After |
| --- | --- | ---: | ---: |
| Share equivalent sweep vertices through indices | 14,000 blade candidates, animated meadow draft | 25.46 ms | 17.91 ms |
| Same indexing change | Three-ply cable | 9.67 ms | 9.92 ms |
| Reuse unchanged placement buffers | 128 × 128 grid vertices, distance 0.00987 | 6.31 ms | 4.56 ms |
| Same placement reuse | 65,536 area candidates, distance 0.012 | 5.06 ms | 3.91 ms |
| Index dense grids in eight-column strips | 257 × 257 displaced terrain | 6.42 ms | 4.68 ms |
| Same grid change | 513 × 513 displaced terrain | 18.25 ms | 10.47 ms |

The index change helped the repeated blades. The rope has little repeated geometry and showed no clear benefit. The placement cache keys evaluated inputs and the packed source mesh. It bypasses time-dependent field programs, live history, active smoothing and direct swept surfaces. A separate experiment computed each short sweep once per frame before instancing. The output matched at two sample times across five examples and one meadow draft, but the denser meadow slowed from 18.68 to 19.62 ms. That change was discarded.

For the terrain check, subdivide a 65 × 65 Grid by two or three levels. Displace on Z twice. Drive the first displacement (18%) with Fractal Noise at Frequency 4.2, five octaves and a Scene Time input at 51%. Drive the second (4%) with Noise Texture at Frequency 1.9 and Seed 31. Render with shadows. A row-by-row index stream did poorly on smaller grids, so the shipped version processes narrow strips, skips small grids and reuses the uploaded buffer while the dimensions stay fixed. The [index tests](../sweep_indices_tests.blood) verify corner identities, triangle winding, buffer reuse and 16-bit Metal samples. The time to evaluate the graph and construct the plan for the larger grid stayed near 0.01 ms after warm-up in a separate instrumented build. This measurement excludes command encoding and the initial buffer upload.

For the earlier field and instance experiments, read [Geometry Nodes research](geometry-nodes-research.md). The [MCP guide](mcp.md) covers catalog lookup, edits, diagnostics and rendering at a requested time. To run these checks from the repository root with the toolchain pinned in [package.blood](../package.blood), use the following commands on a Mac with Metal available.

```sh
blood test
blood check
blood lint
blood build -o vessel
./vessel benchmark --json examples/modeling/Viaduct.vessel
```
