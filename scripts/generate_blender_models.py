"""
Generate realistic PBR 3D models (.glb) for the Intruct rainbow world using Blender.
Run: blender --background --python scripts/generate_blender_models.py
"""

import math
import os
import random
import bpy
import bmesh
from mathutils import Vector, Matrix, noise

OUTPUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "models")
)
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_material(
    name,
    color,
    roughness=0.55,
    metallic=0.0,
    emission=None,
    emission_strength=0.0,
    coat=0.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Clearcoat" in bsdf.inputs:
        bsdf.inputs["Clearcoat"].default_value = coat
    if emission is not None and "Emission" in bsdf.inputs:
        bsdf.inputs["Emission"].default_value = (*emission, 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def set_smooth(obj):
    if obj.type != "MESH":
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True


def export_glb(filename):
    path = os.path.join(OUTPUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_materials="EXPORT",
        export_yup=True,
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"[blender] exported {filename} ({size_kb:.1f} KB)")


# ---------------------------------------------------------------------------
# 1. Floating Sky Island (sculpted craggy cliff + lush meadow cap + boulders)
# ---------------------------------------------------------------------------
def build_floating_island():
    clear_scene()
    rock_mat = make_pbr_material("CliffRock", (0.34, 0.31, 0.29), roughness=0.88)
    moss_mat = make_pbr_material("MeadowGrass", (0.20, 0.46, 0.21), roughness=0.78)
    boulder_mat = make_pbr_material("WarmStone", (0.44, 0.40, 0.36), roughness=0.85)

    # Rocky tapered underside
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=2.6, location=(0, 0, 0))
    cliff = bpy.context.active_object
    cliff.name = "IslandCliff"
    bm = bmesh.new()
    bm.from_mesh(cliff.data)
    for v in bm.verts:
        p = v.co
        if p.z > 0.15:
            # Flatten top plateau slightly
            p.z = 0.15 + (p.z - 0.15) * 0.18
        else:
            # Taper into a craggy floating spire
            t = max(0.0, -p.z / 2.6)
            taper = max(0.14, 1.0 - (t ** 1.15) * 0.84)
            p.x *= taper
            p.y *= taper
            p.z *= 1.45
        n = noise.noise(Vector((p.x * 0.65, p.y * 0.65, p.z * 0.65)))
        n2 = noise.noise(Vector((p.x * 1.4 + 4.1, p.y * 1.4, p.z * 1.4)))
        disp = 1.0 + n * 0.22 + n2 * 0.08
        p.x *= disp
        p.y *= disp
        if p.z < 0.1:
            p.z *= 1.0 + n * 0.15
    bm.to_mesh(cliff.data)
    bm.free()
    cliff.data.materials.append(rock_mat)
    set_smooth(cliff)

    # Lush grassy meadow cap
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=2.48, location=(0, 0, 0.22))
    cap = bpy.context.active_object
    cap.name = "IslandMeadow"
    bm = bmesh.new()
    bm.from_mesh(cap.data)
    for v in bm.verts:
        p = v.co
        if p.z < 0:
            p.z *= 0.16
        else:
            p.z *= 0.34
        n = noise.noise(Vector((p.x * 0.7 + 1.7, p.y * 0.7 - 2.3, 0.5)))
        p.z += n * 0.22
        p.x *= 1.0 + n * 0.08
        p.y *= 1.0 + n * 0.08
    bm.to_mesh(cap.data)
    bm.free()
    cap.data.materials.append(moss_mat)
    set_smooth(cap)

    # Scattered realistic rim boulders
    rng = random.Random(42)
    for i in range(6):
        angle = (i / 6.0) * math.tau + rng.uniform(-0.25, 0.25)
        dist = rng.uniform(1.15, 1.85)
        rad = rng.uniform(0.24, 0.44)
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=2,
            radius=rad,
            location=(math.cos(angle) * dist, math.sin(angle) * dist, 0.42),
        )
        b = bpy.context.active_object
        b.scale = (
            rng.uniform(0.85, 1.35),
            rng.uniform(0.85, 1.3),
            rng.uniform(0.55, 0.85),
        )
        b.rotation_euler = (
            rng.uniform(-0.3, 0.3),
            rng.uniform(-0.3, 0.3),
            rng.uniform(0, math.tau),
        )
        bm = bmesh.new()
        bm.from_mesh(b.data)
        for v in bm.verts:
            v.co *= 1.0 + noise.noise(v.co * 3.0 + Vector((i, 0, 0))) * 0.2
        bm.to_mesh(b.data)
        bm.free()
        b.data.materials.append(boulder_mat)
        set_smooth(b)

    export_glb("floating_island.glb")


