if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Gioco pronto offline v20!', reg.scope))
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
const summaryFloor = document.getElementById("summaryFloor"), summaryLevel = document.getElementById("summaryLevel");

// DATABASE BILANCIATO GENERATO SU 40 LIVELLI DI AGGIORNAMENTO
const weaponTiers = [];
const armorTiers = [];
const bootsTiers = [];
const ringTiers = [];

// Generatore algoritmico bilanciato per evitare listoni scritti a mano
const weaponNames = ["Legno", "Ferro", "Rame", "Bronzo", "Acciaio", "Ossidiana", "Antica", "Neon", "Laser", "Cyber", "Plasma", "Fotoni", "Cristallo", "Quarzo", "Rubino", "Smeraldo", "Oscura", "Stellare", "Vuoto", "Excalibur"];
const armorNames = ["Stracci", "Cuoio", "Borchiata", "Rame", "Bronzo", "Ferro", "Acciaio", "Neon", "Energia", "Cyber", "Plasma", "Nano", "Cristallo", "Giada", "Rubino", "Titanio", "Oscura", "Stellare", "Vuoto", "Scudo Cyber"];
const bootsNames = ["Normali", "Stracciate", "Semplici", "Cuoio", "Bronzo", "Ferro", "Acciaio", "Neon", "Celerità", "Iper Corsa", "Ninja", "Scatto", "Alati", "Magnetici", "Spazio", "Gravità", "Fotonici", "Tachionici", "Vuoto", "Vento"];
const ringNames = ["Nessuno", "Osso", "Rame", "Bronzo", "Ferro", "Acciaio", "Argento", "Neon", "Oro", "Diamante", "Giada", "Rubino", "Astrale", "Cosmico", "Vuoto", "Eclissi", "Stellare", "Galassia", "Eterno", "Anello dell'Anima"];

for(let i=0; i<40; i++) {
    let isMax = (i === 39);
    let wName = (i < 20) ? "Spada " + weaponNames[i] : "Lama " + weaponNames[i-20];
    if(isMax) wName = "Excalibur Giga";
    weaponTiers.push({ name: wName, damage: Math.floor(25 + i * 28), cost: isMax ? null : Math.floor(30 + i * i * 9.5) });
    
    let aName = (i < 20) ? armorNames[i] : "Corazza " + armorNames[i-20];
    if(isMax) aName = "Scudo Cosmico";
    armorTiers.push({ name: aName, defense: Math.floor(i * 7.5), cost: isMax ? null : Math.floor(25 + i * i * 9) });
    
    let bName = (i < 20) ? bootsNames[i] : "Stivali " + bootsNames[i-20];
    if(isMax) bName = "Vento Divino";
    bootsTiers.push({ name: bName, speed: parseFloat((3.2 + i * 0.11).toFixed(2)), cost: isMax ? null : Math.floor(35 + i * i * 9.2) });
    
    let rName = (i < 20) ? ringNames[i] : "Anello " + ringNames[i-20];
    if(isMax) rName = "Anello dell'Onniscenza";
    ringTiers.push({ name: rName, bonusExp: parseFloat((1.0 + i * 0.15).toFixed(2)), cost: isMax ? null : Math.floor(40 + i * i * 11) });
}
let currentWepIndex = 0, currentArmIndex = 0, currentBotIndex = 0, currentRngIndex = 0;
let isGameRunning = false, currentFloor = 1;

let player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 };
let monsters = []; let treasures = []; let walls = []; let damageTexts = []; let particles = []; let keys = {};
let autoAttackCooldown = 0; let isCurrentlyHitting = false; let spawnTimer = 0; let laserTimer = 0; let currentLaserTarget = null;

let skillActiveTimer = 0; let skillCooldownTimer = 0; let screenShake = 0; let drops = []; let bootTrail = []; 
let joystick = { active: false, startX: 0, startY: 0, curX: 0, myY: 0, moveX: 0, moveY: 0 };

let portal = { x: 205, y: 205, size: 40, active: false };
let regionData = { name: "NEON", grid: "rgba(0,210,211,0.15)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" };

