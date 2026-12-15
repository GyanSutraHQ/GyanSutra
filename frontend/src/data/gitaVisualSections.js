// Gyan Sutra's numbered edition. Ranges show editorial reading context, not translations.
// Each tuple starts a new section: [first verse, section theme, symbolic drawing].
export const visualSections = [
  [[1,'The two armies gather','field'],[12,'Conches announce the encounter','shell'],[21,'The chariot moves between the armies','wheel'],[26,'Arjuna recognizes his kin','people'],[32,'The cost of victory','scales'],[40,'Arjuna fears the loss of family practices','people'],[47,'The bow falls silent','bow']],
  [[1,'Arjuna asks for guidance','dialogue'],[11,'The Self and changing bodies','transition'],[28,'Beginnings and endings','transition'],[31,'Duty in Arjuna’s situation','scales'],[39,'Discerning action','paths'],[47,'Action, outcomes, and evenness','scales'],[54,'The person of steady understanding','lamp'],[62,'From attachment to lost discernment','sequence'],[64,'Freedom amid sensory experience','lotus'],[70,'Desires enter like rivers into the sea','water']],
  [[1,'Why act at all?','dialogue'],[5,'Action is unavoidable','wheel'],[9,'Action, offering, and reciprocity','offering'],[17,'Acting without dependence on reward','scales'],[20,'Leadership by example','people'],[27,'Nature acts; ego claims the action','weave'],[33,'Temperament and responsibility','paths'],[36,'How desire clouds judgment','lamp']],
  [[1,'A teaching passed down','thread'],[5,'Krishna’s appearances and dharma','sun'],[11,'Different approaches and their results','paths'],[16,'Action, inaction, and discernment','scales'],[24,'Different forms of offering','offering'],[34,'Learning through inquiry','dialogue'],[36,'Knowledge, trust, and doubt','lamp']],
  [[1,'Renunciation and disciplined action','scales'],[7,'Act without claiming ownership','lotus'],[13,'The embodied self and nature’s actions','door'],[16,'Knowledge illuminates equal vision','sun'],[21,'Contentment not dependent on contact','lamp'],[27,'Gathering the attention','breath']],
  [[1,'The practitioner and the mind','lamp'],[10,'A place and posture for practice','seat'],[16,'Moderation and steadiness','scales'],[20,'Stillness and returning attention','lamp'],[29,'Seeing oneself and others','people'],[33,'The restless mind','wind'],[37,'Arjuna asks what becomes of interrupted practice','dialogue'],[43,'Practice carried forward','paths']],
  [[1,'Knowledge and direct understanding','dialogue'],[4,'Material and living nature','weave'],[7,'A thread through many forms','thread'],[13,'The qualities of nature and delusion','weave'],[16,'Different reasons for devotion','paths'],[20,'Desire and what is sought in worship','offering'],[24,'Knowing what is not immediately apparent','sun']],
  [[1,'Arjuna asks about key terms','dialogue'],[5,'Remembrance at the end of life','transition'],[9,'Collected attention and remembrance','breath'],[16,'Cycles of worlds and time','wheel'],[23,'The two paths described in the teaching','paths']],
  [[1,'Knowledge presented as a path of practice','lamp'],[4,'The relation of the divine and the world','weave'],[11,'Recognition and devotion','sun'],[16,'Offering and what sustains life','offering'],[20,'Temporary rewards and their limits','transition'],[26,'A small offering and daily action','lotus'],[29,'Devotion and the possibility of change','paths']],
  [[1,'Krishna resumes explaining his manifestations','dialogue'],[8,'Knowing the source and sharing understanding','sun'],[12,'Arjuna asks how to recognize the divine','dialogue'],[19,'Recognizing manifestations in the world','sun'],[37,'Excellence and its source','thread']],
  [[1,'Arjuna asks to see the universal form','dialogue'],[5,'A different way of seeing','eye'],[10,'Sanjaya describes the radiance and forms','sun'],[15,'Arjuna beholds the universe in one form','eye'],[23,'Vastness, fear, and consuming fire','flame'],[30,'Time and the course of events','wheel'],[36,'Praise, awe, and apology','dialogue'],[45,'Arjuna asks to see the familiar form again','people'],[52,'Seeing through devotion','eye']],
  [[1,'Worship of the personal and the unmanifest','paths'],[6,'Devotion and steps suited to one’s ability','steps'],[13,'Qualities of a devoted person','people'],[18,'Steadiness amid praise and blame','scales']],
  [[1,'Arjuna asks about nature, self, and knowledge','dialogue'],[2,'The field and its knower','field'],[6,'What makes up the field of experience','weave'],[8,'Qualities described as knowledge','lamp'],[13,'What is to be known','sun'],[20,'Nature and the conscious subject','eye'],[25,'Different approaches to understanding','paths'],[28,'Seeing the same reality in beings','people'],[33,'The witness and the field','sun']],
  [[1,'Krishna introduces the qualities of nature','weave'],[5,'How the three guṇas bind','weave'],[10,'Recognizing which quality predominates','eye'],[14,'The results associated with the guṇas','paths'],[19,'Seeing beyond the interplay of qualities','eye'],[22,'Steadiness beyond the guṇas','scales']],
  [[1,'The inverted tree','tree'],[5,'Freedom from attachments','paths'],[7,'Embodied life and the senses','wind'],[12,'Light and nourishment in the world','sun'],[16,'The perishable, imperishable, and supreme','transition']],
  [[1,'Qualities that support liberation','people'],[4,'Traits that bind','scales'],[7,'Conduct shaped by harmful assumptions','paths'],[12,'Insatiability and its consequences','flame'],[19,'The consequences of destructive conduct','wheel'],[21,'Desire, anger, and greed','door']],
  [[1,'Faith and temperament','dialogue'],[7,'Different orientations to food and practice','offering'],[11,'Motives for an offering','offering'],[14,'Discipline of body, speech, and mind','dialogue'],[17,'Motives for austerity','scales'],[20,'Kinds of giving','people'],[23,'Om Tat Sat in the teaching','thread']],
  [[1,'Arjuna asks about renunciation','dialogue'],[5,'Action and relinquishing attachment','scales'],[13,'The factors involved in action','weave'],[18,'Knowledge, action, and the doer','eye'],[29,'Discernment, resolve, and happiness','paths'],[41,'Temperament, work, and responsibility','wheel'],[49,'From detachment to understanding','lotus'],[56,'Action, trust, and taking refuge','paths'],[63,'Reflecting and responding','dialogue'],[74,'Sanjaya remembers the dialogue','thread']],
];