# ---------------------------------------------------------------------------
# 2. Realistic Blossom Tree (gnarled trunk + branches + layered sakura canopy)
# ---------------------------------------------------------------------------
def build_blossom_tree():
    clear_scene()
    bark_mat = make_pbr_material("TreeBark", (0.24, 0.17, 0.12), roughness=0.92)
    blossom_mats = [
        make_pbr_material("BlossomPink", (0.96, 0.64, 0.74), roughness=0.68),
        make_pbr_material("BlossomCream", (0.99, 0.85, 0.89), roughness=0.65),
        make_pbr_material("BlossomCoral", (0.92, 0.48, 0.62), roughness=0.70),
    ]

    # Organic tapered curved trunk
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=12, radius=0.22, depth=2.3, location=(0, 0, 1.15)
    )
    trunk = bpy.context.active_object
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.subdivide(number_cuts=5)
    bpy.ops.object.mode_set(mode="OBJECT")
    bm = bmesh.new()
    bm.from_mesh(trunk.data)
    for v in bm.verts:
        t = (v.co.z + 1.15) / 2.3  # 0 at bottom, 1 at top
        radius_scale = 1.35 * (1.0 - t * 0.58)
        v.co.x = v.co.x * radius_scale + math.sin(t * 2.4) * 0.16
        v.co.y = v.co.y * radius_scale + math.cos(t * 1.9) * 0.08
    bm.to_mesh(trunk.data)
    bm.free()
    trunk.data.materials.append(bark_mat)
    set_smooth(trunk)

    # 4 spreading main branches
    branch_specs = [
        (0.45, 0.20, 2.05, 0.52, 0.35, 0.2, 1.05),
        (-0.42, 0.25, 2.10, -0.48, 0.40, 2.3, 1.00),
        (0.10, -0.45, 2.00, 0.35, -0.55, 4.1, 0.95),
        (-0.15, 0.05, 2.35, 0.12, 0.14, 1.1, 0.80),
    ]
    for bx, by, bz, rx, ry, rz, length in branch_specs:
        bpy.ops.mesh.primitive_cone_add(
            vertices=8,
            radius1=0.11,
            radius2=0.035,
            depth=length,
            location=(bx, by, bz),
            rotation=(rx, ry, rz),
        )
        br = bpy.context.active_object
        br.data.materials.append(bark_mat)
        set_smooth(br)

    # Layered organic blossom foliage clusters
    canopy_clusters = [
        (0.0, 0.0, 2.95, 1.05, 0),
        (0.82, 0.32, 2.55, 0.82, 1),
        (-0.80, 0.36, 2.60, 0.84, 0),
        (0.24, -0.78, 2.48, 0.78, 2),
        (-0.45, -0.55, 2.72, 0.74, 1),
        (0.55, -0.35, 2.92, 0.72, 0),
        (-0.22, 0.65, 2.90, 0.70, 2),
        (0.05, 0.10, 3.45, 0.68, 1),
    ]
    for idx, (cx, cy, cz, rad, m_idx) in enumerate(canopy_clusters):
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=2, radius=rad, location=(cx, cy, cz)
        )
        puff = bpy.context.active_object
        bm = bmesh.new()
        bm.from_mesh(puff.data)
        for v in bm.verts:
            n = noise.noise(v.co * 1.9 + Vector((idx * 2.1, idx, 0.5)))
            v.co.x *= 1.08 + n * 0.22
            v.co.y *= 1.08 + n * 0.22
            v.co.z *= 0.72 + n * 0.18
        bm.to_mesh(puff.data)
        bm.free()
        puff.data.materials.append(blossom_mats[m_idx])
        set_smooth(puff)

    export_glb("blossom_tree.glb")


