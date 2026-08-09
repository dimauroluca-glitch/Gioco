if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Cyber Overhaul Pronto Offline!', reg.scope))
            .catch(err => console.log('Errore offline:', err));
    });
}

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hpLabel = document.getElementById("hpLabel"), maxHpLabel = document.getElementById("maxHpLabel"), hpBarFill = document.getElementById("hpBarFill");
const levelLabel = document.getElementById("levelLabel");
const expBarFill = document.getElementById("expBarFill"); 
const goldLabel = document.getElementById("goldLabel");
const weaponEq = document.getElementById("weaponEq"), defenseEq = document.getElementById("defenseEq"), bootsEq = document.getElementById("bootsEq"), ringEq = document.getElementById("ringEq");
const weaponPrice = document.getElementById("weaponPrice"), armorPrice = document.getElementById("armorPrice"), bootsPrice = document.getElementById("bootsPrice"), ringPrice = document.getElementById("ringPrice");
const bestLevelLabel = document.getElementById("bestFloor"), bestGoldLabel = document.getElementById("bestGold");
const classTitle = document.getElementById("classTitle"), floorTitle = document.getElementById("floorTitle");

const startScreen = document.getElementById("startScreen"), gameOverScreen = document.getElementById("gameOverScreen");
const summaryFloor = document.getElementById("summaryFloor"), summaryLevel = document.getElementById("summaryLevel");