// SISTEMA DI AGGIORNAMENTO AD ALTA VARIETÀ: 20 Paesaggi Cyberpunk differenti che ruotano ogni 5 Piani
function updateRegionTheme() {
    if (currentFloor <= 5)   { regionData = { name: "DUNGEON NEON", grid: "rgba(0,210,211,0.12)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" }; }
    else if (currentFloor <= 10) { regionData = { name: "CAVERNA SMERALDO", grid: "rgba(46,204,113,0.12)", wallTop: "#2ecc71", wallGlow: "#27ae60", monsterColor: "#10ac84", bossColor: "#0a3d62", mGlow: "#1dd1a1", bGlow: "#3ea1db" }; }
    else if (currentFloor <= 15) { regionData = { name: "INFERNO DI FUOCO", grid: "rgba(235,94,40,0.12)", wallTop: "#e67e22", wallGlow: "#d35400", monsterColor: "#ea2027", bossColor: "#2c003e", mGlow: "#ff7f50", bGlow: "#9b59b6" }; }
    else if (currentFloor <= 20) { regionData = { name: "ABISSO DEL VUOTO", grid: "rgba(155,89,182,0.12)", wallTop: "#9b59b6", wallGlow: "#8e44ad", monsterColor: "#5f27cd", bossColor: "#1e272e", mGlow: "#9b59b6", bGlow: "#00d2d3" }; }
    else if (currentFloor <= 25) { regionData = { name: "TEMPIO CELESTE", grid: "rgba(241,242,246,0.15)", wallTop: "#f1f2f6", wallGlow: "#ced6e0", monsterColor: "#54a0ff", bossColor: "#ff9f43", mGlow: "#00d2d3", bGlow: "#ff5252" }; }
    else if (currentFloor <= 30) { regionData = { name: "MINIERA D'ORO", grid: "rgba(254,202,87,0.12)", wallTop: "#ff9f43", wallGlow: "#ee5253", monsterColor: "#ff9f43", bossColor: "#10ac84", mGlow: "#feca57", bGlow: "#1dd1a1" }; }
    else if (currentFloor <= 35) { regionData = { name: "PALUDE TOSSICA", grid: "rgba(46,204,113,0.1)", wallTop: "#2f3542", wallGlow: "#747d8c", monsterColor: "#78e08f", bossColor: "#b33939", mGlow: "#38ada9", bGlow: "#ff5252" }; }
    else if (currentFloor <= 40) { regionData = { name: "LABORATORIO CYBER", grid: "rgba(255,0,127,0.12)", wallTop: "#ff007f", wallGlow: "#4b0082", monsterColor: "#ff007f", bossColor: "#333333", mGlow: "#ff66b2", bGlow: "#00d2d3" }; }
    else if (currentFloor <= 45) { regionData = { name: "GHIACCIAIO BLU", grid: "rgba(116,185,255,0.15)", wallTop: "#74b9ff", wallGlow: "#0984e3", monsterColor: "#00cec9", bossColor: "#ffeaa7", mGlow: "#74b9ff", bGlow: "#fdcb6e" }; }
    else if (currentFloor <= 50) { regionData = { name: "NUCLEO MAGMA", grid: "rgba(255,71,87,0.12)", wallTop: "#ff4757", wallGlow: "#ff6b81", monsterColor: "#ff4757", bossColor: "#2f3542", mGlow: "#ffa502", bGlow: "#ff4757" }; }
    else if (currentFloor <= 55) { regionData = { name: "DESERTO QUANTISTICO", grid: "rgba(23ccc68,0.12)", wallTop: "#eccc68", wallGlow: "#ff7f50", monsterColor: "#f1c40f", bossColor: "#4a148c", mGlow: "#eccc68", bGlow: "#ff4757" }; }
    else if (currentFloor <= 60) { regionData = { name: "CITTÀ FLUORESCENTE", grid: "rgba(10,189,198,0.15)", wallTop: "#0abde3", wallGlow: "#10ac84", monsterColor: "#0abde3", bossColor: "#222f3e", mGlow: "#0abde3", bGlow: "#ff007f" }; }
    else if (currentFloor <= 65) { regionData = { name: "ROVINE DI AMETISTA", grid: "rgba(155,89,182,0.15)", wallTop: "#9b59b6", wallGlow: "#4a0e4e", monsterColor: "#8e44ad", bossColor: "#111111", mGlow: "#df99f2", bGlow: "#00d2d3" }; }
    else if (currentFloor <= 70) { regionData = { name: "ORIZZONTE EVENTI", grid: "rgba(255,255,255,0.08)", wallTop: "#333", wallGlow: "#111", monsterColor: "#555", bossColor: "#ff0000", mGlow: "#fff", bGlow: "#ff4757" }; }
    else if (currentFloor <= 75) { regionData = { name: "FORESTA AL PLASMA", grid: "rgba(76,209,55,0.12)", wallTop: "#4cd137", wallGlow: "#006266", monsterColor: "#4cd137", bossColor: "#c23616", mGlow: "#4cd137", bGlow: "#eccc68" }; }
    else if (currentFloor <= 80) { regionData = { name: "CATTEDRALE RADIANTE", grid: "rgba(245,246,250,0.15)", wallTop: "#f5f6fa", wallGlow: "#718093", monsterColor: "#dcdde1", bossColor: "#2f3640", mGlow: "#f5f6fa", bGlow: "#0abde3" }; }
    else if (currentFloor <= 85) { regionData = { name: "NEBULOSA OSCURA", grid: "rgba(112,111,211,0.12)", wallTop: "#706fd3", wallGlow: "#474787", monsterColor: "#aaa69d", bossColor: "#2c2c54", mGlow: "#706fd3", bGlow: "#ff5252" }; }
    else if (currentFloor <= 90) { regionData = { name: "MINIERA DI RUBINI", grid: "rgba(255,82,82,0.15)", wallTop: "#ff5252", wallGlow: "#b33939", monsterColor: "#ff5252", bossColor: "#218c74", mGlow: "#ff793f", bGlow: "#33d9b2" }; }
    else if (currentFloor <= 95) { regionData = { name: "PISTRONE ENERGETICO", grid: "rgba(255,159,67,0.15)", wallTop: "#ff9f43", wallGlow: "#cd6133", monsterColor: "#ff9f43", bossColor: "#130f40", mGlow: "#ffc048", bGlow: "#706fd3" }; }
    else { regionData = { name: "DIMENSIONE DIVINA", grid: "rgba(255,215,0,0.18)", wallTop: "#ffd700", wallGlow: "#ff4500", monsterColor: "#ffffff", bossColor: "#ff4757", mGlow: "#ffd700", bGlow: "#00d2d3" }; }
}

