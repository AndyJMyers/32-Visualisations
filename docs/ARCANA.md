# Arcana Collections

The GitHub build has 151 visualisations across seven collections: 56 in the four Minor Arcana suits, 22 in Major Arcana, and 34 in The Damned and 39 in The Sublimed. This is the development catalogue, not a list of what is currently on Google Play. Summer and Autumn are preserved in the [season development archive](SEASONS.md).

## Cups

Fluid, intimate, reflective and dreamlike scenes.

Swamp Bubbles; Lizard Louche; Goddess Kisses; Turtle River; Oil Slide; Oyster Pearls; Water Lilies; Inner Space; Champagne Fountain; Shy Smiles; Rat Race; Sunflower Smiles; Confessions of an Opium Eater; Life Studies.

## Swords

Conflict, danger, tension, strategy and difficult questions.

Arrow Storm; Knife Thunk; Lightning; Asteroids; War of the Roses; The Scream; Your call is important to us; Beowulf; The Life of Winston Churchill; The Iron Lady; Tony Blair: The Great Satan; P = NP?; There Will Be Bones; Spaced.

## Pentacles

Craft, nature, work, place and material life.

Branch Hands; Tipu's Tiger; Climbing Garden; Bob Ross Garden; Cathedral Organism; Mondrian; A load of Pollocks; Toadstools; Last Mow of the Year; Squirrel Sequestering; Autumn Drive; Harvest Time; Birds Eye; Plenty of Puff.

## Wands

Spectacle, motion, play, invention and unruly energy.

Equaliser; Fireworks; Pac Dance; Cephalopod Mind; Disco Jive; Glitter Fall; Butterfly Host; Octopus Occlusion; Mandelbrot Set; Eyes; Interzone Oracles; Hypnotic Flight; Kaleidoscope; Chimaera of Snake and Conga-line.

## Major Arcana

The complete 22-card journey from **0 · The Fool** to **XXI · The World**.

## The Damned

Mischief, danger and the occasional system failure.

Shed Your Skin, Darling; Lingerie; Android Chicks; Boiling Pot; Romans; Old School Games; Clubs; Love in the Killing Maze; Ralph’s Last Watch; Hansel & Gretel; Kola Superdeep Borehole; Monkey Business; Spades; Hellstrom's Hive; Walk like an Egyptian; Bipack Processing; DMT Visions; Bonking Bonobos; Sandscape; What those bloody androids are wearing..; Door Gunner; Cats and Dogs; Computer Bank; Punch and Judy; System Updates; Vector Battle; Courtesan Sans Caress; Space Hopper; Barry Seal; Death Star; Russia; Dinosaurs; Vision Masterplans; Ice Pick.

## The Sublimed

Love, memory and wonder, from a Lancashire kitchen to the far reaches of space.

The Galactic Post Office; Life is very strange now; All the Lovely Bond Girls; No Such Thing, Baby; Détente, with Benefits; He's Left the Bloody Lights On Again; You Need to Put the Bins Out Tomorrow; The Sunday Afternoon of the Friday Night; Dawn Cobweb; Hearts; Punting with Ladies; Busy as a bee; Orbital; Starry Night; Space-Time Warp; Wormhole; Slit-Scan Photography; Schlieren Photography; Anamorphic Squeeze; Rousseau; Pond Life; Ocean Deep; Wigan; What if P = BQP?; The Alexandria Quartet; Charcoal Lover; Gradient Squid; Cosmos; Hearth and Home; The Projectionist; Hidden in Plain Sight; The Story of Zero; The Longest Night; Wing Suit; A Christmas Carol; A Quiet Patch; Tattoos; Game of Life; Girls.

## Switching Scenes

The Arcana control cycles through the collections in the order above. Changing visualisations sweeps the outgoing frame aside in under half a second without interrupting playback. Night Drive dims the effect; reduced motion skips it.

## Assignment Notes

These are editorial groupings, not fixed interpretations of the art. Keep every visual assigned exactly once and each Minor Arcana suit at 14. Saved sessions find a visual by its ID even if it changes collections. The runtime catalogue lives in [app.js](../app.js) so the offline Android player does not need to fetch it.

The existing Summer/Autumn source-family flag remains internal to select the appropriate renderer and Alchemy recipes. It is not a second collection selector and must not interrupt playback.