// DATABASE BILANCIATO ESTESO A 20 LIVELLI DI PROGRESSIONE
const weaponTiers = [
    { name: "Spada Legno", damage: 25, cost: 0 }, { name: "Spada Ferro", damage: 35, cost: 40 },
    { name: "Spada Rame", damage: 48, cost: 80 }, { name: "Spada Bronzo", damage: 62, cost: 130 },
    { name: "Spada Acciaio", damage: 78, cost: 200 }, { name: "Lama Affilata", damage: 95, cost: 290 },
    { name: "Lama Antica", damage: 115, cost: 400 }, { name: "Lama Neon", damage: 138, cost: 540 },
    { name: "Mazza Laser", damage: 164, cost: 710 }, { name: "Mazzafusto Cyber", damage: 194, cost: 920 },
    { name: "Lama Plasma", damage: 228, cost: 1180 }, { name: "Katana Fotoni", damage: 266, cost: 1500 },
    { name: "Spada Cristallo", damage: 310, cost: 1900 }, { name: "Spada Quarzo", damage: 360, cost: 2400 },
    { name: "Lama Rubino", damage: 418, cost: 3000 }, { name: "Lama Smeraldo", damage: 484, cost: 3800 },
    { name: "Materia Oscura", damage: 560, cost: 4800 }, { name: "Materia Stellare", damage: 650, cost: 6000 },
    { name: "Spada del Vuoto", damage: 760, cost: 7600 }, { name: "Excalibur", damage: 900, cost: null }
];
const armorTiers = [
    { name: "Stracci", defense: 0, cost: 30 }, { name: "Veste Cuoio", defense: 3, cost: 65 },
    { name: "Cuoio Rinforzato", defense: 7, cost: 110 }, { name: "Maglia Rame", defense: 12, cost: 170 },
    { name: "Maglia Bronzo", defense: 18, cost: 245 }, { name: "Armatura Ferro", defense: 25, cost: 340 },
    { name: "Piastra Acciaio", defense: 33, cost: 460 }, { name: "Piastra Neon", defense: 42, cost: 610 },
    { name: "Scudo Energia", defense: 52, cost: 800 }, { name: "Tuta Cyber", defense: 63, cost: 1030 },
    { name: "Barriera Plasma", defense: 75, cost: 1310 }, { name: "Nano Armatura", defense: 88, cost: 1650 },
    { name: "Guscio Cristallo", defense: 102, cost: 2060 }, { name: "Guscio Giada", defense: 118, cost: 2560 },
    { name: "Piastra Rubino", defense: 135, cost: 3160 }, { name: "Corazza Titanio", defense: 154, cost: 3880 },
    { name: "Scudo Oscuro", defense: 175, cost: 4740 }, { name: "Scudo Stellare", defense: 198, cost: 5760 },
    { name: "Armatura Vuoto", defense: 224, cost: 6960 }, { name: "Scudo Cyber", defense: 255, cost: null }
];
const bootsTiers = [
    { name: "Normali", speed: 3.2, cost: 45 }, { name: "Stracciate", speed: 3.4, cost: 85 },
    { name: "Pelle Semplice", speed: 3.6, cost: 140 }, { name: "Cuoio Curato", speed: 3.8, cost: 210 },
    { name: "Stivali Bronzo", speed: 4.0, cost: 300 }, { name: "Stivali Ferro", speed: 4.2, cost: 410 },
    { name: "Piastra Acciaio", speed: 4.4, cost: 545 }, { name: "Stivali Neon", speed: 4.6, cost: 710 },
    { name: "Celerità", speed: 4.8, cost: 910 }, { name: "Iper Corsa", speed: 5.0, cost: 1150 },
    { name: "Ninja", speed: 5.2, cost: 1440 }, { name: "Scatto Rapido", speed: 5.4, cost: 1790 },
    { name: "Alati", speed: 5.6, cost: 2210 }, { name: "Magnetici", speed: 5.8, cost: 2710 },
    { name: "Spazio", speed: 6.0, cost: 3310 }, { name: "Gravitazionali", speed: 6.2, cost: 4020 },
    { name: "Fotonici", speed: 6.4, cost: 4860 }, { name: "Tachionici", speed: 6.6, cost: 5850 },
    { name: "Stivali Vuoto", speed: 6.8, cost: 7010 }, { name: "Vento", speed: 7.2, cost: null }
];
const ringTiers = [
    { name: "Nessuno", bonusExp: 1.0, cost: 75 }, { name: "Anello Osso", bonusExp: 1.08, cost: 145 },
    { name: "Anello Rame", bonusExp: 1.17, cost: 235 }, { name: "Anello Bronzo", bonusExp: 1.27, cost: 350 },
    { name: "Anello Ferro", bonusExp: 1.38, cost: 495 }, { name: "Anello Acciaio", bonusExp: 1.50, cost: 680 },
    { name: "Anello Argento", bonusExp: 1.64, cost: 910 }, { name: "Anello Neon", bonusExp: 1.80, cost: 1200 },
    { name: "Anello Oro", bonusExp: 1.98, cost: 1560 }, { name: "Anello Diamante", bonusExp: 2.18, cost: 2000 },
    { name: "Anello Giada", bonusExp: 2.40, cost: 2540 }, { name: "Anello Rubino", bonusExp: 2.65, cost: 3200 },
    { name: "Anello Astrale", bonusExp: 2.93, cost: 4000 }, { name: "Anello Cosmico", bonusExp: 3.25, cost: 4960 },
    { name: "Anello Vuoto", bonusExp: 3.60, cost: 6110 }, { name: "Anello Eclissi", bonusExp: 4.00, cost: 7480 },
    { name: "Anello Stellare", bonusExp: 4.45, cost: 9100 }, { name: "Anello Galassia", bonusExp: 4.95, cost: 11000 },
    { name: "Anello Eterno", bonusExp: 5.50, cost: 13200 }, { name: "Anello dell'Anima", bonusExp: 6.20, cost: null }
];
let currentWepIndex = 0, currentArmIndex = 0, currentBotIndex = 0, currentRngIndex = 0;
let isGameRunning = false, currentFloor = 1;

let player = { x: 215, y: 215, size: 24, hp: 100, maxHp: 100, level: 1, exp: 0, nextExp: 100, gold: 0, dirX: 0, dirY: -1 };
let monsters = []; let treasures = []; let walls = []; let damageTexts = []; let particles = []; let keys = {};
let autoAttackCooldown = 0; let isCurrentlyHitting = false; let spawnTimer = 0; let laserTimer = 0; let currentLaserTarget = null;

let skillActiveTimer = 0; let skillCooldownTimer = 0; let screenShake = 0; let drops = []; let bootTrail = []; 
let joystick = { active: false, startX: 0, startY: 0, curX: 0, myY: 0, moveX: 0, moveY: 0 };

