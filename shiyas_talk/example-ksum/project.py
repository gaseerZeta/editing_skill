"""Everything about one video that the pipeline needs. This is the KSUM Innovation Grant reel (Malayalam, 88 s),
the reel this skill was made from. Copy the shape, replace the content.

Public copy: the spoken transcript is not published. SEG keeps every take's times but only the first take's words,
and CAPS keeps its first three lines (the hook and the reveal, which are also on screen). The numbers are all real.

All times in SEG and EDL are seconds in the recording. All frame numbers are frames of the cut video at 30 fps.
"""
SRC = '../ksum_startup.MOV'   # the recording (iPhone, vertical, HDR)
HDR = True                     # False for a normal (SDR) recording
LANG = 'ml'                    # script of the spoken words: 'ml' Malayalam, 'en' Latin

# ---- the shot ---------------------------------------------------------------------------------------------
Y0 = 768                       # top of the band that holds the speaker; a multiple of 32. Cut-outs cover Y0..1920
HAND_Y0 = 800                  # top of the band searched for hands
TABLE = (1560, 1640)           # rows where the blurred room hands over to the sharp table; None if there is no table
WB = (1.02, 1.0, .985)         # blue, green, red gain that removes the room's orange cast
SKIN = ((.36, .48), (.24, .36), (.16, .30))   # skin test for the hand layer; retune on the plates test if hands look patchy

# ---- align.py: what was said, take by take (boundaries inside silences; numbers written as spoken) --------------
SEG = [
(7.0,11.75,"ഒരു അടിപൊളി സ്റ്റാർട്ടപ്പ് ഐഡിയ കയ്യിലുണ്ട് പക്ഷേ ഫണ്ട് ഇല്ല എന്ത് ചെയ്യും"),
(13.1,20.5,"..."),
(29.1,33.6,"..."),
(36.0,39.2,"..."),
(44.0,52.3,"..."),
(52.9,61.2,"..."),
(68.2,75.0,"..."),
(78.4,88.2,"..."),
(93.3,106.2,"..."),
(110.3,116.2,"..."),
(129.2,135.2,"..."),
(139.8,146.2,"..."),
(150.1,162.9,"..."),
(170.2,178.3,"..."),
(180.7,190.6,"..."),
(191.8,204.2,"..."),
]
EN = {"KSUM": "kesam", "Kerala": "kerala", "Startup": "startup", "Mission": "mission", "DM": "diem", "Thank": "thank", "you": "you"}

# ---- edl.py: the cut. 207 s of recording -> 86 s. Whole second take (13-20 s) dropped: it repeats the hook --
EDL = [("hook",7.28,11.25),("kerala",29.55,33.17),("ksum",36.22,39.45),("agency",44.36,46.78),("innov",49.35,52.35),
("notloan",53.15,57.78),("means",58.30,58.88),("norepay",59.05,61.00),("stages",68.45,74.95),
("idea1",78.62,81.45),("idea2",81.92,84.20),("idea3",85.32,88.10),
("proto1",93.55,95.32),("proto2",96.90,98.50),("prod3",101.00,102.65),("prod4",104.42,106.27),
("women",110.60,116.10),("scale1",129.70,132.90),("scale2",133.37,135.10),
("caution1",140.08,142.20),("caution2",143.34,145.95),("eval1",150.42,152.55),("eval2",154.50,156.00),("req",158.08,162.50),
("close1",170.62,173.40),("close2",174.27,177.90),("portal",181.02,184.40),("dm",192.12,195.95),("end",198.78,203.72)]
# word timings corrected by ear and with `align.py probe` (the false start "തിരിച്ചടയ്ക്കണം" is cut out)
WORD_FIX = {"എന്ത്": (10.6, 10.8), "ഈ": (59.13, 59.2), "തുക": (59.2, 59.5), "തിരിച്ചടയ്ക്കണം": None,
            "തിരിച്ചടയ്ക്കണമെന്നില്ല": (59.55, 60.5), "അതിനർത്ഥം": (58.36, 58.82)}

# ---- caps.py: captions. English words in Latin script, as the audience writes them ---------------------------
CAPS = """ഒരു അടിപൊളി Startup *Idea കയ്യിലുണ്ട് | പക്ഷേ !Fund !ഇല്ല | എന്ത് *ചെയ്യും? |
നമ്മുടെ *കേരളത്തിൽ തന്നെ | ഇതിനൊരു സംവിധാനമുണ്ടെന്ന് | എത്രപേർക്ക് *അറിയാം? |
Kerala Startup Mission | അതായത് *KSUM |
"""
CAPS_OVERRUN = ('means',)


def caps_fix(W):
    """Hand corrections where a word sits on a cut: found by reading the caps.py printout against the video."""
    for w in W:
        if w['w'] == 'അതിന്' and w['seg'] == 'scale1': w['s'], w['e'], w['seg'] = 1602, 1609, 'scale2'
    i = [k for k, w in enumerate(W) if w['seg'] == 'caution1'][0]; W.insert(i, dict(w='പക്ഷേ', s=1653, e=1664, seg='caution1'))
    i = [k for k, w in enumerate(W) if w['seg'] == 'scale2'][-1]; W.insert(i + 1, dict(w='ഉണ്ട്', s=1633, e=1638, seg='scale2'))
    return [w for w in W if w['w'] != 'you']


# ---- the scene, shared with Remotion (reel/src/edit.json) ---------------------------------------------------
TAIL = 49                                             # frames the end card holds on the frozen last frame
CHAP = [702, 896, 1132, 1504, 1652, 2035, 2227]       # chapter cuts: each gets a light leak and a whoosh

# ---- sound (audio.py). Sections follow the story; each mood starts exactly on its cut ----------------------
#        start, end, beats, chords (one per bar of 4 beats), mood
SCORE = [(0,120,6,'Bm G','hook'),(120,286,8,'Em A','wonder'),(286,702,20,'D G Bm G A','confident'),(702,896,9,'Em G','curious'),(896,1132,11,'G D Em','gentle'),
 (1132,1504,18,'Bm G D A A','build'),(1504,1652,7,'G A','peak'),(1652,1902,12,'Bm Fm G','caution'),(1902,2035,6,'Em A','steady'),(2035,2227,9,'G Df Em','heart'),
 (2227,2442,10,'D A Bm','uplift'),(2442,2572,6,'G A','arrive')]
HOLES = [(79, 98)]             # music drops out here: the beat of silence under "FUND ഇല്ല!"
END = 2572                     # the final chord lands here, as the name settles
