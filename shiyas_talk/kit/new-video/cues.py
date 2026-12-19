"""Sound effects: one line of cues per visual event, on the frame it happens. Write this after the picture is locked.
S(frame, sound, gain, pan, reverb). The palette and typical gains are listed in pipeline/sound.py; example-ksum/cues.py is a finished one.

Recipes
    title lands                boom .20 on frame 0
    card or prop appears       popx .15-.2 on its first frame (+ whoosh .08, 3 frames earlier, if it travels in)
    light switches on          bell(78) .07, a few frames after the pop
    amount counts up           tick every 2 frames, rising pitch; coin .09 when it lands
    something is refused       thud .16-.24
    warning                    bell(62) then bell(61), 7 frames apart
    main reveal                boom .26 one frame before the word, bell(74) + bell(81) on it
    end                        bell(86) as the light is born, bell(81) on the pulse, long whoosh as it flies, bells 69 74 81 on END
Pan toward the graphic: left hand -.4, right hand +.4, centre 0. One sound per event; nothing under plain speech.
"""
from sound import *
from project import CHAP, END

S(0, boom(), .20)
chapters(CHAP)
for m, d in ((69, 0), (74, 2), (81, 4)): S(END + d * 1.5, bell(m, 2.4), .05, (-1) ** d * .2, 1)
