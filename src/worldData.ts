export type WorldId = 'case-zero' | 'mind-lab' | 'cyberlab' | 'observatory'

export type World = {
  id: WorldId
  name: string
  kind: string
  accent: string
  number: string
  location: string
  preview: string
  question: string
}

export const worlds: World[] = [
  { id: 'case-zero', name: 'CASE ZERO', kind: 'The evidence is waiting.', accent: '#9b3546', number: '01', location: 'ARCHIVE / 04', preview: 'A room with no witnesses. Three objects left behind. One story that refuses to add up.', question: 'Can you see what everyone else missed?' },
  { id: 'mind-lab', name: 'MIND LAB', kind: 'A small experiment in you.', accent: '#8d7a35', number: '02', location: 'STUDY / 12', preview: 'Your attention has a blind spot. Your memory has a personality. Let’s meet them.', question: 'How much of what you notice is really there?' },
  { id: 'cyberlab', name: 'CYBERLAB', kind: 'Think like the system.', accent: '#247f83', number: '03', location: 'NODE / 07', preview: 'Patterns hide in plain sight. Follow the signal, trace the breach, write your way through.', question: 'Can you find the quiet way in?' },
  { id: 'observatory', name: 'OBSERVATORY', kind: 'Look a little further.', accent: '#3d5b9c', number: '04', location: 'SECTOR / ∞', preview: 'Old light, strange worlds, unfinished questions. The map ends; the wondering doesn’t.', question: 'What else is out there?' },
]

export type MysteryCase = {
  id: string
  title: string
  subtitle: string
  difficulty: string
  brief: string
  suspects: { name: string; role: string; note: string }[]
  clues: { id: string; title: string; time: string; note: string; detail: string }[]
  culprit: string
  method: string
  explanation: string
}

export const mysteryCases: MysteryCase[] = [
  {
    id: 'last-chime', title: 'The Last Chime', subtitle: 'THE WEST WING / CASE 01', difficulty: 'FIELD / I',
    brief: 'At 8:20, the museum bell rang. By the time the night guard reached the west gallery, a miniature clock had vanished from its locked case. Three people had a reason to be nearby. The bell may be telling the wrong time.',
    suspects: [
      { name: 'Nora Vale', role: 'Night curator', note: 'Had the case key during the afternoon inventory. Says she left at 8:05.' },
      { name: 'Elias Rook', role: 'Security guard', note: 'Logged the bell at 8:20 and says he was at the north stair.' },
      { name: 'Owen Bell', role: 'Clock conservator', note: 'Adjusted the bell mechanism earlier that evening.' },
    ],
    clues: [
      { id: 'bell', title: 'The bell log', time: '20:20', note: 'A neat entry in the guard’s book.', detail: 'Elias wrote “west bell — 8:20” in the log. The entry is in fresh ink, but the bell itself has no independent time display.' },
      { id: 'gear', title: 'A brass shaving', time: '19:48', note: 'Found beneath the bell cabinet.', detail: 'A thin crescent of brass is caught in the cabinet hinge. The conservator’s repair kit contains a file with fresh brass dust.' },
      { id: 'shadow', title: 'The courtyard photo', time: '20:13', note: 'A visitor’s photo catches the west clock.', detail: 'The clock face in the background reads 8:20 while the visitor’s camera timestamp is 8:13. The bell was set seven minutes fast.' },
      { id: 'case', title: 'The velvet tray', time: '20:16', note: 'One clean rectangle in a dusty case.', detail: 'The miniature was lifted after the case was opened with a key. The dust line is unbroken everywhere else.' },
    ],
    culprit: 'Owen Bell', method: 'He set the bell seven minutes fast, then used the false chime as an alibi while opening the case with his service key.',
    explanation: 'The courtyard photo is the hinge of the case: the bell clock was seven minutes ahead. Owen could make the log point to a later moment than the theft. The brass shaving links him to the cabinet.'
  },
  {
    id: 'blue-room', title: 'The Blue Room', subtitle: 'NORTH HOUSE / CASE 02', difficulty: 'FIELD / II',
    brief: 'A blue glass bird disappeared from a room sealed for restoration. No one entered after the doors were closed. The restoration team insist the room was empty at sunset, but a strip of blue light appeared on the corridor wall after dark.',
    suspects: [
      { name: 'Ari Sol', role: 'Restoration artist', note: 'Mixed pigments in the studio and signed out at sunset.' },
      { name: 'June Park', role: 'Lighting technician', note: 'Tested the corridor lamps before the room was sealed.' },
      { name: 'Milo Grey', role: 'Collections assistant', note: 'Counted the objects and returned the room key.' },
    ],
    clues: [
      { id: 'light', title: 'The blue stripe', time: '21:05', note: 'A thin reflection on the west wall.', detail: 'The stripe appears only when the corridor lamp is on. It is brightest beside the old mirror opposite the sealed room.' },
      { id: 'mirror', title: 'The mirror', time: '18:42', note: 'A handprint behind the frame.', detail: 'The mirror was turned slightly toward the sealed room. Its back is dusty, except for one clean thumb-shaped mark.' },
      { id: 'inventory', title: 'The count sheet', time: '18:10', note: 'A total that does not match the item list.', detail: 'The assistant counted the boxes, not the objects. The blue glass bird was placed inside a pigment crate during restoration and left there.' },
      { id: 'crate', title: 'Pigment crate', time: '19:20', note: 'A blue shimmer at the crate seam.', detail: 'A fiber from the bird’s felt base is caught in a crate seam. The crate was signed out by the restoration artist before the room was sealed.' },
    ],
    culprit: 'Ari Sol', method: 'The bird was already hidden in the pigment crate before the room was sealed; the mirror clue was a distraction.',
    explanation: 'There was no impossible entry. The count sheet tracked containers rather than their contents, and the crate’s fiber links the missing bird to the restoration artist’s signed-out materials.'
  },
]

