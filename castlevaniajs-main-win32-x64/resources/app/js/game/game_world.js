// game_world.js

Game.World = function(friction = 0.85, gravity = 2) {
	this.collider = new Game.Collider();

	this.friction = friction;
	this.gravity = gravity;

	this.columns = 20;
	this.rows = 9;

	this.tile_set = new Game.TileSet(18, 32);
	this.player = new Game.Player(playerPosX, playerPosY);

	this.zone_id = currentZone;
	
	// Track level completion
	this.levelCompleted = false;
	this.totalEnemies = 0;
	this.enemiesDefeated = 0;
	this.currentLevel = 1;
	this.gameCompleted = false; // Track if the entire game is completed
	this.gameOver = false; // Track if game over (player died)
	this.waitingForNextLevel = false; // Track if waiting for player to move right to next level
	this.nextLevelZoneId = null; // Store the next zone ID when level is completed
	
	// Wave system
	this.currentWave = 1;
	this.maxWaves = 1;
	this.waveCompleted = false;
	this.waveEnemies = [];
	this.nextWaveReady = false;
	this.waveStartTime = 0;
	
	// Tutorial variables
	this.isTutorial = false;
	this.tutorialCompleted = false;
	this.playerHasMoved = false;
	
	// Visual customization for each level
	this.backgroundTint = "rgba(0,0,0,0)"; // Default no tint
	this.visualEffectsEnabled = false;
	this.particlesEnabled = false;

	this.heal_health = [];
	this.monster_normale = [];
	this.monster_jumper = [];
	this.monster_contactjump = [];
	this.monster_fly = [];
	this.health = 80;
	this.cooldown = 0;
	this.doors = [];
	this.door = undefined;

	this.height = this.tile_set.tile_size * this.rows;
	this.width = this.tile_set.tile_size * this.columns;
};