# ---------------------------------------------------------------------------
# 3. Realistic Alpine Pine Tree (bark trunk + 5 organic irregular bough tiers)
# ---------------------------------------------------------------------------
def build_pine_tree():
    clear_scene()
    bark_mat = make_pbr_material("PineBark", (0.22, 0.15, 0.10), roughness=0.92)
    needle_mats = [
        make_pbr_material("PineDark", (0.09, 0.28, 0.15), roughness=0.76),
        make_pbr_material("PineMid", (0.13, 0.36, 0.18), roughness=0.74),
        make_pbr_material("PineBright", (0.17, 0.42, 0.21), roughness=0.72),
    ]

    bpy.ops.mesh.primitive_cone_add(
        vertices=10, radius1=0.22, radius2=0.05, depth=3.6, location=(0, 0, 1.8)
    )
    trunk = bpy.context.active_object
    trunk.data.materials.append(bark_mat)
    set_smooth(trunk)

    tiers = [
        (1.15, 1.38, 1.35, 0),
        (1.85, 1.15, 1.25, 1),
        (2.48, 0.92, 1.15, 0),
        (3.05, 0.68, 1.00, 1),
        (3.55, 0.44, 0.85, 2),
    ]
    for idx, (z, r, h, m_idx) in enumerate(tiers):
        bpy.ops.mesh.primitive_cone_add(
            vertices=14, radius1=r, radius2=0.04, depth=h, location=(0, 0, z)
        )
        tier = bpy.context.active_object
        bm = bmesh.new()
        bm.from_mesh(tier.data)
        for v in bm.verts:
            if v.co.z < 0:
                ang = math.atan2(v.co.y, v.co.x)
                scallop = 1.0 + 0.16 * math.sin(ang * 7.0 + idx * 1.4)
                n = noise.noise(Vector((v.co.x * 1.5, v.co.y * 1.5, idx)))
                v.co.x *= scallop + n * 0.12
                v.co.y *= scallop + n * 0.12
                v.co.z += n * 0.14
        bm.to_mesh(tier.data)
        bm.free()
        tier.data.materials.append(needle_mats[m_idx])
        set_smooth(tier)

    export_glb("pine_tree.glb")