export const visualMotifs = {
  field: 'M35 140 320 92 605 140M35 180l285-50 285 50M35 225l285-57 285 57M95 248l225-48 225 48M320 82v145',
  shell: 'M214 207c28 18 90 17 130-14s44-66 6-89c-25-15-64-3-73 21s14 49 43 35c18-9 10-26-1-25m23 56 63 13-35-32m58-51 35-10m-23 32 38 3m-37 17 28 16',
  wheel: 'M320 77a77 77 0 1 0 0 154 77 77 0 0 0 0-154Zm0 0v154m-77-77h154m-131-54 108 108m0-108L266 208m54-69a15 15 0 1 0 0 30 15 15 0 0 0 0-30Z',
  people: 'M245 132a23 23 0 1 0 0-46 23 23 0 0 0 0 46Zm150 0a23 23 0 1 0 0-46 23 23 0 0 0 0 46ZM184 214c0-76 122-76 122 0m28 0c0-76 122-76 122 0m-176 0c13-34 67-34 80 0',
  scales: 'M320 81v142m-54 0h108m-139-91h170m-170 0-29 54h58Zm170 0-29 54h58Zm-195 57c10 26 40 26 50 0m120 0c10 26 40 26 50 0',
  bow: 'M232 198C247 107 316 83 413 96L232 198m62-31 84 44m-84-44 24-33',
  dialogue: 'M128 96h203v85H217l-34 28v-28h-55Zm223 30h161v84h-33v22l-30-22h-98m-184-80h115m-115 20h80m137 11h94m-94 20h68',
  transition: 'M157 154a44 44 0 1 0 88 0 44 44 0 0 0-88 0Zm230 0a44 44 0 1 0 88 0 44 44 0 0 0-88 0Zm-112 0h89m-22-19 22 19-22 19',
  paths: 'M138 215c118 0 202-139 362-139M138 215c118 0 202-76 362-76M138 215c138 0 201-10 362-10m-23-150 27 21-27 21m0 21 27 21-27 21m0 24 27 21-27 21',
  lamp: 'M217 181c22 38 57 53 101 53s81-15 103-53H217Zm105-9c-49-22-28-53 3-82-6 34 44 50-3 82Z',
  sequence: 'M159 126h74v57h-74Zm124 0h74v57h-74Zm124 0h74v57h-74Zm-169 29h36m-14-10 14 10-14 10m104-10h36m-14-10 14 10-14 10',
  lotus: 'M320 196c-63-23-95-50-104-108 61 9 102 45 104 108Zm0 0c63-23 95-50 104-108-61 9-102 45-104 108Zm0 0c-45-40-45-78 0-129 45 51 45 89 0 129Zm-118 21c77-19 159-19 236 0',
  water: 'M145 129q44-38 88 0t88 0 88 0 88 0m-352 45q44-38 88 0t88 0 88 0 88 0m-352 45q44-38 88 0t88 0 88 0 88 0',
  offering: 'M193 153h254q-39 67-127 67t-127-67Zm41-19 37-39m23 39 26-57m25 57 28-42m32 42 25-30m-149 131h78',
  weave: 'M181 103c68 0 110 111 171 111s77-111 118-111M181 159c62 0 107-74 169-74s68 136 120 136M181 214c85 0 126-82 191-82s63 42 98 42',
  thread: 'M103 162c118-84 314-84 434 0M172 124a19 19 0 1 0 38 0 19 19 0 0 0-38 0Zm116-24a32 32 0 1 0 64 0 32 32 0 0 0-64 0Zm142 24a19 19 0 1 0 38 0 19 19 0 0 0-38 0Z',
  sun: 'M320 105a52 52 0 1 0 0 104 52 52 0 0 0 0-104Zm0-37v25m0 128v25m-90-89h25m130 0h25m-26-64-17 17m-94 94-17 17m0-128 17 17m94 94 17 17',
  door: 'M198 222V112a54 54 0 0 1 108 0v110Zm136 0V112a54 54 0 0 1 108 0v110Zm-159 0h290',
  breath: 'M157 165c32 0 42-79 71-79 32 0 35 137 72 137 41 0 39-137 73-137 29 0 40 79 87 79',
  seat: 'M178 216h284m-245-22h206m-162-26c0-27 25-37 59-37s59 10 59 37m-59-51a23 23 0 1 0 0-46 23 23 0 0 0 0 46Zm-86 51h172',
  wind: 'M127 107h255c37 0 47-44 7-52m-238 89h320c36 0 37 38 1 46m-345-7h192c43 0 56 43 15 58',
  eye: 'M134 151c99-100 273-100 372 0-99 100-273 100-372 0Zm186-42a42 42 0 1 0 0 84 42 42 0 0 0 0-84Z',
  flame: 'M320 227c-70-4-92-71-45-122 0 30 21 36 24 36-9-25 20-42 39-72-3 45 51 65 51 102 0 34-30 56-69 56Z',
  steps: 'M157 214h89v-40h78v-43h78V90h85m-14-15 14 15-14 15',
  tree: 'M320 63v160m0-130-78-33m78 35 78-35m-78 68-113 42m113-42 113 42m-154-27-41 62m124-62 41 62m-83-28-27 45m29-45 25 45',
};

