"""python render.py                    — все кадры в out/frames, готовые пропускает
   python render.py 2.0 7.5           — кадры на этих секундах в out/stills
   SCALE=50 SPP=12 — размер в процентах и число лучей, PART=0/2 — каждый второй кадр"""
import os, sys, time
[sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), q)) for q in ("../13-courier/src", "../11-grandma/src")]; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "src")); import bpy
bpy.ops.wm.read_factory_settings(use_empty=True); from story import Show, END
S = bpy.context.scene; S.render.engine = "CYCLES"; C = S.cycles; C.device = "CPU"; C.samples = int(os.environ.get("SPP", 5)); C.use_adaptive_sampling = False; C.use_light_tree = False; C.use_denoising = True; C.denoiser = "OPENIMAGEDENOISE"; C.denoising_use_gpu = False; C.denoising_prefilter = "FAST"; C.denoising_quality = "FAST"; C.max_bounces = 2; C.diffuse_bounces = 1; C.glossy_bounces = 2; C.transmission_bounces = 2; C.caustics_reflective = C.caustics_refractive = False; C.sample_clamp_indirect = 3; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = 720, 1280; S.render.resolution_percentage = int(os.environ.get("SCALE", 100)); S.render.image_settings.file_format = "JPEG"; S.render.image_settings.quality = 95; S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .25
S.use_nodes = True; N = S.node_tree; N.nodes.clear(); a = N.nodes.new("CompositorNodeRLayers"); g = N.nodes.new("CompositorNodeGlare"); g.glare_type = "BLOOM"; g.quality = "HIGH"; g.inputs["Threshold"].default_value = 1.6; g.inputs["Strength"].default_value = .55; g.inputs["Size"].default_value = .55; o = N.nodes.new("CompositorNodeComposite"); N.links.new(a.outputs[0], g.inputs[0]); N.links.new(g.outputs[0], o.inputs[0])
show = Show(); S.world.light_settings.distance = 1.2; C.use_fast_gi = True; C.fast_gi_method = "REPLACE"; C.ao_bounces_render = 1; FPS = 24; PART, PARTS = map(int, os.environ.get('PART', '0/1').split('/'))
here = os.path.dirname(os.path.abspath(__file__)); arg = [float(x) for x in sys.argv[1:]]; d = os.path.join(here, "out", "stills" if arg else "frames"); os.makedirs(d, exist_ok=True)
for f in ([round(x * FPS) for x in arg] or range(PART, round(END * FPS), PARTS)):
    p = os.path.join(d, f"{f:04d}.jpg")
    if not arg and os.path.exists(p): continue
    q = time.time(); show.pose(f / FPS); S.render.filepath = p; bpy.ops.render.render(write_still=True); print("кадр", f, round(time.time() - q, 1), flush=True)
