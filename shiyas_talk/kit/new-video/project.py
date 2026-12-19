"""Everything about this video that the pipeline needs. Fill it in step by step; example-ksum/project.py is a finished one.

Times in SEG and EDL are seconds in the recording. Frame numbers are frames of the cut video (base.mp4) at 30 fps.
"""
SRC = 'RECORDING'
HDR = True                     # iPhone HDR recording (ffprobe shows color_transfer=arib-std-b67). False for normal video
LANG = 'ml'                    # script of the spoken words: 'ml' Malayalam, 'en' Latin. Other scripts: add a romaniser in align.py

# ---- the shot: check these on frames/ges_0.jpg and on the plates test ----------------------------------------
Y0 = 768                       # top of the band that holds the speaker (just above the head at its highest); a multiple of 32
HAND_Y0 = 800                  # top of the band searched for hands
TABLE = (1560, 1640)           # rows where the blurred room hands over to the sharp table edge; None if there is no table
WB = (1.02, 1.0, .985)         # blue, green, red gain. Neutral is (1, 1, 1); this removes a warm orange cast
SKIN = ((.36, .48), (.24, .36), (.16, .30))   # skin test for the hand layer; retune if the hand layer is patchy on the plates test

# ---- align.py: what was said, take by take ----------------------------------------------------------
# (start s, end s, "the words exactly as spoken"). Boundaries inside silences. Numbers written as spoken words.
# Keep false starts and repeats here; they are removed in EDL.
SEG = [
    # (7.0, 11.75, "..."),
]
EN = {}                        # Latin words the aligner would misread: {"KSUM": "kesam", "DM": "diem"}

# ---- edl.py: the takes to keep, in order -----------------------------------------------------------
# (id, start s, end s). Cut every pause over 0.3 s, every repeat and false start; leave 0.15-0.2 s of air around words.
EDL = [
    # ("hook", 7.28, 11.25),
]
WORD_FIX = {}                  # {word: (start s, end s)} timings corrected by ear; {word: None} drops a cut-out word

# ---- caps.py: captions, one token per spoken word ------------------------------------------------
# *key word (gold)   !warning word (red)   _join to previous   +extra token   | end of phrase (2-4 words each)
# Write English words in Latin script. Mark one or two key words per phrase, never all of them.
CAPS = """
"""
CAPS_OVERRUN = ()

# def caps_fix(W):             # optional: move, insert or drop words that sit on a cut. See example-ksum/project.py
#     return W

# ---- the scene, shared with Remotion ------------------------------------------------------------------------
TAIL = 49                      # frames the end card holds after the last footage frame
CHAP = []                      # chapter cuts (frame numbers): 4 to 7 a reel. Each gets a light leak and a whoosh

# ---- sound (audio.py) ------------------------------------------------------------------------------------------
# (start frame, end frame, beats, "chords", mood). Sections meet on cuts and cover 0..END. Moods are listed in audio.py.
SCORE = [
    # (0, 120, 6, 'Bm G', 'hook'),
]
HOLES = []                     # (from, to) frames where the music drops out: one beat of silence under the hook's turn
END = 0                        # frame the final chord lands: 22 frames after the end sequence's `go`
