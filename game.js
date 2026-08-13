<<<<<<< HEAD
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Gioco pronto offline v55!', reg.scope))
            .catch(err => console.log('Errore offline:', err));
    });
}

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hpLabel = document.getElementById("hpLabel"), maxHpLabel = document.getElementById("maxHpLabel");
const levelLabel = document.getElementById("levelLabel");
const expBarFill = document.getElementById("expBarFill"); 
const goldLabel = document.getElementById("goldLabel");
const weaponEq = document.getElementById("weaponEq"), defenseEq = document.getElementById("defenseEq"), bootsEq = document.getElementById("bootsEq"), ringEq = document.getElementById("ringEq");
const weaponPrice = document.getElementById("weaponPrice"), armorPrice = document.getElementById("armorPrice"), bootsPrice = document.getElementById("bootsPrice"), ringPrice = document.getElementById("ringPrice");
const bestLevelLabel = document.getElementById("bestFloor"), bestGoldLabel = document.getElementById("bestGold");
const classTitle = document.getElementById("classTitle"), floorTitle = document.getElementById("floorTitle");

const startScreen = document.getElementById("startScreen"), gameOverScreen = document.getElementById("gameOverScreen");
const pauseScreen = document.getElementById("pauseScreen"); 
const summaryFloor = document.getElementById("summaryFloor"), summaryLevel = document.getElementById("summaryLevel");
const weaponTiers = []; const armorTiers = []; const bootsTiers = []; const ringTiers = [];

const baseWeaponNames = ["Legno", "Ferro", "Rame", "Bronzo", "Acciaio", "Ossidiana", "Antica", "Neon", "Laser", "Cyber", "Plasma", "Fotoni", "Cristallo", "Quarzo", "Rubino", "Smeraldo", "Oscura", "Stellare", "Vuoto"];
const armorNames = ["Stracci", "Cuoio", "Borchiata", "Rame", "Bronzo", "Ferro", "Acciaio", "Neon", "Energia", "Cyber", "Plasma", "Nano", "Cristallo", "Giada", "Rubino", "Titanio", "Oscura", "Stellare", "Vuoto", "Scudo Cyber"];
const bootsNames = ["Normali", "Stracciate", "Semplici", "Cuoio", "Bronzo", "Ferro", "Acciaio", "Neon", "Celerità", "Iper Corsa", "Ninja", "Scatto", "Alati", "Magnetici", "Spazio", "Gravità", "Fotonici", "Tachionici", "Vuoto", "Vento"];

for(let i=0; i<40; i++) {
    let isMax = (i === 39); let wName = "";
    if (i < 19) { wName = "Spada di " + baseWeaponNames[i]; } 
    else if (i < 30) { wName = "Spada del Vuoto Lvl " + (i - 18); } 
    else { let excaliburLevel = i - 29; wName = "Excalibur Tvl " + excaliburLevel; if (isMax) wName = "Excalibur Giga Assoluta"; }
    weaponTiers.push({ name: wName, damage: Math.floor(25 + i * 32), cost: isMax ? null : Math.floor(30 + i * i * 11.5) });
}

for(let i=0; i<40; i++) {
    let isMax = (i === 39);
    let aName = (i < 20) ? armorNames[i] : "Corazza " + armorNames[i-20]; if(isMax) aName = "Scudo Cosmico";
    armorTiers.push({ name: aName, defense: Math.floor(i * 7.5), cost: isMax ? null : Math.floor(25 + i * i * 9) });
    let bName = (i < 20) ? bootsNames[i] : "Stivali " + bootsNames[i-20]; if(isMax) bName = "Vento Divino";
    bootsTiers.push({ name: bName, speed: parseFloat((3.2 + i * 0.11).toFixed(2)), cost: isMax ? null : Math.floor(35 + i * i * 9.2) });
}
let currentVampireLevel = 0;
let currentWepIndex = 0, currentArmIndex = 0, currentBotIndex = 0, currentRngIndex = 0;
let isGameRunning = false, isGamePaused = false; let currentFloor = 1;

let player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 };
let monsters = []; let treasures = []; let walls = []; let damageTexts = []; let particles = []; let keys = {};
let autoAttackCooldown = 0; let isCurrentlyHitting = false; let spawnTimer = 0; let laserTimer = 0; let currentLaserTarget = null;
let bullets = []; let skillActiveTimer = 0; let skillCooldownTimer = 0; let screenShake = 0; let drops = []; let bootTrail = []; 
let joystick = { active: false, startX: 0, startY: 0, curX: 0, myY: 0, moveX: 0, moveY: 0 };
let lifeFountain = { x: -999, y: -999, size: 36, active: false, healCooldown: 0 }; let levelUpFlashTimer = 0; 
let portal = { x: 205, y: 205, size: 40, active: false };
let regionData = { name: "NEON", grid: "rgba(0,210,211,0.15)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" };

function updateRegionTheme() {
    if (currentFloor <= 5)   { regionData = { name: "DUNGEON NEON", grid: "rgba(0,210,211,0.12)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" }; }
    else if (currentFloor <= 10) { regionData = { name: "CAVERNA SMERALDO", grid: "rgba(46,204,113,0.12)", wallTop: "#2ecc71", wallGlow: "#27ae60", monsterColor: "#10ac84", bossColor: "#0a3d62", mGlow: "#1dd1a1", bGlow: "#3ea1db" }; }
    else if (currentFloor <= 15) { regionData = { name: "INFERNO DI FUOCO", grid: "rgba(235,94,40,0.12)", wallTop: "#e67e22", wallGlow: "#d35400", monsterColor: "#ea2027", bossColor: "#2c003e", mGlow: "#ff7f50", bGlow: "#9b59b6" }; }
    else if (currentFloor <= 20) { regionData = { name: "ABISSO DEL VUOTO", grid: "rgba(155,89,182,0.12)", wallTop: "#9b59b6", wallGlow: "#8e44ad", monsterColor: "#5f27cd", bossColor: "#1e272e", mGlow: "#9b59b6", bGlow: "#00d2d3" }; }
    else if (currentFloor <= 40) { regionData = { name: "LABORATORIO CYBER", grid: "rgba(255,0,127,0.12)", wallTop: "#ff007f", wallGlow: "#4b0082", monsterColor: "#ff007f", bossColor: "#333333", mGlow: "#ff66b2", bGlow: "#00d2d3" }; }
    else { regionData = { name: "DIMENSIONE DIVINA", grid: "rgba(255,215,0,0.18)", wallTop: "#ffd700", wallGlow: "#ff4500", monsterColor: "#ffffff", bossColor: "#ff4757", mGlow: "#ffd700", bGlow: "#00d2d3" }; }
}
function generateFewerWalls() { walls = []; let cellSize = 50; for (let r = 1; r < 7; r++) { for (let c = 1; c < 7; c++) { if (r >= 3 && r <= 4 && c >= 3 && c <= 4) continue; if (Math.random() < 0.35) { walls.push({ x: c * cellSize + 25, y: r * cellSize + 25, size: 30 }); } } } }
function saveGameStateOffline() {
    localStorage.setItem("offline_has_save", "true"); 
    localStorage.setItem("offline_floor", currentFloor); 
    localStorage.setItem("offline_gold", player.gold); 
    localStorage.setItem("offline_level", player.level); 
    localStorage.setItem("offline_exp", player.exp); 
    localStorage.setItem("offline_nextExp", player.nextExp); 
    localStorage.setItem("offline_hp", Math.floor(player.hp)); 
    localStorage.setItem("offline_maxHp", player.maxHp); 
    localStorage.setItem("offline_wep", currentWepIndex); 
    localStorage.setItem("offline_arm", currentArmIndex); 
    localStorage.setItem("offline_bot", currentBotIndex); 
    localStorage.setItem("offline_vamp", currentVampireLevel); 
    saveNewRecords();
}

function loadGameStateOffline() {
    if (localStorage.getItem("offline_has_save") === "true") {
        currentFloor = parseInt(localStorage.getItem("offline_floor")) || 1; 
        player.gold = parseInt(localStorage.getItem("offline_gold")) || 0; 
        player.level = parseInt(localStorage.getItem("offline_level")) || 1; 
        player.exp = parseInt(localStorage.getItem("offline_exp")) || 0; 
        player.nextExp = parseInt(localStorage.getItem("offline_nextExp")) || 100; 
        player.hp = parseInt(localStorage.getItem("offline_hp")) || 100; 
        player.maxHp = parseInt(localStorage.getItem("offline_maxHp")) || 100; 
        currentWepIndex = parseInt(localStorage.getItem("offline_wep")) || 0; 
        currentArmIndex = parseInt(localStorage.getItem("offline_arm")) || 0; 
        currentBotIndex = parseInt(localStorage.getItem("offline_bot")) || 0; 
        currentVampireLevel = parseInt(localStorage.getItem("offline_vamp")) || 0;
    }
    portal.active = false; 
    updateRecordsUI(); 
    updateShopPrices(); 
    syncGameUI();
}

document.getElementById("startBtn").addEventListener("click", () => { 
    startScreen.classList.add("hidden"); 
    loadGameStateOffline(); 
    isGameRunning = true; 
    isGamePaused = false; 
    startNewFloor(currentFloor); 
});

document.getElementById("restartBtn").addEventListener("click", () => { 
    gameOverScreen.classList.add("hidden"); 
    player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; 
    startNewFloor(1); 
    updateShopPrices(); 
    syncGameUI(); 
    saveGameStateOffline(); 
    isGameRunning = true; 
    isGamePaused = false; 
});

document.getElementById("victoryResetBtn").addEventListener("click", () => { 
    document.getElementById("victoryScreen").classList.add("hidden"); 
    startScreen.classList.remove("hidden"); 
    currentFloor = 1; 
    player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; 
    currentWepIndex = 0; 
    currentArmIndex = 0; 
    currentBotIndex = 0; 
    currentVampireLevel = 0; 
    localStorage.removeItem("offline_has_save"); 
    saveGameStateOffline(); 
});

document.getElementById("pauseBtn").addEventListener("click", () => { 
    if (isGameRunning && !isGamePaused) { 
        isGamePaused = true; 
        pauseScreen.classList.remove("hidden"); 
    } 
});

document.getElementById("resumeBtn").addEventListener("click", () => { 
    if (isGameRunning && isGamePaused) { 
        isGamePaused = false; 
        pauseScreen.classList.add("hidden"); 
    } 
});

document.getElementById("startBtn").addEventListener("click", () => { startScreen.classList.add("hidden"); loadGameStateOffline(); isGameRunning = true; isGamePaused = false; startNewFloor(currentFloor); });
document.getElementById("restartBtn").addEventListener("click", () => { gameOverScreen.classList.add("hidden"); player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; startNewFloor(1); updateShopPrices(); syncGameUI(); saveGameStateOffline(); isGameRunning = true; isGamePaused = false; });
document.getElementById("victoryResetBtn").addEventListener("click", () => { document.getElementById("victoryScreen").classList.add("hidden"); startScreen.classList.remove("hidden"); currentFloor = 1; player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; currentWepIndex = 0; currentArmIndex = 0; currentBotIndex = 0; currentVampireLevel = 0; localStorage.removeItem("offline_has_save"); saveGameStateOffline(); });
document.getElementById("pauseBtn").addEventListener("click", () => { if (isGameRunning && !isGamePaused) { isGamePaused = true; pauseScreen.classList.remove("hidden"); } });
document.getElementById("resumeBtn").addEventListener("click", () => { if (isGameRunning && isGamePaused) { isGamePaused = false; pauseScreen.classList.add("hidden"); } });
window.addEventListener("keydown", (e) => { 
    keys[e.code] = true; 
    if(e.code === "Space") triggerSpecialSkill(); 
});

window.addEventListener("keyup", (e) => { 
    keys[e.code] = false; 
});

document.getElementById("btnSkill").addEventListener("touchstart", (e) => { 
    e.preventDefault(); 
    triggerSpecialSkill(); 
});

