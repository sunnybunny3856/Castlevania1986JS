class Setup {
	constructor() {
		const j = './js/';
		this.jg = j + 'game/';
		this.parts = {
			"00": [
				this.jg + "game_core.js",
				this.jg + "controller.js",
				this.jg + "display.js",
				this.jg + "engine.js",
				this.jg + "game_entities.js",
				this.jg + "game_world.js",
				this.jg + "game_tileset.js",
				this.jg + "stats.js",
				this.jg + "main.js",
			]
		};
		this.part = String(window.location).split("?")[1];
		if (!this.parts.hasOwnProperty(this.part)) { this.part = "00"; }
		
		// Add auto completion for zone 04
		this.setupZone04Completion();
	}

	loadScripts() {
		const scriptsToLoad = [
			...this.parts[this.part],
			"./js/effects/transition.js",
			"./js/sound/sound.js",
			"./js/sound/music.js",
			"./js/menu/menu_pause.js",
			"./js/game/pause_button.js",
		];

		let scriptsLoaded = 0;
		let scriptsFailed = false;

		const loadScriptSequentially = (index) => {
			if (index >= scriptsToLoad.length) {
				if (!scriptsFailed) {
					this.fadeInEffect();
					this.defineFadeInKeyframes();
					console.log("Loaded part " + this.part + " of the game.");
				}
				return;
			}

			const src = scriptsToLoad[index];
			let script = document.createElement("script");
			script.type = "text/javascript";
			script.src = src;
			script.onload = () => {
				scriptsLoaded++;
				loadScriptSequentially(index + 1);
			};
			script.onerror = () => {
				scriptsFailed = true;
				console.error(`Failed to load script: ${src}`);
				alert("Failed to load some resources. The page will reload.");
				window.location.reload();
			};
			document.head.appendChild(script);
		};

		loadScriptSequentially(0);
	};

	fadeInEffect() {
		var fadeInDiv = document.createElement('div');
		fadeInDiv.className = 'fade-in';
		Object.assign(fadeInDiv.style, {
			background: 'rgb(0, 0, 0, 1)', zIndex: 9,
			position: 'fixed', top: '0', left: '0', width: '100%', height: '100%',
			animation: 'fadeIn 12s forwards',
		});
		document.body.appendChild(fadeInDiv);

		fadeInDiv.addEventListener('animationend', () => {
			fadeInDiv.remove();
			document.dispatchEvent(new CustomEvent('fadeInEnded'));
		});
	};

	defineFadeInKeyframes() {
		var styleSheet = document.createElement("style");
		styleSheet.type = "text/css";
		styleSheet.innerText = `@keyframes fadeIn { 0% {background: rgb(0, 0, 0, 1);} 100% {background: rgb(0, 0, 0, 0);} }`;
		document.head.appendChild(styleSheet);
	};

	// Setup a direct solution for zone 04 completion
	setupZone04Completion() {
		// Create and add a global listener for zone changes
		window.addEventListener('DOMContentLoaded', () => {
			// Check every second if we're in zone 04 AND all enemies have been defeated
			setInterval(() => {
				// Only run if game object exists
				if (window.game && window.game.world) {
					// If player is in zone 04
					const world = window.game.world;
					if (world.zone_id === "04") {
						// Safety check to prevent enemies from falling through floor
						this.keepEnemiesOnGround(world);
						
						// Count remaining enemies
						const remainingEnemies = 
							world.monster_normale.length + 
							world.monster_fly.length + 
							world.monster_jumper.length + 
							world.monster_contactjump.length;
						
						// Check if all enemies are defeated (zero remaining) AND all waves are completed
						// Ensure we're on the final wave (currentWave must equal maxWaves)
						if (remainingEnemies === 0 && world.totalEnemies > 0 && 
							world.currentWave >= world.maxWaves) {
							console.log("ALL ENEMIES DEFEATED IN ZONE 04 AND ALL WAVES COMPLETED!");
							// Create completion screen
							this.showZone04Completion();
						}
					}
				}
			}, 500); // Check more frequently (every 500ms)
		});
	}
	
	// Add a helper function to keep enemies on ground in zone 04
	keepEnemiesOnGround(world) {
		// For non-flying enemies, make sure Y is good
		const fixEnemyArray = (array) => {
			for (let i = 0; i < array.length; i++) {
				// If enemy is too low (falling through floor), reset position
				if (array[i].y > 220) {
					// Reset to a good Y position
					array[i].y = 180;
					// Stop any downward velocity
					array[i].velocity_y = 0;
				}
			}
		};
		
		// Apply to all ground enemy types
		fixEnemyArray(world.monster_normale);
		fixEnemyArray(world.monster_jumper);
		fixEnemyArray(world.monster_contactjump);
	}
	
	showZone04Completion() {
		// Skip if already completed
		if (document.getElementById('zone04CompletionOverlay')) {
			return;
		}
		
		console.log("GAME COMPLETED! Triggering original completion screen");
		
		// Set game as completed in the world
		if (window.game && window.game.world) {
			window.game.world.gameCompleted = true;
			window.game.world.levelCompleted = true;
		}
		
		// Call the original game completion function instead of creating our own overlay
		if (typeof showGameComplete === 'function') {
			showGameComplete();
		}
	}
};

const levelSetup = new Setup();
levelSetup.loadScripts();
