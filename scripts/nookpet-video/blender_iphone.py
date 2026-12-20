"""iPhone (estilo 17 Pro) em verde metalico, render 3D no Blender (Cycles, GPU), com a tela do Nookpet rolando.
Modelado por script (sem modelo de terceiros). Fundo transparente, sem sombra no chao.

Uso (a partir da raiz do repo):
  blender -b -P scripts/nookpet-video/blender_iphone.py -- MODO SAIDA [--samples N] [--t SEG] [--hdri ARQ.hdr]
  MODO: desktop | celular  -> sequencia completa de quadros PNG RGBA (30 fps, ~9,4 s) em SAIDA (pasta)
        hero               -> um quadro (instante --t) em SAIDA (arquivo .png)
O HDRI de estudio (Poly Haven, CC0) e baixado para SAIDA/../hdri se nao existir.
Depois: python3 -I scripts/nookpet-video/render.py --quadros-desktop PASTA --quadros-celular PASTA"""
import sys, math, subprocess
from pathlib import Path

R = Path(__file__).resolve().parent
PAGINA = R / "pagina-nookpet.webp"
HDRI_URL = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr"

# --- tempo da rolagem (igual ao pagina.html, mas para a tela de 390 x 848 pt) ---
FPS = 30
PG_W, PG_H = 390, 5341 / 2
VP = 848
MAX = PG_H - VP
_outQ = lambda x: 1 - (1 - x) ** 4
_inOut = lambda x: 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
_lin = lambda x: x
_pos = [0, round(MAX * .27), round(MAX * .53), round(MAX * .78), MAX]
_OVER = round(VP * .02) * 2
SEG = [(0.7, 0, 0, _lin), (0.75, _pos[0], _pos[1], _outQ), (0.9, _pos[1], _pos[1], _lin),
       (0.8, _pos[1], _pos[2], _outQ), (0.8, _pos[2], _pos[2], _lin), (0.75, _pos[2], _pos[3], _outQ),
       (1.0, _pos[3], _pos[3], _lin), (0.85, _pos[3], MAX + _OVER, _outQ), (0.55, MAX + _OVER, MAX, _inOut),
       (0.9, MAX, MAX, _lin), (1.4, MAX, 0, _inOut)]
T = sum(s[0] for s in SEG)

def rolagem(t):
    t %= T
    for d, a, b, f in SEG:
        if t <= d: return a + (b - a) * f(t / d)
        t -= d
    return 0

# --- (largura, altura do quadro em px, altura do aparelho em px) ---
ALVOS = {"desktop": (498, 1022, 850), "celular": (318, 654, 545)}

# --- medidas do aparelho em mm ---
W, H, D = 71.9, 150.0, 8.75
RAIO = 12.0
TELA_W, TELA_H, TELA_R = 66.6, 144.8, 9.35
MM = 0.001

def textura(px_larg, saida):
    """Reduz a pagina com Lanczos para ~1,2x a largura da tela em pixels (Cycles nao tem mipmap)."""
    from PIL import Image
    im = Image.open(PAGINA).convert("RGB")
    w = round(px_larg * 1.2)
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(saida)

if "--prep" in sys.argv and "bpy" not in sys.modules and __name__ == "__main__":
    textura(int(sys.argv[2]), sys.argv[3]); sys.exit()

import bpy, bmesh  # noqa: E402
from mathutils import Vector  # noqa: E402

def args():
    a = sys.argv[sys.argv.index("--") + 1:]
    o = {"modo": a[0], "saida": Path(a[1]), "samples": 96, "t": 2.0, "hdri": None, "luz": 1.0, "env": 0.8}
    for i, x in enumerate(a):
        if x == "--samples": o["samples"] = int(a[i + 1])
        if x == "--t": o["t"] = float(a[i + 1])
        if x == "--luz": o["luz"] = float(a[i + 1])
        if x == "--env": o["env"] = float(a[i + 1])
        if x == "--hdri": o["hdri"] = a[i + 1]
    return o