# ---------------------------------------------------------------------------
# 4. Realistic Rainbow Hot-Air Balloon (ribbed silk panels + wicker basket)
# ---------------------------------------------------------------------------
def build_hot_air_balloon():
    clear_scene()
    rainbow_colors = [
        (0.95, 0.24, 0.30),  # Ruby red
        (0.98, 0.56, 0.16),  # Sunset orange
        (0.99, 0.84, 0.18),  # Warm gold
        (0.22, 0.80, 0.46),  # Emerald
        (0.18, 0.68, 0.94),  # Sky azure
        (0.56, 0.34, 0.94),  # Royal violet
    ]
    silk_mats = [
        make_pbr_material(f"BalloonSilk_{i}", col, roughness=0.42, coat=0.25)
        for i, col in enumerate(rainbow_colors)
    ]
    wicker_mat = make_pbr_material("WickerBasket", (0.48, 0.32, 0.16), roughness=0.88)
    brass_mat = make_pbr_material(
        "BurnerBrass",
        (0.85, 0.68, 0.28),
        roughness=0.28,
        metallic=0.85,
        emission=(1.0, 0.65, 0.25),
        emission_strength=1.4,
    )
    rope_mat = make_pbr_material("Rope", (0.58, 0.50, 0.38), roughness=0.9)

    # Ribbed teardrop envelope with 12 gores (2 per rainbow color)
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=24, ring_count=16, radius=1.85, location=(0, 0, 2.75)
    )
    env = bpy.context.active_object
    env.name = "BalloonEnvelope"
    for m in silk_mats:
        env.data.materials.append(m)

    bm = bmesh.new()
    bm.from_mesh(env.data)
    for v in bm.verts:
        # Normalize height -1..1
        nh = v.co.z / 1.85
        ang = math.atan2(v.co.y, v.co.x)
        # Subtle ribbed gore puffing
        rib = 1.0 + 0.035 * abs(math.sin(ang * 6.0))
        if nh < 0:
            # Teardrop taper toward throat
            t = -nh
            taper = max(0.24, 1.0 - (t ** 1.35) * 0.78)
            v.co.x *= taper * rib
            v.co.y *= taper * rib
            v.co.z *= 1.38
        else:
            v.co.x *= rib
            v.co.y *= rib
            v.co.z *= 1.05
    # Assign rainbow silk materials by gore angle
    for face in bm.faces:
        c = face.calc_center_median()
        ang = (math.atan2(c.y, c.x) + math.pi) / math.tau
        gore = int(ang * 12) % len(silk_mats)
        face.material_index = gore
    bm.to_mesh(env.data)
    bm.free()
    set_smooth(env)

    # Glowing brass burner ring
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.32, minor_radius=0.055, location=(0, 0, 0.42)
    )
    burner = bpy.context.active_object
    burner.data.materials.append(brass_mat)
    set_smooth(burner)

    # Wicker passenger basket
    bpy.ops.mesh.primitive_cube_add(size=0.72, location=(0, 0, -0.38))
    basket = bpy.context.active_object
    basket.scale = (1.0, 1.0, 0.92)
    bpy.ops.object.modifier_add(type="BEVEL")
    basket.modifiers["Bevel"].width = 0.06
    basket.modifiers["Bevel"].segments = 2
    basket.data.materials.append(wicker_mat)
    set_smooth(basket)

    # 4 suspension ropes
    for sx in (-0.28, 0.28):
        for sy in (-0.28, 0.28):
            bpy.ops.mesh.primitive_cylinder_add(
                vertices=6,
                radius=0.018,
                depth=0.92,
                location=(sx, sy, 0.22),
            )
            rope = bpy.context.active_object
            rope.data.materials.append(rope_mat)

    export_glb("hot_air_balloon.glb")