function generateFewerWalls() {
    walls = []; let cellSize = 50;
    for (let r = 1; r < 7; r++) {
        for (let c = 1; c < 7; c++) {
            if (r >= 3 && r <= 4 && c >= 3 && c <= 4) continue; 
            if (Math.random() < 0.35) { walls.push({ x: c * cellSize + 25, y: r * cellSize + 25, size: 30 }); }
        }
    }
}
updateRegionTheme(); generateFewerWalls();
function saveGameStateOffline() {
    localStorage.setItem("offline_has_save", "true"); localStorage.setItem("offline_floor", currentFloor); localStorage.setItem("offline_gold", player.gold); localStorage.setItem("offline_level", player.level); localStorage.setItem("offline_exp", player.exp); localStorage.setItem("offline_nextExp", player.nextExp); localStorage.setItem("offline_hp", Math.floor(player.hp)); localStorage.setItem("offline_maxHp", player.maxHp); localStorage.setItem("offline_wep", currentWepIndex); localStorage.setItem("offline_arm", currentArmIndex); localStorage.setItem("offline_bot", currentBotIndex); localStorage.setItem("offline_rng", currentRngIndex);
    saveNewRecords();
}

function loadGameStateOffline() {
    if (localStorage.getItem("offline_has_save") === "true") {
        currentFloor = parseInt(localStorage.getItem("offline_floor")) || 1; player.gold = parseInt(localStorage.getItem("offline_gold")) || 0; player.level = parseInt(localStorage.getItem("offline_level")) || 1; player.exp = parseInt(localStorage.getItem("offline_exp")) || 0; player.nextExp = parseInt(localStorage.getItem("offline_nextExp")) || 100; player.hp = parseInt(localStorage.getItem("offline_hp")) || 100; player.maxHp = parseInt(localStorage.getItem("offline_maxHp")) || 100; currentWepIndex = parseInt(localStorage.getItem("offline_wep")) || 0; currentArmIndex = parseInt(localStorage.getItem("offline_arm")) || 0; currentBotIndex = parseInt(localStorage.getItem("offline_bot")) || 0; currentRngIndex = parseInt(localStorage.getItem("offline_rng")) || 0;
    }
    portal.active = false; updateRecordsUI(); updateShopPrices(); syncGameUI();
}

document.getElementById("startBtn").addEventListener("click", () => { startScreen.classList.add("hidden"); loadGameStateOffline(); isGameRunning = true; startNewFloor(currentFloor); });
document.getElementById("restartBtn").addEventListener("click", () => {
    gameOverScreen.classList.add("hidden"); player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 };
    startNewFloor(1); updateShopPrices(); syncGameUI(); saveGameStateOffline(); isGameRunning = true;
});

window.addEventListener("keydown", (e) => { keys[e.code] = true; if(e.code === "Space") triggerSpecialSkill(); });
window.addEventListener("keyup", (e) => { keys[e.code] = false; });
document.getElementById("btnSkill").addEventListener("touchstart", (e) => { e.preventDefault(); triggerSpecialSkill(); });
document.getElementById("btnSkill").addEventListener("mousedown", () => { triggerSpecialSkill(); });

function triggerSpecialSkill() {
    if (skillCooldownTimer <= 0 && skillActiveTimer <= 0) {
        skillActiveTimer = 240; skillCooldownTimer = 1800; spawnDamageText(player.x - 5, player.y - 15, "SCUDO ATTIVO!", "#00d2d3");
    }
}
const jZone = document.getElementById("joystickZone");

jZone.addEventListener("touchstart", (e) => {
    e.preventDefault(); if (!e.touches || e.touches.length === 0) return;
    let touch = e.touches[0]; let rect = jZone.getBoundingClientRect();
    joystick.active = true; joystick.startX = touch.clientX - rect.left; joystick.startY = touch.clientY - rect.top;
    joystick.curX = joystick.startX; joystick.myY = joystick.startY;
});

