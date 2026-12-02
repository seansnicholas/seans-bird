# Builds the ffmpeg filtergraph for the final composite:
# base video -> blurred crossfade under the end card (from 21.5s, 0.8s ease)
# -> transparent referral card overlay (21.5s..24.0s)
# -> caret cover + referral code typed char by char (JetBrains Mono Bold 62px,
#    field geometry from make.fun/press/manifest.json, 9:16 card).
from PIL import ImageFont

CODE = 'z54c75ez'
FONT = 'fonts/JetBrainsMono-Bold.ttf'
SIZE = 62
# 9:16 card field geometry (manifest referral_card.fields.9:16)
FIELD_X, CODE_Y = 210, 1240
CARET = dict(x=208, y=1230, w=9, h=82)
CARD_START = 21.5          # card overlays the last 3.5s of the 25s film
TYPE_START = CARD_START + 1.433  # field comes to rest 1.433s into the card
TYPE_STEP = 0.09           # seconds per typed character

font = ImageFont.truetype(FONT, SIZE)
adv = font.getlength('z')
print('mono advance at 62px:', adv)

parts = []
parts.append('[0:v]split=2[base][tomod]')
parts.append('[tomod]gblur=sigma=28,eq=saturation=0.35[blurred]')
parts.append('[blurred]fade=t=in:st=21.5:d=0.8:alpha=1[blurredf]')
parts.append('[base][blurredf]overlay=0:0[bg]')
parts.append('[1:v]setpts=PTS+21.5/TB[card]')
parts.append('[bg][card]overlay=0:0[withcard]')
prev = 'withcard'
parts.append(
    f"[{prev}]drawbox=x={CARET['x']}:y={CARET['y']}:w={CARET['w']}:h={CARET['h']}"
    f":color=white:t=fill:enable='gte(t,{TYPE_START:.3f})'[covered]"
)
prev = 'covered'
for i, ch in enumerate(CODE):
    x = FIELD_X + i * adv
    t0 = TYPE_START + i * TYPE_STEP
    out = f'c{i}'
    parts.append(
        f"[{prev}]drawtext=fontfile={FONT}:text='{ch}':fontsize={SIZE}"
        f":fontcolor=#191419:x={x:.1f}:y={CODE_Y}:enable='gte(t,{t0:.3f})'[{out}]"
    )
    prev = out
parts.append(f'[{prev}]format=yuv420p[vout]')

with open('filtergraph.txt', 'w') as f:
    f.write(';\n'.join(parts) + '\n')
print('filtergraph.txt written,', len(parts), 'filters')
