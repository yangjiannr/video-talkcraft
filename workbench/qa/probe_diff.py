# -*- coding: utf-8 -*-
"""探针卡像素对照 v2：竖屏按 540x960 resize；tol=18；输出差异 bbox + 占比 + 中心区（②类占位）单独统计"""
from PIL import Image

PAIRS = [
    ("land-f10", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\probe-evidence\editorial__evidence-and-focus-landscape-f10.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\probe-land\ev-f10.png", (960, 540)),
    ("land-f300", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\probe-evidence\editorial__evidence-and-focus-landscape-f300.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\probe-land\ev-f300.png", (960, 540)),
    ("land-f433", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\probe-evidence\editorial__evidence-and-focus-landscape-f433.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\probe-land\ev-f433.png", (960, 540)),
    ("port-f10", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\probe-evidence\editorial__evidence-and-focus-portrait-f10.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\probe-port\ev-f10.png", (540, 960)),
    ("port-f300", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\probe-evidence\editorial__evidence-and-focus-portrait-f300.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\probe-port\ev-f300.png", (540, 960)),
    ("port-f433", r"D:\100project\yj-video-talkcraft\demos\_adu_shell\records\probe-evidence\editorial__evidence-and-focus-portrait-f433.png",
     r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\probe-port\ev-f433.png", (540, 960)),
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
