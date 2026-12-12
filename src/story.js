// A chapter contains three growing stations. Indices are stable save identifiers.
export const chapters = [
  [
    'The Glasshouse',
    'Fern Room|Sun Court|Orangery',
    'A key in the post',
    'My dearest Ada,\n\nYou once asked what I did in the long hours between lighting the lamp and putting it out. I watched your windows. One by one, the lights went on across the water, until the whole house looked like a little ship.\n\nTonight the new clock takes over the lighthouse. I’m coming home. I’ve sent my little sea chest ahead. Six drawers, one for each part of the house. Your flowers will tell you how to open them. Inside is a way to answer me.\n\nTake the golden packet in the Sun Court. Look for three notes, one in each room or just outside. Use the sun dial to coax the first flower out.',
    'From the shortest stem to the tallest, enter the hour each flower opens.',
  ],
  [
    'The Music Rooms',
    'Organ Loft|Ballroom|Recital Room',
    'A waltz in the rain',
    'The piano tuner asked if we had children. I told him no, two grown women had done that to the pedals trying to play a duet with our boots on.\n\nI kept the dance card from the night we met. I’m afraid it went through the wash. Every line after the third says “fresh air”. I think we walked the entire length of the harbour wall.',
    'Read the stem heights in order of opening, earliest first. Use the tens digit of each height.',
  ],
  [
    'The Boathouse',
    'Chart Room|Boat Hall|Sail Loft',
    'Soundings',
    'The first summer I took the boat out alone you tied a red thread round my wrist. One end for me and one for you, you said, but you cut the string.\n\nI thought I knew what you meant. It took me half a lifetime to understand how much you can love someone and still let them sail.',
    'Start with the latest flower to open. Work back to the earliest. For each flower enter the number of leaves.',
  ],
  [
    'The Walled Garden',
    'Bee Walk|Rose Arbour|Pear Alley',
    'A matter of pears',
    'Dear heart, the pear you tucked into my coat ripened during that dreadful fog. I ate it over the sink. Juice right down my sleeves, and for a minute I was under the tree with you again.\n\nI planted the pips in a cracked teacup. One has taken. I’ve kept our old plan, with the four trees and all those benches. Could we start with just one?',
    'Arrange by leaf count, fewest first. Add one to each opening hour for summer time.',
  ],
  [
    'The Lantern Gallery',
    'Dye Studio|Prism Hall|Darkroom',
    'A light of our own',
    'There are two new houses on the point. In the evenings now I sometimes lose your window among the others.\n\nFor my last crossing, will you set that blue glass in the lamp? The one we found after the storm, the exact colour of the sea on the day you said yes.',
    'From tallest to shortest, subtract the leaf count from the opening hour of each plant.',
  ],
  [
    'The Star Pavilion',
    'Moon Garden|Meridian Court|Orrery',
    'The last watch',
    'I have made my last entry in the log. The new keeper is a neat little clock that never gets lonely. My bag is packed, and a very small pear tree is coming down the steps with me.\n\nFive little filters, and one last lock. When you see the boat off the point, send the flashes in the order we lived them. Do you remember what I promised you when we cut that thread?',
    'In order of opening, earliest first, add leaves to height in tens of centimetres. Keep only the last digit of each sum.',
  ],
].map(([name, places, title, letter, lock], id) => ({
  name,
  rooms: places.split('|'),
  title,
  letter,
  lock,
  id,
}))

