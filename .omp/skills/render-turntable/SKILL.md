---
name: render-turntable
description: Render a 36-frame transparent PyMOL protein turntable sprite sheet (.webp) matching the PraljakReps.github.io aesthetic (crimson cartoon, airy light-gray transparent surface, dark charcoal ligand/cofactor) and wire it into a page.
---

# Render PyMOL Protein Turntable

Use this workflow when adding or updating a rotating PDB structure on `PraljakReps.github.io`.

## Aesthetic Contract

- **Protein cartoon**: crimson red `[0.80, 0.21, 0.20]`
- **Molecular surface**: airy light gray `[0.93, 0.93, 0.94]`, `transparency=0.80`, `transparency_mode=2`, `surface_quality=1`
- **Ligand / peptide / cofactor**: dark charcoal `[0.12, 0.13, 0.16]` (sticks for peptides/small molecules with `cartoon_side_chain_helper=1` if ribbon+sticks; spheres for metal ions)
- **Lighting & output**: `ray_opaque_background=0`, `ray_shadow=0`, `ray_trace_mode=0`, `antialias=2`, `orthoscopic=1`
- **Sprite sheet**: 36 frames (10-degree Y-axis increments), `380x380` per tile, stitched into a `2280x2280` 6x6 lossless `.webp` saved to `assets/img/<pdb>_turntable.webp`.

## Step 1: Render 36 Frames with PyMOL

Use the local `pymol-agent` conda env (`/Users/npraljak/anaconda3/envs/pymol-agent/bin/pymol`). Always pass absolute paths and strip alternate conformations (`alt`) so loops do not distort.

```bash
WORK=$(mktemp -d /tmp/pdb_turntable.XXXX)
curl -sL "https://files.rcsb.org/download/<PDB>.pdb" -o "$WORK/<PDB>.pdb"

cat > "$WORK/render.py" <<'EOF'
import sys
from pymol import cmd

pdb_path, out_dir = sys.argv[1], sys.argv[2]
cmd.reinitialize()
cmd.load(pdb_path, "mol")

# Clean waters and alternate conformers
cmd.remove("solvent")
cmd.remove("not (alt ''+A)")
cmd.alter("all", "alt=''")
cmd.dss("mol")

cmd.set("ray_opaque_background", 0)
cmd.set("ray_shadow", 0)
cmd.set("ray_trace_mode", 0)
cmd.set("antialias", 2)
cmd.set("orthoscopic", 1)
cmd.set("cartoon_smooth_loops", 0)
cmd.set("cartoon_fancy_helices", 1)
cmd.set("cartoon_flat_sheets", 1)
cmd.set("cartoon_side_chain_helper", 1)
cmd.set("surface_quality", 1)
cmd.set("transparency_mode", 2)

cmd.set_color("crimson_prot", [0.80, 0.21, 0.20])
cmd.set_color("airy_surf", [0.93, 0.93, 0.94])
cmd.set_color("charcoal_lig", [0.12, 0.13, 0.16])

cmd.hide("everything", "all")
cmd.select("prot", "polymer.protein")
# Adjust ligand selection as needed (e.g. organic, resn PNM, elem Cu, or chain C)
cmd.select("lig", "organic")

cmd.show("cartoon", "prot")
cmd.color("crimson_prot", "prot")

cmd.show("surface", "prot")
cmd.set("surface_color", "airy_surf", "prot")
cmd.set("transparency", 0.80, "prot")

cmd.show("sticks", "lig")
cmd.color("charcoal_lig", "lig")
cmd.set("stick_radius", 0.20, "lig")

cmd.orient("mol")
cmd.zoom("mol", buffer=3.5)

for i in range(36):
    cmd.ray(380, 380)
    cmd.png(f"{out_dir}/f{i:02d}.png", dpi=150)
    cmd.turn("y", 10)

cmd.quit()
EOF

/Users/npraljak/anaconda3/envs/pymol-agent/bin/pymol -cq "$WORK/render.py" -- "$WORK/<PDB>.pdb" "$WORK"
```

## Step 2: Stitch 6x6 WebP Sprite Sheet

Use `/Users/npraljak/anaconda3/envs/nbframe/bin/python` (has `PIL` with WebP support):

```bash
/Users/npraljak/anaconda3/envs/nbframe/bin/python - "$WORK" "assets/img/<pdb>_turntable.webp" <<'EOF'
import sys
from PIL import Image

work, out_path = sys.argv[1], sys.argv[2]
tile = 380
sheet = Image.new("RGBA", (tile * 6, tile * 6), (0, 0, 0, 0))
for i in range(36):
    im = Image.open(f"{work}/f{i:02d}.png").convert("RGBA").resize((tile, tile), Image.LANCZOS)
    sheet.paste(im, ((i % 6) * tile, (i // 6) * tile))
assert sheet.getbbox() is not None, "Rendered sprite sheet is blank"
sheet.save(out_path, "WEBP", lossless=False, quality=88, method=6)
print("SAVED", out_path, sheet.size, sheet.getbbox())
EOF
```

## Step 3: Wire Into HTML

Add the stage inside `<body ...>` right before `<header>` (use `molecule-bg--right` on subpages) and include `<script src="/assets/js/protein-ribbon.js" defer></script>`:

```html
<aside class="molecule-bg molecule-bg--right" data-protein-stage aria-label="Interactive rotating ... (PDB <PDB>)">
  <div class="protein-turntable" data-protein-sprite="/assets/img/<pdb>_turntable.webp" data-protein-frames="36" data-protein-cols="6" style="background-image: url('/assets/img/<pdb>_turntable.webp');"></div>
</aside>
```

Verify live in headless Chromium with cache disabled that `.molecule-bg--right.is-ready` is set, the sprite is uncut inside the viewport, and `scrollWidth <= innerWidth`.