jZone.addEventListener("touchmove", (e) => {
    e.preventDefault(); if (!joystick.active || !e.touches || e.touches.length === 0) return;
    let touch = e.touches[0]; let rect = jZone.getBoundingClientRect();
    joystick.curX = touch.clientX - rect.left; joystick.myY = touch.clientY - rect.top;

    let dx = joystick.curX - joystick.startX; let dy = joystick.myY - joystick.startY;
    let dist = Math.sqrt(dx * dx + dy * dy); let maxDist = 40; 

    if (dist > maxDist) { joystick.moveX = dx / dist; joystick.moveY = dy / dist; } 
    else if (dist > 5) { joystick.moveX = dx / maxDist; joystick.moveY = dy / maxDist; } 
    else { joystick.moveX = 0; joystick.moveY = 0; }
});

jZone.addEventListener("touchend", (e) => { e.preventDefault(); joystick.active = false; joystick.moveX = 0; joystick.moveY = 0; });

function updateRecordsUI() { bestLevelLabel.innerText = localStorage.getItem("rpg_best_floor") || 1; bestGoldLabel.innerText = localStorage.getItem("rpg_best_gold") || 0; }
function saveNewRecords() {
    let cF = parseInt(localStorage.getItem("rpg_best_floor")) || 1; let cG = parseInt(localStorage.getItem("rpg_best_gold")) || 0;
    if (currentFloor > cF) localStorage.setItem("rpg_best_floor", currentFloor);
    if (player.gold > cG) localStorage.setItem("rpg_best_gold", player.gold);
    updateRecordsUI();
}

document.getElementById("buyPotion").addEventListener("click", () => { if (player.gold >= 40 && player.hp < player.maxHp) { player.gold -= 40; player.hp = Math.min(player.maxHp, player.hp + 50); spawnDamageText(player.x + 10, player.y - 10, "+50 HP", "#2ed573"); syncGameUI(); saveGameStateOffline(); } });
document.getElementById("buyWeapon").addEventListener("click", () => { let nW = weaponTiers[currentWepIndex + 1]; if (nW && nW.cost !== null && player.gold >= nW.cost) { player.gold -= nW.cost; currentWepIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } });
document.getElementById("buyArmor").addEventListener("click", () => { let nA = armorTiers[currentArmIndex + 1]; if (nA && nA.cost !== null && player.gold >= nA.cost) { player.gold -= nA.cost; currentArmIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } });
document.getElementById("buyBoots").addEventListener("click", () => { let nB = bootsTiers[currentBotIndex + 1]; if (nB && nB.cost !== null && player.gold >= nB.cost) { player.gold -= nB.cost; currentBotIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } });
document.getElementById("buyRing").addEventListener("click", () => { let nR = ringTiers[currentRngIndex + 1]; if (nR && nR.cost !== null && player.gold >= nR.cost) { player.gold -= nR.cost; currentRngIndex++; updateShopPrices(); syncGameUI(); saveGameStateOffline(); } });

// CORRETTO: Se un equipaggiamento raggiunge il Tier 40 massimo, scrive "FULL" + il nome finale
function updateShopPrices() {
    let nW = weaponTiers[currentWepIndex + 1]; weaponPrice.innerText = nW ? nW.cost + " Oro" : "FULL " + weaponTiers[currentWepIndex].name;
    let nA = armorTiers[currentArmIndex + 1]; armorPrice.innerText = nA ? nA.cost + " Oro" : "FULL " + armorTiers[currentArmIndex].name;
    let nB = bootsTiers[currentBotIndex + 1]; bootsPrice.innerText = nB ? nB.cost + " Oro" : "FULL " + bootsTiers[currentBotIndex].name;
    let nR = ringTiers[currentRngIndex + 1]; ringPrice.innerText = nR ? nR.cost + " Oro" : "FULL " + ringTiers[currentRngIndex].name;
}
function startNewFloor(floorNumber) {
    currentFloor = floorNumber; portal.active = false; currentLaserTarget = null;
    monsters = []; treasures = []; damageTexts = []; particles = []; drops = []; bootTrail = []; spawnTimer = 0;
    updateRegionTheme(); generateFewerWalls();
    player.x = 215; player.y = 215;
    for (let i = 0; i < 20; i++) { spawnLogic(); }
}