const dial = (name, choices, solution) => ({ type: 'dial', name, options: choices.split('|'), solution })
const song = (name, keys, solution) => ({ type: 'song', name, options: keys.split('|'), solution })
const mix = (name, keys, solution) => ({ type: 'mix', name, options: keys.split('|'), solution })
const grid = (name, solution) => ({ type: 'grid', name, solution })
const route = (name, solution) => ({ type: 'route', name, solution })
const gear = (name, solution) => ({ type: 'gear', name, solution })
const compass = 'North|East|South|West'
const bells = 'Do|Re|Mi|Fa|Sol|La|Ti'
const colours = 'Red|Amber|Green|Blue|Violet'
const phases = 'New|Waxing|Full|Waning'
// Seed shelf room indices by chapter, in plant order. Each chapter uses every room once.
const seedRooms = [
  [1, 2, 0],
  [2, 0, 1],
  [0, 1, 2],
  [1, 0, 2],
  [2, 1, 0],
  [0, 2, 1],
]
const plants = []
function plant(name, tool, colour, stats, seed, controls, notes, hint, bloom) {
  const id = plants.length,
    chapter = Math.floor(id / 3)
  const [height, hour, leaves] = stats
  plants.push({
    id,
    name,
    tool,
    colour,
    height,
    hour,
    leaves,
    seed,
    controls,
    hint,
    bloom,
    chapter,
    room: (id + 1) % 3,
    seedRoom: seedRooms[chapter][id % 3],
    clues: notes.map((note, index) => {
      const [title, body] = note.split('~')
      return { title, body, id: id * 3 + index, room: (index + id + 1) % 3 }
    }),
  })
}
export { plants }
plant(
  'Sunbutton',
  'Sun dial',
  '#ffbd36',
  [30, 6, 5],
  'These little discs follow the first light. An old gardener has drawn a breakfast cup on the packet.',
  [
    dial('Window', compass, 'East'),
    dial('Water', 'Well|Rain|Sea|Spring', 'Rain'),
    dial('Measures', '1|2|3|4|5', '3'),
  ],
  [
    'Potting diary~The Sunbuttons in the west window stayed tight shut. They need the very first ray to come over the horizon. The sun rises above the east wall here.',
    'A note on the barrel~For the Sunbuttons I only use what falls out of the sky. The well leaves a white crust on the rim.',
    'Breakfast tray~A full cup holds six little brass measures. Give each Sunbutton half a cup before breakfast. Save the rest for the ferns.',
  ],
  'Choose the sunrise window and water from the clouds. Half of six measures is enough.',
  'The tiny head turns east, as if someone just called its name.'
)
plant(
  'Hushbell',
  'Chime rack',
  '#b488ec',
  [50, 4, 3],
  'A hollow seed. Shake it and you can just hear the sea.',
  [song('Chimes', 'Low|Middle|High', '2012'), dial('Bell metal', 'Iron|Silver|Brass|Tin', 'Silver')],
  [
    'A torn score~The Hushbell lullaby goes lark, whale, thrush, lark. Four calls, with a little breath between.',
    'Birds & beasts~Whales sing below the birds. Of my two garden visitors the lark has the higher voice, the thrush the warmer one.',
    'Silversmith’s bill~Four chimes for the nursery, all melted down from the same service as the sterling teaspoons. Brass proved quite useless for Hushbells.',
  ],
  'Translate each animal into a pitch. The spoons were sterling silver.',
  'A faint fourth note hangs in the air long after the chimes fall still.'
)
plant(
  'Blushwild',
  'Mixing bowl',
  '#fa8294',
  [20, 8, 7],
  'Found on the cliff path, where rose-coloured drifts fill the cracks in white stone.',
  [mix('Scoops', 'Chalk|Loam|Sand', '321'), dial('Cover', 'Glass|Muslin|Open|Paper', 'Muslin')],
  [
    'Cliff survey~In a six-scoop sample from the Blushwild bank, exactly half is crushed white chalk. The balance is sand and loam.',
    'Sieve label~The brown loam in a Blushwild bed weighs twice the sand. My little scoop measures by weight.',
    'Mending basket~The rose seedlings scorch in full sun but stifle under glass or paper. Stretch the same fine cotton cloth we use to strain jam across the rim.',
  ],
  'Divide the three remaining scoops in a two-to-one ratio. Jam is strained through muslin.',
  'A scent of strawberries and crushed stone fills the room.'
)
plant(
  'Choirspire',
  'Pipe organ',
  '#766ee9',
  [60, 5, 4],
  'A tall blue spike, recorded only in churches where the organ is still played by hand.',
  [song('Anthem', bells, '024320'), dial('Register', 'Reed|Flute|String|Vox', 'Flute')],
  [
    'Choir book~Our little anthem for the blue spires is written in degrees, not notes. I, III, V, IV, III, I. Sing it right through without a rest.',
    'Singing lesson~In a major scale the first seven degrees are Do, Re, Mi, Fa, Sol, La and Ti. Roman I is one, V is five, and IV is one less than five.',
    'Organ repairs~The reed made the blue flowers shiver. Use the stop named for the instrument our soloist plays sideways, blowing across a hole.',
  ],
  'Count from Do as one. The soloist holds a flute sideways.',
  'One flower opens for every pipe that sounded.'
)
plant(
  'Ivory Star',
  'Theatre lights',
  '#fff2cf',
  [40, 7, 6],
  'A pale star from the foot of the stage. The petals remember a particular pattern of light.',
  [grid('Stage lamps', '101010101'), dial('Filter', colours, 'Amber')],
  [
    'Stage plan~For the star solo, I want the four corners of our square stage lit. Keep the edges between them quite dark.',
    'Prompt book~Do remember the soloist. The very centre must shine as well as the four corners. Each switch reverses its own lamp and its immediate neighbours above, below and beside it.',
    'Costume swatch~The star’s gown is the colour of honey held up to the sun. Use the matching filter. Red was too fierce and green turned it grey.',
  ],
  'Make an amber X. From dark, press all three switches in the top row. In each row below, press directly under any lamp above that still looks wrong.',
  'The petals throw five little pools of gold onto the floor.'
)
plant(
  'Fiddler’s Fire',
  'String bench',
  '#ec5344',
  [20, 3, 5],
  'Scarlet petals like curling wood shavings. A short tune is scratched into the wax seal.',
  [gear('Tuning pegs', '3142'), song('Bowing order', 'G|D|A|E', '23010')],
  [
    'A luthier’s sketch~Four pegs from left to right. Set the third string to four, the first one less. The second should read one, and the last twice that.',
    'Bow marks~Start on the second highest string. Then play highest, lowest, second lowest, lowest. My fire poppies favour that little skip.',
    'Violin case~The four strings of my violin rise in pitch like so, G then D then A then E. The pegs on the old bench turn the next peg to the right as well.',
  ],
  'Set pegs left to right, since later turns leave earlier pegs alone. Bow A, E, then begin at the bottom of the scale.',
  'A thin red petal vibrates like the edge of a bow.'
)
plant(
  'Compass Flax',
  'Chart table',
  '#36bec9',
  [40, 7, 5],
  'Fished out of a pilot’s pocket. The seed points home even in a flat calm.',
  [route('Pilot’s course', '0367852'), dial('Wind from', compass, 'West')],
  [
    'Harbour orders~Begin at the north-west buoy. Sail due south twice, then east twice. Do not cut diagonally across the bar.',
    'Pilot’s postscript~From the end of the bar, make two steps towards the pole star. The old compass beds are just there. North is up on my chart.',
    'The pennant~On the only morning I saw flax bloom, the pennant streamed towards the sunrise. Wind is always named for the place it comes FROM.',
  ],
  'Trace a U from top left to top right. A flag flying east means a west wind.',
  'Each turquoise point turns towards the harbour mouth.'
)
plant(
  'Emberwake',
  'Tide tank',
  '#ff8e35',
  [70, 2, 3],
  'Its roots live in the warm layer between fresh and salt water.',
  [
    mix('Tank volumes', 'Fresh|Brine|Thermal', '423'),
    dial('Tide', 'Low|Rising|High|Falling', 'Falling'),
  ],
  [
    'Tank ledger~Nine jugs fill the Emberwake tank. A third of its contents must come straight from the hot spring.',
    'Salinity test~Of the unheated part of the tank, two jugs of fresh water are needed for every jug of brine.',
    'Tide clock~The lilies opened at three in the afternoon. Today’s high water was at one, low water at seven in the evening. Only the direction of change seems to matter.',
  ],
  'Three thermal leaves six unheated. The water is retreating between one and seven.',
  'Orange curls rise through the water like sparks in reverse.'
)
plant(
  'Sailor’s Knot',
  'Signal mast',
  '#f08ab6',
  [30, 9, 6],
  'The pink heads grow where the signal ropes brush the grass.',
  [song('Flags', colours, '310420'), dial('Mast', 'Fore|Main|Mizzen|Bow', 'Mizzen')],
  [
    'Semaphore primer~One stripe is red, two are amber, three green, four blue and five violet. Hoist one flag for each group of stripes.',
    'Signal ribbon~The keeper folded the signal in half. The outside reads 4 · 2 · 1 from left to right. The inside reads 1 · 3 · 5 but must be read backwards after the outside.',
    'Model schooner~On our three-masted ship the foremast is nearest the bow, the mainmast amidships and the mizzen aft. The knot clover grows by the mast nearest the stern.',
  ],
  'Join 421 to the reverse of 135. Start at one stripe for red. The stern is aft.',
  'A pink knot ties itself, loosens, then ties itself again.'
)
plant(
  'Velvet Spire',
  'Honey press',
  '#8d69bf',
  [80, 5, 8],
  'The bees visit the lowest flowers first and work their way up. Their feet leave tiny yellow footprints on the velvet.',
  [mix('Spoonfuls', 'Honey|Dew|Pollen', '653'), gear('Press stops', '4314')],
  [
    'The beekeeper’s apron~Fourteen spoonfuls in a batch for the spires. Twice as much honey as pollen. I wrote the rest down on the lid before the bees chased me out.',
    'Inside the lid~Allow two more spoonfuls of dew than of pollen. Mix the honey first, dew second and pollen last, or it sticks to the spoon.',
    'Press manual~Set the first three stops in mixing order. Each shows the number of spoonfuls beyond the two that stay in the strainer. Set the last to the sum of the two smaller readings.',
  ],
  'Take out the two extra dew spoons. Now split twelve into four equal parts. Honey gets two parts. Subtract two from each final ingredient count for the first three stops.',
  'One by one the bells fill with the sound of small, busy wings.'
)
plant(
  'Orchard Eye',
  'Orchard maze',
  '#fff8e3',
  [30, 8, 4],
  'The white flowers have a curious habit of springing up exactly where the windfalls land.',
  [route('Picking path', '630125874'), song('Basket order', 'Apple|Cherry|Pear', '02111200')],
  [
    'A map in the shed~Nine squares, north at the top. The gate is in the corner where south meets the setting sun. Start there. Follow the outer path with the well always on your right.',
    'Fruit picker’s bill~One fruit from every tree in walking order, including the tree by the gate. After the eighth turn straight into the middle to wash your hands. No fruit at the well!',
    'Winter planting~Cherries all along the north wall. Apples along the sunny south. We put the last two trees, both pears, either side of the well.',
  ],
  'Start at bottom left and head up. Walk clockwise around the rim before going to the middle. The first three fruits are apple, pear and cherry.',
  'A windfall drops in the distance. A little white face looks up.'
)
plant(
  'Queen’s Ruffle',
  'Hive shutters',
  '#bb256b',
  [50, 3, 6],
  'The old hive is empty now, but a peony has pushed its way between the boards.',
  [grid('Sunlit cells', '110010011'), gear('Air vents', '2124')],
  [
    'Wax rubbing~Light the two cells at the left end of the top row. Turn the rubbing upside down and add the same pair as they now appear. The queen wants her cell in the very centre lit too.',
    'Hive carpenter~Leave every other cell dark. A shutter also flips its nearest neighbours in the same row and column. Pressing a shutter twice undoes the change entirely.',
    'Spring airing~The first vent reads the number of sunlit cells in the top row. The second and third do the same for the middle and bottom rows. The last counts all cells still in shadow.',
  ],
  'The top pair and bottom pair sit at opposite ends. From dark, press top middle and top right. Correct each row by pressing directly below its mistakes.',
  'Each fold unfurls to reveal another. At the very heart is a single grain of wax.'
)
plant(
  'Coral Parasol',
  'Prism box',
  '#ff8368',
  [60, 8, 4],
  'A travelling painter once drew one of these on the back of a menu. The paint still shines when the paper is folded.',
  [mix('Glass stain', 'Red|Yellow|Blue', '532'), song('Flashes', colours, '124210')],
  [
    'A painter’s receipt~My coral glass takes ten drops of stain. Red alone fills half the pipette, and there is just one drop more of yellow than blue.',
    'Notches on the prism~The five little lights are numbered in order. Red is one, amber two, green three, blue four, violet five. Each bottle calls for the light numbered by its drop count.',
    'Lantern rehearsal~Show the bottles in order of quantity from least to greatest. Then trace the same steps down, without repeating the peak. For the curtain call, add the light numbered one.',
  ],
  'The drops give light numbers 2, 3 and 5 in ascending order. Retrace the climb to 2 and finish on 1. A red bottle need not call for a red light!',
  'Beneath the petals, the afternoon takes on the colour of a ripe peach.'
)
plant(
  'Shadowcup',
  'Plate camera',
  '#f7cc34',
  [20, 7, 5],
  'A buttercup raised by a photographer. Nobody has seen it open in daylight.',
  [grid('Negative', '011110010'), gear('Exposure rings', '1314')],
  [
    'Contact print~In the finished print I see a bright spot at the right end of the top row, one at the left end of the middle, and one at each end of the bottom. All else is dark.',
    'Darkroom instructions~To make the negative, reflect the print left to right, keeping the top at the top. Then exchange light and dark across the whole plate.',
    'Exposure book~Read the negative. Count the lights in each vertical column, left to right, for the first three rings. The fourth records the number of dark squares on the negative.',
  ],
  'After the reflection, the top left is bright on the print and therefore dark on the negative. From a blank plate try pressing only top right in the first row, then chase any errors downwards.',
  'Inside the cup appears a tiny upside-down view of the garden.'
)
plant(
  'Inkfold Iris',
  'Dye vats',
  '#53519f',
  [40, 9, 3],
  'The blue of this iris once dyed the ribbon that ties up a certain bundle of letters.',
  [route('Ribbon path', '2587410'), mix('Dye doses', 'Indigo|Madder|Salt', '541')],
  [
    'A dyer’s plan~The nine vats are numbered across each row from the top left. Indigo in vats 1, 5, 6 and 8. Madder in 2 and 9. The rest hold salt.',
    'Threading the ribbon~Start at the top right and descend the far right column. Go left one vat, up to the very top, then left once more. The ribbon never travels diagonally.',
    'Recipe on a spool~One dose from every vat we visit, including both ends. At each bend where the ribbon changes direction we dip it twice in that vat instead.',
  ],
  'Trace the route on paper and circle the three turns, at vats 9, 8 and 2. Remember to count those ingredients a second time. Ten doses in all.',
  'A bead of blue gathers on a petal and drops onto your finger like ink.'
)
plant(
  'Milk of Midnight',
  'Moon clock',
  '#fff6d4',
  [20, 9, 7],
  'Clusters of little white stars. The envelopes smell of jasmine even after all these years.',
  [gear('Photograph dates', '3120'), dial('Latest phase', phases, 'Waning')],
  [
    'Clockmaker’s model~On my model the moon changes phase every seven days. New, Waxing, Full, Waning, then round again. On the seventeenth of April I set it to the first day of New.',
    'Glass slides~Four photographs of the jasmine have slipped out of order. Keep them as they lie. From left to right, 20 April, 9 May, 19 April, 24 April. April has thirty days.',
    'Moon clock label~For each photograph, set a wheel to the days since its most recent change of phase. A change on the day of the picture counts as zero. Set the moon itself to the most recent photograph by date.',
  ],
  'Mark changes on 17 and 24 April, then 1 and 8 May. Count forward from the last change for each picture. The latest photograph is the second one.',
  'The clock ticks over to midnight. A hundred small stars come out at once.'
)
plant(
  'Watchkeeper',
  'Orrery',
  '#c73548',
  [50, 4, 6],
  'A camellia as red as the lamp in the harbour. Each passing planet coaxes another petal loose.',
  [gear('Days since return', '0224'), song('Passing bells', 'Aster|Beryl|Cygnus|Dove', '130201')],
  [
    'An astronomer’s toy~All four planets passed the little brass sun at noon on day zero. From nearest to farthest, Aster takes two days to go round, Beryl three, Cygnus four and Dove five.',
    'Keeper’s log~At noon on day fourteen the orrery stopped. Set each dial to the number of days since that planet last passed the sun. Count a passage at that very instant as zero. Work from nearest to farthest.',
    'The bell train~Play the next six passages after the stoppage, in time order. When two planets pass together the nearer one always rings first. Nothing that rang on day fourteen should be played again.',
  ],
  'Find the largest multiple of each orbit length up to fourteen, then subtract it from fourteen. For the bells, list the planets due on days 15, 16, 17 and 18.',
  'For a moment the turning planets cast four tiny shadows on a single red petal.'
)
plant(
  'Homeward',
  'Star atlas',
  '#cd9cd7',
  [70, 7, 5],
  'The petals fold around each other like letters in a drawer. A single word is written on the packet in your own hand. “Always.”',
  [route('Telegram', '410367852'), song('Compass refrain', 'Do|Re|Mi|Fa|Sol', '01442200')],
  [
    'A ninepenny telegram~At a penny a letter, with spaces free, I sent two words asking you to remain nearby. Four letters, then five. The first rhymes with May. The second is the opposite of far.',
    'A chart of initials~Read the stars across each row. Top row A T E. Middle Y S S. Bottom C L O. Start in the centre and spell out the telegram, moving one step at a time. Never use a star twice.',
    'The keeper’s compass~Now sing the journey itself. From north, turning clockwise, the four points sing Do, Mi, Sol and Re. Play a note for every step you took. There is no note for standing still at the start.',
  ],
  'Spell STAY CLOSE from the middle. Walk up and left first. Turn each move into a note, with Do for up, Mi for right, Sol for down and Re for left.',
  'The last pale fold opens. There, beneath it, is the other end of a red thread.'
)