# ---------------------------------------------------------------------------
# 5. Ornate White-Marble & Brushed-Gold Scenic Arch (station gate)
# ---------------------------------------------------------------------------
def build_marble_arch():
    clear_scene()
    marble_mat = make_pbr_material(
        "CarraraMarble", (0.94, 0.93, 0.91), roughness=0.28, coat=0.35
    )
    gold_mat = make_pbr_material(
        "BrushedGold", (0.92, 0.74, 0.32), roughness=0.24, metallic=0.92
    )
    prism_mat = make_pbr_material(
        "PrismKeystone",
        (0.96, 0.85, 1.0),
        roughness=0.08,
        metallic=0.15,
        emission=(0.95, 0.72, 1.0),
        emission_strength=1.2,
        coat=0.9,
    )

    span = 6.4
    pillar_h = 5.4

    # Left & Right pedestals + fluted columns + capitals
    for side in (-1, 1):
        x = side * span
        # Stepped base plinth
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, 0, 0.35))
        base = bpy.context.active_object
        base.scale = (1.55, 1.55, 0.7)
        base.data.materials.append(marble_mat)

        # Gold base trim
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20, radius=0.62, depth=0.22, location=(x, 0, 0.82)
        )
        trim = bpy.context.active_object
        trim.data.materials.append(gold_mat)
        set_smooth(trim)

        # Fluted column shaft
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=0.48, depth=pillar_h, location=(x, 0, 0.9 + pillar_h / 2)
        )
        col = bpy.context.active_object
        bm = bmesh.new()
        bm.from_mesh(col.data)
        for v in bm.verts:
            ang = math.atan2(v.co.y, v.co.x)
            flute = 1.0 - 0.055 * (0.5 + 0.5 * math.cos(ang * 12.0))
            v.co.x *= flute
            v.co.y *= flute
        bm.to_mesh(col.data)
        bm.free()
        col.data.materials.append(marble_mat)
        set_smooth(col)

        # Gold capital ring
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20, radius=0.64, depth=0.26, location=(x, 0, 0.9 + pillar_h + 0.12)
        )
        cap_gold = bpy.context.active_object
        cap_gold.data.materials.append(gold_mat)
        set_smooth(cap_gold)

    # Semicircular marble arch ring + gold inner trim built from segments
    arch_center_z = 0.9 + pillar_h + 0.25
    segments = 24
    for i in range(segments):
        a0 = (i / segments) * math.pi
        a1 = ((i + 1) / segments) * math.pi
        am = (a0 + a1) * 0.5
        seg_len = (math.pi / segments) * span * 1.06

        # Marble voussoir block
        mx = math.cos(am) * span
        mz = arch_center_z + math.sin(am) * span
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(mx, 0, mz))
        voussoir = bpy.context.active_object
        voussoir.scale = (0.72, 0.76, seg_len)
        voussoir.rotation_euler = (0, am, 0)
        voussoir.data.materials.append(marble_mat)

        # Inner gold trim ring
        gx = math.cos(am) * (span - 0.42)
        gz = arch_center_z + math.sin(am) * (span - 0.42)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(gx, 0, gz))
        gseg = bpy.context.active_object
        gseg.scale = (0.14, 0.84, seg_len * 0.96)
        gseg.rotation_euler = (0, am, 0)
        gseg.data.materials.append(gold_mat)

    # Prismatic crystal keystone at the crown
    bpy.ops.mesh.primitive_ico_sphere_add(
        subdivisions=1, radius=0.68, location=(0, 0, arch_center_z + span + 0.12)
    )
    keystone = bpy.context.active_object
    keystone.scale = (0.85, 0.65, 1.35)
    keystone.data.materials.append(prism_mat)

    export_glb("marble_arch.glb")


# ---------------------------------------------------------------------------
# 6. Realistic Sculpted Cumulus Cloud
# ---------------------------------------------------------------------------
def build_fluffy_cloud():
    clear_scene()
    cloud_mat = make_pbr_material(
        "CumulusCloud",
        (0.99, 0.97, 0.98),
        roughness=0.92,
        emission=(0.98, 0.94, 1.0),
        emission_strength=0.14,
    )

    puffs = [
        (0.0, 0.0, 0.35, 1.45),
        (-1.35, 0.18, 0.05, 1.12),
        (1.38, -0.15, 0.10, 1.18),
        (-0.62, -0.58, 0.15, 0.98),
        (0.68, 0.55, 0.22, 1.02),
        (-2.20, -0.10, -0.18, 0.78),
        (2.25, 0.12, -0.15, 0.82),
    ]
    for idx, (px, py, pz, r) in enumerate(puffs):
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=2, radius=r, location=(px, py, pz)
        )
        puff = bpy.context.active_object
        bm = bmesh.new()
        bm.from_mesh(puff.data)
        for v in bm.verts:
            n = noise.noise(v.co * 1.15 + Vector((idx * 1.7, 0.3, idx)))
            v.co.x *= 1.15 + n * 0.16
            v.co.y *= 1.05 + n * 0.16
            if v.co.z < 0:
                v.co.z *= 0.45
            else:
                v.co.z *= 0.88 + n * 0.14
        bm.to_mesh(puff.data)
        bm.free()
        puff.data.materials.append(cloud_mat)
        set_smooth(puff)

    export_glb("fluffy_cloud.glb")


