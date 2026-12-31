$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$assetRoot = Join-Path $repoRoot "android/app/src/main/assets/www"

New-Item -ItemType Directory -Force -Path $assetRoot | Out-Null

Copy-Item -LiteralPath (Join-Path $repoRoot "index.html") -Destination (Join-Path $assetRoot "index.html") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "styles.css") -Destination (Join-Path $assetRoot "styles.css") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "app.js") -Destination (Join-Path $assetRoot "app.js") -Force

Copy-Item -LiteralPath (Join-Path $repoRoot "autumn.js") -Destination (Join-Path $assetRoot "autumn.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "toadstools.js") -Destination (Join-Path $assetRoot "toadstools.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "cobweb.js") -Destination (Join-Path $assetRoot "cobweb.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "last-mow.js") -Destination (Join-Path $assetRoot "last-mow.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "squirrel.js") -Destination (Join-Path $assetRoot "squirrel.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "driving.js") -Destination (Join-Path $assetRoot "driving.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "harvest.js") -Destination (Join-Path $assetRoot "harvest.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "rat-race.js") -Destination (Join-Path $assetRoot "rat-race.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "starry-night.js") -Destination (Join-Path $assetRoot "starry-night.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "water-lilies.js") -Destination (Join-Path $assetRoot "water-lilies.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-scream.js") -Destination (Join-Path $assetRoot "the-scream.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "mondrian.js") -Destination (Join-Path $assetRoot "mondrian.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "pollocks.js") -Destination (Join-Path $assetRoot "pollocks.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "your-call.js") -Destination (Join-Path $assetRoot "your-call.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "birds-eye.js") -Destination (Join-Path $assetRoot "birds-eye.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "walk-egyptian.js") -Destination (Join-Path $assetRoot "walk-egyptian.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "romans.js") -Destination (Join-Path $assetRoot "romans.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "life-studies.js") -Destination (Join-Path $assetRoot "life-studies.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "old-school-games.js") -Destination (Join-Path $assetRoot "old-school-games.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "spaced.js") -Destination (Join-Path $assetRoot "spaced.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "inner-space.js") -Destination (Join-Path $assetRoot "inner-space.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "champagne-fountain.js") -Destination (Join-Path $assetRoot "champagne-fountain.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "punting-with-ladies.js") -Destination (Join-Path $assetRoot "punting-with-ladies.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "shy-smiles.js") -Destination (Join-Path $assetRoot "shy-smiles.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "beowulf.js") -Destination (Join-Path $assetRoot "beowulf.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "hansel-gretel.js") -Destination (Join-Path $assetRoot "hansel-gretel.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "opium-eater.js") -Destination (Join-Path $assetRoot "opium-eater.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "there-will-be-bones.js") -Destination (Join-Path $assetRoot "there-will-be-bones.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "churchill.js") -Destination (Join-Path $assetRoot "churchill.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "iron-lady.js") -Destination (Join-Path $assetRoot "iron-lady.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "blair.js") -Destination (Join-Path $assetRoot "blair.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "p-np.js") -Destination (Join-Path $assetRoot "p-np.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "plenty-of-puff.js") -Destination (Join-Path $assetRoot "plenty-of-puff.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "busy-as-a-bee.js") -Destination (Join-Path $assetRoot "busy-as-a-bee.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "android-chicks.js") -Destination (Join-Path $assetRoot "android-chicks.js") -Force

Copy-Item -LiteralPath (Join-Path $repoRoot "boiling-pot.js") -Destination (Join-Path $assetRoot "boiling-pot.js") -Force

Copy-Item -LiteralPath (Join-Path $repoRoot "kola-superdeep.js") -Destination (Join-Path $assetRoot "kola-superdeep.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "monkey-business.js") -Destination (Join-Path $assetRoot "monkey-business.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "lightning-farm.js") -Destination (Join-Path $assetRoot "lightning-farm.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "space-time-warp.js") -Destination (Join-Path $assetRoot "space-time-warp.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "wormhole.js") -Destination (Join-Path $assetRoot "wormhole.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "orbital.js") -Destination (Join-Path $assetRoot "orbital.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "slit-scan.js") -Destination (Join-Path $assetRoot "slit-scan.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "schlieren.js") -Destination (Join-Path $assetRoot "schlieren.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "anamorphic.js") -Destination (Join-Path $assetRoot "anamorphic.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bipack.js") -Destination (Join-Path $assetRoot "bipack.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "game-of-life.js") -Destination (Join-Path $assetRoot "game-of-life.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "hearts.js") -Destination (Join-Path $assetRoot "hearts.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "clubs.js") -Destination (Join-Path $assetRoot "clubs.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "spades.js") -Destination (Join-Path $assetRoot "spades.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "hellstrom-hive.js") -Destination (Join-Path $assetRoot "hellstrom-hive.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "berzerk.js") -Destination (Join-Path $assetRoot "berzerk.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-fool.js") -Destination (Join-Path $assetRoot "the-fool.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-magician.js") -Destination (Join-Path $assetRoot "the-magician.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-priestess.js") -Destination (Join-Path $assetRoot "the-priestess.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-empress.js") -Destination (Join-Path $assetRoot "the-empress.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-emperor.js") -Destination (Join-Path $assetRoot "the-emperor.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-hierophant.js") -Destination (Join-Path $assetRoot "the-hierophant.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "dmt-visions.js") -Destination (Join-Path $assetRoot "dmt-visions.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bonking-bonobos.js") -Destination (Join-Path $assetRoot "bonking-bonobos.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-lovers.js") -Destination (Join-Path $assetRoot "the-lovers.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-chariot.js") -Destination (Join-Path $assetRoot "the-chariot.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "justice.js") -Destination (Join-Path $assetRoot "justice.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-hermit.js") -Destination (Join-Path $assetRoot "the-hermit.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-hanged-man.js") -Destination (Join-Path $assetRoot "the-hanged-man.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "wheel-of-fortune.js") -Destination (Join-Path $assetRoot "wheel-of-fortune.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "strength.js") -Destination (Join-Path $assetRoot "strength.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "death.js") -Destination (Join-Path $assetRoot "death.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "temperance.js") -Destination (Join-Path $assetRoot "temperance.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "devil.js") -Destination (Join-Path $assetRoot "devil.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "sandscape.js") -Destination (Join-Path $assetRoot "sandscape.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "android-couture.js") -Destination (Join-Path $assetRoot "android-couture.js") -Force

foreach ($file in @("tower.js", "star.js", "moon.js", "sun.js", "judgement.js", "the-world.js", "door-gunner.js", "girls.js", "cats-dogs.js", "computer-bank.js", "rousseau.js", "pond-life.js", "ocean-deep.js", "punch-judy.js", "wigan.js", "p-bqp.js", "alexandria.js", "charcoal-lover.js", "system-updates.js", "gradient-squid.js", "vector-battle.js", "cosmos.js", "courtesan.js")) {
  Copy-Item -LiteralPath (Join-Path $repoRoot $file) -Destination (Join-Path $assetRoot $file) -Force
}

Copy-Item -LiteralPath (Join-Path $repoRoot "courtesan-tableaux.js") -Destination (Join-Path $assetRoot "courtesan-tableaux.js") -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "hearth-and-home.js") -Destination (Join-Path $assetRoot "hearth-and-home.js") -Force
Copy-Item -Path (Join-Path $repoRoot "tattoos*.jpg") -Destination $assetRoot -Force
Copy-Item -Path (Join-Path $repoRoot "zero-*.jpg") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "tattoos.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "storyzero.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "longestnight.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "wingsuit.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "carol.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "quiet-patch.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "ice-pick.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "sunday.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "lights-out.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "detente.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "npc.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "lovely.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "shed.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "life-strange.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "galactic-post.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "npc.png") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "lovely-posters.png") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "shed-panels.png") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "shed-moon.png") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bins.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "ice-pick.webp") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "sunday.png") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bins-extra.webp") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bins-cast.webp") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bins-plate.webp") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bins-past.webp") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bins-home.webp") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "bins-watch.webp") -Destination $assetRoot -Force
Copy-Item -Path (Join-Path $repoRoot "vision-masterplans.*") -Destination $assetRoot -Force
Copy-Item -Path (Join-Path $repoRoot "dinosaurs.*") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "russia.js") -Destination $assetRoot -Force
Copy-Item -Path (Join-Path $repoRoot "russia-*.jpg") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "death-star.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "hidden-in-plain-sight.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "barry-seal.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "space-hopper.js") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "space-hopper-sky.png") -Destination $assetRoot -Force
Copy-Item -LiteralPath (Join-Path $repoRoot "the-projectionist.js") -Destination (Join-Path $assetRoot "the-projectionist.js") -Force
New-Item -ItemType Directory -Force -Path (Join-Path $assetRoot "art/courtesan") | Out-Null
Get-ChildItem -LiteralPath (Join-Path $repoRoot "art/courtesan") -File | Copy-Item -Destination (Join-Path $assetRoot "art/courtesan") -Force

Write-Host "Synced web assets into android/app/src/main/assets/www"