function spawnLogic() {
    let difficultyMultiplier = 1 + (currentFloor * 0.45); // Moltiplicatore leggermente alzato per scalare sui 100 piani
    if (monsters.length < 5) {
        let testM = { x: Math.random() * (canvas.width - 32), y: Math.random() * (canvas.height - 32) };
        if (!walls.some(w => checkCollision({ ...testM, size: 34 }, w)) && !checkCollision({ ...testM, size: 70 }, player)) {
            let isBoss = Math.random() < 0.22;
            let bH = isBoss ? 160 : 40, bD = isBoss ? 19 : 8;
            monsters.push({
                x: testM.x, y: testM.y, size: isBoss ? 32 : 22,
                hp: Math.floor(bH * difficultyMultiplier), maxHp: Math.floor(bH * difficultyMultiplier),
                touchDmg: Math.floor(bD * difficultyMultiplier), reward: Math.floor((isBoss ? 80 : 25) * difficultyMultiplier),
                exp: Math.floor((isBoss ? 85 : 35) * difficultyMultiplier), type: isBoss ? "boss" : "normal"
            });
        }
    }
    if (treasures.length < 4) {
        let testT = { x: Math.random() * (canvas.width - 20), y: Math.random() * (canvas.height - 20), size: 18 };
        if (!walls.some(w => checkCollision(testT, w)) && !checkCollision({ ...testT, size: 70 }, player) && !monsters.some(m => checkCollision({ ...testT, size: 30 }, m))) {
            treasures.push({ x: testT.x, y: testT.y, size: testT.size, isMimic: Math.random() < 0.25 });
        }
    }
}

function handleMonsterDeath(monster) {
    let roll = Math.random();
    if (monster.type === "boss") {
        drops.push({ x: monster.x, y: monster.y, size: 12, type: "heal", color: "#2ed573", amount: 35 });
        drops.push({ x: monster.x + 12, y: monster.y, size: 10, type: "gold", color: "#ffd700", amount: monster.reward });
        portal.active = true; spawnDamageText(portal.x, portal.y - 15, "PORTALE APERTO!", "#00d2d3"); screenShake = 14;
    } else {
        if (roll < 0.20) { drops.push({ x: monster.x, y: monster.y, size: 10, type: "heal", color: "#2ed573", amount: 15 }); }
        else if (roll < 0.45) { drops.push({ x: monster.x, y: monster.y, size: 8, type: "gold", color: "#ffd700", amount: monster.reward }); }
    }
}

function shootExcaliburLaser(currentDmg) {
    if (monsters.length === 0) return;
    let closestMonster = null; let shortestDistance = 9999;
    monsters.forEach(m => {
        let dx = m.x - player.x; let dy = m.y - player.y; let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < shortestDistance) { shortestDistance = distance; closestMonster = m; }
    });
    if (closestMonster) {
        let laserDamage = Math.floor(currentDmg * 0.65); closestMonster.hp -= laserDamage;
        currentLaserTarget = { px: player.x + player.size/2, py: player.y + player.size/2, mx: closestMonster.x + closestMonster.size/2, my: closestMonster.y + closestMonster.size/2, alpha: 15 };
        spawnDamageText(closestMonster.x + 5, closestMonster.y - 12, `${laserDamage}⚡`, "#00d2d3");
        if (closestMonster.hp <= 0) {
            let multExp = ringTiers[currentRngIndex].bonusExp; player.exp += Math.floor(closestMonster.exp * multExp);
            spawnDeathParticles(closestMonster.x + closestMonster.size/2, closestMonster.y + closestMonster.size/2, closestMonster.type === "boss" ? regionData.bGlow : regionData.mGlow);
            handleMonsterDeath(closestMonster); checkLevelUp(); monsters = monsters.filter(m => m !== closestMonster);
        }
    }
}

function spawnDamageText(x, y, text, color) { damageTexts.push({ x: x, y: y, text: text, color: color, life: 35 }); }
function spawnDeathParticles(x, y, color) { for (let i = 0; i < 12; i++) { particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, size: Math.random() * 3 + 2, life: 25, color: color }); } }
function checkCollision(r1, r2) { return r1.x < r2.x + r2.size && r1.x + r1.size > r2.x && r1.y < r2.y + r2.size && r1.y + r1.size > r2.y; }
function checkLevelUp() { if (player.exp >= player.nextExp) { player.exp -= player.nextExp; player.level++; player.nextExp = Math.floor(player.nextExp * 1.6); player.maxHp += 20; player.hp = player.maxHp; spawnDamageText(player.x + 5, player.y - 15, "LEVEL UP!", "#ffd700"); saveGameStateOffline(); } }
function syncGameUI() {
    hpLabel.innerText = Math.max(0, Math.floor(player.hp)); 
    maxHpLabel.innerText = player.maxHp; 
    levelLabel.innerText = player.level; 
    goldLabel.innerText = player.gold;
    
    let pctHp = (player.hp / player.maxHp) * 100;
    document.getElementById("hpBarFill").style.width = Math.max(0, pctHp) + "%";

    weaponEq.innerText = "⚔️" + weaponTiers[currentWepIndex].name; 
    defenseEq.innerText = armorTiers[currentArmIndex].defense; 
    bootsEq.innerText = "👟" + bootsTiers[currentBotIndex].name; 
    ringEq.innerText = "💍" + ringTiers[currentRngIndex].name; 
    floorTitle.innerText = `PIANO: ${currentFloor} (${regionData.name})`;

    let pctExp = (player.exp / player.nextExp) * 100; 
    expBarFill.style.width = pctExp + "%";

    const bSkill = document.getElementById("btnSkill");
    if (skillActiveTimer > 0) { bSkill.innerText = "ATTIV"; bSkill.style.color = "#2ed573"; }
    else if (skillCooldownTimer > 0) { bSkill.innerText = Math.ceil(skillCooldownTimer / 60) + "s"; bSkill.style.color = "#ff4757"; }
    else { bSkill.innerText = "ABIL"; bSkill.style.color = "#00d2d3"; }

    let u = currentWepIndex + currentArmIndex + currentBotIndex + currentRngIndex;
    if (u >= 120) { classTitle.innerText = "Classe: Dio del Vuoto Cosmico"; classTitle.style.color = "#9b59b6"; }
    else if (u >= 80) { classTitle.innerText = "Classe: Imperatore Cyber"; classTitle.style.color = "#00d2d3"; }
    else if (u >= 40) { classTitle.innerText = "Classe: Paladino Neon"; classTitle.style.color = "#ff4757"; }
    else if (u >= 15) { classTitle.innerText = "Classe: Avventuriero"; classTitle.style.color = "#4cd137"; }
    else { classTitle.innerText = "Classe: Recluta"; classTitle.style.color = "#eccc68"; }
}