def retangulo_arredondado(w, h, r, n=28):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def placa(nome, w, h, r, z0, z1, bevel=0.0, seg=8, mat=None, pai=None):
    me = bpy.data.meshes.new(nome); ob = bpy.data.objects.new(nome, me)
    bpy.context.collection.objects.link(ob)
    bm = bmesh.new()
    vs = [bm.verts.new((x * MM, y * MM, z0 * MM)) for x, y in retangulo_arredondado(w, h, r)]
    f = bm.faces.new(vs)
    if z1 != z0:
        e = bmesh.ops.extrude_face_region(bm, geom=[f])
        vv = [v for v in e["geom"] if isinstance(v, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, vec=(0, 0, (z1 - z0) * MM), verts=vv)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    if bevel:
        m = ob.modifiers.new("bev", "BEVEL"); m.width = bevel * MM; m.segments = seg
        m.limit_method = "ANGLE"; m.angle_limit = math.radians(40); m.profile = 0.5
    wn = ob.modifiers.new("wn", "WEIGHTED_NORMAL"); wn.keep_sharp = True; wn.weight = 50
    if mat: ob.data.materials.append(mat)
    if pai: ob.parent = pai
    return ob

def caixa_arredondada(nome, cx, cy, cz, sx, sy, sz, raio, mat, pai, seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1)
    ob = bpy.context.active_object; ob.name = nome
    ob.scale = (sx * MM, sy * MM, sz * MM); ob.location = (cx * MM, cy * MM, cz * MM)
    bpy.ops.object.transform_apply(scale=True, location=False)
    m = ob.modifiers.new("bev", "BEVEL"); m.width = raio * MM; m.segments = seg
    bpy.ops.object.shade_smooth()
    wn = ob.modifiers.new("wn", "WEIGHTED_NORMAL"); wn.keep_sharp = True
    ob.data.materials.append(mat); ob.parent = pai
    return ob

def novo_material(nome):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

def principled(nodes):
    return next(n for n in nodes if n.type == "BSDF_PRINCIPLED")

def definir(n, **kw):
    for k, v in kw.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: print("AVISO: sem entrada", k)

def main():
    o = args()
    modo = o["modo"]; alvo = "desktop" if modo == "hero" else modo
    QW, QH, ALT = ALVOS[alvo]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    saida = o["saida"]
    work = saida.parent if modo == "hero" else saida
    work.mkdir(parents=True, exist_ok=True)

    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "GPU"; cy.samples = o["samples"]; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.01
    cy.use_denoising = True
    cy.max_bounces = 10; cy.glossy_bounces = 8; cy.diffuse_bounces = 3; cy.transmission_bounces = 4
    cy.sample_clamp_indirect = 8
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for tipo in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = tipo; prefs.get_devices(); break
        except Exception: continue
    for d in prefs.devices: d.use = d.type != "CPU"
    for dn in ("OPTIX", "OPENIMAGEDENOISE"):
        try:
            cy.denoiser = dn; break
        except TypeError: continue
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = QW, QH, 100
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.compression = 15
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
    sc.render.use_persistent_data = True

    # mundo: HDRI de estudio (so reflexo; o fundo sai transparente)
    hdri = Path(o["hdri"]) if o["hdri"] else work.parent / "hdri" / "studio_small_09.hdr"
    if not hdri.exists():
        hdri.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["curl", "-sfL", "-o", str(hdri), HDRI_URL], check=True)
    wd = bpy.data.worlds.new("estudio"); sc.world = wd; wd.use_nodes = True
    nt = wd.node_tree; nt.nodes.clear()
    env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(str(hdri))
    mp = nt.nodes.new("ShaderNodeMapping"); tc = nt.nodes.new("ShaderNodeTexCoord")
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(200))
    bg = nt.nodes.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = o["env"]
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg.inputs["Color"]); nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # materiais: aluminio anodizado verde, metal de verdade (metallic 1), levemente anisotropico, verniz fino
    mv, nv, _ = novo_material("verde_metal")
    definir(principled(nv), **{"Base Color": (0.012, 0.52, 0.19, 1), "Metallic": 1.0, "Roughness": 0.30,
                               "Anisotropic": 0.35, "Coat Weight": 0.0, "Coat Roughness": 0.12})
    mpreto, npr, _ = novo_material("vidro_preto")
    definir(principled(npr), **{"Base Color": (0.003, 0.003, 0.004, 1), "Roughness": 0.035, "Specular IOR Level": 0.7})
    mbt, nbt, _ = novo_material("botao_camera")
    definir(principled(nbt), **{"Base Color": (0.004, 0.004, 0.005, 1), "Roughness": 0.08})
    mt, ntn, lt = novo_material("tela")
    for n in list(ntn): ntn.remove(n)
    tex = ntn.new("ShaderNodeTexImage"); tc2 = ntn.new("ShaderNodeTexCoord"); mp2 = ntn.new("ShaderNodeMapping")
    emi = ntn.new("ShaderNodeEmission"); emi.inputs["Strength"].default_value = 0.95
    gl = ntn.new("ShaderNodeBsdfPrincipled")
    definir(gl, **{"Base Color": (0, 0, 0, 1), "Roughness": 0.03, "Specular IOR Level": 0.7})
    ad = ntn.new("ShaderNodeAddShader"); so = ntn.new("ShaderNodeOutputMaterial")
    tp = work / "tela.png"
    subprocess.run(["python3", "-I", str(Path(__file__).resolve()), "--prep", str(round(TELA_W * ALT / H)), str(tp)], check=True)
    tex.image = bpy.data.images.load(str(tp)); tex.image.colorspace_settings.name = "sRGB"
    tex.extension = "EXTEND"; tex.interpolation = "Linear"
    mp2.vector_type = "POINT"; mp2.inputs["Scale"].default_value = (1, VP / PG_H, 1)
    lt.new(tc2.outputs["UV"], mp2.inputs["Vector"]); lt.new(mp2.outputs["Vector"], tex.inputs["Vector"])
    lt.new(tex.outputs["Color"], emi.inputs["Color"]); lt.new(emi.outputs["Emission"], ad.inputs[0])
    lt.new(gl.outputs["BSDF"], ad.inputs[1]); lt.new(ad.outputs["Shader"], so.inputs["Surface"])

    # modelo
    piv = bpy.data.objects.new("pivo", None); bpy.context.collection.objects.link(piv)
    ap = bpy.data.objects.new("aparelho", None); bpy.context.collection.objects.link(ap)
    ap.parent = piv; ap.rotation_euler = (math.pi / 2, 0, 0)   # frente do vidro (+z local) vira para a camera (-y)
    placa("corpo", W, H, RAIO, -D / 2, D / 2, bevel=2.1, seg=12, mat=mv, pai=ap)
    placa("vidro_frente", W - 2.2, H - 2.2, RAIO - 1.1, D / 2, D / 2 + 0.12, bevel=0.06, seg=3, mat=mpreto, pai=ap)
    tela = placa("tela", TELA_W, TELA_H, TELA_R, D / 2 + 0.16, D / 2 + 0.16, mat=mt, pai=ap)
    me = tela.data; uv = me.uv_layers.new(name="UV")
    for l in me.loops:
        v = me.vertices[l.vertex_index].co
        uv.data[l.index].uv = (v.x / (TELA_W * MM) + .5, v.y / (TELA_H * MM) + .5)
    ih, iw = 6.3, 21.5
    ilha = placa("ilha", iw, ih, ih / 2 - 0.01, D / 2 + 0.2, D / 2 + 0.2, mat=mpreto, pai=ap)
    ilha.location = (0, (TELA_H / 2 - 1.9 - ih / 2) * MM, 0)

    def botao_lado(nome, lado, de_cima, comp, esp=2.6, sai=0.45, mat=mv):
        yc = H / 2 - de_cima - comp / 2
        caixa_arredondada(nome, lado * (W / 2 - 0.2 + sai / 2), yc, 0.0, sai + 0.4, comp, esp, 0.55 if comp > 6 else 0.4, mat, ap)
    botao_lado("acao", -1, 21.0, 8.0)
    botao_lado("vol_mais", -1, 35.0, 12.5)
    botao_lado("vol_menos", -1, 51.0, 12.5)
    botao_lado("power", +1, 40.0, 20.0)
    botao_lado("camera", +1, 86.0, 11.0, esp=2.0, sai=0.15, mat=mbt)

    # camera 85 mm, retrato, de frente
    cam = bpy.data.cameras.new("cam"); cam.lens = 85; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
    cam.clip_start = 0.05; cam.clip_end = 2.0
    co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co); sc.camera = co
    dist = 85 / 36 * (H * QH / ALT) * MM
    co.location = (0, -dist, 0); co.rotation_euler = (math.pi / 2, 0, 0)

    # luzes de estudio (so reflexo; sem chao, sem sombra projetada)
    def area(nome, loc, tam, pot):
        l = bpy.data.lights.new(nome, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = tam; l.energy = pot * o["luz"]
        ob = bpy.data.objects.new(nome, l); bpy.context.collection.objects.link(ob)
        ob.location = loc
        ob.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    area("faixa_esq", (-0.30, 0.16, 0.0), (0.06, 0.5), 7)
    area("faixa_dir", (0.30, 0.16, 0.0), (0.06, 0.5), 5)


    # movimento (periodo = T, fecha o loop)
    def pose(t):
        ph = 2 * math.pi * t / T
        yaw = 15 + 3 * math.sin(ph)                      # 12 a 18 graus, lento
        piv.rotation_euler = (math.radians(1.0 * math.sin(ph + 1.2)), math.radians(0.6 * math.sin(ph + 2.4)), math.radians(yaw))
        piv.location = (0, 0, 0.0007 * math.sin(ph + 0.6))
        mp2.inputs["Location"].default_value = (0, 1 - (rolagem(t) + VP) / PG_H, 0)

    if modo == "hero":
        pose(o["t"]); sc.render.filepath = str(saida); bpy.ops.render.render(write_still=True)
        return
    n = round(T * FPS)
    for i in range(n):
        pose(i / FPS); sc.render.filepath = str(saida / f"f{i:04d}.png")
        bpy.ops.render.render(write_still=True)
        print(f"quadro {i + 1}/{n}", flush=True)

main()
