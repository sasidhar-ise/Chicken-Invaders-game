// Game configuration and local leaderboard seed.
// GitHub Pages is static hosting: this JSON-style data is loaded by JavaScript,
// while player scores are saved locally in the browser (localStorage).
window.GAME_DATA = {
  title: "Chicken Blaster",
  maxLevel: 200,
  player: { lives: 3, speed: 5.2, fireDelay: 230 },
  enemy: { spawnEvery: 850, speed: 1.2, points: 10 },
  powerUp: { duration: 7000, chance: 0.12 },
  levels: [
    { name: "Feather Frenzy", target: 12 },
    { name: "Eggstorm Alley", target: 18 },
    { name: "Rooster Rampage", target: 24 },
    { name: "Cosmic Coop", target: 30 },
    { name: "The Big Cluck", target: 35, boss: true }
  ]
};