document.getElementById("btnSkill").addEventListener("mousedown", () => { 
    triggerSpecialSkill(); 
});

function triggerSpecialSkill() { 
    if (skillCooldownTimer <= 0 && skillActiveTimer <= 0 && !isGamePaused) { 
        skillActiveTimer = 240; 
        skillCooldownTimer = 1800; 
        spawnDamageText(player.x - 5, player.y - 15, "SCUDO ATTIVO!", "#00d2d3"); 
    } 
}

// CORRETTO: jZone viene definita e creata prima di agganciare gli addEventListener per prevenire il blocco
const jZone = document.getElementById("joystickZone");

jZone.addEventListener("touchstart", (e) => { 
    e.preventDefault(); 
    if (!e.touches || e.touches.length === 0 || isGamePaused) return; 
    let touch = e.touches[0]; 
    let rect = jZone.getBoundingClientRect(); 
    joystick.active = true; 
    joystick.startX = touch.clientX - rect.left; 
    joystick.startY = touch.clientY - rect.top; 
    joystick.curX = joystick.startX; 
    joystick.myY = joystick.startY; 
});

jZone.addEventListener("touchmove", (e) => { 
    e.preventDefault(); 
    if (!joystick.active || !e.touches || e.touches.length === 0 || isGamePaused) return; 
    let touch = e.touches[0]; 
    let rect = jZone.getBoundingClientRect(); 
    joystick.curX = touch.clientX - rect.left; 
    joystick.myY = touch.clientY - rect.top; 
    let dx = joystick.curX - joystick.startX; 
    let dy = joystick.myY - joystick.startY; 
    let dist = Math.sqrt(dx * dx + dy * dy); 
    let maxDist = 40; 
    if (dist > maxDist) { 
        joystick.moveX = dx / dist; 
        joystick.moveY = dy / dist; 
    } else if (dist > 5) { 
        joystick.moveX = dx / maxDist; 
        joystick.moveY = dy / maxDist; 
    } else { 
        joystick.moveX = 0; 
        joystick.moveY = 0; 
    } 
});

jZone.addEventListener("touchend", (e) => { 
    e.preventDefault(); 
    joystick.active = false; 
    joystick.moveX = 0; 
    joystick.moveY = 0; 
});

function updateRecordsUI() { 
    bestLevelLabel.innerText = localStorage.getItem("rpg_best_floor") || 1; 
    bestGoldLabel.innerText = localStorage.getItem("rpg_best_gold") || 0; 
}