function update() {
    if (!isGameRunning) return;

    if (player.hp <= 0) {
        isGameRunning = false; saveNewRecords(); localStorage.removeItem("offline_has_save");
        summaryFloor.innerText = currentFloor; summaryLevel.innerText = player.level;
        gameOverScreen.classList.remove("hidden");
        
        currentFloor = 1; 
        currentWepIndex = 0; currentArmIndex = 0; currentBotIndex = 0; currentRngIndex = 0;
        player.hp = 100; player.maxHp = 100; 
        
        skillActiveTimer = 0; skillCooldownTimer = 0;
        return;
    }

    if (skillActiveTimer > 0) skillActiveTimer--; if (skillCooldownTimer > 0) skillCooldownTimer--;

    let safeBotIndex = Math.min(currentBotIndex, bootsTiers.length - 1);
    let speed = bootsTiers[safeBotIndex].speed;
    let nX = player.x, nY = player.y; let isMoving = false;

    if (joystick.active && (joystick.moveX !== 0 || joystick.moveY !== 0)) {
        nX += joystick.moveX * speed; nY += joystick.moveY * speed;
        player.dirX = joystick.moveX > 0.3 ? 1 : (joystick.moveX < -0.3 ? -1 : 0);
        player.dirY = joystick.moveY > 0.3 ? 1 : (joystick.moveY < -0.3 ? -1 : 0);
        isMoving = true;
    } else {
        if (keys["KeyW"] || keys["ArrowUp"]) { nY -= speed; player.dirY = -1; player.dirX = 0; isMoving = true; }
        if (keys["KeyS"] || keys["ArrowDown"]) { nY += speed; player.dirY = 1; player.dirX = 0; isMoving = true; }
        if (keys["KeyA"] || keys["ArrowLeft"]) { nX -= speed; player.dirX = -1; player.dirY = 0; isMoving = true; }
        if (keys["KeyD"] || keys["ArrowRight"]) { nX += speed; player.dirX = 1; player.dirY = 0; isMoving = true; }
    }

    if (!walls.some(w => checkCollision({ x: nX, y: player.y, size: player.size }, w))) player.x = nX;
    if (!walls.some(w => checkCollision({ x: player.x, y: nY, size: player.size }, w))) player.y = nY;

    player.x = Math.max(0, Math.min(canvas.width - player.size, player.x)); player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
    if (autoAttackCooldown > 0) autoAttackCooldown--; isCurrentlyHitting = false; 

    if (isMoving && currentBotIndex >= 5) { bootTrail.push({ x: player.x + player.size/2 - 2, y: player.y + player.size/2 - 2, alpha: 20 }); }
    for (let i = bootTrail.length - 1; i >= 0; i--) { bootTrail[i].alpha--; if (bootTrail[i].alpha <= 0) bootTrail.splice(i, 1); }

    if (portal.active && checkCollision(player, portal)) { startNewFloor(currentFloor + 1); saveGameStateOffline(); return; }

    for (let i = damageTexts.length - 1; i >= 0; i--) { damageTexts[i].y -= 0.6; damageTexts[i].life--; if (damageTexts[i].life <= 0) damageTexts.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) { particles[i].x += particles[i].vx; particles[i].y += particles[i].vy; particles[i].life--; if (particles[i].life <= 0) particles.splice(i, 1); }

    for (let i = drops.length - 1; i >= 0; i--) {
        if (checkCollision(player, drops[i])) {
            if (drops[i].type === "heal") { player.hp = Math.min(player.maxHp, player.hp + drops[i].amount); spawnDamageText(drops[i].x, drops[i].y, `+${drops[i].amount} HP`, "#2ed573"); }
            else if (drops[i].type === "gold") { player.gold += drops[i].amount; spawnDamageText(drops[i].x, drops[i].y, `+${drops[i].amount}💰`, "#ffd700"); }
            drops.splice(i, 1); saveGameStateOffline();
        }
    }

    let cD = weaponTiers[currentWepIndex].damage, cDef = armorTiers[currentArmIndex].defense;
    let isExcaliburEquipped = (weaponTiers[currentWepIndex].name.includes("Excalibur"));
    if (isExcaliburEquipped) { laserTimer++; if (laserTimer >= 45) { laserTimer = 0; shootExcaliburLaser(cD); } }
    if (currentLaserTarget) { currentLaserTarget.alpha--; if (currentLaserTarget.alpha <= 0) currentLaserTarget = null; }

    for (let i = treasures.length - 1; i >= 0; i--) {
        let t = treasures[i];
        if (checkCollision(player, t)) {
            if (t.isMimic) {
                let diffMult = 1 + (currentFloor * 0.45); spawnDamageText(t.x, t.y - 10, "MIMIC!", "#ff4757");
                monsters.push({ x: t.x, y: t.y, size: 22, hp: Math.floor(65 * diffMult), maxHp: Math.floor(65 * diffMult), touchDmg: Math.floor(13 * diffMult), reward: Math.floor(45 * diffMult), exp: Math.floor(50 * diffMult), type: "normal", color: "#8e44ad", attackCooldown: 0 });
                spawnDeathParticles(t.x + t.size/2, t.y + t.size/2, "#8e44ad");
            } else {
                let multExp = ringTiers[currentRngIndex].bonusExp;
                let g = Math.floor(Math.random() * 15) + 20; player.gold += g; player.exp += Math.floor(15 * multExp); spawnDamageText(t.x, t.y, `+${g}💰`, "#ffd700"); checkLevelUp();
            }
            treasures.splice(i, 1); saveGameStateOffline();
        }
    }

    for (let i = monsters.length - 1; i >= 0; i--) {
        let m = monsters[i];
        if (m.attackCooldown === undefined) { m.attackCooldown = 0; }
        if (m.attackCooldown > 0) { m.attackCooldown--; }

        if (checkCollision(player, m)) {
            if (skillActiveTimer > 0) {
                // Invulnerabile
            } else if (m.attackCooldown <= 0) {
                let fixedDamage = m.type === "boss" ? Math.floor(player.maxHp * 0.30) : Math.floor(player.maxHp * 0.12);
                player.hp -= fixedDamage; m.attackCooldown = 40;
                spawnDamageText(player.x + 5, player.y - 12, `-${fixedDamage} HP`, "#ff4757"); screenShake = 6; 
            }

            if (autoAttackCooldown <= 0) {
                m.hp -= cD; autoAttackCooldown = 16; isCurrentlyHitting = true; spawnDamageText(m.x + 10, m.y, `-${cD}`, "#ffffff"); if (m.type === "boss") screenShake = 8;
                if (m.hp <= 0) {
                    let multExp = ringTiers[currentRngIndex].bonusExp; let finalExp = Math.floor(m.exp * multExp); player.exp += finalExp;
                    spawnDeathParticles(m.x + m.size/2, m.y + m.size/2, m.type === "boss" ? regionData.bGlow : regionData.mGlow);
                    handleMonsterDeath(m); checkLevelUp(); monsters.splice(i, 1); saveGameStateOffline(); break;
                }
            }
        }
    }
    spawnTimer++; let spawnCooldown = Math.max(18, 75 - (player.level * 9)); if (spawnTimer >= spawnCooldown) { spawnTimer = 0; spawnLogic(); }
    syncGameUI();
}

