# Writes CHANGES.md and BIBLE.md (story-illustrator: bible -> references -> shot list) from src/timeline.json
import json
t = json.load(open('src/timeline.json', encoding='utf-8'))
CAST = {'amma': 'Old mother. Deep-blue saree, gold border, dark-green blouse, grey-streaked bun, red bindi.',
        'baba': 'Old father. Mustard kurta, white stole and dhoti, red turban, grey moustache.',
        'rani': 'Rich daughter-in-law. Purple saree, magenta blouse, high bun, extra gold.',
        'meena': 'Poor daughter. Coral-pink saree, yellow blouse, long black braid.',
        'ramu': 'Meena\'s husband. Blue kurta, white dhoti, black hair and moustache.'}
LOC = {'card': 'Black disclaimer card', 'yard': 'Snowy village road, day', 'rich': "Rani's sitting room, diwan", 'yard2': 'Snowy village road, colder grade',
       'poor': "Meena's home, cot and fire pan", 'floor': "Meena's home, meal on the floor", 'night': "Meena's home at night, lantern",
       'door': 'Closed door at night, knocking hand', 'sunrise': 'Village at sunrise', 'morning': "Meena's home next morning", 'mansion': "Haveli courtyard"}
STAGE = {'yard': 'amma,baba', 'yard2': 'amma,baba', 'rich': 'rani,amma,baba', 'poor': 'ramu,meena,amma,baba', 'floor': 'ramu,meena', 'night': 'ramu,meena', 'morning': 'ramu,rani,meena,amma,baba', 'mansion': 'meena,amma'}
def framed(s):
    c = s['cam']
    if ':' in c: return c.split(':')[1].replace(',', ', ')
    return STAGE.get(s['scene'], '-').replace(',', ', ')
b = ['# Visual bible', '', '## Cast (locked; reference sheets in images/reference)'] + [f'- **{k}**: {v}' for k, v in CAST.items()]
b += ['', '## Locations (plates in public/bg, source plates in images/plates)'] + [f'- **{k}**: {v}' for k, v in LOC.items() if k != 'card']
b += ['', '## Prop state', '- Fire pan: burning in the poor home (welcome and morning); none in the rich house.', '- Thalis and water pot: floor meal only.', '- Cot: elders sit cross-legged on it in the poor home.', '- Lantern: floor meal and night.',
      '', '## Shot list and characters in frame', '| # | Start | Sec | Location | Camera | In frame |', '|--|--|--|--|--|--|']
for i, s in enumerate(t['shots'], 1):
    sec = s['start'] / 24
    b.append(f"| {i} | {int(sec//60)}:{sec%60:04.1f} | {s['frames']/24:.1f} | {s['scene']} | {s['cam']} | {framed(s)} |")
open('BIBLE.md', 'w', encoding='utf-8').write('\n'.join(b) + '\n')

lines = [(i, l) for i, s in enumerate(t['shots'], 1) for l in s['lines']]
orig = [x for x in lines if x[1]['origin'] == 'o']
added = [x for x in lines if x[1]['origin'] != 'o']
row = lambda i, l: f"| {i} | {l['who']} | {l['text']} |"
c = ['# Changes', '',
     '## Source limitation (important)',
     '`ghar_preview.mp4` has **no audio stream and no subtitles**. Its dialogue cannot be recovered from the file.',
     'Events, order, costumes and locations were taken from its pictures. The "original" lines below come from the example `story.json` in `SKILL.md`, the closest written script of that story; a few were matched to shots by judgement. Please check them against your own script if you have one.', '',
     f'## Original lines kept ({len(orig)})', '| Shot | Who | Line |', '|--|--|--|'] + [row(*x) for x in orig]
c += ['', f'## Added lines ({len(added)})', '| Shot | Who | Line |', '|--|--|--|'] + [row(*x) for x in added]
c += ['', 'Adapted: the script\'s "आग बुझा दो, लकड़ी महँगी आती है" became Rani\'s "आग भूल जाइए, लकड़ी महँगी आती है!", and "बेटी" was added to Amma\'s quilt line.',
      '', '## Added reaction shots and staging (same events)',
      '- Cut-ins of the listener or speaker inside each event (close-ups and two-shots), and a silent Rani reaction before the parents are back outside.',
      '- Night: two reaction shots of Meena and Ramu around the knock, plus a second knock.',
      '- Morning: Ramu is also in the room and has the last line there (the preview shows only Rani, Meena and the parents).',
      '- Elders sit cross-legged on the cot (reference-frame staging); the preview had them sitting with legs down.',
      '', '## Interpretations (the silent preview does not say)',
      '- The knocking hand is Rani\'s (she is the next new arrival).',
      '- In the morning Rani apologises and is forgiven. The preview shows her in the poor home but not what she says.',
      '- Meena calls Rani "भाभी" and the parents call her "बहू".']
open('CHANGES.md', 'w', encoding='utf-8').write('\n'.join(c) + '\n')
print(len(orig), 'original,', len(added), 'added')