function saveNewRecords() { 
    let cF = parseInt(localStorage.getItem("rpg_best_floor")) || 1; 
    let cG = parseInt(localStorage.getItem("rpg_best_gold")) || 0; 
    if (currentFloor > cF) localStorage.setItem("rpg_best_floor", currentFloor); 
    if (player.gold > cG) localStorage.setItem("rpg_best_gold", player.gold); 
    updateRecordsUI(); 
}
document.getElementById("buyPotion").addEventListener("click", () => { if (!isGamePaused && player.gold >= 40 && player.hp < player.maxHp) { player.gold -= 40; player.hp = Math.min(player.maxHp, player.hp + 50); spawnDamageText(player.x + 10, player.y - 10, "+50 HP", "#2ed573"); syncGameUI(); saveGameStateOffline(); } });
document.getElementById("buyWeapon").addEventListener("click", () => { if (!isGamePaused) { let nW = weaponTiers[currentWepIndex + 1]; if (nW && nW.cost !== null && player.gold >= nW.cost) { player.gold -= nW.cost; currentWepIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });
document.getElementById("buyArmor").addEventListener("click", () => { if (!isGamePaused) { let nA = armorTiers[currentArmIndex + 1]; if (nA && nA.cost !== null && player.gold >= nA.cost) { player.gold -= nA.cost; currentArmIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });
document.getElementById("buyBoots").addEventListener("click", () => { if (!isGamePaused) { let nB = bootsTiers[currentBotIndex + 1]; if (nB && nB.cost !== null && player.gold >= nB.cost) { player.gold -= nB.cost; currentBotIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });
document.getElementById("buyRing").addEventListener("click", () => { if (!isGamePaused && currentVampireLevel < 10) { let nextVampCost = 150 + (currentVampireLevel * 180); if (player.gold >= nextVampCost) { player.gold -= nextVampCost; currentVampireLevel++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });

const cBtn = document.getElementById("cheatBtn"); if (cBtn) { cBtn.addEventListener("click", () => { if (!isGamePaused) { startNewFloor(20); player.gold += 1500; spawnDamageText(player.x, player.y - 20, "WARP PIANO 20!", "#ff4757"); syncGameUI(); saveGameStateOffline(); } }); }

function updateShopPrices() {
    let nW = weaponTiers[currentWepIndex + 1]; weaponPrice.innerText = nW ? nW.cost + " Oro" : "FULL " + weaponTiers[currentWepIndex].name;
    let nA = armorTiers[currentArmIndex + 1]; armorPrice.innerText = nA ? nA.cost + " Oro" : "FULL " + armorTiers[currentArmIndex].name;
    let nB = bootsTiers[currentBotIndex + 1]; bootsPrice.innerText = nB ? nB.cost + " Oro" : "FULL " + bootsTiers[currentBotIndex].name;
    if (currentVampireLevel < 10) { let nextVampCost = 150 + (currentVampireLevel * 180); ringPrice.innerText = "Lvl " + (currentVampireLevel + 1) + ": " + nextVampCost + " Oro"; } else { ringPrice.innerText = "FULL Vampirismo"; }
}
function startNewFloor(floorNumber) {
    currentFloor = floorNumber; portal.active = false; currentLaserTarget = null; monsters = []; treasures = []; damageTexts = []; particles = []; drops = []; bootTrail = []; spawnTimer = 0; bullets = [];
    updateRegionTheme(); generateFewerWalls(); player.x = 215; player.y = 215;
    if (currentFloor === 100) { walls = []; lifeFountain.active = false; lifeFountain.x = -999; lifeFountain.y = -999; monsters.push({ x: 200, y: 100, size: 55, hp: 6500, maxHp: 6500, touchDmg: 45, reward: 2500, exp: 2000, type: "superboss", color: "#ffffff", shootTimer: 0 }); spawnDamageText(150, 200, "DIVINITÀ SUPREMA APPARSA!", "#ffd700"); return; }
    if (Math.random() < 0.12) { lifeFountain = { x: Math.random() * (canvas.width - 45) + 5, y: Math.random() * (canvas.height - 45) + 5, size: 32, active: true, healCooldown: 0 }; if (walls.some(w => checkCollision(lifeFountain, w)) || checkCollision({ ...lifeFountain, size: 80 }, player)) { lifeFountain.active = false; lifeFountain.x = -999; lifeFountain.y = -999; } } else { lifeFountain.active = false; lifeFountain.x = -999; lifeFountain.y = -999; }
    for (let i = 0; i < 20; i++) { spawnLogic(); }
}
function spawnLogic() {
    if (currentFloor === 100) return; let difficultyMultiplier = 1 + (currentFloor * 0.45);
    if (monsters.length < 5) { let testM = { x: Math.random() * (canvas.width - 32), y: Math.random() * (canvas.height - 32) }; if (!walls.some(w => checkCollision({ ...testM, size: 34 }, w)) && !checkCollision({ ...testM, size: 70 }, player) && (!lifeFountain.active || !checkCollision({ ...testM, size: 34 }, lifeFountain))) { let isBoss = Math.random() < 0.22; let bH = isBoss ? 160 : 40, bD = isBoss ? 19 : 8; monsters.push({ x: testM.x, y: testM.y, size: isBoss ? 32 : 22, hp: Math.floor(bH * difficultyMultiplier), maxHp: Math.floor(bH * difficultyMultiplier), touchDmg: Math.floor(bD * difficultyMultiplier), reward: Math.floor((isBoss ? 80 : 25) * difficultyMultiplier), exp: Math.floor((isBoss ? 85 : 35) * difficultyMultiplier), type: isBoss ? "boss" : "normal", shootTimer: Math.floor(Math.random() * 60) }); } }
    if (treasures.length < 4) { let testT = { x: Math.random() * (canvas.width - 20), y: Math.random() * (canvas.height - 20), size: 18 }; if (!walls.some(w => checkCollision(testT, w)) && !checkCollision({ ...testT, size: 70 }, player) && !monsters.some(m => checkCollision({ ...testT, size: 30 }, m))) { treasures.push({ x: testT.x, y: testT.y, size: testT.size, isMimic: Math.random() < 0.25 }); } }
}
function handleMonsterDeath(monster) { if (monster.type === "superboss") { isGameRunning = false; document.getElementById("vicLevel").innerText = player.level; document.getElementById("vicGold").innerText = player.gold; document.getElementById("victoryScreen").classList.remove("hidden"); return; } let roll = Math.random(); if (monster.type === "boss") { drops.push({ x: monster.x, y: monster.y, size: 12, type: "heal", color: "#2ed573", amount: 35 }); drops.push({ x: monster.x + 12, y: monster.y, size: 10, type: "gold", color: "#ffd700", amount: monster.reward }); portal.active = true; spawnDamageText(portal.x, portal.y - 15, "PORTALE APERTO!", "#00d2d3"); screenShake = 14; } else { if (roll < 0.20) { drops.push({ x: monster.x, y: monster.y, size: 10, type: "heal", color: "#2ed573", amount: 15 }); } else if (roll < 0.45) { drops.push({ x: monster.x, y: monster.y, size: 8, type: "gold", color: "#ffd700", amount: monster.reward }); } } }
function shootExcaliburLaser(currentDmg) { if (monsters.length === 0) return; let closestMonster = null; let shortestDistance = 9999; monsters.forEach(m => { let dx = m.x - player.x; let dy = m.y - player.y; let distance = Math.sqrt(dx * dx + dy * dy); if (distance < shortestDistance) { shortestDistance = distance; closestMonster = m; } }); if (closestMonster) { let laserDamage = Math.floor(currentDmg * 0.65); closestMonster.hp -= laserDamage; currentLaserTarget = { px: player.x + player.size/2, py: player.y + player.size/2, mx: closestMonster.x + closestMonster.size/2, my: closestMonster.y + closestMonster.size/2, alpha: 15 }; spawnDamageText(closestMonster.x + 5, closestMonster.y - 12, `${laserDamage}⚡`, "#00d2d3"); if (closestMonster.hp <= 0) { player.exp += closestMonster.exp; if (currentVampireLevel > 0 && player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + currentVampireLevel); spawnDamageText(player.x, player.y - 15, `+${currentVampireLevel} HP 🧪`, "#2ed573"); } spawnDeathParticles(closestMonster.x + closestMonster.size/2, closestMonster.y + closestMonster.size/2, closestMonster.type === "boss" ? regionData.bGlow : regionData.mGlow); handleMonsterDeath(closestMonster); checkLevelUp(); monsters = monsters.filter(m => m !== closestMonster); } } }
function spawnDamageText(x, y, text, color) { damageTexts.push({ x: x, y: y, text: text, color: color, life: 35 }); }
function spawnDeathParticles(x, y, color) { for (let i = 0; i < 16; i++) { particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 4, size: Math.random() * 3 + 1, life: 25, color: color }); } }
function checkCollision(r1, r2) { return r1.x < r2.x + r2.size && r1.x + r1.size > r2.x && r1.y < r2.y + r2.size && r1.y + r1.size > r2.y; }
function checkLevelUp() { if (player.exp >= player.nextExp) { player.exp -= player.nextExp; player.level++; player.nextExp = Math.floor(player.nextExp * 1.4); player.maxHp += 20; player.hp = player.maxHp; levelUpFlashTimer = 12; spawnDeathParticles(player.x + player.size/2, player.y + player.size/2, "#ffd700"); spawnDamageText(player.x + 5, player.y - 15, "LEVEL UP!", "#ffd700"); saveGameStateOffline(); } }
function syncGameUI() {
    hpLabel.innerText = Math.max(0, Math.floor(player.hp)); maxHpLabel.innerText = player.maxHp; levelLabel.innerText = player.level; goldLabel.innerText = player.gold;
    let pctHp = (player.hp / player.maxHp) * 100; const hpBarElement = document.getElementById("hpBarFill"); hpBarElement.style.width = Math.max(0, pctHp) + "%";
    if (pctHp > 50) { hpBarElement.style.backgroundColor = "#2ed573"; hpBarElement.style.boxShadow = "0 0 10px #2ed573"; } else if (pctHp > 25) { hpBarElement.style.backgroundColor = "#ff9f43"; hpBarElement.style.boxShadow = "0 0 10px #ff9f43"; } else { hpBarElement.style.backgroundColor = "#ff4757"; hpBarElement.style.boxShadow = "0 0 12px #ff4757"; }

    const slotW = document.getElementById("weaponEq").parentElement; const slotD = document.getElementById("defenseEq").parentElement; const slotB = document.getElementById("bootsEq").parentElement; const slotR = document.getElementById("ringEq").parentElement;
    const applyRarityClass = (element, index) => { element.className = ""; if (index >= 30) element.classList.add("rarity-leggendario"); else if (index >= 18) element.classList.add("rarity-epico"); else if (index >= 8) element.classList.add("rarity-raro"); else element.classList.add("rarity-comune"); };
    applyRarityClass(slotW, currentWepIndex); applyRarityClass(slotD, currentArmIndex); applyRarityClass(slotB, currentBotIndex);
    slotR.className = ""; if(currentVampireLevel === 10) slotR.classList.add("rarity-leggendario"); else if(currentVampireLevel >= 5) slotR.classList.add("rarity-epico"); else if(currentVampireLevel >= 1) slotR.classList.add("rarity-raro"); else slotR.classList.add("rarity-comune");

    document.getElementById("weaponEq").innerText = weaponTiers[currentWepIndex].name; document.getElementById("defenseEq").innerText = armorTiers[currentArmIndex].defense + " Def"; document.getElementById("bootsEq").innerText = bootsTiers[currentBotIndex].name; 
    document.getElementById("ringEq").innerText = "🧪 Vamp Lvl " + currentVampireLevel;
    floorTitle.innerText = `PIANO: ${currentFloor} (${regionData.name})`; let pctExp = (player.exp / player.nextExp) * 100; expBarFill.style.width = pctExp + "%";
    const bSkill = document.getElementById("btnSkill"); if (skillActiveTimer > 0) { bSkill.innerText = "ATTIV"; bSkill.style.color = "#2ed573"; } else if (skillCooldownTimer > 0) { bSkill.innerText = Math.ceil(skillCooldownTimer / 60) + "s"; bSkill.style.color = "#ff4757"; } else { bSkill.innerText = "ABIL"; bSkill.style.color = "#00d2d3"; }
    let u = currentWepIndex + currentArmIndex + currentBotIndex + currentVampireLevel;
    if (u >= 120) { classTitle.innerText = "Classe: Dio del Vuoto Cosmico"; classTitle.style.color = "#9b59b6"; } else if (u >= 80) { classTitle.innerText = "Classe: Imperatore Cyber"; classTitle.style.color = "#00d2d3"; } else if (u >= 40) { classTitle.innerText = "Classe: Paladino Neon"; classTitle.style.color = "#ff4757"; } else if (u >= 15) { classTitle.innerText = "Classe: Avventuriero"; classTitle.style.color = "#4cd137"; } else { classTitle.innerText = "Classe: Recluta"; classTitle.style.color = "#eccc68"; }
}
function update() {
    if (!isGameRunning || isGamePaused) return;
    if (player.hp <= 0) { isGameRunning = false; saveNewRecords(); localStorage.removeItem("offline_has_save"); summaryFloor.innerText = currentFloor; summaryLevel.innerText = player.level; gameOverScreen.classList.remove("hidden"); currentFloor = 1; currentWepIndex = 0; currentArmIndex = 0; currentBotIndex = 0; currentVampireLevel = 0; player.hp = 100; player.maxHp = 100; skillActiveTimer = 0; skillCooldownTimer = 0; bullets = []; return; }
    if (skillActiveTimer > 0) skillActiveTimer--; if (skillCooldownTimer > 0) skillCooldownTimer--; if (levelUpFlashTimer > 0) levelUpFlashTimer--;

    if (lifeFountain.active) {
        if (lifeFountain.healCooldown > 0) lifeFountain.healCooldown--;
        if (checkCollision(player, lifeFountain) && player.hp < player.maxHp && lifeFountain.healCooldown <= 0) {
            player.hp = Math.min(player.maxHp, player.hp + 4); lifeFountain.healCooldown = 25;
            spawnDamageText(lifeFountain.x + 5, lifeFountain.y - 5, "+4 HP", "#ff4757");
            particles.push({ x: lifeFountain.x + 16, y: lifeFountain.y + 16, vx: (Math.random() - 0.5) * 3, vy: -2, size: 3, life: 20, color: "#ff4757" });
        }
    }

    let safeBotIndex = Math.min(currentBotIndex, bootsTiers.length - 1); let speed = bootsTiers[safeBotIndex].speed; let nX = player.x, nY = player.y; let isMoving = false;
    if (joystick.active && (joystick.moveX !== 0 || joystick.moveY !== 0)) { nX += joystick.moveX * speed; nY += joystick.moveY * speed; player.dirX = joystick.moveX > 0.3 ? 1 : (joystick.moveX < -0.3 ? -1 : 0); player.dirY = joystick.moveY > 0.3 ? 1 : (joystick.moveY < -0.3 ? -1 : 0); isMoving = true; } 
    else { if (keys["KeyW"] || keys["ArrowUp"]) { nY -= speed; player.dirY = -1; player.dirX = 0; isMoving = true; } if (keys["KeyS"] || keys["ArrowDown"]) { nY += speed; player.dirY = 1; player.dirX = 0; isMoving = true; } if (keys["KeyA"] || keys["ArrowLeft"]) { nX -= speed; player.dirX = -1; player.dirY = 0; isMoving = true; } if (keys["KeyD"] || keys["ArrowRight"]) { nX += speed; player.dirX = 1; player.dirY = 0; isMoving = true; } }

    if (!walls.some(w => checkCollision({ x: nX, y: player.y, size: player.size }, w))) player.x = nX; if (!walls.some(w => checkCollision({ x: player.x, y: nY, size: player.size }, w))) player.y = nY;
    player.x = Math.max(0, Math.min(canvas.width - player.size, player.x)); player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
    if (autoAttackCooldown > 0) autoAttackCooldown--; isCurrentlyHitting = false; 

    if (isMoving && currentBotIndex >= 5) { bootTrail.push({ x: player.x + player.size/2 - 2, y: player.y + player.size/2 - 2, alpha: 20 }); }
    for (let i = bootTrail.length - 1; i >= 0; i--) { bootTrail[i].alpha--; if (bootTrail[i].alpha <= 0) bootTrail.splice(i, 1); }
    if (portal.active && checkCollision(player, portal)) { startNewFloor(currentFloor + 1); saveGameStateOffline(); return; }

    for (let i = damageTexts.length - 1; i >= 0; i--) { damageTexts[i].y -= 0.6; damageTexts[i].life--; if (damageTexts[i].life <= 0) damageTexts.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) { particles[i].x += particles[i].vx; particles[i].y += particles[i].vy; particles[i].life--; if (particles[i].life <= 0) particles.splice(i, 1); }

    for (let i = drops.length - 1; i >= 0; i--) { if (checkCollision(player, drops[i])) { if (drops[i].type === "heal") { player.hp = Math.min(player.maxHp, player.hp + drops[i].amount); spawnDamageText(drops[i].x, drops[i].y, `+${drops[i].amount} HP`, "#2ed573"); } else if (drops[i].type === "gold") { player.gold += drops[i].amount; spawnDamageText(drops[i].x, drops[i].y, `+${drops[i].amount}💰`, "#ffd700"); } drops.splice(i, 1); saveGameStateOffline(); } }

    let cD = weaponTiers[currentWepIndex].damage, cDef = armorTiers[currentArmIndex].defense;
    let isExcaliburEquipped = (weaponTiers[currentWepIndex].name.includes("Excalibur"));
    if (isExcaliburEquipped) { laserTimer++; if (laserTimer >= 45) { laserTimer = 0; shootExcaliburLaser(cD); } }
    if (currentLaserTarget) { currentLaserTarget.alpha--; if (currentLaserTarget.alpha <= 0) currentLaserTarget = null; }

    for (let i = treasures.length - 1; i >= 0; i--) {
        let t = treasures[i]; if (checkCollision(player, t)) {
            if (t.isMimic) { let diffMult = 1 + (currentFloor * 0.45); spawnDamageText(t.x, t.y - 10, "MIMIC!", "#ff4757"); monsters.push({ x: t.x, y: t.y, size: 22, hp: Math.floor(65 * diffMult), maxHp: Math.floor(65 * diffMult), touchDmg: Math.floor(13 * diffMult), reward: Math.floor(45 * diffMult), exp: Math.floor(50 * diffMult), type: "normal", color: "#8e44ad", attackCooldown: 0, shootTimer: 0 }); spawnDeathParticles(t.x + t.size/2, t.y + t.size/2, "#8e44ad"); } 
            else { let g = Math.floor(Math.random() * 15) + 20; player.gold += g; player.exp += 15; spawnDamageText(t.x, t.y, `+${g}💰`, "#ffd700"); checkLevelUp(); } treasures.splice(i, 1); saveGameStateOffline();
        }
    }

    for (let i = bullets.length - 1; i >= 0; i--) { let b = bullets[i]; b.x += b.vx; b.y += b.vy; if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) { bullets.splice(i, 1); continue; } if (checkCollision(player, { x: b.x, y: b.y, size: b.size })) { if (skillActiveTimer <= 0) { let finalBulletDmg = Math.max(3, b.damage - cDef); player.hp -= finalBulletDmg; spawnDamageText(player.x + 5, player.y - 12, `-${Math.floor(finalBulletDmg)} HP`, "#ff4757"); screenShake = 5; } bullets.splice(i, 1); continue; } }

    for (let i = monsters.length - 1; i >= 0; i--) {
        let m = monsters[i]; if (m.attackCooldown === undefined) { m.attackCooldown = 0; } if (m.attackCooldown > 0) { m.attackCooldown--; } if (m.shootTimer === undefined) { m.shootTimer = 0; } m.shootTimer++;
        if (m.type === "superboss" && m.shootTimer >= 110) { m.shootTimer = 0; screenShake = 7; for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) { bullets.push({ x: m.x + m.size/2, y: m.y + m.size/2, size: 9, vx: Math.cos(angle) * 3.6, vy: Math.sin(angle) * 3.6, damage: 28, color: "#ffd700" }); } } 
        else if (m.shootTimer >= 110 && m.type !== "superboss") { let canShoot = false; if (m.type === "boss" && currentFloor >= 20) canShoot = true; else if (m.type === "normal" && currentFloor >= 40) canShoot = true; if (canShoot) { m.shootTimer = 0; let dx = (player.x + player.size/2) - (m.x + m.size/2); let dy = (player.y + player.size/2) - (m.y + m.size/2); let dist = Math.sqrt(dx * dx + dy * dy); if (dist > 10 && dist < 240) { let bSpeed = m.type === "boss" ? 4.2 : 2.8; bullets.push({ x: m.x + m.size/2 - 3, y: m.y + m.size/2 - 3, size: m.type === "boss" ? 8 : 6, vx: (dx / dist) * bSpeed, vy: (dy / dist) * bSpeed, damage: m.type === "boss" ? Math.floor(m.touchDmg * 0.8) : Math.floor(m.touchDmg * 0.6), color: m.type === "boss" ? regionData.bGlow : regionData.mGlow }); } } }

        if (checkCollision(player, m)) {
            if (skillActiveTimer > 0) {} else if (m.attackCooldown <= 0) { let fixedDamage = m.type === "superboss" ? 35 : (m.type === "boss" ? Math.floor(player.maxHp * 0.30) : Math.floor(player.maxHp * 0.12)); player.hp -= fixedDamage; m.attackCooldown = 40; spawnDamageText(player.x + 5, player.y - 12, `-${fixedDamage} HP`, "#ff4757"); screenShake = 6; }
            if (autoAttackCooldown <= 0) { m.hp -= cD; autoAttackCooldown = 16; isCurrentlyHitting = true; spawnDamageText(m.x + 10, m.y, `-${cD}`, "#ffffff"); if (m.type === "boss" || m.type === "superboss") screenShake = 8; if (m.hp <= 0) { player.exp += m.exp; if (currentVampireLevel > 0 && player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + currentVampireLevel); spawnDamageText(player.x, player.y - 15, `+${currentVampireLevel} HP 🧪`, "#2ed573"); } spawnDeathParticles(m.x + m.size/2, m.y + m.size/2, m.type === "superboss" ? "#ffd700" : (m.type === "boss" ? regionData.bGlow : regionData.mGlow)); handleMonsterDeath(m); checkLevelUp(); monsters.splice(i, 1); saveGameStateOffline(); break; } }
        }
    }
    spawnTimer++; let spawnCooldown = Math.max(18, 75 - (player.level * 9)); if (spawnTimer >= spawnCooldown) { spawnTimer = 0; spawnLogic(); } syncGameUI();
}
function draw() {
    ctx.save(); if (screenShake > 0) { let dx = (Math.random() - 0.5) * screenShake; let dy = (Math.random() - 0.5) * screenShake; ctx.translate(dx, dy); screenShake *= 0.9; if (screenShake < 0.5) screenShake = 0; } ctx.clearRect(0, 0, canvas.width, canvas.height); 
    ctx.strokeStyle = regionData.grid; ctx.lineWidth = 1.5; for(let i=0; i<canvas.width; i+=30) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke(); }
    
    if (lifeFountain.active) { ctx.save(); ctx.shadowBlur = 20; ctx.shadowColor = "#ff4757"; let radGrad = ctx.createRadialGradient(lifeFountain.x+16, lifeFountain.y+16, 1, lifeFountain.x+16, lifeFountain.y+16, 20); radGrad.addColorStop(0, "#fff"); radGrad.addColorStop(0.4, "rgba(255, 71, 87, 0.4)"); radGrad.addColorStop(1, "rgba(255, 71, 87, 0)"); ctx.fillStyle = radGrad; ctx.beginPath(); ctx.arc(lifeFountain.x+16, lifeFountain.y+16, 20, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 2; ctx.strokeRect(lifeFountain.x+4, lifeFountain.y+4, 24, 24); ctx.restore(); ctx.fillStyle = "#fff"; ctx.font = "bold 8px monospace"; ctx.fillText("♥", lifeFountain.x + 12, lifeFountain.y + 19); }

    bootTrail.forEach(b => { ctx.fillStyle = "rgba(0, 210, 211, " + (b.alpha / 25) + ")"; ctx.fillRect(b.x + (Math.random()-0.5)*2, b.y + (Math.random()-0.5)*2, 3, 3); });
    walls.forEach(w => { ctx.fillStyle = "#090d16"; ctx.fillRect(w.x, w.y, w.size, w.size); ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = regionData.wallGlow; ctx.fillStyle = regionData.wallTop; ctx.fillRect(w.x + 4, w.y + 4, w.size - 8, w.size - 8); ctx.fillStyle = "#fff"; ctx.fillRect(w.x + w.size/2 - 2, w.y + w.size/2 - 2, 4, 4); ctx.restore(); });
    if (portal.active) { ctx.save(); ctx.shadowBlur = 25; ctx.shadowColor = "#00d2d3"; let portGrad = ctx.createRadialGradient(portal.x+20, portal.y+20, 1, portal.x+20, portal.y+20, 22); portGrad.addColorStop(0, "#ffffff"); portGrad.addColorStop(0.3, "rgba(0, 210, 211, 0.5)"); portGrad.addColorStop(1, "rgba(3, 5, 8, 0)"); ctx.fillStyle = portGrad; ctx.beginPath(); ctx.arc(portal.x+20, portal.y+20, 22, 0, Math.PI*2); ctx.fill(); ctx.restore(); }
    treasures.forEach(t => { ctx.save(); ctx.shadowBlur = 10; ctx.shadowColor = "#eccc68"; let boxGrad = ctx.createLinearGradient(t.x, t.y, t.x, t.y+t.size); boxGrad.addColorStop(0, "#ffd700"); boxGrad.addColorStop(1, "#9e511a"); ctx.fillStyle = boxGrad; ctx.fillRect(t.x, t.y, t.size, t.size); ctx.fillStyle = "#ffffff"; ctx.fillRect(t.x+2, t.y+4, t.size-4, 3); ctx.restore(); });
    drops.forEach(d => { ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = d.color; ctx.fillStyle = d.color; if(d.type === "heal") { ctx.beginPath(); ctx.moveTo(d.x + d.size/2, d.y); ctx.lineTo(d.x + d.size, d.y + d.size/2); ctx.lineTo(d.x + d.size/2, d.y + d.size); ctx.lineTo(d.x, d.y + d.size/2); ctx.closePath(); ctx.fill(); } else { ctx.fillRect(d.x, d.y, d.size, d.size); } ctx.restore(); });
    bullets.forEach(b => { ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = b.color; ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x + b.size/2, b.y + b.size/2, b.size/2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(b.x + b.size/2, b.y + b.size/2, b.size/4, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });

    monsters.forEach(m => {
        let osc = Math.sin(Date.now() * 0.007 + m.x) * 1.5; ctx.save(); ctx.shadowBlur = 15; ctx.shadowColor = m.type === "boss" ? regionData.bGlow : regionData.mGlow; 
        if (m.type === "superboss") { ctx.shadowBlur = 25; ctx.shadowColor = "#ffd700"; ctx.fillStyle = "#2c2c54"; ctx.fillRect(m.x, m.y + osc, m.size, m.size); ctx.fillStyle = "#ffd700"; ctx.fillRect(m.x + 4, m.y + 4 + osc, m.size - 8, m.size - 8); ctx.fillStyle = "#ffffff"; ctx.fillRect(m.x + 15, m.y + 15 + osc, m.size - 30, m.size - 30); } 
        else { ctx.fillStyle = "#1e272e"; ctx.fillRect(m.x, m.y + osc, m.size, m.size); ctx.fillStyle = m.color ? m.color : (m.type === "boss" ? regionData.bossColor : regionData.monsterColor); ctx.fillRect(m.x + 3, m.y + 3 + osc, m.size - 6, m.size - 6); } ctx.restore();
        ctx.fillStyle = (m.type === "boss" || m.type === "superboss") ? "#ff4757" : "#ffffff"; ctx.fillRect(m.x + 5, m.y + 6 + osc, 3, 3); ctx.fillRect(m.x + m.size - 8, m.y + 6 + osc, 3, 3);
        let barW = (m.hp / m.maxHp) * m.size; ctx.fillStyle = "rgba(255,71,87,0.25)"; ctx.fillRect(m.x, m.y - 8 + osc, m.size, 2); ctx.fillStyle = "#2ed573"; ctx.fillRect(m.x, m.y - 8 + osc, barW, 2);
    });

    if (currentLaserTarget) { ctx.save(); ctx.shadowBlur = 20; ctx.shadowColor = "#00d2d3"; ctx.strokeStyle = "rgba(0, 210, 211, " + (currentLaserTarget.alpha / 15) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(currentLaserTarget.px, currentLaserTarget.py); ctx.lineTo(currentLaserTarget.mx, currentLaserTarget.my); ctx.stroke(); ctx.restore(); }
    if (isCurrentlyHitting) { ctx.save(); ctx.shadowBlur = 22; ctx.shadowColor = "#00d2d3"; ctx.fillStyle = "rgba(0, 210, 211, 0.35)"; ctx.beginPath(); ctx.arc(player.x + player.size/2, player.y + player.size/2, player.size * 1.6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    
    ctx.save(); if (skillActiveTimer > 0) { ctx.shadowBlur = 25; ctx.shadowColor = "#00d2d3"; ctx.strokeStyle = "#00d2d3"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(player.x + player.size/2, player.y + player.size/2, player.size * 1.1 + Math.sin(Date.now()*0.025)*2, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = "rgba(0, 210, 211, 0.1)"; ctx.fill(); } else if (currentRngIndex > 0) { ctx.shadowBlur = 25; ctx.shadowColor = "#ff007f"; } else { ctx.shadowBlur = 20; ctx.shadowColor = "#00ffcc"; }
    let pBarW = Math.max(0, (player.hp / player.maxHp) * player.size); ctx.fillStyle = "rgba(255,71,87,0.3)"; ctx.fillRect(player.x, player.y - 11, player.size, 3);
    let pctHp = (player.hp / player.maxHp) * 100; if (pctHp > 50) { ctx.fillStyle = "#2ed573"; } else if (pctHp > 25) { ctx.fillStyle = "#ff9f43"; } else { ctx.fillStyle = "#ff4757"; } ctx.fillRect(player.x, player.y - 11, pBarW, 3);

    ctx.fillStyle = "#1dd1a1"; ctx.fillRect(player.x, player.y, player.size, player.size); ctx.fillStyle = "#ffffff"; ctx.fillRect(player.x + 5, player.y + 5, player.size - 10, player.size - 10); ctx.restore(); 
    ctx.fillStyle = "#2f3542"; ctx.fillRect(player.x + 2, player.y + 2, player.size - 4, player.size / 2 - 1); ctx.fillStyle = "#ff9f43"; let offsetX = player.dirX * 4; let offsetY = player.dirY * 3; ctx.fillRect(player.x + 4 + offsetX, player.y + 4 + offsetY, player.size - 8, 3);

    particles.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
    ctx.font = "bold 11px sans-serif"; damageTexts.forEach(t => { ctx.fillStyle = "#000000"; ctx.fillText(t.text, t.x+1, t.y+1); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); });
    if (levelUpFlashTimer > 0) { ctx.fillStyle = "rgba(255, 215, 0, " + (levelUpFlashTimer / 12) * 0.45 + ")"; ctx.fillRect(0, 0, canvas.width, canvas.height); }

    if (!isGameRunning && !document.getElementById("victoryScreen").classList.contains("hidden")) {
        ctx.fillStyle = "rgba(3, 5, 8, 0.25)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (Math.random() < 0.15) {
            let fireColors = ["#ffd700", "#ff007f", "#00d2d3", "#2ed573", "#ff4757", "#9b59b6"]; let randX = Math.random() * canvas.width, randY = Math.random() * (canvas.height - 100) + 50; let pickColor = fireColors[Math.floor(Math.random() * fireColors.length)];
            for (let p = 0; p < 25; p++) { let ang = Math.random() * Math.PI * 2, spd = Math.random() * 3 + 1; particles.push({ x: randX, y: randY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, size: Math.random() * 3 + 2, life: 35, color: pickColor }); }
        }
    }
    if (isGamePaused) { ctx.fillStyle = "rgba(3, 5, 8, 0.65)"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = "#ffd700"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center"; ctx.fillText("Ⅱ GIOCO IN PAUSA", canvas.width / 2, canvas.height / 2); ctx.textAlign = "left"; }
    ctx.restore(); 
}

if (localStorage.getItem("offline_has_save") === "true") { document.getElementById("startBtn").innerText = "CONTINUA AVVENTURA SALVATA"; }
updateRecordsUI(); updateShopPrices();

function gameLoop() { update(); draw(); requestAnimationFrame(gameLoop); }
gameLoop();
=======
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Gioco pronto offline v55!', reg.scope))
            .catch(err => console.log('Errore offline:', err));
    });
}

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hpLabel = document.getElementById("hpLabel"), maxHpLabel = document.getElementById("maxHpLabel");
const levelLabel = document.getElementById("levelLabel");
const expBarFill = document.getElementById("expBarFill"); 
const goldLabel = document.getElementById("goldLabel");
const weaponEq = document.getElementById("weaponEq"), defenseEq = document.getElementById("defenseEq"), bootsEq = document.getElementById("bootsEq"), ringEq = document.getElementById("ringEq");
const weaponPrice = document.getElementById("weaponPrice"), armorPrice = document.getElementById("armorPrice"), bootsPrice = document.getElementById("bootsPrice"), ringPrice = document.getElementById("ringPrice");
const bestLevelLabel = document.getElementById("bestFloor"), bestGoldLabel = document.getElementById("bestGold");
const classTitle = document.getElementById("classTitle"), floorTitle = document.getElementById("floorTitle");

const startScreen = document.getElementById("startScreen"), gameOverScreen = document.getElementById("gameOverScreen");
const pauseScreen = document.getElementById("pauseScreen"); 
const summaryFloor = document.getElementById("summaryFloor"), summaryLevel = document.getElementById("summaryLevel");
const weaponTiers = []; const armorTiers = []; const bootsTiers = []; const ringTiers = [];

const baseWeaponNames = ["Legno", "Ferro", "Rame", "Bronzo", "Acciaio", "Ossidiana", "Antica", "Neon", "Laser", "Cyber", "Plasma", "Fotoni", "Cristallo", "Quarzo", "Rubino", "Smeraldo", "Oscura", "Stellare", "Vuoto"];
const armorNames = ["Stracci", "Cuoio", "Borchiata", "Rame", "Bronzo", "Ferro", "Acciaio", "Neon", "Energia", "Cyber", "Plasma", "Nano", "Cristallo", "Giada", "Rubino", "Titanio", "Oscura", "Stellare", "Vuoto", "Scudo Cyber"];
const bootsNames = ["Normali", "Stracciate", "Semplici", "Cuoio", "Bronzo", "Ferro", "Acciaio", "Neon", "Celerità", "Iper Corsa", "Ninja", "Scatto", "Alati", "Magnetici", "Spazio", "Gravità", "Fotonici", "Tachionici", "Vuoto", "Vento"];

for(let i=0; i<40; i++) {
    let isMax = (i === 39); let wName = "";
    if (i < 19) { wName = "Spada di " + baseWeaponNames[i]; } 
    else if (i < 30) { wName = "Spada del Vuoto Lvl " + (i - 18); } 
    else { let excaliburLevel = i - 29; wName = "Excalibur Tvl " + excaliburLevel; if (isMax) wName = "Excalibur Giga Assoluta"; }
    weaponTiers.push({ name: wName, damage: Math.floor(25 + i * 32), cost: isMax ? null : Math.floor(30 + i * i * 11.5) });
}

for(let i=0; i<40; i++) {
    let isMax = (i === 39);
    let aName = (i < 20) ? armorNames[i] : "Corazza " + armorNames[i-20]; if(isMax) aName = "Scudo Cosmico";
    armorTiers.push({ name: aName, defense: Math.floor(i * 7.5), cost: isMax ? null : Math.floor(25 + i * i * 9) });
    let bName = (i < 20) ? bootsNames[i] : "Stivali " + bootsNames[i-20]; if(isMax) bName = "Vento Divino";
    bootsTiers.push({ name: bName, speed: parseFloat((3.2 + i * 0.11).toFixed(2)), cost: isMax ? null : Math.floor(35 + i * i * 9.2) });
}
let currentVampireLevel = 0;
let currentWepIndex = 0, currentArmIndex = 0, currentBotIndex = 0, currentRngIndex = 0;
let isGameRunning = false, isGamePaused = false; let currentFloor = 1;

let player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 };
let monsters = []; let treasures = []; let walls = []; let damageTexts = []; let particles = []; let keys = {};
let autoAttackCooldown = 0; let isCurrentlyHitting = false; let spawnTimer = 0; let laserTimer = 0; let currentLaserTarget = null;
let bullets = []; let skillActiveTimer = 0; let skillCooldownTimer = 0; let screenShake = 0; let drops = []; let bootTrail = []; 
let joystick = { active: false, startX: 0, startY: 0, curX: 0, myY: 0, moveX: 0, moveY: 0 };
let lifeFountain = { x: -999, y: -999, size: 36, active: false, healCooldown: 0 }; let levelUpFlashTimer = 0; 
let portal = { x: 205, y: 205, size: 40, active: false };
let regionData = { name: "NEON", grid: "rgba(0,210,211,0.15)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" };

function updateRegionTheme() {
    if (currentFloor <= 5)   { regionData = { name: "DUNGEON NEON", grid: "rgba(0,210,211,0.12)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" }; }
    else if (currentFloor <= 10) { regionData = { name: "CAVERNA SMERALDO", grid: "rgba(46,204,113,0.12)", wallTop: "#2ecc71", wallGlow: "#27ae60", monsterColor: "#10ac84", bossColor: "#0a3d62", mGlow: "#1dd1a1", bGlow: "#3ea1db" }; }
    else if (currentFloor <= 15) { regionData = { name: "INFERNO DI FUOCO", grid: "rgba(235,94,40,0.12)", wallTop: "#e67e22", wallGlow: "#d35400", monsterColor: "#ea2027", bossColor: "#2c003e", mGlow: "#ff7f50", bGlow: "#9b59b6" }; }
    else if (currentFloor <= 20) { regionData = { name: "ABISSO DEL VUOTO", grid: "rgba(155,89,182,0.12)", wallTop: "#9b59b6", wallGlow: "#8e44ad", monsterColor: "#5f27cd", bossColor: "#1e272e", mGlow: "#9b59b6", bGlow: "#00d2d3" }; }
    else if (currentFloor <= 40) { regionData = { name: "LABORATORIO CYBER", grid: "rgba(255,0,127,0.12)", wallTop: "#ff007f", wallGlow: "#4b0082", monsterColor: "#ff007f", bossColor: "#333333", mGlow: "#ff66b2", bGlow: "#00d2d3" }; }
    else { regionData = { name: "DIMENSIONE DIVINA", grid: "rgba(255,215,0,0.18)", wallTop: "#ffd700", wallGlow: "#ff4500", monsterColor: "#ffffff", bossColor: "#ff4757", mGlow: "#ffd700", bGlow: "#00d2d3" }; }
}
function generateFewerWalls() { walls = []; let cellSize = 50; for (let r = 1; r < 7; r++) { for (let c = 1; c < 7; c++) { if (r >= 3 && r <= 4 && c >= 3 && c <= 4) continue; if (Math.random() < 0.35) { walls.push({ x: c * cellSize + 25, y: r * cellSize + 25, size: 30 }); } } } }
function saveGameStateOffline() {
    localStorage.setItem("offline_has_save", "true"); 
    localStorage.setItem("offline_floor", currentFloor); 
    localStorage.setItem("offline_gold", player.gold); 
    localStorage.setItem("offline_level", player.level); 
    localStorage.setItem("offline_exp", player.exp); 
    localStorage.setItem("offline_nextExp", player.nextExp); 
    localStorage.setItem("offline_hp", Math.floor(player.hp)); 
    localStorage.setItem("offline_maxHp", player.maxHp); 
    localStorage.setItem("offline_wep", currentWepIndex); 
    localStorage.setItem("offline_arm", currentArmIndex); 
    localStorage.setItem("offline_bot", currentBotIndex); 
    localStorage.setItem("offline_vamp", currentVampireLevel); 
    saveNewRecords();
}

function loadGameStateOffline() {
    if (localStorage.getItem("offline_has_save") === "true") {
        currentFloor = parseInt(localStorage.getItem("offline_floor")) || 1; 
        player.gold = parseInt(localStorage.getItem("offline_gold")) || 0; 
        player.level = parseInt(localStorage.getItem("offline_level")) || 1; 
        player.exp = parseInt(localStorage.getItem("offline_exp")) || 0; 
        player.nextExp = parseInt(localStorage.getItem("offline_nextExp")) || 100; 
        player.hp = parseInt(localStorage.getItem("offline_hp")) || 100; 
        player.maxHp = parseInt(localStorage.getItem("offline_maxHp")) || 100; 
        currentWepIndex = parseInt(localStorage.getItem("offline_wep")) || 0; 
        currentArmIndex = parseInt(localStorage.getItem("offline_arm")) || 0; 
        currentBotIndex = parseInt(localStorage.getItem("offline_bot")) || 0; 
        currentVampireLevel = parseInt(localStorage.getItem("offline_vamp")) || 0;
    }
    portal.active = false; 
    updateRecordsUI(); 
    updateShopPrices(); 
    syncGameUI();
}

document.getElementById("startBtn").addEventListener("click", () => { 
    startScreen.classList.add("hidden"); 
    loadGameStateOffline(); 
    isGameRunning = true; 
    isGamePaused = false; 
    startNewFloor(currentFloor); 
});

document.getElementById("restartBtn").addEventListener("click", () => { 
    gameOverScreen.classList.add("hidden"); 
    player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; 
    startNewFloor(1); 
    updateShopPrices(); 
    syncGameUI(); 
    saveGameStateOffline(); 
    isGameRunning = true; 
    isGamePaused = false; 
});

document.getElementById("victoryResetBtn").addEventListener("click", () => { 
    document.getElementById("victoryScreen").classList.add("hidden"); 
    startScreen.classList.remove("hidden"); 
    currentFloor = 1; 
    player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; 
    currentWepIndex = 0; 
    currentArmIndex = 0; 
    currentBotIndex = 0; 
    currentVampireLevel = 0; 
    localStorage.removeItem("offline_has_save"); 
    saveGameStateOffline(); 
});

document.getElementById("pauseBtn").addEventListener("click", () => { 
    if (isGameRunning && !isGamePaused) { 
        isGamePaused = true; 
        pauseScreen.classList.remove("hidden"); 
    } 
});

document.getElementById("resumeBtn").addEventListener("click", () => { 
    if (isGameRunning && isGamePaused) { 
        isGamePaused = false; 
        pauseScreen.classList.add("hidden"); 
    } 
});

document.getElementById("startBtn").addEventListener("click", () => { startScreen.classList.add("hidden"); loadGameStateOffline(); isGameRunning = true; isGamePaused = false; startNewFloor(currentFloor); });
document.getElementById("restartBtn").addEventListener("click", () => { gameOverScreen.classList.add("hidden"); player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; startNewFloor(1); updateShopPrices(); syncGameUI(); saveGameStateOffline(); isGameRunning = true; isGamePaused = false; });
document.getElementById("victoryResetBtn").addEventListener("click", () => { document.getElementById("victoryScreen").classList.add("hidden"); startScreen.classList.remove("hidden"); currentFloor = 1; player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 }; currentWepIndex = 0; currentArmIndex = 0; currentBotIndex = 0; currentVampireLevel = 0; localStorage.removeItem("offline_has_save"); saveGameStateOffline(); });
document.getElementById("pauseBtn").addEventListener("click", () => { if (isGameRunning && !isGamePaused) { isGamePaused = true; pauseScreen.classList.remove("hidden"); } });
document.getElementById("resumeBtn").addEventListener("click", () => { if (isGameRunning && isGamePaused) { isGamePaused = false; pauseScreen.classList.add("hidden"); } });
window.addEventListener("keydown", (e) => { 
    keys[e.code] = true; 
    if(e.code === "Space") triggerSpecialSkill(); 
});

