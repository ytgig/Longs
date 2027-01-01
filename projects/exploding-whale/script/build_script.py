import re
from parts import PARTS
plain = lambda tx: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', ' ', tx)).strip()
tot = 0; acc = 0.0
RATE = 3.19  # words per second with pauses, measured on the mountain video (1195 words in 375 s)
rows = []
for i, (n, tx, v, m) in enumerate(PARTS, 1):
    w = len(plain(tx).split()); rows.append((i, n, w, acc)); acc += w / RATE; tot += w
if __name__ == '__main__':
    for r in rows: print('%2d %-28s %4d  %d:%02d' % (r[0], r[1], r[2], r[3]//60, r[3]%60))
    print('TOTAL', tot, 'words', '%d:%02d' % (acc//60, acc%60))

def md():
    from ru import RU
    o = ["# They Blew Up a Dead Whale and It Went Too Far: сценарий v3 (2027-01-01)", "",
     f"**{tot} слов, примерно {int(acc//60)}:{int(acc%60):02d}** с паузами (темп измерен по первому видео). Голос один, твой. Текст в кавычках персонаж на экране «говорит» ртом, но читаешь его тоже ты.",
     "", "Шкала в углу вместо вулкана: NORMAL → WEIRD → BAD IDEA → TOO FAR. Титров пять: THE WHALE, THE PLAN, THE WARNING, THE BLAST, THE LAST PIECE.", "", "---", ""]
    for (i, n, w, a), (_, tx, _, _), (v, m) in zip(rows, PARTS, RU):
        o += [f"## {i}. {n} ({int(a//60)}:{int(a%60):02d})", "", plain(tx), "", f"*В кадре:* {v}", "", f"*Шкала:* {m}", ""]
    o += ["---", "", "## Версия для ElevenLabs v4 (те же слова, плюс теги)", "", "```", eleven(), "```", "", "---", "", open('facts.md').read()]
    return '\n'.join(o)
def eleven(): return '\n\n'.join(tx for _, tx, _, _ in PARTS)
if __name__ == '__main__':
    open('eleven_v4.txt','w').write(eleven()+'\n'); open('../SCRIPT.md','w').write(md())
