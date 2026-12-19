"""Sound effects of the KSUM reel: one line of cues per visual event, on the frame it happens.
S(frame, sound, gain, pan, reverb). Pan follows the graphic: left hand about -.4, right hand about +.4.
"""
from sound import *
from project import CHAP

# hook: title lands; bulb pops into the palm and lights; three coins appear; power-down and thud on "FUND ഇല്ല!"
S(0, boom(), .20); S(38, popx(480), .2, -.4); S(44, bell(78), .075, -.4, .8)
for i in range(3): S(67 + i * 2, coin(), .05, .4)
S(82, slide(620, 130, .45), .06); S(81, thud(), .16)
S(99, tick(1500), .08)
# the chest: arrives, rattles five times, creaks open, light and coins pour out, the light flies to the hands
S(149, whoosh(.4), .10, -.4); S(154, thud(), .16, -.4)
for q, fq in ((176, 200), (180, 230), (183, 205), (186, 240), (189, 215)): S(q, knock(fq), .13, -.4)
S(190, creak(), .07, -.4); S(196, whoosh(.5, 500, 6500, .4), .12, -.3)
for i, n in enumerate((74, 78, 81, 86, 90)): S(196 + i * 1.7, bell(n, 1.5), .06, -.4 + .1 * i, 1)
for i in range(7): S(199 + i * 3.1, coin(), .035, -.5 + .1 * i)
S(219, whoosh(.7, 500, 5200, .8), .13, -.1)
# the KSUM card forms between the hands; the big reveal word lands
S(237, popx(520), .16); S(237, bell(86, 1), .05, 0, .9); S(285, boom(), .26); S(286, bell(74), .09, 0, .9); S(286, bell(81), .05, 0, .9)
# Innovation Grant card; LOAN card pops, is stamped, and is flicked away; grant coin; "no repayment" card
S(414, whoosh(.3), .08, -.4); S(417, popx(600), .15, -.4); S(551, popx(420), .17, .3); S(562, thud(), .24, .3); S(566, whoosh(.42, 700, 5200, .35), .17, .6)
S(604, coin(), .085, -.3); S(655, popx(560), .16); S(660, bell(81), .06, 0, .8); S(750, tick(1400), .07)
chapters(CHAP)
# three stage cards, rising pitch; bulb; amount card; struck-through card with its green answer
for i, a in enumerate((836, 848, 860)): S(a, popx(480 * [1, 1.19, 1.5][i]), .2, -.4 + .4 * i); S(a - 3, whoosh(.28), .07)
S(946, bell(78), .07, -.4, .8); S(945, popx(500), .15, -.4); S(1001, popx(560), .16, .4); S(1012, coin(), .07, .4)
S(1079, whoosh(.3), .08, -.4); S(1094, whoosh(.24, 1800, 5200), .10, -.4); S(1102, popx(720), .16, -.4)
# the phone: appears, spins with a rising glide, lands finished; section title
S(1147, popx(440), .15); S(1194, slide(220, 660, .62), .04); S(1196, whoosh(.6, 300, 3600, .8), .12); S(1213, bell(81), .075, 0, .9); S(1213, thud(), .12); S(1241, boom(), .13)
# amounts: ticks while the number counts up, a clink when it lands, then a shower of coins
for i in range(6): S(1285 + i * 2, tick(1700 + i * 90), .045)
S(1297, coin(), .09); [S(1300 + i * 4.3, coin(), .028, (-1) ** i * .6) for i in range(8)]; S(1341, tick(1400), .06)
for i in range(6): S(1442 + i * 3.4, tick(1700 + i * 110), .045)
S(1438, whoosh(.4), .09); S(1463, coin(), .10); [S(1467 + i * 4.1, coin(), .028, (-1) ** i * .6) for i in range(8)]; S(1463, bell(81), .05, 0, .8); S(1555, thud(), .14)
# growth bars rise one by one, rising pitch; scale-up card
for i in range(5): S(1561 + i * 3.4, popx(400 * 1.16 ** i), .13, -.5 + .25 * i)
S(1562, whoosh(.6, 400, 5000, .6), .12); S(1612, popx(600), .15, -.4); S(1617, coin(), .08, -.3)
# caution: two low bells a semitone apart; selected / not selected
S(1671, bell(62, .7), .10, -.3, .5); S(1678, bell(61, .8), .10, -.3, .5); S(1766, popx(680), .15, -.4); S(1770, thud(), .17, .4)
# checklists: panel in, a tick per row; numbered badges land
S(1811, whoosh(.36), .10, .4)
for i in range(5): S(1824 + i * 7, tick(1500 + i * 120), .065, .4)
S(1907, whoosh(.36), .09); S(1947, popx(560), .18, -.3); S(1981, popx(660), .18, -.3); S(2002, tick(1800), .07)
# the bulb returns, dims and relights
S(2095, popx(500), .15, -.4); S(2098, bell(78), .07, -.4, .8); S(2122, slide(520, 140, .4), .045); S(2192, slide(180, 540, .42), .04); S(2203, bell(81), .075, 0, .9)
# portal window and its button; DM bubble and its badge
S(2263, whoosh(.38), .11, .4); S(2298, tick(1900), .10, .3); S(2403, whoosh(.36, 500, 5000), .12, .2); S(2417, popx(620), .17, .3); S(2422, bell(86, .7), .07, .4, .6)
# the close: the light is born, pulses, flies up, and three bells spell the home chord as the name settles
S(2463, bell(86, 1.6), .035, 0, 1); S(2500, bell(81, 1.8), .04, 0, 1)
S(2549, whoosh(1.15, 420, 2600, .5), .085, .25, .6)
for m, d in ((69, 0), (74, 2), (81, 4)): S(2572 + d * 1.5, bell(m, 2.4), .05, (-1) ** d * .2, 1)