window.addEventListener("keyup", (e) => { 
    keys[e.code] = false; 
});

document.getElementById("btnSkill").addEventListener("touchstart", (e) => { 
    e.preventDefault(); 
    triggerSpecialSkill(); 
});

document.getElementById("btnSkill").addEventListener("mousedown", () => { 
    triggerSpecialSkill(); 
});

function triggerSpecialSkill() { 
    if (skillCooldownTimer <= 0 && skillActiveTimer <= 0 && !isGamePaused) { 
        skillActiveTimer = 240; 
        skillCooldownTimer = 1800; 
        spawnDamageText(player.x - 5, player.y - 15, "SCUDO ATTIVO!", "#00d2d3"); 
    } 
}

// CORRETTO: jZone viene definita e creata prima di agganciare gli addEventListener per prevenire il blocco
const jZone = document.getElementById("joystickZone");

jZone.addEventListener("touchstart", (e) => { 
    e.preventDefault(); 
    if (!e.touches || e.touches.length === 0 || isGamePaused) return; 
    let touch = e.touches[0]; 
    let rect = jZone.getBoundingClientRect(); 
    joystick.active = true; 
    joystick.startX = touch.clientX - rect.left; 
    joystick.startY = touch.clientY - rect.top; 
    joystick.curX = joystick.startX; 
    joystick.myY = joystick.startY; 
});

