"""Кадры + подписи + звук -> out/tyazh.mp4"""
import json, subprocess
C = json.load(open("captions.json")); END = 20.6; cmd = "ffmpeg -nostdin -v error -y -framerate 24 -i out/frames/%04d.jpg".split(); g = "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,eq=saturation=1.08,noise=alls=3:allf=t[v0]"
for i, c in enumerate(C):
    cmd += ["-loop", "1", "-framerate", "24", "-t", str(END + .2), "-i", f"out/text-{i}.png"]; out = f",fade=out:st={c['b'] - .12}:d=0.12:alpha=1" if c["b"] < END else ""
    g += f";[{i + 1}:v]format=rgba,fade=in:st={c['a']}:d=0.1:alpha=1{out}[t{i}];[v{i}][t{i}]overlay=enable='between(t,{c['a']},{c['b']})'[v{i + 1}]"
cmd += ["-i", "out/mix.wav", "-filter_complex", g + f";[v{len(C)}]format=yuv420p[o]", "-map", "[o]", "-map", f"{len(C) + 1}:a"] + f"-af loudnorm=I=-14:TP=-2 -t {END} -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -ar 48000 -movflags +faststart out/tyazh.mp4".split()
subprocess.run(cmd, check=True)