let portal = { x: 205, y: 205, size: 40, active: false };
let regionData = { name: "NEON", grid: "rgba(0,210,211,0.15)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" };

function updateRegionTheme() {
    if (currentFloor <= 5) {
        regionData = { name: "DUNGEON NEON", grid: "rgba(0, 210, 211, 0.12)", wallTop: "#57606f", wallGlow: "#2f3542", monsterColor: "#d25d00", bossColor: "#741b1b", mGlow: "#e67e22", bGlow: "#ff4757" };
    } else if (currentFloor <= 10) {
        regionData = { name: "CAVERNA SMERALDO", grid: "rgba(46, 204, 113, 0.12)", wallTop: "#2ecc71", wallGlow: "#27ae60", monsterColor: "#10ac84", bossColor: "#0a3d62", mGlow: "#1dd1a1", bGlow: "#3ea1db" };
    } else if (currentFloor <= 15) {
        regionData = { name: "INFERNO DI FUOCO", grid: "rgba(235, 94, 40, 0.12)", wallTop: "#e67e22", wallGlow: "#d35400", monsterColor: "#ea2027", bossColor: "#2c003e", mGlow: "#ff7f50", bGlow: "#9b59b6" };
    } else if (currentFloor <= 20) {
        regionData = { name: "ABISSO DEL VUOTO", grid: "rgba(155, 89, 182, 0.12)", wallTop: "#9b59b6", wallGlow: "#8e44ad", monsterColor: "#5f27cd", bossColor: "#1e272e", mGlow: "#9b59b6", bGlow: "#00d2d3" };
    } else if (currentFloor <= 25) {
        regionData = { name: "TEMPIO CELESTE", grid: "rgba(241, 242, 246, 0.15)", wallTop: "#f1f2f6", wallGlow: "#ced6e0", monsterColor: "#54a0ff", bossColor: "#ff9f43", mGlow: "#00d2d3", bGlow: "#ff5252" };
    } else if (currentFloor <= 30) {
        regionData = { name: "MINIERA D'ORO", grid: "rgba(254, 202, 87, 0.12)", wallTop: "#ff9f43", wallGlow: "#ee5253", monsterColor: "#ff9f43", bossColor: "#10ac84", mGlow: "#feca57", bGlow: "#1dd1a1" };
    } else if (currentFloor <= 35) {
        regionData = { name: "PALUDE TOSSICA", grid: "rgba(164, 176, 190, 0.12)", wallTop: "#2f3542", wallGlow: "#747d8c", monsterColor: "#78e08f", bossColor: "#b33939", mGlow: "#38ada9", bGlow: "#ff5252" };
    } else if (currentFloor <= 40) {
        regionData = { name: "LABORATORIO CYBER", grid: "rgba(255, 0, 127, 0.12)", wallTop: "#ff007f", wallGlow: "#4b0082", monsterColor: "#ff007f", bossColor: "#333333", mGlow: "#ff66b2", bGlow: "#00d2d3" };
    } else if (currentFloor <= 45) {
        regionData = { name: "GHIACCIAIO BLU", grid: "rgba(116, 185, 255, 0.15)", wallTop: "#74b9ff", wallGlow: "#0984e3", monsterColor: "#00cec9", bossColor: "#ffeaa7", mGlow: "#74b9ff", bGlow: "#fdcb6e" };
    } else {
        regionData = { name: "DIMENSIONE DIVINA", grid: "rgba(255, 215, 0, 0.15)", wallTop: "#ffd700", wallGlow: "#ff4500", monsterColor: "#ffffff", bossColor: "#ff4757", mGlow: "#ffd700", bGlow: "#00d2d3" };
    }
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
const jsBase = document.getElementById("jsBase");
const jsStick = document.getElementById("jsStick");

jZone.addEventListener("touchstart", (e) => {
    e.preventDefault(); if (!e.touches || e.touches.length === 0) return;
    let touch = e.touches[0]; let rect = jZone.getBoundingClientRect();
    joystick.active = true;
    joystick.startX = touch.clientX - rect.left;
    joystick.startY = touch.clientY - rect.top;
    joystick.curX = joystick.startX;
    joystick.myY = joystick.startY;

    // NUOVO feedback estetico: fa apparire il cerchio neon sotto al pollice nell'area grigia
    jsBase.style.display = "flex";
    jsBase.style.left = (joystick.startX - 35) + "px";
    jsBase.style.top = (joystick.startY - 35) + "px";
    jsStick.style.left = "19px"; jsStick.style.top = "19px";
});

jZone.addEventListener("touchmove", (e) => {
    e.preventDefault(); if (!joystick.active || !e.touches || e.touches.length === 0) return;
    let touch = e.touches[0]; let rect = jZone.getBoundingClientRect();
    joystick.curX = touch.clientX - rect.left;
    joystick.myY = touch.clientY - rect.top;

    let dx = joystick.curX - joystick.startX; let dy = joystick.myY - joystick.startY;
    let dist = Math.sqrt(dx * dx + dy * dy); let maxDist = 35; 

    if (dist > maxDist) {
        joystick.moveX = dx / dist; joystick.moveY = dy / dist;
        jsStick.style.left = (19 + joystick.moveX * maxDist) + "px";
        jsStick.style.top = (19 + joystick.moveY * maxDist) + "px";
    } else {
        joystick.moveX = dx / maxDist; joystick.moveY = dy / maxDist;
        jsStick.style.left = (19 + dx) + "px"; jsStick.style.top = (19 + dy) + "px";
    }
});

jZone.addEventListener("touchend", (e) => {
    e.preventDefault(); joystick.active = false; joystick.moveX = 0; joystick.moveY = 0;
    jsBase.style.display = "none"; // Nasconde il joystick grafico quando sollevi il dito
});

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

function updateShopPrices() {
    let nW = weaponTiers[currentWepIndex + 1]; weaponPrice.innerText = nW ? nW.cost + " ORO" : "FULL " + weaponTiers[currentWepIndex].name;
    let nA = armorTiers[currentArmIndex + 1]; armorPrice.innerText = nA ? nA.cost + " ORO" : "FULL " + armorTiers[currentArmIndex].name;
    let nB = bootsTiers[currentBotIndex + 1]; bootsPrice.innerText = nB ? nB.cost + " ORO" : "FULL " + bootsTiers[currentBotIndex].name;
    let nR = ringTiers[currentRngIndex + 1]; ringPrice.innerText = nR ? nR.cost + " ORO" : "FULL " + ringTiers[currentRngIndex].name;
}
function startNewFloor(floorNumber) {
    currentFloor = floorNumber; portal.active = false; currentLaserTarget = null;
    monsters = []; treasures = []; damageTexts = []; particles = []; drops = []; bootTrail = []; spawnTimer = 0;
    updateRegionTheme(); generateFewerWalls();
    player.x = 215; player.y = 215;
    for (let i = 0; i < 20; i++) { spawnLogic(); }
}

function spawnLogic() {
    let difficultyMultiplier = 1 + (currentFloor * 0.40);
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
    if (u >= 60) { classTitle.innerText = "Classe: Imperatore del Vuoto"; classTitle.style.color = "#9b59b6"; }
    else if (u >= 40) { classTitle.innerText = "Classe: Divinità Cyber"; classTitle.style.color = "#00d2d3"; }
    else if (u >= 20) { classTitle.innerText = "Classe: Paladino Neon"; classTitle.style.color = "#ff4757"; }
    else if (u >= 10) { classTitle.innerText = "Classe: Avventuriero"; classTitle.style.color = "#4cd137"; }
    else { classTitle.innerText = "Classe: Recluta"; classTitle.style.color = "#eccc68"; }
}

function update() {
    if (!isGameRunning) return;

    // LOGICA DI MORTE: Resetta la run e azzera istantaneamente i cooldown per darti l'abilità subito pronta
    if (player.hp <= 0) {
        isGameRunning = false; 
        saveNewRecords(); 
        localStorage.removeItem("offline_has_save");
        summaryFloor.innerText = currentFloor; 
        summaryLevel.innerText = player.level;
        gameOverScreen.classList.remove("hidden");
        
        // Reset parametri di gioco al Piano 1
        currentFloor = 1; 
        currentWepIndex = 0; currentArmIndex = 0; currentBotIndex = 0; currentRngIndex = 0;
        player.hp = 100; player.maxHp = 100; 
        
        // CORRETTO: I timer dell'abilità vengono forzati a zero. Nessuna attesa nella run successiva!
        skillActiveTimer = 0;
        skillCooldownTimer = 0;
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

    if (isMoving && currentBotIndex >= 4) { bootTrail.push({ x: player.x + player.size/2 - 2, y: player.y + player.size/2 - 2, alpha: 20 }); }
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
    if (weaponTiers[currentWepIndex].name === "Excalibur") { laserTimer++; if (laserTimer >= 45) { laserTimer = 0; shootExcaliburLaser(cD); } }
    if (currentLaserTarget) { currentLaserTarget.alpha--; if (currentLaserTarget.alpha <= 0) currentLaserTarget = null; }

    for (let i = treasures.length - 1; i >= 0; i--) {
        let t = treasures[i];
        if (checkCollision(player, t)) {
            if (t.isMimic) {
                let diffMult = 1 + (currentFloor * 0.40); spawnDamageText(t.x, t.y - 10, "MIMIC!", "#ff4757");
                monsters.push({ x: t.x, y: t.y, size: 22, hp: Math.floor(65 * diffMult), maxHp: Math.floor(65 * diffMult), touchDmg: Math.floor(13 * diffMult), reward: Math.floor(45 * diffMult), exp: Math.floor(50 * diffMult), type: "normal", color: "#8e44ad", attackCooldown: 0 });
                spawnDeathParticles(t.x + t.size/2, t.y + t.size/2, "#8e44ad");
            } else {
                let g = Math.floor(Math.random() * 15) + 20; player.gold += g; player.exp += 15; spawnDamageText(t.x, t.y, `+${g}💰`, "#ffd700"); checkLevelUp();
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
                player.hp -= fixedDamage; 
                m.attackCooldown = 40; 
                
                spawnDamageText(player.x + 5, player.y - 12, `-${fixedDamage} HP`, "#ff4757"); 
                screenShake = 6; 
            }

            if (autoAttackCooldown <= 0) {
                m.hp -= cD; autoAttackCooldown = 16; isCurrentlyHitting = true; spawnDamageText(m.x + 10, m.y, `-${cD}`, "#ffffff"); if (m.type === "boss") screenShake = 8;
                if (m.hp <= 0) {
                    let multExp = ringTiers[currentRngIndex].bonusExp; player.exp += Math.floor(m.exp * multExp);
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
    
    // Sincronizzazione dinamica della mini-barra sopra la testa dell'omino
    let pBarW = Math.max(0, (player.hp / player.maxHp) * player.size);
    ctx.fillStyle = "#ff4757"; ctx.fillRect(player.x, player.y - 7, player.size, 2.5);
    ctx.fillStyle = "#2ed573"; ctx.fillRect(player.x, player.y - 7, pBarW, 2.5);

    ctx.fillStyle = "#2ed573"; ctx.fillRect(player.x, player.y, player.size, player.size); ctx.shadowBlur = 0;
    ctx.fillStyle = "#2f3542"; ctx.fillRect(player.x + 2, player.y + 2, player.size - 4, player.size / 2); 
    ctx.fillStyle = "#00d2d3"; ctx.fillRect(player.x + (player.dirX * 5) + (player.size/2 - 2), player.y + (player.dirY * 5) + (player.size/2 - 2), 5, 4);

    particles.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
    ctx.font = "bold 11px sans-serif"; damageTexts.forEach(t => { ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); });
    ctx.restore(); 
}

if (localStorage.getItem("offline_has_save") === "true") { document.getElementById("startBtn").innerText = "CONTINUA AVVENTURA SALVATA"; }
updateRecordsUI(); updateShopPrices();

function gameLoop() { update(); draw(); requestAnimationFrame(gameLoop); }
gameLoop();