jZone.addEventListener("touchmove", (e) => { 
    e.preventDefault(); 
    if (!joystick.active || !e.touches || e.touches.length === 0 || isGamePaused) return; 
    let touch = e.touches[0]; 
    let rect = jZone.getBoundingClientRect(); 
    joystick.curX = touch.clientX - rect.left; 
    joystick.myY = touch.clientY - rect.top; 
    let dx = joystick.curX - joystick.startX; 
    let dy = joystick.myY - joystick.startY; 
    let dist = Math.sqrt(dx * dx + dy * dy); 
    let maxDist = 40; 
    if (dist > maxDist) { 
        joystick.moveX = dx / dist; 
        joystick.moveY = dy / dist; 
    } else if (dist > 5) { 
        joystick.moveX = dx / maxDist; 
        joystick.moveY = dy / maxDist; 
    } else { 
        joystick.moveX = 0; 
        joystick.moveY = 0; 
    } 
});

jZone.addEventListener("touchend", (e) => { 
    e.preventDefault(); 
    joystick.active = false; 
    joystick.moveX = 0; 
    joystick.moveY = 0; 
});

function updateRecordsUI() { 
    bestLevelLabel.innerText = localStorage.getItem("rpg_best_floor") || 1; 
    bestGoldLabel.innerText = localStorage.getItem("rpg_best_gold") || 0; 
}

