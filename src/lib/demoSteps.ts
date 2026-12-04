import type { Lang } from '../types'

type P = [number, number]
export interface Pose {
  head: P
  neck: P
  hip: P
  eA: P
  hA: P
  eB: P
  hB: P
  kA: P
  fA: P
  kB: P
  fB: P
}

export type Scene = 'ground' | 'bike'

/** Exercises with no photo frames: a drawn stick-figure loop instead. */
export const DRAWN: Record<string, { scene: Scene; poses: Pose[]; ms: number }> = {}

const STAND: Pose = {
  head: [120, 30], neck: [120, 46], hip: [120, 92],
  eA: [124, 68], hA: [124, 92], eB: [116, 68], hB: [116, 92],
  kA: [122, 120], fA: [128, 146], kB: [118, 120], fB: [112, 146],
}

DRAWN['jumping-jacks'] = {
  scene: 'ground',
  ms: 520,
  poses: [
    { ...STAND, eA: [112, 68], hA: [108, 92], eB: [128, 68], hB: [132, 92], kA: [117, 120], fA: [115, 146], kB: [123, 120], fB: [125, 146] },
    { ...STAND, eA: [100, 32], hA: [86, 14], eB: [140, 32], hB: [154, 14], kA: [104, 120], fA: [90, 146], kB: [136, 120], fB: [150, 146] },
  ],
}

DRAWN['calf-raises'] = {
  scene: 'ground',
  ms: 900,
  poses: [
    STAND,
    { ...STAND, head: [120, 18], neck: [120, 34], hip: [120, 80], eA: [124, 56], hA: [124, 80], eB: [116, 56], hB: [116, 80], kA: [122, 112], kB: [118, 112] },
  ],
}

const SQUAT: Pose = {
  head: [112, 74], neck: [116, 86], hip: [88, 112],
  eA: [126, 112], hA: [136, 144], eB: [122, 112], hB: [130, 144],
  kA: [120, 108], fA: [100, 144], kB: [116, 110], fB: [94, 144],
}
const PLANK: Pose = {
  head: [176, 96], neck: [164, 102], hip: [104, 120],
  eA: [166, 124], hA: [168, 144], eB: [160, 124], hB: [162, 144],
  kA: [78, 132], fA: [48, 144], kB: [74, 132], fB: [42, 144],
}
const JUMP: Pose = {
  head: [120, 14], neck: [120, 30], hip: [120, 76],
  eA: [124, 14], hA: [126, -2], eB: [118, 14], hB: [118, -2],
  kA: [124, 102], fA: [116, 120], kB: [116, 102], fB: [108, 118],
}
DRAWN['burpees'] = { scene: 'ground', ms: 650, poses: [STAND, SQUAT, PLANK, SQUAT, JUMP] }

DRAWN['pike-push-ups'] = {
  scene: 'ground',
  ms: 1000,
  poses: [
    { head: [170, 96], neck: [158, 100], hip: [108, 56], eA: [164, 124], hA: [170, 144], eB: [160, 124], hB: [166, 144], kA: [80, 100], fA: [54, 144], kB: [78, 100], fB: [48, 144] },
    { head: [176, 126], neck: [160, 112], hip: [108, 56], eA: [148, 126], hA: [170, 144], eB: [144, 126], hB: [166, 144], kA: [80, 100], fA: [54, 144], kB: [78, 100], fB: [48, 144] },
  ],
}

const ARMS_UP: Pose = { ...STAND, neck: [119, 46], eA: [123, 28], hA: [121, 10], eB: [117, 28], hB: [119, 10] }
const FOLD: Pose = {
  head: [162, 124], neck: [150, 112], hip: [112, 90],
  eA: [154, 128], hA: [158, 144], eB: [148, 128], hB: [152, 144],
  kA: [115, 118], fA: [120, 146], kB: [111, 118], fB: [112, 146],
}
DRAWN['yoga'] = { scene: 'ground', ms: 1500, poses: [STAND, ARMS_UP, FOLD, ARMS_UP] }