# ---------------------------------------------------------------------------
# 7. Lush Garden Flower Bed (stone border + foliage mounds + colorful blooms)
# ---------------------------------------------------------------------------
def build_flower_bed():
    clear_scene()
    stone_mat = make_pbr_material("GardenStone", (0.76, 0.72, 0.66), roughness=0.82)
    soil_mat = make_pbr_material("GardenSoil", (0.20, 0.14, 0.10), roughness=0.95)
    leaf_mats = [
        make_pbr_material("GardenLeafDark", (0.12, 0.36, 0.15), roughness=0.72),
        make_pbr_material("GardenLeafBright", (0.22, 0.50, 0.20), roughness=0.68),
    ]
    bloom_mats = [
        make_pbr_material("BloomRose", (0.96, 0.32, 0.48), roughness=0.55),
        make_pbr_material("BloomGold", (0.99, 0.76, 0.18), roughness=0.52),
        make_pbr_material("BloomLavender", (0.68, 0.44, 0.96), roughness=0.55),
        make_pbr_material("BloomPeach", (0.99, 0.56, 0.36), roughness=0.55),
        make_pbr_material("BloomWhite", (0.99, 0.96, 0.92), roughness=0.50),
    ]

    # Low stone rim + soil mound
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=18, radius=1.55, depth=0.32, location=(0, 0, 0.16)
    )
    rim = bpy.context.active_object
    rim.scale = (1.35, 0.92, 1.0)
    rim.data.materials.append(stone_mat)
    set_smooth(rim)

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=16, radius=1.38, depth=0.36, location=(0, 0, 0.19)
    )
    soil = bpy.context.active_object
    soil.scale = (1.32, 0.88, 1.0)
    soil.data.materials.append(soil_mat)
    set_smooth(soil)

    rng = random.Random(108)
    # Lush foliage bushes
    for i in range(12):
        ang = (i / 12.0) * math.tau + rng.uniform(-0.2, 0.2)
        dist = rng.uniform(0.2, 1.15)
        fx = math.cos(ang) * dist * 1.25
        fy = math.sin(ang) * dist * 0.82
        rad = rng.uniform(0.32, 0.52)
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=2, radius=rad, location=(fx, fy, 0.48)
        )
        bush = bpy.context.active_object
        bush.scale = (1.1, 1.05, 0.65)
        bush.data.materials.append(leaf_mats[i % len(leaf_mats)])
        set_smooth(bush)

    # Vibrant flower blossoms perched across the foliage
    for i in range(28):
        ang = rng.uniform(0, math.tau)
        dist = rng.uniform(0.05, 1.22)
        bx = math.cos(ang) * dist * 1.24
        by = math.sin(ang) * dist * 0.80
        bz = rng.uniform(0.66, 0.94)
        rad = rng.uniform(0.11, 0.20)
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=1, radius=rad, location=(bx, by, bz)
        )
        blossom = bpy.context.active_object
        blossom.scale = (1.15, 1.15, 0.72)
        blossom.data.materials.append(bloom_mats[i % len(bloom_mats)])
        set_smooth(blossom)

    export_glb("flower_bed.glb")