export type Discovery = {
  id: string
  title: string
  category: 'Space' | 'Science' | 'History' | 'Mystery'
  year: string
  distance: string
  summary: string
  detail: string
  fact: string
  related: string[]
  source: string
}

export const discoveries: Discovery[] = [
  { id: 'venus-clock', title: 'The planet with the longer day', category: 'Space', year: 'PLANETARY SCIENCE', distance: 'VENUS / 0.72 AU', summary: 'Venus takes longer to spin once than it does to travel around the Sun.', detail: 'A Venusian rotation takes about 243 Earth days. Its orbit takes about 225 Earth days. “Day” here means one full rotation, so the planet completes a year before it completes a spin.', fact: 'A day on Venus is longer than its year.', related: ['golden-record', 'black-hole'], source: 'https://science.nasa.gov/venus/venus-facts/' },
  { id: 'golden-record', title: 'A message riding between stars', category: 'Space', year: 'LAUNCHED 1977', distance: 'VOYAGER / INTERSTELLAR', summary: 'The Voyager spacecraft carry a time capsule made to introduce Earth.', detail: 'Each Voyager carries a gold-plated record with sounds and images from Earth, plus symbols intended to show how to play it and where our Sun sits relative to pulsars.', fact: 'The record includes greetings in 55 languages.', related: ['venus-clock', 'black-hole'], source: 'https://science.nasa.gov/mission/voyager/golden-record-contents/' },
  { id: 'black-hole', title: 'A shadow assembled from radio waves', category: 'Science', year: 'FIRST IMAGE / 2019', distance: 'M87 / 55 MILLION LIGHT-YEARS', summary: 'Eight observatories worked together as one Earth-sized telescope.', detail: 'The Event Horizon Telescope combined radio observatories around the world. Its first image showed the shadow of the supermassive black hole at the center of galaxy M87.', fact: 'The black hole in M87 has about 6.5 billion solar masses.', related: ['venus-clock', 'golden-record'], source: 'https://eventhorizontelescope.org/press-release-april-10-2019-astronomers-capture-first-image-black-hole' },
  { id: 'antikythera', title: 'The gears beneath the sea', category: 'History', year: 'FOUND 1901', distance: 'AEGEAN SEA / 2,000 YEARS AGO', summary: 'A corroded shipwreck object turned out to be a complex astronomical calculator.', detail: 'Fragments of the Antikythera Mechanism contain interlocking gears. Researchers use it to study how ancient Greek makers represented cycles in the sky. Its full original operation is still being pieced together.', fact: 'A hand-turned gear system tracked repeating sky cycles.', related: ['blue-ghost', 'black-hole'], source: 'https://www.nature.com/articles/444534a' },
  { id: 'blue-ghost', title: 'The blue flash in the desert', category: 'Mystery', year: 'TUNGUSKA / 1908', distance: 'SIBERIA / 60° N', summary: 'A huge airburst flattened forest without leaving a crater.', detail: 'In 1908, a powerful explosion over Siberia flattened trees across a vast area. The leading explanation is an incoming space rock that burst in the atmosphere, but details of the object and its path remain under study.', fact: 'The blast happened in the air, not at a crater.', related: ['antikythera', 'venus-clock'], source: 'https://science.nasa.gov/solar-system/asteroids/facts/' },
  { id: 'deep-time', title: 'Earth keeps a magnetic diary', category: 'Science', year: 'GEOLOGY / DEEP TIME', distance: 'OCEAN FLOOR', summary: 'Old seafloor rocks preserve stripes from reversals in Earth’s magnetic field.', detail: 'As molten rock cools at mid-ocean ridges, iron-rich minerals align with Earth’s magnetic field. When the field reverses over geologic time, new seafloor records the new direction, creating matching magnetic stripes.', fact: 'The seafloor keeps a record of ancient magnetic reversals.', related: ['antikythera', 'black-hole'], source: 'https://oceanexplorer.noaa.gov/history/timeline-the-age-or-electronics-2-1946-1970/' },
  { id: 'pulsars', title: 'A clock made of a star', category: 'Space', year: 'DISCOVERED 1967', distance: 'NEUTRON STAR', summary: 'Some neutron stars send pulses that arrive with extraordinary regularity.', detail: 'A pulsar is a rotating neutron star whose beams sweep past Earth, creating pulses. Their timing can be so regular that astronomers use them to study gravity, matter, and the space between stars.', fact: 'A pulsar’s pulse comes from a rotating beam, not a heartbeat.', related: ['golden-record', 'black-hole'], source: 'https://imagine.gsfc.nasa.gov/science/objects/pulsars1.html' },
  { id: 'moon-map', title: 'The map that changed the Moon', category: 'History', year: 'LUNAR CARTOGRAPHY', distance: 'EARTH / MOON', summary: 'Centuries of observation turned the Moon into a navigable landscape.', detail: 'Telescopic lunar maps evolved as instruments and observation improved. The names of lunar features still preserve an old habit of seeing familiar shapes in a distant landscape.', fact: 'A map is also a record of what its makers could see.', related: ['antikythera', 'venus-clock'], source: 'https://www.loc.gov/collections/astronomy-and-astrophysics-items/about-this-collection/' },
]

export const activityIndex: { world: WorldId; title: string; description: string; id: string }[] = [
  { world: 'case-zero', id: 'case-board', title: 'The evidence board', description: 'Pin clues, compare a timeline, and submit a theory.' },
  { world: 'mind-lab', id: 'memory', title: 'Echo memory', description: 'Recall an ordered signal and see your level grow.' },
  { world: 'mind-lab', id: 'patterns', title: 'Pattern language', description: 'Find the rule hiding in a sequence.' },
  { world: 'mind-lab', id: 'logic', title: 'Two switches', description: 'Test a short logic puzzle.' },
  { world: 'mind-lab', id: 'attention', title: 'Attention field', description: 'Spot the symbol that breaks the pattern.' },
  { world: 'mind-lab', id: 'reaction', title: 'Signal reflex', description: 'Wait for the signal, then measure a response.' },
  { world: 'cyberlab', id: 'trace', title: 'Trace the signal', description: 'Solve safe logic and security scenarios in a local terminal.' },
  { world: 'observatory', id: 'discovery-index', title: 'Discovery index', description: 'Search, filter, save, and connect field notes.' },
]