function draw() {
    ctx.save();
    if (screenShake > 0) { let dx = (Math.random() - 0.5) * screenShake; let dy = (Math.random() - 0.5) * screenShake; ctx.translate(dx, dy); screenShake *= 0.9; if (screenShake < 0.5) screenShake = 0; }
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.shadowBlur = 0;

    ctx.strokeStyle = regionData.grid; ctx.lineWidth = 1;
    for(let i=0; i<canvas.width; i+=30) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke(); }
    
    bootTrail.forEach(b => { ctx.fillStyle = "rgba(0, 210, 211, " + (b.alpha / 20) + ")"; ctx.fillRect(b.x, b.y, 4, 4); });
    walls.forEach(w => { ctx.fillStyle = regionData.wallGlow; ctx.fillRect(w.x, w.y, w.size, w.size); ctx.fillStyle = regionData.wallTop; ctx.fillRect(w.x, w.y, w.size, w.size - 4); });
    
    if (portal.active) {
        ctx.shadowBlur = 15; ctx.shadowColor = "#00d2d3"; ctx.fillStyle = "rgba(0, 210, 211, 0.2)"; ctx.beginPath(); ctx.arc(portal.x + portal.size/2, portal.y + portal.size/2, portal.size/2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#00d2d3"; ctx.lineWidth = 3; ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.font = "bold 9px monospace"; ctx.fillText("PORTALE", portal.x + 2, portal.y + portal.size/2 + 3);
    }
    treasures.forEach(t => { ctx.fillStyle = "#eccc68"; ctx.fillRect(t.x, t.y, t.size, t.size); });
    drops.forEach(d => { ctx.shadowBlur = 8; ctx.shadowColor = d.color; ctx.fillStyle = d.color; if(d.type === "heal") { ctx.beginPath(); ctx.moveTo(d.x + d.size/2, d.y); ctx.lineTo(d.x + d.size, d.y + d.size/2); ctx.lineTo(d.x + d.size/2, d.y + d.size); ctx.lineTo(d.x, d.y + d.size/2); ctx.closePath(); ctx.fill(); } else { ctx.fillRect(d.x, d.y, d.size, d.size); } ctx.shadowBlur = 0; });

    monsters.forEach(m => {
        ctx.shadowBlur = 10; ctx.shadowColor = m.type === "boss" ? regionData.bGlow : regionData.mGlow; ctx.fillStyle = m.color ? m.color : (m.type === "boss" ? regionData.bossColor : regionData.monsterColor); ctx.fillRect(m.x, m.y, m.size, m.size); ctx.shadowBlur = 0;
        ctx.fillStyle = m.type === "boss" ? "#ff4757" : "#ffffff"; ctx.fillRect(m.x + 4, m.y + 6, 3, 3); ctx.fillRect(m.x + m.size - 7, m.y + 6, 3, 3);
        let barW = (m.hp / m.maxHp) * m.size; ctx.fillStyle = "#ff4757"; ctx.fillRect(m.x, m.y - 6, m.size, 2); ctx.fillStyle = "#2ed573"; ctx.fillRect(m.x, m.y - 6, barW, 2);
    });

    if (currentLaserTarget) { ctx.shadowBlur = 15; ctx.shadowColor = "#00d2d3"; ctx.strokeStyle = "rgba(0, 210, 211, " + (currentLaserTarget.alpha / 15) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(currentLaserTarget.px, currentLaserTarget.py); ctx.lineTo(currentLaserTarget.mx, currentLaserTarget.my); ctx.stroke(); ctx.shadowBlur = 0; }
    if (isCurrentlyHitting) { ctx.shadowBlur = 18; ctx.shadowColor = "#00d2d3"; ctx.fillStyle = "rgba(0, 210, 211, 0.4)"; ctx.beginPath(); ctx.arc(player.x + player.size/2, player.y + player.size/2, player.size * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
    
    if (skillActiveTimer > 0) { ctx.shadowBlur = 20; ctx.shadowColor = "#00d2d3"; ctx.strokeStyle = "#00d2d3"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(player.x + player.size/2, player.y + player.size/2, player.size * 0.9, 0, Math.PI * 2); ctx.stroke(); } 
    else if (currentRngIndex > 0) { ctx.shadowBlur = 15; ctx.shadowColor = "#9b59b6"; } else { ctx.shadowBlur = 12; ctx.shadowColor = "#2ed573"; }
    
    // Mini-barra della salute sopra la testa dell'omino disegnata sul canvas (per ulteriore controllo visivo)
    let pBarW = Math.max(0, (player.hp / player.maxHp) * player.size);
    ctx.fillStyle = "#ff4757"; ctx.fillRect(player.x, player.y - 7, player.size, 2.5);
    ctx.fillStyle = "#2ed573"; ctx.fillRect(player.x, player.y - 7, pBarW, 2.5);

    ctx.fillStyle = "#2ed573"; ctx.fillRect(player.x, player.y, player.size, player.size); ctx.shadowBlur = 0;
    ctx.fillStyle = "#2f3542"; ctx.fillRect(player.x + 2, player.y + 2, player.size - 4, player.size / 2); 
    ctx.fillStyle = "#00d2d3"; ctx.fillRect(player.x + (player.dirX * 5) + (player.size/2 - 2), player.y + (player.dirY * 5) + (player.size/2 - 2), 5, 4);

    // NOTA: Qualsiasi residuo grafico del joystick è rimosso dal Canvas per mantenere lo schermo pulito.

    particles.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
    ctx.font = "bold 11px sans-serif"; damageTexts.forEach(t => { ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); });
    ctx.restore(); 
}

if (localStorage.getItem("offline_has_save") === "true") { document.getElementById("startBtn").innerText = "CONTINUA AVVENTURA SALVATA"; }
updateRecordsUI(); updateShopPrices();

function gameLoop() { update(); draw(); requestAnimationFrame(gameLoop); }
gameLoop();