Game.World.prototype = {
	constructor: Game.World,
	collideObject:function(object) {
		var bottom, left, right, top, value;

		top = Math.floor(object.getTop() / this.tile_set.tile_size);
		left = Math.floor(object.getLeft() / this.tile_set.tile_size);
		value = this.collision_map[top * this.columns + left];
		this.collider.collide(value, object, left * this.tile_set.tile_size, top * this.tile_set.tile_size, this.tile_set.tile_size);

		top = Math.floor(object.getTop() / this.tile_set.tile_size);
		right = Math.floor(object.getRight() / this.tile_set.tile_size);
		value = this.collision_map[top * this.columns + right];
		this.collider.collide(value, object, right * this.tile_set.tile_size, top * this.tile_set.tile_size, this.tile_set.tile_size);

		bottom = Math.floor(object.getBottom() / this.tile_set.tile_size);
		left = Math.floor(object.getLeft() / this.tile_set.tile_size);
		value = this.collision_map[bottom * this.columns + left];
		this.collider.collide(value, object, left * this.tile_set.tile_size, bottom * this.tile_set.tile_size, this.tile_set.tile_size);

		bottom = Math.floor(object.getBottom() / this.tile_set.tile_size);
		right = Math.floor(object.getRight() / this.tile_set.tile_size);
		value = this.collision_map[bottom * this.columns + right];
		this.collider.collide(value, object, right * this.tile_set.tile_size, bottom * this.tile_set.tile_size, this.tile_set.tile_size);
	},

	// Apply visual styles based on current level
	applyLevelVisuals: function() {
		// Get the canvas or display elements
		let canvas = document.querySelector("canvas");
		let container = document.querySelector(".game-container") || document.body;
		
		// Remove any existing level-specific visual classes
		container.className = container.className.replace(/level-\d+/g, "").trim();
		
		// Add a level-specific class
		container.classList.add(`level-${this.currentLevel}`);
		
		// Apply different visual styles based on level
		switch(this.zone_id) {
			case "00": // Tutorial
				this.backgroundTint = "rgba(0,0,0,0)"; // No tint
				document.body.style.backgroundColor = "#000000";
				// Create or update level indicator
				this.updateLevelIndicator("TUTORIAL");
				break;
			case "01": // Level 1
				this.backgroundTint = "rgba(75,0,130,0.1)"; // Indigo tint
				document.body.style.backgroundColor = "#1a0033";
				// Create or update level indicator
				this.updateLevelIndicator("LEVEL 1");
				break;
			case "02": // Level 2
				this.backgroundTint = "rgba(0,100,0,0.15)"; // Green tint
				document.body.style.backgroundColor = "#002200";
				// Create or update level indicator
				this.updateLevelIndicator("LEVEL 2");
				break;
			case "03": // Level 3
				this.backgroundTint = "rgba(139,0,0,0.15)"; // Dark red tint
				document.body.style.backgroundColor = "#220000";
				// Create or update level indicator
				this.updateLevelIndicator("LEVEL 3");
				break;
			case "04": // Level 4
				this.backgroundTint = "rgba(25,25,112,0.2)"; // Midnight blue tint
				document.body.style.backgroundColor = "#00001a";
				// Create or update level indicator
				this.updateLevelIndicator("LEVEL 4");
				break;
		}
		
		// Apply the background tint to the canvas if possible
		if (canvas) {
			// Apply a filter to the canvas
			canvas.style.filter = `brightness(${1 - 0.1 * this.currentLevel}) contrast(${1 + 0.1 * this.currentLevel})`;
		}
		
		// Add level-specific CSS if it doesn't exist
		if (!document.getElementById("level-styles")) {
			const styleSheet = document.createElement("style");
			styleSheet.id = "level-styles";
			styleSheet.innerHTML = `
				.level-0 canvas { border: 2px solid #7777ff; }
				.level-1 canvas { border: 2px solid #ff7777; }
				.level-2 canvas { border: 2px solid #77ff77; }
				.level-3 canvas { border: 2px solid #ffff77; }
				.level-4 canvas { border: 2px solid #ff77ff; }
			`;
			document.head.appendChild(styleSheet);
		}
	},
	
	// Create or update level indicator
	updateLevelIndicator: function(levelText) {
		// Check if level indicator exists
		let indicator = document.getElementById("level-indicator");
		if (!indicator) {
			// Create level indicator
			indicator = document.createElement("div");
			indicator.id = "level-indicator";
			indicator.style.position = "fixed";
			indicator.style.bottom = "10px";
			indicator.style.right = "10px";
			indicator.style.backgroundColor = "rgba(0,0,0,0.7)";
			indicator.style.color = "#ffffff";
			indicator.style.padding = "5px 10px";
			indicator.style.borderRadius = "5px";
			indicator.style.fontFamily = "Arial, sans-serif";
			indicator.style.fontSize = "16px";
			indicator.style.zIndex = "1000";
			document.body.appendChild(indicator);
		}
		
		// Update level text
		indicator.textContent = levelText;
		
		// Make sure it's visible
		indicator.style.display = "block";
	},

	// Create wave of enemies
	createWave: function(waveNumber) {
		// Prepare arrays for this wave's enemies
		const waveEnemies = {
			normal: [],
			jumper: [],
			contact: [],
			flying: []
		};
		
		// Skip for tutorial
		if (this.isTutorial || this.zone_id === "00") {
			this.waveEnemies.push(waveEnemies); // Add empty wave for tutorial
			return;
		}
		
		// Calculate number of enemies for this wave
		const baseEnemies = Math.min(3, this.currentLevel);
		const waveMultiplier = 1 + (waveNumber * 0.5);
		const totalEnemies = Math.floor(baseEnemies * waveMultiplier);
		
		console.log(`Creating wave ${waveNumber} with ${totalEnemies} enemies for level ${this.currentLevel}`);
		
		// Get safe positions for spawning
		const safePositions = [];
		// Find safe spots by sampling grid positions and avoiding player starting position
		for (let x = 3; x < this.columns - 3; x++) {
			for (let y = 2; y < this.rows - 2; y++) {
				// Skip positions that are too close to player start
				if (Math.abs(x - Math.floor(playerPosX / this.tile_set.tile_size)) < 3 && 
					Math.abs(y - Math.floor(playerPosY / this.tile_set.tile_size)) < 2) {
					continue;
				}
				
				// Check if position is walkable (not a wall)
				const mapIndex = y * this.columns + x;
				if (this.collision_map[mapIndex] === 0) {
					safePositions.push({x, y});
				}
			}
		}
		
		// If no safe positions found, use some default positions
		if (safePositions.length === 0) {
			for (let x = 5; x < this.columns - 2; x += 3) {
				safePositions.push({x, y: 2});
			}
		}
		
		// Distribute enemy types based on level and wave
		let normalCount = Math.ceil(totalEnemies * 0.4);
		let jumpCount = Math.ceil(totalEnemies * 0.2);
		let contactCount = Math.ceil(totalEnemies * 0.2);
		let flyCount = Math.ceil(totalEnemies * 0.2);
		
		// Higher waves get more difficult enemies
		if (waveNumber >= 2) {
			normalCount--;
			flyCount++;
		}
		
		// Level 3+ gets more flying enemies
		if (this.currentLevel >= 3) {
			normalCount--;
			flyCount++;
		}
		
		// Level 4 gets more jumpers
		if (this.currentLevel >= 4) {
			normalCount--;
			jumpCount++;
		}
		
		// Function to get a random safe position and remove it from the array
		const getRandomPosition = () => {
			if (safePositions.length === 0) return {x: 5, y: 2}; // Default fallback
			const index = Math.floor(Math.random() * safePositions.length);
			const position = safePositions[index];
			safePositions.splice(index, 1);
			return position;
		};
		
		// Create normal enemies
		for (let i = 0; i < normalCount; i++) {
			const pos = getRandomPosition();
			const enemy = new Game.Ennemie(pos.x * this.tile_set.tile_size, pos.y * this.tile_set.tile_size);
			
			// Scale enemy health with level and wave (reduced scaling)
			enemy.monster_health = Math.max(2, Math.floor(1 + this.currentLevel * 0.3 + waveNumber * 0.3));
			enemy.max_health = enemy.monster_health;
			
			waveEnemies.normal.push(enemy);
		}
		
		// Create jumpers
		for (let i = 0; i < jumpCount; i++) {
			const pos = getRandomPosition();
			const enemy = new Game.EnnemieSauteur(pos.x * this.tile_set.tile_size, pos.y * this.tile_set.tile_size);
			
			// Scale enemy health with level and wave (reduced scaling)
			enemy.monster_health = Math.max(2, Math.floor(1 + this.currentLevel * 0.3 + waveNumber * 0.3));
			enemy.max_health = enemy.monster_health;
			
			waveEnemies.jumper.push(enemy);
		}
		
		// Create contact jumpers
		for (let i = 0; i < contactCount; i++) {
			const pos = getRandomPosition();
			const enemy = new Game.EnnemieJumpContact(pos.x * this.tile_set.tile_size, pos.y * this.tile_set.tile_size);
			
			// Scale enemy health with level and wave (reduced scaling)
			enemy.monster_health = Math.max(2, Math.floor(1 + this.currentLevel * 0.3 + waveNumber * 0.3));
			enemy.max_health = enemy.monster_health;
			
			waveEnemies.contact.push(enemy);
		}
		
		// Create flying enemies
		for (let i = 0; i < flyCount; i++) {
			const pos = getRandomPosition();
			const enemy = new Game.EnnemieVolant(pos.x * this.tile_set.tile_size, pos.y * this.tile_set.tile_size);
			
			// Always set ghost health to 1 (one-hit kill)
			enemy.ghost_health = 1;
			enemy.monster_health = 1;
			enemy.max_health = 1;
			
			waveEnemies.flying.push(enemy);
		}
		
		// For final wave on level 4, add a boss
		if (waveNumber === this.maxWaves && this.currentLevel === 4 && this.zone_id === "04") {
			const pos = getRandomPosition();
			const boss = new Game.EnnemieVolant(pos.x * this.tile_set.tile_size, pos.y * this.tile_set.tile_size);
			
			// Make boss bigger and stronger
			boss.width *= 1.5;
			boss.height *= 1.5;
			boss.ghost_health = 15 + waveNumber * 2;
			boss.monster_health = boss.ghost_health;
			boss.max_health = boss.ghost_health;
			boss.isBoss = true;
			
			// Make boss red-tinted to indicate danger
			boss.color = "rgba(255, 0, 0, 0.7)"; // Add red tint
			boss.damage = 20; // Store damage amount for reference
			
			// Log boss creation
			console.log("Created level 4 boss ghost that deals 20 damage!");
			
			waveEnemies.flying.push(boss);
		}
		
		// Add this wave to the waves array
		this.waveEnemies.push(waveEnemies);
	},
	
	// Spawn a wave of enemies
	spawnWave: function(waveNumber) {
		if (waveNumber > this.waveEnemies.length) {
			console.error(`Wave ${waveNumber} does not exist!`);
			return;
		}
		
		const wave = this.waveEnemies[waveNumber - 1];
		
		// Add all enemies from the wave to the game
		wave.normal.forEach(enemy => this.monster_normale.push(enemy));
		wave.jumper.forEach(enemy => this.monster_jumper.push(enemy));
		wave.contact.forEach(enemy => this.monster_contactjump.push(enemy));
		wave.flying.forEach(enemy => this.monster_fly.push(enemy));
		
		// Update counters
		this.currentWave = waveNumber;
		this.nextWaveReady = false;
		this.waveCompleted = false;
		this.waveStartTime = Date.now();
		
		// Show wave message
		if (waveNumber > 1 && typeof showWaveMessage === 'function') {
			showWaveMessage(waveNumber, this.maxWaves);
		} else {
			console.log(`Wave ${waveNumber} of ${this.maxWaves} started`);
		}
	},
	
	// Check if current wave is completed
	checkWaveCompletion: function() {
		// Skip for tutorial
		if (this.isTutorial || this.zone_id === "00") return false;
		
		// Make sure some time has passed since wave started (to prevent instant completion)
		if (Date.now() - this.waveStartTime < 3000) return false;
		
		// Check if all enemies from the current wave are defeated
		if (this.monster_normale.length + this.monster_jumper.length + 
			this.monster_contactjump.length + this.monster_fly.length === 0) {
			
			if (!this.waveCompleted) {
				console.log(`Wave ${this.currentWave} completed!`);
				this.waveCompleted = true;
				
				// Prepare for next wave or level completion
				if (this.currentWave < this.maxWaves) {
					this.nextWaveReady = true;
					
					// Show wave complete message
					if (typeof showWaveComplete === 'function') {
						showWaveComplete(this.currentWave, this.maxWaves);
					}
					
					// Set a timeout to spawn the next wave automatically
					setTimeout(() => {
						if (this.nextWaveReady) {
							this.spawnWave(this.currentWave + 1);
						}
					}, 5000);
					
					return false; // Level not complete yet
				} else {
					// All waves completed - level is done!
					this.levelCompleted = true;
					return true;
				}
			}
		}
		
		return false;
	},

	setup:function(zone) {
		this.heal_health = new Array();
		this.monster_normale = new Array();
		this.monster_jumper = new Array();
		this.monster_contactjump = new Array();
		this.monster_fly = new Array();
		this.torch = new Array();
		this.doors = new Array();
		this.collision_map = zone.collision_map;
		this.graphical_map = zone.graphical_map;
		this.columns = zone.columns;
		this.rows = zone.rows;
		this.zone_id = zone.id;
		
		// Hide level complete message if it exists
		const levelCompleteMsg = document.getElementById('levelCompleteMsg');
		if (levelCompleteMsg) {
			levelCompleteMsg.style.display = 'none';
		}
		
		// Reset level completion status when entering a new zone
		this.levelCompleted = false;
		this.waitingForNextLevel = false;
		this.nextLevelZoneId = null;
		
		// Reset tutorial variables when entering a new zone
		this.playerHasMoved = false;
		this.tutorialCompleted = false;
		
		// Reset wave system for the new level
		this.waveEnemies = [];
		this.currentWave = 1;
		this.waveCompleted = false;
		this.nextWaveReady = false;
		
		// Set current level based on zone
		if (zone.id === "00") {
			this.isTutorial = true;
			this.currentLevel = 0;
			this.maxWaves = 1;
			window.levelDisplay = "tutorial";
			// Show tutorial controls
			if (typeof showTutorialControls === 'function') {
				showTutorialControls();
			}
		} else if (zone.id === "01") {
			this.isTutorial = false;
			this.currentLevel = 1;
			this.maxWaves = 2; // 2 waves on level 1
			window.levelDisplay = "01";
			// Show level 1 message
			if (typeof showLevelMessage === 'function') {
				showLevelMessage(1);
			}
		} else if (zone.id === "02") {
			this.currentLevel = 2;
			this.maxWaves = 3; // 3 waves on level 2
			window.levelDisplay = "02";
			// Show level 2 message
			if (typeof showLevelMessage === 'function') {
				showLevelMessage(2);
			}
		} else if (zone.id === "03") {
			this.currentLevel = 3;
			this.maxWaves = 3; // 3 waves on level 3
			window.levelDisplay = "03";
			// Show level 3 message
			if (typeof showLevelMessage === 'function') {
				showLevelMessage(3);
			}
		} else if (zone.id === "04") {
			this.currentLevel = 4;
			this.maxWaves = 4; // 4 waves on level 4
			window.levelDisplay = "04";
			// Show level 4 message
			if (typeof showLevelMessage === 'function') {
				showLevelMessage(4);
			}
		}
		
		// Apply visual styles based on level
		this.applyLevelVisuals();
		
		// Load predefined enemies from the zone data
		if (typeof Game.zones !== 'undefined' && Game.zones && Game.zones[this.zone_id]) {
			let zone = Game.zones[this.zone_id];
			
			/* Generate items heal_health */
			if (zone.heal_health) {
				for (let index = zone.heal_health.length - 1; index > -1; -- index) {
					let heal_health = zone.heal_health[index];
					this.heal_health[index] = new Game.HealHealth(heal_health[0] * this.tile_set.tile_size + 5, heal_health[1] * this.tile_set.tile_size - 2);
				}
			}
			
			/* Generate new torchs. */
			if (zone.torch) {
				for (let index = zone.torch.length - 1; index > -1; -- index) {
					let torch = zone.torch[index];
					this.torch[index] = new Game.Torch(torch[0] * this.tile_set.tile_size, torch[1] * this.tile_set.tile_size + 12);
				}
			}
			
			/* Generate new doors. */
			if (zone.doors) {
				for (let index = zone.doors.length - 1; index > -1; -- index) {
					let door = zone.doors[index];
					this.doors[index] = new Game.Door(door);
				}
			}
		}
		
		// Create all waves for this level
		for (let i = 1; i <= this.maxWaves; i++) {
			this.createWave(i);
		}
		
		// Spawn the first wave
		this.spawnWave(1);
		
		if (this.door) {
			if (this.door.destination_x != -1) {
				this.player.setCenterX(this.door.destination_x);
				this.player.setOldCenterX(this.door.destination_x);
			}
			if (this.door.destination_y != -1) {
				this.player.setCenterY(this.door.destination_y);
				this.player.setOldCenterY(this.door.destination_y);
			}
			this.door = undefined;
		}
		
		// Total enemies in the level is across all waves
		this.totalEnemies = 0;
		this.waveEnemies.forEach(wave => {
			this.totalEnemies += wave.normal.length + wave.jumper.length + 
								 wave.contact.length + wave.flying.length;
		});
		
		this.enemiesDefeated = 0;
	},

	update:function() {
		// Don't update if game is paused
		if (window.gamePaused) return;
		
		// Don't update if game is completed
		if (this.gameCompleted) return;
		
		// Don't update if game is over (player died)
		if (this.gameOver) return;
		
		// First check if player is colliding with any doors (check this first)
		for(let index = this.doors.length - 1; index > -1; -- index) {
			let door = this.doors[index];
			if (door.collideObjectCenter(this.player)) {
				this.door = door;
				// Break out early if door detected
				return;
			};
		}

		// EDGE DETECTION - Only create a door if player is VERY close to the edge
		// This should prevent accidental transitions
		const edgeThreshold = 5; // Smaller threshold (pixels from edge)
		const playerXPosition = this.player.x + this.player.width;
		const screenRightEdge = this.width - edgeThreshold;
		
		if (playerXPosition >= screenRightEdge) {
			console.log(`Edge detected: Player at ${playerXPosition}, edge at ${screenRightEdge}`);
			
			let nextZoneId = null;
			
			// Determine the next zone based on current zone ID
			if (this.zone_id === "00") nextZoneId = "01";
			else if (this.zone_id === "01") nextZoneId = "02";
			else if (this.zone_id === "02") nextZoneId = "03";
			else if (this.zone_id === "03") nextZoneId = "04";
			else if (this.zone_id === "04") {
				// Final level - game completed
				this.gameCompleted = true;
				if (typeof showGameComplete === 'function') {
					showGameComplete();
				}
				return;
			}
			
			// Only proceed if we have a valid next zone and player really wants to go here
			// Make sure we're close enough to the edge and player is moving right
			if (nextZoneId && this.player.velocity_x > 0) {
				console.log("Creating door to next zone: " + nextZoneId);
				
				// Create a door with destination to the next zone
				this.door = new Game.Door({
					destination_zone: nextZoneId,
					destination_x: 50,
					destination_y: this.player.y
				});
				return;
			}
		}
		
		// Calculate damage based on level - enemies do more damage in higher levels
		const levelDamage = this.currentLevel; // Level 1 = 1 damage, Level 2 = 2 damage, etc.
		
		// Update player animation
		this.player.updateAnimation();
		
		// Check if current wave is completed
		if (this.checkWaveCompletion()) {
			// All waves are completed - show level completion
			// Only do this if levelCompleted was just set to true
			if (this.levelCompleted) {
				// Special handling for level 4 (game completed)
				if (this.currentLevel === 4 || this.zone_id === "04") {
					// Ensure all waves are completed before game completion
					if (this.currentWave >= this.maxWaves) {
						this.gameCompleted = true;
						
						// Show game complete message
						if (typeof showGameComplete === 'function') {
							showGameComplete();
						} else {
							// Fallback if function not available
							console.log("Game completed! But showGameComplete function not found.");
							
							// Create simple completion message if function is missing
							let completionMsg = document.createElement('div');
							completionMsg.innerHTML = '<h2 style="color: #ff0000; text-align: center;">CONGRATULATIONS!</h2><p style="text-align: center;">You have completed the game!</p>';
							completionMsg.style.position = 'fixed';
							completionMsg.style.top = '50%';
							completionMsg.style.left = '50%';
							completionMsg.style.transform = 'translate(-50%, -50%)';
							completionMsg.style.backgroundColor = 'rgba(0,0,0,0.8)';
							completionMsg.style.padding = '20px';
							completionMsg.style.borderRadius = '10px';
							completionMsg.style.color = 'white';
							completionMsg.style.zIndex = '9999';
							document.body.appendChild(completionMsg);
						}
					}
				} else {
					// Level completed - show message but don't automatically transition
					// Determine the next zone ID based on the current one
					let nextZoneId;
					if (this.zone_id === "00") {
						nextZoneId = "01";
					} else if (this.zone_id === "01") {
						nextZoneId = "02";
					} else if (this.zone_id === "02") {
						nextZoneId = "03";
					} else if (this.zone_id === "03") {
						nextZoneId = "04";
					}
					
					// Show level complete message
					let nextLevel = this.currentLevel + 1;
					if (typeof showLevelComplete === 'function') {
						showLevelComplete(nextLevel);
					}
					
					// Set waiting for next level flag
					this.waitingForNextLevel = true;
					this.nextLevelZoneId = nextZoneId;
					
					// Change music to victory music if available
					if (typeof playMusic === 'function' && typeof victoryMusic !== 'undefined') {
						playMusic(victoryMusic);
					}
				}
			}
		}
		
		// Check if player wants to proceed to next level after completion
		if (this.waitingForNextLevel && this.player.velocity_x > 0) {
			// Player is moving right after level completion - proceed to next level
			const edgeThreshold = 5; // Smaller threshold (pixels from edge)
			const playerXPosition = this.player.x + this.player.width;
			const screenRightEdge = this.width - edgeThreshold;
			
			// Only create the door when player is near the edge
			if (playerXPosition >= screenRightEdge && this.nextLevelZoneId) {
				console.log("Player moving right after level completion - creating door to " + this.nextLevelZoneId);
				
				// Create a door with destination to the next zone
				this.door = new Game.Door({
					destination_zone: this.nextLevelZoneId,
					destination_x: 50,
					destination_y: this.player.y
				});
				
				// Reset the waiting flag
				this.waitingForNextLevel = false;
				this.nextLevelZoneId = null;
				return;
			}
		}
		
		// Tutorial control display logic
		if (this.isTutorial && !this.tutorialCompleted) {
			// Check if player has moved for the first time
			if (!this.playerHasMoved && 
				(this.player.velocity_x !== 0 || 
				 (this.player.jumping && this.player.jumped) || 
				 this.player.attacking)) {
				// Only dismiss tutorial if player is actively moving with direction keys or attacking
				if (!this.tutorialCompleted) {
					this.playerHasMoved = true;
					this.tutorialCompleted = true;
					// Hide tutorial controls when player uses arrow keys or spacebar
					if (typeof hideTutorialControls === 'function') {
						hideTutorialControls();
					}
				}
			}
		}
		
		this.player.updatePosition(this.gravity, this.friction);
		this.collideObject(this.player);

		for (let index = this.heal_health.length - 1; index > -1; -- index) {
			let heal_health = this.heal_health[index];
			heal_health.updatePosition();
			heal_health.animate();
			if (heal_health.collideObject(this.player)) {
				this.heal_health.splice(this.heal_health.indexOf(heal_health), 1);
				this.health += 1;
			}
		}

		for (let index = this.torch.length - 1; index > -1; -- index) {
			let torch = this.torch[index];
			torch.animate();
		}

		for (let index = this.monster_normale.length - 1; index > -1; -- index) {
			let monster_normale = this.monster_normale[index];
			this.collideObject(monster_normale);
			monster_normale.animate();
			monster_normale.updatePosition(this.gravity, this.friction, this.player, this.health);
			if (monster_normale.collideObject(this.player)) {
				if (this.player.attacking == true && this.player.direction_x != monster_normale.direction_x)
				{
					// Play hit sound when enemy is hit
					if (typeof hitSound !== 'undefined' && typeof hitSound.play === 'function') {
						// Clone and play sound to allow overlapping
						hitSound.cloneNode(true).play();
					}
					
					// Reduce enemy health - player does more damage with level
					monster_normale.monster_health -= Math.max(2, Math.floor(this.currentLevel * 1.5));
					
					// Only remove enemy when health reaches 0
					if (monster_normale.monster_health <= 0) {
						this.monster_normale.splice(this.monster_normale.indexOf(monster_normale), 1);
						this.enemiesDefeated++;
						if (Math.random() < 0.2) {
							this.heal_health.push(new Game.HealHealth(monster_normale.x, monster_normale.y));
						}
					}
				} else if (this.cooldown == 0) {
					this.health -= levelDamage;
					this.cooldown = 50;
				}
			}
		}

		for (let index = this.monster_contactjump.length - 1; index > -1; -- index) {
			let monster_contactjump = this.monster_contactjump[index];
			this.collideObject(monster_contactjump);
			monster_contactjump.animate();
			monster_contactjump.updatePosition(this.gravity, this.friction, this.player);
			if (monster_contactjump.collideObject(this.player)) {
				if (this.player.attacking == true && this.player.direction_x != monster_contactjump.direction_x)
				{
					// Play hit sound when enemy is hit
					if (typeof hitSound !== 'undefined' && typeof hitSound.play === 'function') {
						// Clone and play sound to allow overlapping
						hitSound.cloneNode(true).play();
					}
					
					// Reduce enemy health - player does more damage with level
					monster_contactjump.monster_health -= Math.max(2, Math.floor(this.currentLevel * 1.5));
					
					// Only remove enemy when health reaches 0
					if (monster_contactjump.monster_health <= 0) {
						this.monster_contactjump.splice(this.monster_contactjump.indexOf(monster_contactjump), 1);
						this.enemiesDefeated++;
						if (Math.random() < 0.5) {
							this.heal_health.push(new Game.HealHealth(monster_contactjump.x, monster_contactjump.y));
						}
					}
				} else if (this.cooldown == 0) {
					this.health -= levelDamage;
					this.cooldown = 50;
				}
			}
		}

		for (let index = this.monster_fly.length - 1; index > -1; -- index) {
			let monster_fly = this.monster_fly[index];
			this.collideObject(monster_fly);
			monster_fly.animate();
			monster_fly.updatePosition(this.gravity, this.friction, this.player);
			if (monster_fly.collideObject(this.player)) {
				monster_fly.attack = true;
				if (this.player.attacking == true && this.player.direction_x != monster_fly.direction_x)
				{
					// For ghosts, don't use cooldown - always allow hits
					// Play hit sound when enemy is hit
					if (typeof hitSound !== 'undefined' && typeof hitSound.play === 'function') {
						// Clone and play sound to allow overlapping
						hitSound.cloneNode(true).play();
					}
					
					// Increased damage against ghosts - instant kill
					monster_fly.ghost_health = 0;
					monster_fly.monster_health = 0;
					
					this.cooldown = 30; // Reduced cooldown after hitting a ghost
				} else if (this.cooldown == 0) {
					// Check if this is a boss ghost (on final wave of level 4)
					if (monster_fly.isBoss && this.currentWave === this.maxWaves && this.currentLevel === 4) {
						// Boss ghosts deal 20 damage
						this.health -= 20;
					} else {
						// Normal enemies deal level-based damage
						this.health -= levelDamage;
					}
					this.cooldown = 50;
				}
			}
			if (monster_fly.ghost_health <= 0) {
				this.monster_fly.splice(this.monster_fly.indexOf(monster_fly), 1);
				this.enemiesDefeated++;
				// Increased drop rate from 30% to 75%
				if (Math.random() < 0.75) {
					this.heal_health.push(new Game.HealHealth(monster_fly.x, monster_fly.y));
				}
			}
		}

		for (let index = this.monster_jumper.length - 1; index > -1; -- index) {
			let monster_jumper = this.monster_jumper[index];
			this.collideObject(monster_jumper);
			monster_jumper.animate();
			monster_jumper.updatePosition(this.gravity, this.friction, this.player);
			if (monster_jumper.collideObject(this.player)) {
				if (this.player.attacking == true && this.player.direction_x != monster_jumper.direction_x)
				{
					// Play hit sound when enemy is hit
					if (typeof hitSound !== 'undefined' && typeof hitSound.play === 'function') {
						// Clone and play sound to allow overlapping
						hitSound.cloneNode(true).play();
					}
					
					// Reduce enemy health - player does more damage with level
					monster_jumper.monster_health -= Math.max(2, Math.floor(this.currentLevel * 1.5));
					
					// Only remove enemy when health reaches 0
					if (monster_jumper.monster_health <= 0) {
						this.monster_jumper.splice(this.monster_jumper.indexOf(monster_jumper), 1);
						this.enemiesDefeated++;
						if (Math.random() < 0.4) {
							this.heal_health.push(new Game.HealHealth(monster_jumper.x, monster_jumper.y));
						}
					}
				} else if (this.cooldown == 0) {
					this.health -= levelDamage;
					this.cooldown = 50;
				}
			}
		}

		// Cooldown counter
		if (this.cooldown > 0) this.cooldown--;
		
		// Player died
		if (this.health <= 0) {
			this.health = 0;
			// Game over logic
			if (!this.gameOver) {
				this.gameOver = true;
				showGameOver();
			}
		}
	},

	takeDamage:function(amount) {
		if (!this.damageCooldown) {
			this.health -= amount;
			hitSound.play();
			this.damageCooldown = true;
			setTimeout(() => {
				this.damageCooldown = false;
			}, 1000);
		}
	}
};