# ---------------------------------------------------------------------------
# 8. Romantic Garden Gazebo / Pavilion (columns + gold dome + sunrise lantern)
# ---------------------------------------------------------------------------
def build_garden_gazebo():
    clear_scene()
    marble_mat = make_pbr_material(
        "GazeboMarble", (0.95, 0.92, 0.88), roughness=0.32, coat=0.25
    )
    gold_mat = make_pbr_material(
        "GazeboGold", (0.93, 0.74, 0.34), roughness=0.25, metallic=0.9
    )
    roof_mat = make_pbr_material(
        "GazeboCopperRoof", (0.30, 0.56, 0.48), roughness=0.42, metallic=0.55
    )
    lantern_mat = make_pbr_material(
        "GazeboLanternGlow",
        (1.0, 0.84, 0.52),
        roughness=0.15,
        emission=(1.0, 0.76, 0.38),
        emission_strength=2.2,
    )

    # Stepped circular floor plinth
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=16, radius=2.35, depth=0.34, location=(0, 0, 0.17)
    )
    step1 = bpy.context.active_object
    step1.data.materials.append(marble_mat)
    set_smooth(step1)

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=16, radius=2.05, depth=0.28, location=(0, 0, 0.48)
    )
    step2 = bpy.context.active_object
    step2.data.materials.append(marble_mat)
    set_smooth(step2)

    # 6 slender marble columns with gold rings
    col_r = 1.72
    col_h = 2.85
    for i in range(6):
        ang = (i / 6.0) * math.tau
        cx = math.cos(ang) * col_r
        cy = math.sin(ang) * col_r
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=12, radius=0.13, depth=col_h, location=(cx, cy, 0.62 + col_h / 2)
        )
        col = bpy.context.active_object
        col.data.materials.append(marble_mat)
        set_smooth(col)

        bpy.ops.mesh.primitive_cylinder_add(
            vertices=12, radius=0.19, depth=0.12, location=(cx, cy, 0.62 + col_h)
        )
        cap = bpy.context.active_object
        cap.data.materials.append(gold_mat)
        set_smooth(cap)

    # Entablature ring
    bpy.ops.mesh.primitive_torus_add(
        major_radius=col_r, minor_radius=0.18, location=(0, 0, 3.55)
    )
    ring = bpy.context.active_object
    ring.data.materials.append(marble_mat)
    set_smooth(ring)

    # Domed patina-copper & gold roof
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=18, ring_count=10, radius=1.95, location=(0, 0, 3.58)
    )
    dome = bpy.context.active_object
    bm = bmesh.new()
    bm.from_mesh(dome.data)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.z = 0.0
        else:
            v.co.z *= 0.85
    bm.to_mesh(dome.data)
    bm.free()
    dome.data.materials.append(roof_mat)
    set_smooth(dome)

    # Gold crown finial
    bpy.ops.mesh.primitive_cone_add(
        vertices=12, radius1=0.22, radius2=0.02, depth=0.85, location=(0, 0, 5.55)
    )
    finial = bpy.context.active_object
    finial.data.materials.append(gold_mat)
    set_smooth(finial)

    # Warm hanging sunrise lantern inside
    bpy.ops.mesh.primitive_ico_sphere_add(
        subdivisions=1, radius=0.28, location=(0, 0, 2.95)
    )
    lantern = bpy.context.active_object
    lantern.data.materials.append(lantern_mat)
    set_smooth(lantern)

    export_glb("garden_gazebo.glb")


# ---------------------------------------------------------------------------
# 9. Carved Stone Garden Lantern (promenade warm amber glow)
# ---------------------------------------------------------------------------
def build_stone_lantern():
    clear_scene()
    stone_mat = make_pbr_material("LanternStone", (0.68, 0.65, 0.61), roughness=0.84)
    glow_mat = make_pbr_material(
        "AmberLanternCore",
        (1.0, 0.80, 0.44),
        roughness=0.18,
        emission=(1.0, 0.72, 0.30),
        emission_strength=2.6,
    )

    # Base + pedestal shaft
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=8, radius=0.42, depth=0.24, location=(0, 0, 0.12)
    )
    base = bpy.context.active_object
    base.data.materials.append(stone_mat)

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=8, radius=0.17, depth=1.15, location=(0, 0, 0.80)
    )
    post = bpy.context.active_object
    post.data.materials.append(stone_mat)

    # Glowing amber lantern chamber
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=6, radius=0.24, depth=0.42, location=(0, 0, 1.56)
    )
    core = bpy.context.active_object
    core.data.materials.append(glow_mat)

    # Pagoda-style stone cap
    bpy.ops.mesh.primitive_cone_add(
        vertices=6, radius1=0.52, radius2=0.08, depth=0.38, location=(0, 0, 1.94)
    )
    cap = bpy.context.active_object
    cap.data.materials.append(stone_mat)

    export_glb("stone_lantern.glb")


