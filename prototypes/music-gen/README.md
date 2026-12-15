# 卧室背景音乐样曲生成器

离线合成（不用任何采样或外部音频）：numpy + numba 写的振荡器 / 滤波器 / Karplus-Strong 拨弦吉他，
pedalboard 做失真、压缩、合唱、延迟，卷积混响，母带响度统一到 -13.5 LUFS。

    pip install numpy scipy numba pedalboard soundfile pyloudnorm matplotlib
    python3 s1_pocket_racer.py out/01.mp3     # 需要 ffmpeg

| 脚本 | 风格 |
|---|---|
| s1_pocket_racer | A 大调 128 BPM，合成器贝斯 + 双轨失真吉他 + 锯齿主奏 + 门限混响军鼓 |
| s2_cartridge_party | C 大调 140 BPM，8-bit 方波主旋律 + 真乐队 |
| s3_bubblegum_disco | G 大调 116 BPM，迪斯科放克，干净吉他切音 + “对讲盒”主奏 |
| s4_skate_day | D 大调 168 BPM，冲浪摇滚颤音拨弦 + 组合风琴 |
| s5_neon_sneakers | 降 B 大调 100 BPM，合成器流行 + 放克律动 |

## 4 分钟长版（房间音箱的歌单，输出在 prototypes/room/music/*.mp3）

l1_pocket_racer / l3_bubblegum_disco / l4_skate_day 是样曲 1/3/4 的长版；l6_soda_pop（独立流行）、l7_night_market（都市流行）、
l8_weekend_ride（新浪潮强力流行）是新写的。arrange.py 里有段落时间线、移调和即兴独奏生成。
压缩：`ffmpeg -i x.wav -codec:a libmp3lame -b:a 160k x.mp3`
