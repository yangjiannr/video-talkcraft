# -*- coding: utf-8 -*-
"""校准卡 diff 基线：claim-and-response f93/f255/f418 横竖"""
from PIL import Image

PAIRS = [
    ("land-f93", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\m2evidence\editorial__claim-and-response-landscape-f93.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\workbench-land\land-f93.png", (960, 540)),
    ("land-f255", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\m2evidence\editorial__claim-and-response-landscape-f255.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\workbench-land\land-f255.png", (960, 540)),
    ("land-f418", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\m2evidence\editorial__claim-and-response-landscape-f418.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\workbench-land\land-f418.png", (960, 540)),
    ("port-f93", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\m2evidence\editorial__claim-and-response-portrait-f93.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\workbench-port\port-f93.png", (540, 960)),
    ("port-f255", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\m2evidence\editorial__claim-and-response-portrait-f255.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\workbench-port\port-f255.png", (540, 960)),
    ("port-f418", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\m2evidence\editorial__claim-and-response-portrait-f418.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\workbench-port\port-f418.png", (540, 960)),
]

def diff_pair(name, shell, wb, size):
    a = Image.open(shell).convert("RGB").resize(size, Image.LANCZOS)
    b = Image.open(wb).convert("RGB")
    W, H = size
    xs, ys = [], []
    tol = 18
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            ca = a.getpixel((x, y)); cb = b.getpixel((x, y))
            if abs(ca[0]-cb[0]) > tol or abs(ca[1]-cb[1]) > tol or abs(ca[2]-cb[2]) > tol:
                xs.append(x); ys.append(y)
    total = (W // 2) * (H // 2)
    if not xs:
        return name, 0.0, None
    frac = len(xs) / total
    return name, round(frac * 100, 2), (min(xs), min(ys), max(xs), max(ys))

for name, shell, wb, size in PAIRS:
    print(diff_pair(name, shell, wb, size))
