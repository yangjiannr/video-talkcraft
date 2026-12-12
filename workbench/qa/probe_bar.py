# -*- coding: utf-8 -*-
from PIL import Image

im = Image.open(r"D:\100project\yj-video-talkcraft\docs\adu动效卡复刻\00-M2\证据\probe-port\ev-f300.png").convert("RGB")
W, H = im.size
# 找标题栏背景 #e8e8e5 与窗口白底 #ffffff 的边界
for y in range(380, 520, 6):
    xs = [x for x in range(0, W) if im.getpixel((x, y)) == (232, 232, 229)]
    if xs:
        print("titlebar y=", y, "x:", min(xs), "-", max(xs))
print("---")
# 窗口白底 #fff
for y in range(400, 620, 10):
    xs = [x for x in range(0, W) if im.getpixel((x, y)) == (255, 255, 255)]
    if xs:
        print("white y=", y, "x:", min(xs), "-", max(xs))