function saveNewRecords() { 
    let cF = parseInt(localStorage.getItem("rpg_best_floor")) || 1; 
    let cG = parseInt(localStorage.getItem("rpg_best_gold")) || 0; 
    if (currentFloor > cF) localStorage.setItem("rpg_best_floor", currentFloor); 
    if (player.gold > cG) localStorage.setItem("rpg_best_gold", player.gold); 
    updateRecordsUI(); 
}
document.getElementById("buyPotion").addEventListener("click", () => { if (!isGamePaused && player.gold >= 40 && player.hp < player.maxHp) { player.gold -= 40; player.hp = Math.min(player.maxHp, player.hp + 50); spawnDamageText(player.x + 10, player.y - 10, "+50 HP", "#2ed573"); syncGameUI(); saveGameStateOffline(); } });
document.getElementById("buyWeapon").addEventListener("click", () => { if (!isGamePaused) { let nW = weaponTiers[currentWepIndex + 1]; if (nW && nW.cost !== null && player.gold >= nW.cost) { player.gold -= nW.cost; currentWepIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });
document.getElementById("buyArmor").addEventListener("click", () => { if (!isGamePaused) { let nA = armorTiers[currentArmIndex + 1]; if (nA && nA.cost !== null && player.gold >= nA.cost) { player.gold -= nA.cost; currentArmIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });
document.getElementById("buyBoots").addEventListener("click", () => { if (!isGamePaused) { let nB = bootsTiers[currentBotIndex + 1]; if (nB && nB.cost !== null && player.gold >= nB.cost) { player.gold -= nB.cost; currentBotIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });
document.getElementById("buyRing").addEventListener("click", () => { if (!isGamePaused && currentVampireLevel < 10) { let nextVampCost = 150 + (currentVampireLevel * 180); if (player.gold >= nextVampCost) { player.gold -= nextVampCost; currentVampireLevel++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } } });

const cBtn = document.getElementById("cheatBtn"); if (cBtn) { cBtn.addEventListener("click", () => { if (!isGamePaused) { startNewFloor(20); player.gold += 1500; spawnDamageText(player.x, player.y - 20, "WARP PIANO 20!", "#ff4757"); syncGameUI(); saveGameStateOffline(); } }); }

function updateShopPrices() {
    let nW = weaponTiers[currentWepIndex + 1]; weaponPrice.innerText = nW ? nW.cost + " Oro" : "FULL " + weaponTiers[currentWepIndex].name;
    let nA = armorTiers[currentArmIndex + 1]; armorPrice.innerText = nA ? nA.cost + " Oro" : "FULL " + armorTiers[currentArmIndex].name;
    let nB = bootsTiers[currentBotIndex + 1]; bootsPrice.innerText = nB ? nB.cost + " Oro" : "FULL " + bootsTiers[currentBotIndex].name;
    if (currentVampireLevel < 10) { let nextVampCost = 150 + (currentVampireLevel * 180); ringPrice.innerText = "Lvl " + (currentVampireLevel + 1) + ": " + nextVampCost + " Oro"; } else { ringPrice.innerText = "FULL Vampirismo"; }
}
function startNewFloor(floorNumber) {
    currentFloor = floorNumber; portal.active = false; currentLaserTarget = null; monsters = []; treasures = []; damageTexts = []; particles = []; drops = []; bootTrail = []; spawnTimer = 0; bullets = [];
    updateRegionTheme(); generateFewerWalls(); player.x = 215; player.y = 215;
    if (currentFloor === 100) { walls = []; lifeFountain.active = false; lifeFountain.x = -999; lifeFountain.y = -999; monsters.push({ x: 200, y: 100, size: 55, hp: 6500, maxHp: 6500, touchDmg: 45, reward: 2500, exp: 2000, type: "superboss", color: "#ffffff", shootTimer: 0 }); spawnDamageText(150, 200, "DIVINITÀ SUPREMA APPARSA!", "#ffd700"); return; }
    if (Math.random() < 0.12) { lifeFountain = { x: Math.random() * (canvas.width - 45) + 5, y: Math.random() * (canvas.height - 45) + 5, size: 32, active: true, healCooldown: 0 }; if (walls.some(w => checkCollision(lifeFountain, w)) || checkCollision({ ...lifeFountain, size: 80 }, player)) { lifeFountain.active = false; lifeFountain.x = -999; lifeFountain.y = -999; } } else { lifeFountain.active = false; lifeFountain.x = -999; lifeFountain.y = -999; }
    for (let i = 0; i < 20; i++) { spawnLogic(); }
}
function spawnLogic() {
    if (currentFloor === 100) return; let difficultyMultiplier = 1 + (currentFloor * 0.45);
    if (monsters.length < 5) { let testM = { x: Math.random() * (canvas.width - 32), y: Math.random() * (canvas.height - 32) }; if (!walls.some(w => checkCollision({ ...testM, size: 34 }, w)) && !checkCollision({ ...testM, size: 70 }, player) && (!lifeFountain.active || !checkCollision({ ...testM, size: 34 }, lifeFountain))) { let isBoss = Math.random() < 0.22; let bH = isBoss ? 160 : 40, bD = isBoss ? 19 : 8; monsters.push({ x: testM.x, y: testM.y, size: isBoss ? 32 : 22, hp: Math.floor(bH * difficultyMultiplier), maxHp: Math.floor(bH * difficultyMultiplier), touchDmg: Math.floor(bD * difficultyMultiplier), reward: Math.floor((isBoss ? 80 : 25) * difficultyMultiplier), exp: Math.floor((isBoss ? 85 : 35) * difficultyMultiplier), type: isBoss ? "boss" : "normal", shootTimer: Math.floor(Math.random() * 60) }); } }
    if (treasures.length < 4) { let testT = { x: Math.random() * (canvas.width - 20), y: Math.random() * (canvas.height - 20), size: 18 }; if (!walls.some(w => checkCollision(testT, w)) && !checkCollision({ ...testT, size: 70 }, player) && !monsters.some(m => checkCollision({ ...testT, size: 30 }, m))) { treasures.push({ x: testT.x, y: testT.y, size: testT.size, isMimic: Math.random() < 0.25 }); } }
}
function handleMonsterDeath(monster) { if (monster.type === "superboss") { isGameRunning = false; document.getElementById("vicLevel").innerText = player.level; document.getElementById("vicGold").innerText = player.gold; document.getElementById("victoryScreen").classList.remove("hidden"); return; } let roll = Math.random(); if (monster.type === "boss") { drops.push({ x: monster.x, y: monster.y, size: 12, type: "heal", color: "#2ed573", amount: 35 }); drops.push({ x: monster.x + 12, y: monster.y, size: 10, type: "gold", color: "#ffd700", amount: monster.reward }); portal.active = true; spawnDamageText(portal.x, portal.y - 15, "PORTALE APERTO!", "#00d2d3"); screenShake = 14; } else { if (roll < 0.20) { drops.push({ x: monster.x, y: monster.y, size: 10, type: "heal", color: "#2ed573", amount: 15 }); } else if (roll < 0.45) { drops.push({ x: monster.x, y: monster.y, size: 8, type: "gold", color: "#ffd700", amount: monster.reward }); } } }
function shootExcaliburLaser(currentDmg) { if (monsters.length === 0) return; let closestMonster = null; let shortestDistance = 9999; monsters.forEach(m => { let dx = m.x - player.x; let dy = m.y - player.y; let distance = Math.sqrt(dx * dx + dy * dy); if (distance < shortestDistance) { shortestDistance = distance; closestMonster = m; } }); if (closestMonster) { let laserDamage = Math.floor(currentDmg * 0.65); closestMonster.hp -= laserDamage; currentLaserTarget = { px: player.x + player.size/2, py: player.y + player.size/2, mx: closestMonster.x + closestMonster.size/2, my: closestMonster.y + closestMonster.size/2, alpha: 15 }; spawnDamageText(closestMonster.x + 5, closestMonster.y - 12, `${laserDamage}⚡`, "#00d2d3"); if (closestMonster.hp <= 0) { player.exp += closestMonster.exp; if (currentVampireLevel > 0 && player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + currentVampireLevel); spawnDamageText(player.x, player.y - 15, `+${currentVampireLevel} HP 🧪`, "#2ed573"); } spawnDeathParticles(closestMonster.x + closestMonster.size/2, closestMonster.y + closestMonster.size/2, closestMonster.type === "boss" ? regionData.bGlow : regionData.mGlow); handleMonsterDeath(closestMonster); checkLevelUp(); monsters = monsters.filter(m => m !== closestMonster); } } }
function spawnDamageText(x, y, text, color) { damageTexts.push({ x: x, y: y, text: text, color: color, life: 35 }); }
function spawnDeathParticles(x, y, color) { for (let i = 0; i < 16; i++) { particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 4, size: Math.random() * 3 + 1, life: 25, color: color }); } }
function checkCollision(r1, r2) { return r1.x < r2.x + r2.size && r1.x + r1.size > r2.x && r1.y < r2.y + r2.size && r1.y + r1.size > r2.y; }
function checkLevelUp() { if (player.exp >= player.nextExp) { player.exp -= player.nextExp; player.level++; player.nextExp = Math.floor(player.nextExp * 1.4); player.maxHp += 20; player.hp = player.maxHp; levelUpFlashTimer = 12; spawnDeathParticles(player.x + player.size/2, player.y + player.size/2, "#ffd700"); spawnDamageText(player.x + 5, player.y - 15, "LEVEL UP!", "#ffd700"); saveGameStateOffline(); } }
function syncGameUI() {
    hpLabel.innerText = Math.max(0, Math.floor(player.hp)); maxHpLabel.innerText = player.maxHp; levelLabel.innerText = player.level; goldLabel.innerText = player.gold;
    let pctHp = (player.hp / player.maxHp) * 100; const hpBarElement = document.getElementById("hpBarFill"); hpBarElement.style.width = Math.max(0, pctHp) + "%";
    if (pctHp > 50) { hpBarElement.style.backgroundColor = "#2ed573"; hpBarElement.style.boxShadow = "0 0 10px #2ed573"; } else if (pctHp > 25) { hpBarElement.style.backgroundColor = "#ff9f43"; hpBarElement.style.boxShadow = "0 0 10px #ff9f43"; } else { hpBarElement.style.backgroundColor = "#ff4757"; hpBarElement.style.boxShadow = "0 0 12px #ff4757"; }

    const slotW = document.getElementById("weaponEq").parentElement; const slotD = document.getElementById("defenseEq").parentElement; const slotB = document.getElementById("bootsEq").parentElement; const slotR = document.getElementById("ringEq").parentElement;
    const applyRarityClass = (element, index) => { element.className = ""; if (index >= 30) element.classList.add("rarity-leggendario"); else if (index >= 18) element.classList.add("rarity-epico"); else if (index >= 8) element.classList.add("rarity-raro"); else element.classList.add("rarity-comune"); };
    applyRarityClass(slotW, currentWepIndex); applyRarityClass(slotD, currentArmIndex); applyRarityClass(slotB, currentBotIndex);
    slotR.className = ""; if(currentVampireLevel === 10) slotR.classList.add("rarity-leggendario"); else if(currentVampireLevel >= 5) slotR.classList.add("rarity-epico"); else if(currentVampireLevel >= 1) slotR.classList.add("rarity-raro"); else slotR.classList.add("rarity-comune");

    document.getElementById("weaponEq").innerText = weaponTiers[currentWepIndex].name; document.getElementById("defenseEq").innerText = armorTiers[currentArmIndex].defense + " Def"; document.getElementById("bootsEq").innerText = bootsTiers[currentBotIndex].name; 
    document.getElementById("ringEq").innerText = "🧪 Vamp Lvl " + currentVampireLevel;
    floorTitle.innerText = `PIANO: ${currentFloor} (${regionData.name})`; let pctExp = (player.exp / player.nextExp) * 100; expBarFill.style.width = pctExp + "%";
    const bSkill = document.getElementById("btnSkill"); if (skillActiveTimer > 0) { bSkill.innerText = "ATTIV"; bSkill.style.color = "#2ed573"; } else if (skillCooldownTimer > 0) { bSkill.innerText = Math.ceil(skillCooldownTimer / 60) + "s"; bSkill.style.color = "#ff4757"; } else { bSkill.innerText = "ABIL"; bSkill.style.color = "#00d2d3"; }
    let u = currentWepIndex + currentArmIndex + currentBotIndex + currentVampireLevel;
    if (u >= 120) { classTitle.innerText = "Classe: Dio del Vuoto Cosmico"; classTitle.style.color = "#9b59b6"; } else if (u >= 80) { classTitle.innerText = "Classe: Imperatore Cyber"; classTitle.style.color = "#00d2d3"; } else if (u >= 40) { classTitle.innerText = "Classe: Paladino Neon"; classTitle.style.color = "#ff4757"; } else if (u >= 15) { classTitle.innerText = "Classe: Avventuriero"; classTitle.style.color = "#4cd137"; } else { classTitle.innerText = "Classe: Recluta"; classTitle.style.color = "#eccc68"; }
}
function update() {
    if (!isGameRunning || isGamePaused) return;
    if (player.hp <= 0) { isGameRunning = false; saveNewRecords(); localStorage.removeItem("offline_has_save"); summaryFloor.innerText = currentFloor; summaryLevel.innerText = player.level; gameOverScreen.classList.remove("hidden"); currentFloor = 1; currentWepIndex = 0; currentArmIndex = 0; currentBotIndex = 0; currentVampireLevel = 0; player.hp = 100; player.maxHp = 100; skillActiveTimer = 0; skillCooldownTimer = 0; bullets = []; return; }
    if (skillActiveTimer > 0) skillActiveTimer--; if (skillCooldownTimer > 0) skillCooldownTimer--; if (levelUpFlashTimer > 0) levelUpFlashTimer--;

    if (lifeFountain.active) {
        if (lifeFountain.healCooldown > 0) lifeFountain.healCooldown--;
        if (checkCollision(player, lifeFountain) && player.hp < player.maxHp && lifeFountain.healCooldown <= 0) {
            player.hp = Math.min(player.maxHp, player.hp + 4); lifeFountain.healCooldown = 25;
            spawnDamageText(lifeFountain.x + 5, lifeFountain.y - 5, "+4 HP", "#ff4757");
            particles.push({ x: lifeFountain.x + 16, y: lifeFountain.y + 16, vx: (Math.random() - 0.5) * 3, vy: -2, size: 3, life: 20, color: "#ff4757" });
        }
    }

    let safeBotIndex = Math.min(currentBotIndex, bootsTiers.length - 1); let speed = bootsTiers[safeBotIndex].speed; let nX = player.x, nY = player.y; let isMoving = false;
    if (joystick.active && (joystick.moveX !== 0 || joystick.moveY !== 0)) { nX += joystick.moveX * speed; nY += joystick.moveY * speed; player.dirX = joystick.moveX > 0.3 ? 1 : (joystick.moveX < -0.3 ? -1 : 0); player.dirY = joystick.moveY > 0.3 ? 1 : (joystick.moveY < -0.3 ? -1 : 0); isMoving = true; } 
    else { if (keys["KeyW"] || keys["ArrowUp"]) { nY -= speed; player.dirY = -1; player.dirX = 0; isMoving = true; } if (keys["KeyS"] || keys["ArrowDown"]) { nY += speed; player.dirY = 1; player.dirX = 0; isMoving = true; } if (keys["KeyA"] || keys["ArrowLeft"]) { nX -= speed; player.dirX = -1; player.dirY = 0; isMoving = true; } if (keys["KeyD"] || keys["ArrowRight"]) { nX += speed; player.dirX = 1; player.dirY = 0; isMoving = true; } }

    if (!walls.some(w => checkCollision({ x: nX, y: player.y, size: player.size }, w))) player.x = nX; if (!walls.some(w => checkCollision({ x: player.x, y: nY, size: player.size }, w))) player.y = nY;
    player.x = Math.max(0, Math.min(canvas.width - player.size, player.x)); player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
    if (autoAttackCooldown > 0) autoAttackCooldown--; isCurrentlyHitting = false; 

    if (isMoving && currentBotIndex >= 5) { bootTrail.push({ x: player.x + player.size/2 - 2, y: player.y + player.size/2 - 2, alpha: 20 }); }
    for (let i = bootTrail.length - 1; i >= 0; i--) { bootTrail[i].alpha--; if (bootTrail[i].alpha <= 0) bootTrail.splice(i, 1); }
    if (portal.active && checkCollision(player, portal)) { startNewFloor(currentFloor + 1); saveGameStateOffline(); return; }

    for (let i = damageTexts.length - 1; i >= 0; i--) { damageTexts[i].y -= 0.6; damageTexts[i].life--; if (damageTexts[i].life <= 0) damageTexts.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) { particles[i].x += particles[i].vx; particles[i].y += particles[i].vy; particles[i].life--; if (particles[i].life <= 0) particles.splice(i, 1); }

    for (let i = drops.length - 1; i >= 0; i--) { if (checkCollision(player, drops[i])) { if (drops[i].type === "heal") { player.hp = Math.min(player.maxHp, player.hp + drops[i].amount); spawnDamageText(drops[i].x, drops[i].y, `+${drops[i].amount} HP`, "#2ed573"); } else if (drops[i].type === "gold") { player.gold += drops[i].amount; spawnDamageText(drops[i].x, drops[i].y, `+${drops[i].amount}💰`, "#ffd700"); } drops.splice(i, 1); saveGameStateOffline(); } }

    let cD = weaponTiers[currentWepIndex].damage, cDef = armorTiers[currentArmIndex].defense;
    let isExcaliburEquipped = (weaponTiers[currentWepIndex].name.includes("Excalibur"));
    if (isExcaliburEquipped) { laserTimer++; if (laserTimer >= 45) { laserTimer = 0; shootExcaliburLaser(cD); } }
    if (currentLaserTarget) { currentLaserTarget.alpha--; if (currentLaserTarget.alpha <= 0) currentLaserTarget = null; }

    for (let i = treasures.length - 1; i >= 0; i--) {
        let t = treasures[i]; if (checkCollision(player, t)) {
            if (t.isMimic) { let diffMult = 1 + (currentFloor * 0.45); spawnDamageText(t.x, t.y - 10, "MIMIC!", "#ff4757"); monsters.push({ x: t.x, y: t.y, size: 22, hp: Math.floor(65 * diffMult), maxHp: Math.floor(65 * diffMult), touchDmg: Math.floor(13 * diffMult), reward: Math.floor(45 * diffMult), exp: Math.floor(50 * diffMult), type: "normal", color: "#8e44ad", attackCooldown: 0, shootTimer: 0 }); spawnDeathParticles(t.x + t.size/2, t.y + t.size/2, "#8e44ad"); } 
            else { let g = Math.floor(Math.random() * 15) + 20; player.gold += g; player.exp += 15; spawnDamageText(t.x, t.y, `+${g}💰`, "#ffd700"); checkLevelUp(); } treasures.splice(i, 1); saveGameStateOffline();
        }
    }

    for (let i = bullets.length - 1; i >= 0; i--) { let b = bullets[i]; b.x += b.vx; b.y += b.vy; if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) { bullets.splice(i, 1); continue; } if (checkCollision(player, { x: b.x, y: b.y, size: b.size })) { if (skillActiveTimer <= 0) { let finalBulletDmg = Math.max(3, b.damage - cDef); player.hp -= finalBulletDmg; spawnDamageText(player.x + 5, player.y - 12, `-${Math.floor(finalBulletDmg)} HP`, "#ff4757"); screenShake = 5; } bullets.splice(i, 1); continue; } }

    for (let i = monsters.length - 1; i >= 0; i--) {
        let m = monsters[i]; if (m.attackCooldown === undefined) { m.attackCooldown = 0; } if (m.attackCooldown > 0) { m.attackCooldown--; } if (m.shootTimer === undefined) { m.shootTimer = 0; } m.shootTimer++;
        if (m.type === "superboss" && m.shootTimer >= 110) { m.shootTimer = 0; screenShake = 7; for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) { bullets.push({ x: m.x + m.size/2, y: m.y + m.size/2, size: 9, vx: Math.cos(angle) * 3.6, vy: Math.sin(angle) * 3.6, damage: 28, color: "#ffd700" }); } } 
        else if (m.shootTimer >= 110 && m.type !== "superboss") { let canShoot = false; if (m.type === "boss" && currentFloor >= 20) canShoot = true; else if (m.type === "normal" && currentFloor >= 40) canShoot = true; if (canShoot) { m.shootTimer = 0; let dx = (player.x + player.size/2) - (m.x + m.size/2); let dy = (player.y + player.size/2) - (m.y + m.size/2); let dist = Math.sqrt(dx * dx + dy * dy); if (dist > 10 && dist < 240) { let bSpeed = m.type === "boss" ? 4.2 : 2.8; bullets.push({ x: m.x + m.size/2 - 3, y: m.y + m.size/2 - 3, size: m.type === "boss" ? 8 : 6, vx: (dx / dist) * bSpeed, vy: (dy / dist) * bSpeed, damage: m.type === "boss" ? Math.floor(m.touchDmg * 0.8) : Math.floor(m.touchDmg * 0.6), color: m.type === "boss" ? regionData.bGlow : regionData.mGlow }); } } }

        if (checkCollision(player, m)) {
            if (skillActiveTimer > 0) {} else if (m.attackCooldown <= 0) { let fixedDamage = m.type === "superboss" ? 35 : (m.type === "boss" ? Math.floor(player.maxHp * 0.30) : Math.floor(player.maxHp * 0.12)); player.hp -= fixedDamage; m.attackCooldown = 40; spawnDamageText(player.x + 5, player.y - 12, `-${fixedDamage} HP`, "#ff4757"); screenShake = 6; }
            if (autoAttackCooldown <= 0) { m.hp -= cD; autoAttackCooldown = 16; isCurrentlyHitting = true; spawnDamageText(m.x + 10, m.y, `-${cD}`, "#ffffff"); if (m.type === "boss" || m.type === "superboss") screenShake = 8; if (m.hp <= 0) { player.exp += m.exp; if (currentVampireLevel > 0 && player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + currentVampireLevel); spawnDamageText(player.x, player.y - 15, `+${currentVampireLevel} HP 🧪`, "#2ed573"); } spawnDeathParticles(m.x + m.size/2, m.y + m.size/2, m.type === "superboss" ? "#ffd700" : (m.type === "boss" ? regionData.bGlow : regionData.mGlow)); handleMonsterDeath(m); checkLevelUp(); monsters.splice(i, 1); saveGameStateOffline(); break; } }
        }
    }
    spawnTimer++; let spawnCooldown = Math.max(18, 75 - (player.level * 9)); if (spawnTimer >= spawnCooldown) { spawnTimer = 0; spawnLogic(); } syncGameUI();
}
function draw() {
    ctx.save(); if (screenShake > 0) { let dx = (Math.random() - 0.5) * screenShake; let dy = (Math.random() - 0.5) * screenShake; ctx.translate(dx, dy); screenShake *= 0.9; if (screenShake < 0.5) screenShake = 0; } ctx.clearRect(0, 0, canvas.width, canvas.height); 
    ctx.strokeStyle = regionData.grid; ctx.lineWidth = 1.5; for(let i=0; i<canvas.width; i+=30) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke(); }
    
    if (lifeFountain.active) { ctx.save(); ctx.shadowBlur = 20; ctx.shadowColor = "#ff4757"; let radGrad = ctx.createRadialGradient(lifeFountain.x+16, lifeFountain.y+16, 1, lifeFountain.x+16, lifeFountain.y+16, 20); radGrad.addColorStop(0, "#fff"); radGrad.addColorStop(0.4, "rgba(255, 71, 87, 0.4)"); radGrad.addColorStop(1, "rgba(255, 71, 87, 0)"); ctx.fillStyle = radGrad; ctx.beginPath(); ctx.arc(lifeFountain.x+16, lifeFountain.y+16, 20, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 2; ctx.strokeRect(lifeFountain.x+4, lifeFountain.y+4, 24, 24); ctx.restore(); ctx.fillStyle = "#fff"; ctx.font = "bold 8px monospace"; ctx.fillText("♥", lifeFountain.x + 12, lifeFountain.y + 19); }

    bootTrail.forEach(b => { ctx.fillStyle = "rgba(0, 210, 211, " + (b.alpha / 25) + ")"; ctx.fillRect(b.x + (Math.random()-0.5)*2, b.y + (Math.random()-0.5)*2, 3, 3); });
    walls.forEach(w => { ctx.fillStyle = "#090d16"; ctx.fillRect(w.x, w.y, w.size, w.size); ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = regionData.wallGlow; ctx.fillStyle = regionData.wallTop; ctx.fillRect(w.x + 4, w.y + 4, w.size - 8, w.size - 8); ctx.fillStyle = "#fff"; ctx.fillRect(w.x + w.size/2 - 2, w.y + w.size/2 - 2, 4, 4); ctx.restore(); });
    if (portal.active) { ctx.save(); ctx.shadowBlur = 25; ctx.shadowColor = "#00d2d3"; let portGrad = ctx.createRadialGradient(portal.x+20, portal.y+20, 1, portal.x+20, portal.y+20, 22); portGrad.addColorStop(0, "#ffffff"); portGrad.addColorStop(0.3, "rgba(0, 210, 211, 0.5)"); portGrad.addColorStop(1, "rgba(3, 5, 8, 0)"); ctx.fillStyle = portGrad; ctx.beginPath(); ctx.arc(portal.x+20, portal.y+20, 22, 0, Math.PI*2); ctx.fill(); ctx.restore(); }
    treasures.forEach(t => { ctx.save(); ctx.shadowBlur = 10; ctx.shadowColor = "#eccc68"; let boxGrad = ctx.createLinearGradient(t.x, t.y, t.x, t.y+t.size); boxGrad.addColorStop(0, "#ffd700"); boxGrad.addColorStop(1, "#9e511a"); ctx.fillStyle = boxGrad; ctx.fillRect(t.x, t.y, t.size, t.size); ctx.fillStyle = "#ffffff"; ctx.fillRect(t.x+2, t.y+4, t.size-4, 3); ctx.restore(); });
    drops.forEach(d => { ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = d.color; ctx.fillStyle = d.color; if(d.type === "heal") { ctx.beginPath(); ctx.moveTo(d.x + d.size/2, d.y); ctx.lineTo(d.x + d.size, d.y + d.size/2); ctx.lineTo(d.x + d.size/2, d.y + d.size); ctx.lineTo(d.x, d.y + d.size/2); ctx.closePath(); ctx.fill(); } else { ctx.fillRect(d.x, d.y, d.size, d.size); } ctx.restore(); });
    bullets.forEach(b => { ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = b.color; ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x + b.size/2, b.y + b.size/2, b.size/2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(b.x + b.size/2, b.y + b.size/2, b.size/4, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });

    monsters.forEach(m => {
        let osc = Math.sin(Date.now() * 0.007 + m.x) * 1.5; ctx.save(); ctx.shadowBlur = 15; ctx.shadowColor = m.type === "boss" ? regionData.bGlow : regionData.mGlow; 
        if (m.type === "superboss") { ctx.shadowBlur = 25; ctx.shadowColor = "#ffd700"; ctx.fillStyle = "#2c2c54"; ctx.fillRect(m.x, m.y + osc, m.size, m.size); ctx.fillStyle = "#ffd700"; ctx.fillRect(m.x + 4, m.y + 4 + osc, m.size - 8, m.size - 8); ctx.fillStyle = "#ffffff"; ctx.fillRect(m.x + 15, m.y + 15 + osc, m.size - 30, m.size - 30); } 
        else { ctx.fillStyle = "#1e272e"; ctx.fillRect(m.x, m.y + osc, m.size, m.size); ctx.fillStyle = m.color ? m.color : (m.type === "boss" ? regionData.bossColor : regionData.monsterColor); ctx.fillRect(m.x + 3, m.y + 3 + osc, m.size - 6, m.size - 6); } ctx.restore();
        ctx.fillStyle = (m.type === "boss" || m.type === "superboss") ? "#ff4757" : "#ffffff"; ctx.fillRect(m.x + 5, m.y + 6 + osc, 3, 3); ctx.fillRect(m.x + m.size - 8, m.y + 6 + osc, 3, 3);
        let barW = (m.hp / m.maxHp) * m.size; ctx.fillStyle = "rgba(255,71,87,0.25)"; ctx.fillRect(m.x, m.y - 8 + osc, m.size, 2); ctx.fillStyle = "#2ed573"; ctx.fillRect(m.x, m.y - 8 + osc, barW, 2);
    });

    if (currentLaserTarget) { ctx.save(); ctx.shadowBlur = 20; ctx.shadowColor = "#00d2d3"; ctx.strokeStyle = "rgba(0, 210, 211, " + (currentLaserTarget.alpha / 15) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(currentLaserTarget.px, currentLaserTarget.py); ctx.lineTo(currentLaserTarget.mx, currentLaserTarget.my); ctx.stroke(); ctx.restore(); }
    if (isCurrentlyHitting) { ctx.save(); ctx.shadowBlur = 22; ctx.shadowColor = "#00d2d3"; ctx.fillStyle = "rgba(0, 210, 211, 0.35)"; ctx.beginPath(); ctx.arc(player.x + player.size/2, player.y + player.size/2, player.size * 1.6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    
    ctx.save(); if (skillActiveTimer > 0) { ctx.shadowBlur = 25; ctx.shadowColor = "#00d2d3"; ctx.strokeStyle = "#00d2d3"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(player.x + player.size/2, player.y + player.size/2, player.size * 1.1 + Math.sin(Date.now()*0.025)*2, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = "rgba(0, 210, 211, 0.1)"; ctx.fill(); } else if (currentRngIndex > 0) { ctx.shadowBlur = 25; ctx.shadowColor = "#ff007f"; } else { ctx.shadowBlur = 20; ctx.shadowColor = "#00ffcc"; }
    let pBarW = Math.max(0, (player.hp / player.maxHp) * player.size); ctx.fillStyle = "rgba(255,71,87,0.3)"; ctx.fillRect(player.x, player.y - 11, player.size, 3);
    let pctHp = (player.hp / player.maxHp) * 100; if (pctHp > 50) { ctx.fillStyle = "#2ed573"; } else if (pctHp > 25) { ctx.fillStyle = "#ff9f43"; } else { ctx.fillStyle = "#ff4757"; } ctx.fillRect(player.x, player.y - 11, pBarW, 3);

    ctx.fillStyle = "#1dd1a1"; ctx.fillRect(player.x, player.y, player.size, player.size); ctx.fillStyle = "#ffffff"; ctx.fillRect(player.x + 5, player.y + 5, player.size - 10, player.size - 10); ctx.restore(); 
    ctx.fillStyle = "#2f3542"; ctx.fillRect(player.x + 2, player.y + 2, player.size - 4, player.size / 2 - 1); ctx.fillStyle = "#ff9f43"; let offsetX = player.dirX * 4; let offsetY = player.dirY * 3; ctx.fillRect(player.x + 4 + offsetX, player.y + 4 + offsetY, player.size - 8, 3);

    particles.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
    ctx.font = "bold 11px sans-serif"; damageTexts.forEach(t => { ctx.fillStyle = "#000000"; ctx.fillText(t.text, t.x+1, t.y+1); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); });
    if (levelUpFlashTimer > 0) { ctx.fillStyle = "rgba(255, 215, 0, " + (levelUpFlashTimer / 12) * 0.45 + ")"; ctx.fillRect(0, 0, canvas.width, canvas.height); }

    if (!isGameRunning && !document.getElementById("victoryScreen").classList.contains("hidden")) {
        ctx.fillStyle = "rgba(3, 5, 8, 0.25)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (Math.random() < 0.15) {
            let fireColors = ["#ffd700", "#ff007f", "#00d2d3", "#2ed573", "#ff4757", "#9b59b6"]; let randX = Math.random() * canvas.width, randY = Math.random() * (canvas.height - 100) + 50; let pickColor = fireColors[Math.floor(Math.random() * fireColors.length)];
            for (let p = 0; p < 25; p++) { let ang = Math.random() * Math.PI * 2, spd = Math.random() * 3 + 1; particles.push({ x: randX, y: randY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, size: Math.random() * 3 + 2, life: 35, color: pickColor }); }
        }
    }
    if (isGamePaused) { ctx.fillStyle = "rgba(3, 5, 8, 0.65)"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = "#ffd700"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center"; ctx.fillText("Ⅱ GIOCO IN PAUSA", canvas.width / 2, canvas.height / 2); ctx.textAlign = "left"; }
    ctx.restore(); 
}

if (localStorage.getItem("offline_has_save") === "true") { document.getElementById("startBtn").innerText = "CONTINUA AVVENTURA SALVATA"; }
updateRecordsUI(); updateShopPrices();

function gameLoop() { update(); draw(); requestAnimationFrame(gameLoop); }
gameLoop();
>>>>>>> 91ed8e997434d1eaf0d5a0dca74fd217d81ec9c3