const bikeHead: Pose = { head: [140, 48], neck: [128, 58], hip: [98, 78], eA: [148, 68], hA: [156, 78], eB: [146, 66], hB: [154, 77], kA: [0, 0], fA: [0, 0], kB: [0, 0], fB: [0, 0] }
const legs: [P, P, P, P][] = [
  [[140, 80], [127, 122], [134, 99], [97, 122]],
  [[138, 91], [123, 133], [139, 88], [101, 111]],
  [[134, 99], [112, 137], [140, 73], [112, 107]],
  [[133, 102], [101, 133], [139, 71], [123, 111]],
  [[134, 99], [97, 122], [140, 80], [127, 122]],
  [[139, 88], [101, 111], [138, 91], [123, 133]],
  [[140, 73], [112, 107], [134, 99], [112, 137]],
  [[139, 71], [123, 111], [133, 102], [101, 133]],
]
DRAWN['cycling'] = {
  scene: 'bike',
  ms: 170,
  poses: legs.map(([kA, fA, kB, fB]) => ({ ...bikeHead, kA, fA, kB, fB })),
}

export interface DemoSteps {
  en: string[]
  ta: string[]
}

export const STEPS: Record<string, DemoSteps> = {
  'push-ups': {
    en: ['Hands under shoulders, body in one straight line from head to heels.', 'Lower your chest until the elbows are near 90°.', 'Push the floor away to straighten the arms.', 'Keep the core tight and do not let the hips sag.'],
    ta: ['கைகளை தோள்களுக்கு கீழே வைங்க; தலை முதல் குதிகால் வரை உடல் நேர்கோட்டில் இருக்கணும்.', 'முழங்கை 90° ஆகுற வரை நெஞ்சை கீழே இறக்குங்க.', 'தரையை தள்ளி கைகளை நேராக்குங்க.', 'வயிற்றை இறுக்கி வைங்க; இடுப்பு தொங்கக் கூடாது.'],
  },
  squats: {
    en: ['Stand with feet about shoulder-width apart.', 'Push the hips back and sit down, knees tracking over the toes.', 'Go down until thighs are near parallel, chest up.', 'Drive through the heels to stand back up.'],
    ta: ['கால்களை தோள் அகலத்துக்கு வைத்து நில்லுங்க.', 'இடுப்பை பின்னால் தள்ளி உக்காருங்க; முழங்கால் கால் விரல் திசையிலேயே போகணும்.', 'தொடை தரைக்கு சமமாகும் வரை இறங்குங்க; நெஞ்சு நிமிர்ந்து இருக்கணும்.', 'குதிகாலால் தள்ளி எழுந்து நில்லுங்க.'],
  },
  'pull-ups': {
    en: ['Hang from the bar with arms straight and shoulders down.', 'Pull your elbows toward your ribs until the chin clears the bar.', 'Lower slowly under control to a full hang.', 'Cannot do one yet? Practise slow lowering (negatives).'],
    ta: ['கைகள் நேராக, தோள்கள் கீழே இருக்க பாரில் தொங்குங்க.', 'முழங்கையை விலா பக்கம் இழுத்து தாடை பாருக்கு மேல போகும் வரை மேல ஏறுங்க.', 'மெதுவா கட்டுப்பாடோடு கீழே இறங்குங்க.', 'இன்னும் முடியலையா? மெதுவா இறங்கும் பயிற்சி (negatives) பண்ணுங்க.'],
  },
  plank: {
    en: ['Forearms on the floor, elbows under shoulders.', 'Body in one line from head to heels, glutes and core tight.', 'Do not let the hips sag or pike up.', 'Breathe steadily and hold for the time you set.'],
    ta: ['முன்கைகளை தரையில் வைங்க; முழங்கை தோளுக்கு கீழே இருக்கணும்.', 'தலை முதல் குதிகால் வரை நேர்கோடு; வயிறும் புட்டமும் இறுக்கமா.', 'இடுப்பு தொங்கவோ மேல தூக்கவோ கூடாது.', 'சீரா மூச்சு விட்டு, வெச்ச நேரம் வரை பிடிச்சிருங்க.'],
  },
  lunges: {
    en: ['Stand tall, then step one foot well forward.', 'Lower until both knees are near 90°, back knee just above the floor.', 'Push back through the front heel to return.', 'Switch legs and keep the torso upright.'],
    ta: ['நிமிர்ந்து நின்னு, ஒரு காலை முன்னால நல்லா வையுங்க.', 'ரெண்டு முழங்காலும் ~90° ஆகுற வரை கீழே இறங்குங்க.', 'முன் குதிகாலால் தள்ளி திரும்ப வாங்க.', 'காலை மாத்துங்க; உடம்பு நிமிர்ந்தே இருக்கணும்.'],
  },
  burpees: {
    en: ['Stand, then squat and put your hands on the floor.', 'Jump or step the feet back to a plank.', 'Hop the feet back in under your hips.', 'Stand and jump up with the arms overhead. Step instead of jumping if the knees complain.'],
    ta: ['நின்னு, குந்தி கைகளை தரையில் வைங்க.', 'கால்களை பின்னால தாவி/எடுத்து வெச்சு பிளாங்க் நிலைக்கு வாங்க.', 'கால்களை திரும்ப இடுப்புக்கு கீழே கொண்டு வாங்க.', 'எழுந்து கைகளை மேல தூக்கி தாவுங்க. முழங்கால் வலிச்சா தாவாம அடி எடுத்து வைங்க.'],
  },
  running: {
    en: ['Stand tall, eyes ahead, relaxed shoulders.', 'Short quiet steps landing under your hips.', 'Arms bent about 90° swinging forward and back.', 'Keep a pace where you can still speak in short sentences.'],
    ta: ['நிமிர்ந்து, பார்வை முன்னாடி, தோள்கள் தளர்வா.', 'இடுப்புக்கு கீழே விழும்படி சின்ன சத்தமில்லா அடிகள்.', 'கைகளை ~90° மடக்கி முன்னும் பின்னும் ஆட்டுங்க.', 'சின்ன வாக்கியம் பேச முடியுற வேகத்துல ஓடுங்க.'],
  },
  skipping: {
    en: ['Hold the handles at hip height, elbows close to the body.', 'Turn the rope with the wrists, not the shoulders.', 'Small soft jumps on the balls of the feet.', 'Start with short rounds and rest between them.'],
    ta: ['கைப்பிடியை இடுப்பு உயரத்துல, முழங்கையை உடம்புக்கு பக்கத்துல பிடிங்க.', 'கயிறை தோளால இல்ல, மணிக்கட்டால சுத்துங்க.', 'கால் முன்பகுதியில சின்ன மென்மையான தாவல்கள்.', 'சின்ன சுற்றுகளா ஆரம்பிச்சு இடையில ஓய்வு எடுங்க.'],
  },
  cycling: {
    en: ['Seat so the knee is slightly bent at the bottom of the pedal stroke.', 'Light grip on the handlebar, relaxed shoulders.', 'Push and pull the pedals in smooth circles.', 'Keep a steady cadence and add time before speed.'],
    ta: ['பெடல் கீழே இருக்கும்போது முழங்கால் லேசா மடங்கும்படி சீட் வைங்க.', 'ஹேண்டில்பாரை லேசா பிடிங்க; தோள் தளர்வா.', 'பெடலை மென்மையான வட்டமா அழுத்தி இழுங்க.', 'சீரான வேகம்; வேகத்துக்கு முன்னாடி நேரத்தை கூட்டுங்க.'],
  },
  walking: {
    en: ['Stand tall and look ahead.', 'Swing the arms naturally, elbows bent.', 'Roll from heel to toe with steady steps.', 'Brisk enough to feel warm but still able to talk.'],
    ta: ['நிமிர்ந்து முன்னாடி பாருங்க.', 'முழங்கையை மடக்கி கைகளை இயல்பா ஆட்டுங்க.', 'குதிகால் முதல் கால் விரல் வரை சீரா அடி எடுங்க.', 'லேசா சூடு ஏறும் வேகம்; ஆனா பேச முடியணும்.'],
  },
  yoga: {
    en: ['Stand tall with feet together, breathe in.', 'Raise the arms overhead and stretch up.', 'Exhale and fold forward from the hips, knees soft.', 'Rise slowly with a flat back. Never push into pain.'],
    ta: ['கால்களை சேர்த்து நிமிர்ந்து நின்னு மூச்சு இழுங்க.', 'கைகளை மேல தூக்கி நல்லா நீட்டுங்க.', 'மூச்சை விட்டபடி இடுப்பிலிருந்து முன்னால குனியுங்க; முழங்கால் லேசா மடங்கட்டும்.', 'முதுகை நேரா வெச்சு மெதுவா எழுந்து வாங்க. வலி வர்ற அளவுக்கு தள்ளாதீங்க.'],
  },
  'pike-push-ups': {
    en: ['Hands and feet on the floor, hips high in an inverted V.', 'Bend the elbows so the top of the head moves between the hands.', 'Press back up to the inverted V.', 'Keep the legs as straight as you comfortably can.'],
    ta: ['கை, கால்களை தரையில் வெச்சு இடுப்பை உயர்த்தி தலைகீழ் V வடிவம் செய்யுங்க.', 'முழங்கையை மடக்கி தலையின் மேல்பகுதி கைகளுக்கு நடுவுல போகும்படி இறங்குங்க.', 'திரும்ப தள்ளி தலைகீழ் V க்கு வாங்க.', 'கால்களை முடிஞ்சவரை நேரா வைங்க.'],
  },
  'glute-bridge': {
    en: ['Lie on your back, knees bent, feet flat on the floor.', 'Press through the heels and lift the hips.', 'Squeeze the glutes at the top so the body makes a straight line.', 'Lower slowly and repeat.'],
    ta: ['மல்லாந்து படுத்து, முழங்காலை மடக்கி பாதங்களை தரையில் வைங்க.', 'குதிகாலால் அழுத்தி இடுப்பை தூக்குங்க.', 'மேலே புட்டத்தை இறுக்குங்க; உடல் நேர்கோடாகணும்.', 'மெதுவா இறக்கி திரும்ப செய்யுங்க.'],
  },
  'jumping-jacks': {
    en: ['Stand with feet together and arms at your sides.', 'Jump the feet apart while the arms swing overhead.', 'Jump back to the start position.', 'Land softly with a slight bend in the knees.'],
    ta: ['கால்களை சேர்த்து, கைகள் பக்கவாட்டுல நில்லுங்க.', 'தாவி கால்களை விரிங்க; கைகளை மேல தூக்குங்க.', 'திரும்ப தாவி ஆரம்ப நிலைக்கு வாங்க.', 'முழங்கால் லேசா மடங்கி மென்மையா இறங்குங்க.'],
  },
  'mountain-climbers': {
    en: ['Start in a high plank, hands under shoulders.', 'Drive one knee toward the chest.', 'Switch legs quickly, like running in place.', 'Keep the hips level and the core tight.'],
    ta: ['கைகளை தோளுக்கு கீழே வெச்சு உயர் பிளாங்க் நிலையில ஆரம்பிங்க.', 'ஒரு முழங்காலை நெஞ்சு பக்கம் இழுங்க.', 'வேகமா கால் மாத்துங்க, இடத்துல ஓடுற மாதிரி.', 'இடுப்பு சமமா, வயிறு இறுக்கமா இருக்கணும்.'],
  },
  crunches: {
    en: ['Lie on your back, knees bent, hands by the head or across the chest.', 'Curl the ribs toward the hips and lift the shoulders.', 'Exhale as you lift; do not pull on the neck.', 'Lower slowly, keeping the low back on the floor.'],
    ta: ['மல்லாந்து படுத்து முழங்காலை மடக்கி, கைகளை தலைக்கு பக்கத்துல/நெஞ்சுல வைங்க.', 'விலா எலும்பை இடுப்பு பக்கம் சுருட்டி தோள்களை தூக்குங்க.', 'தூக்கும்போது மூச்சை விடுங்க; கழுத்தை இழுக்காதீங்க.', 'கீழ் முதுகு தரையிலேயே இருக்க, மெதுவா இறங்குங்க.'],
  },
  superman: {
    en: ['Lie face down with arms stretched forward.', 'Lift the arms, chest and legs a little off the floor.', 'Hold for a second and squeeze the back and glutes.', 'Lower with control and repeat.'],
    ta: ['குப்புற படுத்து கைகளை முன்னால நீட்டுங்க.', 'கை, நெஞ்சு, கால்களை லேசா தரையிலிருந்து தூக்குங்க.', 'ஒரு நொடி பிடிச்சு முதுகையும் புட்டத்தையும் இறுக்குங்க.', 'கட்டுப்பாடோட இறக்கி திரும்ப செய்யுங்க.'],
  },
  'calf-raises': {
    en: ['Stand tall, feet hip-width apart. Hold a wall if you need balance.', 'Rise up onto the balls of the feet.', 'Pause at the top for a second.', 'Lower the heels slowly and repeat.'],
    ta: ['நிமிர்ந்து, கால்களை இடுப்பு அகலத்துல வைங்க. தேவைன்னா சுவரை பிடிங்க.', 'கால் முன்பகுதிமேல எழும்புங்க.', 'மேலே ஒரு நொடி நில்லுங்க.', 'குதிகாலை மெதுவா இறக்கி திரும்ப செய்யுங்க.'],
  },
}

export function stepsFor(id: string, lang: Lang): string[] | null {
  const entry = STEPS[id]
  return entry ? entry[lang === 'ta' ? 'ta' : 'en'] : null
}
