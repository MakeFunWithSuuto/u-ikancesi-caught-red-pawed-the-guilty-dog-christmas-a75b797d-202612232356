"""Makes assets/entry.jpg from tools/entry.json.

Paints the scene with a local FLUX.2 [klein] 4B, draws the speech bubble over it with Pillow
(so the lettering is exact) and saves a JPEG. Needs a CUDA GPU with 6 GB; the grader does not run this.

    python tools/make_entry.py <model dir> [--font comicbd.ttf]
"""
import argparse
import gc
import json
from pathlib import Path

import torch
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SCALE = 4
INK = (34, 20, 14)


def paint(model, spec):
    """Run the passes in order; each pass after the first edits the picture of the one before.

    The prompts are encoded first and the text encoder dropped, so both halves fit in 6 GB.
    """
    from diffusers import BitsAndBytesConfig, Flux2KleinPipeline, Flux2Transformer2DModel
    from transformers import BitsAndBytesConfig as TextQuant, Qwen2TokenizerFast, Qwen3ForCausalLM

    nf4 = {"load_in_4bit": True, "bnb_4bit_quant_type": "nf4", "bnb_4bit_compute_dtype": torch.bfloat16}
    encoder = Qwen3ForCausalLM.from_pretrained(model / "text_encoder", quantization_config=TextQuant(**nf4),
                                               device_map="cuda", dtype=torch.bfloat16)
    tokenizer = Qwen2TokenizerFast.from_pretrained(model / "tokenizer")
    with torch.no_grad():
        embeds = [Flux2KleinPipeline._get_qwen3_prompt_embeds(
            text_encoder=encoder, tokenizer=tokenizer, prompt=p["prompt"], device="cuda",
            max_sequence_length=512, hidden_states_layers=(9, 18, 27)) for p in spec["passes"]]
    del encoder
    gc.collect()
    torch.cuda.empty_cache()

    transformer = Flux2Transformer2DModel.from_pretrained(
        model / "transformer", quantization_config=BitsAndBytesConfig(**nf4),
        torch_dtype=torch.bfloat16, device_map="cuda")
    pipe = Flux2KleinPipeline.from_pretrained(model, transformer=transformer, text_encoder=None,
                                              tokenizer=None, torch_dtype=torch.bfloat16)
    pipe.vae.to("cuda")
    pipe.vae.enable_tiling()
    image = None
    for embed, step in zip(embeds, spec["passes"]):
        reference = {} if image is None else {"image": [image]}
        image = pipe(prompt_embeds=embed, height=spec["size"], width=spec["size"], num_inference_steps=4,
                     guidance_scale=1.0, generator=torch.Generator("cpu").manual_seed(step["seed"]),
                     **reference).images[0]
    return image


def add_bubble(image, bubble, font_path):
    """A speech bubble with a tail to the dog, drawn at SCALE times the size and shrunk for smooth edges."""
    layer = Image.new("RGBA", (image.width * SCALE, image.height * SCALE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    x0, y0, x1, y1 = (v * SCALE for v in bubble["box"])
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    tx, ty = (v * SCALE for v in bubble["tip"])
    dx, dy = tx - cx, ty - cy
    length = (dx * dx + dy * dy) ** 0.5
    nx, ny = -dy / length * 34 * SCALE, dx / length * 34 * SCALE
    tail = [(cx + nx, cy + ny), (tx, ty), (cx - nx, cy - ny)]
    edge = 9 * SCALE
    draw.ellipse([x0 - edge, y0 - edge, x1 + edge, y1 + edge], fill=INK)
    draw.line(tail + [tail[0]], fill=INK, width=edge * 2, joint="curve")
    draw.ellipse([x0, y0, x1, y1], fill="white")
    draw.polygon(tail, fill="white")
    font = ImageFont.truetype(font_path, bubble["size"] * SCALE)
    draw.multiline_text((cx, cy), bubble["text"], font=font, fill=INK, anchor="mm", align="center",
                        spacing=2 * SCALE)
    small = layer.resize(image.size, Image.LANCZOS)
    return Image.alpha_composite(image.convert("RGBA"), small).convert("RGB")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("model", type=Path)
    ap.add_argument("--font", default="/mnt/c/Windows/Fonts/comicbd.ttf")
    a = ap.parse_args()
    spec = json.loads((ROOT / "tools/entry.json").read_text())
    image = paint(a.model, spec)
    # Each edit pass dulls the colours a little, so lift them back before lettering.
    image = ImageEnhance.Brightness(image).enhance(spec["enhance"]["brightness"])
    image = ImageEnhance.Color(image).enhance(spec["enhance"]["color"])
    image = add_bubble(image, spec["bubble"], a.font)
    out = ROOT / "assets/entry.jpg"
    out.parent.mkdir(exist_ok=True)
    image.save(out, "JPEG", quality=95, subsampling=0, optimize=True)
    print(out, out.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