const verseFocus = {
  '1.1': ['Dhritarashtra asks what happened at Kurukshetra', 'field'],
  '1.30': ['Arjuna describes his slipping bow', 'bow'],
  '2.13': ['Childhood, youth, and old age', 'transition'],
  '2.22': ['Changing bodies like changing garments', 'transition'],
  '2.47': ['What you do and what follows are not the same', 'scales'],
  '2.48': ['Evenness in success and failure', 'scales'],
  '2.70': ['Rivers pour into a steady ocean', 'water'],
  '3.21': ['Others follow the example a leader sets', 'people'],
  '3.38': ['Desire covers discernment as smoke covers fire', 'flame'],
  '4.34': ['Approach a teacher with sincere questions', 'dialogue'],
  '4.42': ['Cut through doubt with knowledge', 'lamp'],
  '5.18': ['Equal vision across very different beings', 'people'],
  '6.17': ['Balance activity, food, rest, and sleep', 'scales'],
  '6.26': ['Return the wandering mind', 'seat'],
  '6.34': ['Arjuna compares the restless mind to the wind', 'wind'],
  '7.7': ['Many forms strung on a single thread', 'thread'],
  '8.7': ['Remembrance alongside action', 'wheel'],
  '9.26': ['A leaf, flower, fruit, or water offered with devotion', 'offering'],
  '10.20': ['The Self present in all beings', 'people'],
  '11.12': ['An image of a thousand suns', 'sun'],
  '12.13': ['Friendliness and compassion toward beings', 'people'],
  '13.2': ['The body described as a field', 'field'],
  '14.5': ['Three qualities of nature bind the embodied self', 'weave'],
  '15.1': ['The tree with roots above and branches below', 'tree'],
  '16.21': ['Desire, anger, and greed portrayed as doors', 'door'],
  '17.15': ['Speech shaped by truth and care', 'dialogue'],
  '18.48': ['Imperfection accompanies action as smoke accompanies fire', 'flame'],
  '18.63': ['Reflect on the teaching, then choose', 'paths'],
};

export function verseVisual(chapter, verse, chapterCount) {
  const sections = visualSections[chapter - 1];
  if (!sections || !Number.isInteger(verse) || verse < 1 || verse > chapterCount) return null;
  const index = sections.findLastIndex(([start]) => start <= verse);
  const [start, sectionTitle, sectionMotif] = sections[index];
  const [title, motif] = verseFocus[`${chapter}.${verse}`] || [sectionTitle, sectionMotif];
  return { start, end: (sections[index + 1]?.[0] ?? chapterCount + 1) - 1, title, motif };
}