# ---------------------------------------------------------------------------
# 10. Graceful Arched Stone & Timber Garden Bridge
# ---------------------------------------------------------------------------
def build_garden_bridge():
    clear_scene()
    stone_mat = make_pbr_material("BridgeMarble", (0.91, 0.88, 0.84), roughness=0.45)
    wood_mat = make_pbr_material("BridgeTeak", (0.42, 0.27, 0.16), roughness=0.72)
    gold_mat = make_pbr_material(
        "BridgeGoldCap", (0.90, 0.72, 0.34), roughness=0.28, metallic=0.88
    )

    span = 16.0
    width = 3.2
    segs = 18
    for i in range(segs):
        t = (i + 0.5) / segs  # 0..1
        x = (t - 0.5) * span
        arch_y = math.sin(t * math.pi) * 2.1
        slope = math.cos(t * math.pi) * (2.1 * math.pi / span)
        rot_y = -math.atan(slope)

        # Timber deck plank
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, 0, arch_y))
        plank = bpy.context.active_object
        plank.scale = (span / segs * 1.06, width, 0.28)
        plank.rotation_euler = (0, rot_y, 0)
        plank.data.materials.append(wood_mat)

        # Stone side arch curbs
        for side in (-1, 1):
            bpy.ops.mesh.primitive_cube_add(
                size=1.0, location=(x, side * (width * 0.52), arch_y - 0.08)
            )
            curb = bpy.context.active_object
            curb.scale = (span / segs * 1.08, 0.26, 0.52)
            curb.rotation_euler = (0, rot_y, 0)
            curb.data.materials.append(stone_mat)

            # Balustrade posts every 3rd segment
            if i % 3 == 0 or i == segs - 1:
                bpy.ops.mesh.primitive_cylinder_add(
                    vertices=8,
                    radius=0.09,
                    depth=0.95,
                    location=(x, side * (width * 0.52), arch_y + 0.62),
                )
                post = bpy.context.active_object
                post.data.materials.append(stone_mat)

                bpy.ops.mesh.primitive_ico_sphere_add(
                    subdivisions=1,
                    radius=0.12,
                    location=(x, side * (width * 0.52), arch_y + 1.14),
                )
                orb = bpy.context.active_object
                orb.data.materials.append(gold_mat)

            # Handrail bar
            bpy.ops.mesh.primitive_cube_add(
                size=1.0, location=(x, side * (width * 0.52), arch_y + 1.02)
            )
            rail = bpy.context.active_object
            rail.scale = (span / segs * 1.08, 0.14, 0.12)
            rail.rotation_euler = (0, rot_y, 0)
            rail.data.materials.append(stone_mat)

    export_glb("garden_bridge.glb")


# ---------------------------------------------------------------------------
# 11. Soaring Sunrise Bird
# ---------------------------------------------------------------------------
def build_flock_bird():
    clear_scene()
    feather_mat = make_pbr_material("BirdFeather", (0.98, 0.96, 0.94), roughness=0.58)
    wingtip_mat = make_pbr_material("BirdWingtip", (0.28, 0.30, 0.36), roughness=0.62)

    # Sleek tapered body
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.22, location=(0, 0, 0))
    body = bpy.context.active_object
    body.scale = (0.75, 2.1, 0.62)
    body.data.materials.append(feather_mat)
    set_smooth(body)

    # Graceful swept wings
    for side in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(
            size=1.0, location=(side * 0.62, -0.05, 0.14)
        )
        wing = bpy.context.active_object
        wing.scale = (1.15, 0.42, 0.06)
        wing.rotation_euler = (0.05, side * -0.24, side * -0.18)
        wing.data.materials.append(feather_mat)
        set_smooth(wing)

        bpy.ops.mesh.primitive_cube_add(
            size=1.0, location=(side * 1.24, -0.18, 0.24)
        )
        tip = bpy.context.active_object
        tip.scale = (0.48, 0.26, 0.045)
        tip.rotation_euler = (0.04, side * -0.12, side * -0.28)
        tip.data.materials.append(wingtip_mat)
        set_smooth(tip)

    export_glb("flock_bird.glb")


if __name__ == "__main__":
    build_floating_island()
    build_blossom_tree()
    build_pine_tree()
    build_hot_air_balloon()
    build_marble_arch()
    build_fluffy_cloud()
    build_flower_bed()
    build_garden_gazebo()
    build_stone_lantern()
    build_garden_bridge()
    build_flock_bird()
    print("[blender] all 11 realistic PBR .glb models generated successfully!")
