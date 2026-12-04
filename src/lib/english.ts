export interface Word {
  w: string
  ta: string
  ex: string
}

export const WORDS: Word[] = [
  { w: 'confident', ta: 'தன்னம்பிக்கை உள்ள', ex: 'I feel confident when I speak English slowly.' },
  { w: 'improve', ta: 'முன்னேற்று', ex: 'I want to improve my English every day.' },
  { w: 'schedule', ta: 'அட்டவணை', ex: 'My schedule is full on Monday.' },
  { w: 'budget', ta: 'வரவு செலவு திட்டம்', ex: 'I keep a monthly budget to control my spending.' },
  { w: 'habit', ta: 'பழக்கம்', ex: 'Exercise is a good habit.' },
  { w: 'goal', ta: 'இலக்கு', ex: 'My goal is to clear all my debt.' },
  { w: 'patient', ta: 'பொறுமையான', ex: 'Please be patient, I am still learning.' },
  { w: 'practice', ta: 'பயிற்சி', ex: 'I practice speaking for ten minutes daily.' },
  { w: 'discipline', ta: 'ஒழுக்கம்', ex: 'Discipline matters more than motivation.' },
  { w: 'income', ta: 'வருமானம்', ex: 'I am working to increase my income.' },
  { w: 'expense', ta: 'செலவு', ex: 'Food is my biggest expense.' },
  { w: 'saving', ta: 'சேமிப்பு', ex: 'Small savings grow into big savings.' },
  { w: 'opportunity', ta: 'வாய்ப்பு', ex: 'This job is a great opportunity.' },
  { w: 'experience', ta: 'அனுபவம்', ex: 'I have two years of experience.' },
  { w: 'explain', ta: 'விளக்கு', ex: 'Can you explain this again, please?' },
  { w: 'understand', ta: 'புரிந்துகொள்', ex: 'I understand what you mean.' },
  { w: 'prepare', ta: 'தயார் செய்', ex: 'I prepare my plan the night before.' },
  { w: 'manage', ta: 'நிர்வகி', ex: 'I can manage my time well.' },
  { w: 'honest', ta: 'நேர்மையான', ex: 'Be honest with yourself about your money.' },
  { w: 'focus', ta: 'கவனம்', ex: 'I need to focus on one task at a time.' },
  { w: 'strength', ta: 'பலம்', ex: 'Patience is my strength.' },
  { w: 'weakness', ta: 'பலவீனம்', ex: 'Speaking fast is my weakness.' },
  { w: 'challenge', ta: 'சவால்', ex: 'Learning a language is a fun challenge.' },
  { w: 'progress', ta: 'முன்னேற்றம்', ex: 'I can see progress every week.' },
  { w: 'responsible', ta: 'பொறுப்பான', ex: 'I am responsible for my family.' },
  { w: 'deadline', ta: 'கடைசி தேதி', ex: 'The deadline is next Friday.' },
  { w: 'negotiate', ta: 'பேரம் பேசு', ex: 'I will negotiate a better salary.' },
  { w: 'colleague', ta: 'சக ஊழியர்', ex: 'My colleague helped me today.' },
  { w: 'appointment', ta: 'முன்பதிவு சந்திப்பு', ex: 'I have an appointment at five.' },
  { w: 'comfortable', ta: 'வசதியான', ex: 'I am comfortable speaking with friends.' },
  { w: 'remember', ta: 'நினைவில் வை', ex: 'I remember ten new words each week.' },
  { w: 'mistake', ta: 'தவறு', ex: 'Mistakes help me learn.' },
  { w: 'courage', ta: 'தைரியம்', ex: 'It takes courage to speak a new language.' },
  { w: 'invest', ta: 'முதலீடு செய்', ex: 'I will invest after I clear my debt.' },
  { w: 'profit', ta: 'லாபம்', ex: 'I booked a small profit today.' },
  { w: 'loss', ta: 'நஷ்டம்', ex: 'I accept the loss and move on.' },
  { w: 'risk', ta: 'ஆபத்து / ரிஸ்க்', ex: 'I never risk more than I can lose.' },
  { w: 'healthy', ta: 'ஆரோக்கியமான', ex: 'I eat healthy food to stay fit.' },
  { w: 'energy', ta: 'சக்தி', ex: 'I have more energy after a walk.' },
  { w: 'routine', ta: 'தினசரி நடைமுறை', ex: 'My morning routine is simple.' },
]

export const PROMPTS: string[] = [
  'Introduce yourself in two sentences.',
  'Say what you did this morning.',
  'Say what you will do tomorrow.',
  'Describe your favourite food.',
  'Tell me about your family.',
  'Say one goal you have this year.',
  'Describe your town or village.',
  'Say what you did yesterday.',
  'Tell me why you want to learn English.',
  'Say one thing you are good at.',
  'Describe your best friend.',
  'Say what you eat for breakfast.',
  'Tell me about your work or business idea.',
  'Describe the weather today.',
  'Say how you spend your weekend.',
  'Explain how you manage your money.',
  'Tell me about a place you want to visit.',
  'Say what you did for your health today.',
  'Describe your daily routine.',
  'Say one thing you learned this week.',
]

function dayNumber(iso: string): number {
  return Math.floor(Date.parse(iso + 'T00:00:00Z') / 86400000)
}

export function wordOfDay(iso: string): Word {
  return WORDS[dayNumber(iso) % WORDS.length]!
}

export function promptOfDay(iso: string): string {
  return PROMPTS[(dayNumber(iso) * 7) % PROMPTS.length]!
}
