window.addEventListener("load", function(event) {
	"use strict";

	const ZONE_PREFIX = "js/game/zone";
	const ZONE_SUFFIX = ".json";

	class AssetsManager {
		constructor() {
			this.tile_set_image = undefined;
			this.player_image = undefined;
			this.heal_health_image = undefined;
			this.torch_image = undefined;
			this.fire_skull_image = undefined;
			this.nightmare_image = undefined;
			this.dark_skull_image = undefined;
			this.ghost_image = undefined;
			this.imagesLoaded = 0;
			this.totalImages = 8;
		};

		requestJSON(url, callback) {
			// Check if the URL is for a zone file
			if (url.startsWith(ZONE_PREFIX) && url.endsWith(ZONE_SUFFIX)) {
				// Extract the zone ID from the URL
				const zoneId = url.substring(ZONE_PREFIX.length, url.length - ZONE_SUFFIX.length);
				// Use the zoneData object directly instead of fetching
				if (typeof getZoneData === 'function') {
					getZoneData(zoneId, callback);
				} else if (window.zoneData && window.zoneData[zoneId]) {
					// Fallback if getZoneData function is not available
					setTimeout(() => {
						callback(window.zoneData[zoneId]);
					}, 0);
				} else {
					console.error(`Zone data for zone ${zoneId} not found. Trying to fetch from server.`);
					// Fallback to fetch for backward compatibility
					fetch(url).then(response => response.json()).then(data => callback(data)).catch(error => console.error("Failed to load JSON:", error));
				}
			} else {
				// For other JSON files, use the original fetch method
				fetch(url).then(response => response.json()).then(data => callback(data)).catch(error => console.error("Failed to load JSON:", error));
			}
		};

		requestImage(url, callback) {
			let image = new Image();
			image.onload = () => {
				callback(image);
				this.imagesLoaded++;
				if (this.imagesLoaded === this.totalImages) {
					resize();
					engine.start();
				}
			};
			image.src = url;
		};
	};

	var keyDownUp = function(event) {
		controller.keyDownUp(event.type, event.keyCode);
	};

	var resize = function(event) {
		display.resize(
			document.documentElement.clientWidth - 16, 
			document.documentElement.clientHeight - 16, 
			game.world.height / game.world.width
		);
		display.render();
	};

	var render = function() {
		var frame = undefined;

		display.drawMap(
			assets_manager.tile_set_image,
			game.world.tile_set.columns,
			game.world.graphical_map,
			game.world.columns,
			game.world.tile_set.tile_size
		);

		for (let index = game.world.heal_health.length - 1; index > -1; -- index) {
			let heal_health = game.world.heal_health[index];
			frame = game.world.tile_set.frames[heal_health.frame_value];

			display.drawObject(
				assets_manager.heal_health_image,
				frame.x, frame.y,
				heal_health.x + Math.floor(heal_health.width * 0.5 - frame.width * 0.5) + frame.offset_x,
				heal_health.y + frame.offset_y, 
				frame.width, frame.height
			);
		}
		p.textContent = "HEALTH: " + game.world.health;

		frame = game.world.tile_set.frames[game.world.player.frame_value];

		display.drawObject(
			assets_manager.player_image,
			frame.x, frame.y,
			game.world.player.x + Math.floor(game.world.player.width * 0.5 - frame.width * 0.5) + frame.offset_x,
			game.world.player.y + frame.offset_y, 
			frame.width, frame.height
		);

		for (let index = game.world.torch.length - 1; index > -1; -- index) {
			let torch = game.world.torch[index];
			frame = game.world.tile_set.frames[torch.frame_value];

			display.drawObject(
				assets_manager.torch_image,
				frame.x, frame.y,
				torch.x + frame.offset_x,
				torch.y + frame.offset_y, 
				frame.width, frame.height
			);
		}

		for (let index = game.world.monster_normale.length - 1; index > -1; -- index) {
			let monster_normale = game.world.monster_normale[index];
			frame = game.world.tile_set.frames[monster_normale.frame_value];
			display.drawObject(
				assets_manager.nightmare_image,
				frame.x, frame.y,
				monster_normale.x + Math.floor(monster_normale.width * 0.5 - frame.width * 0.5) + frame.offset_x,
				monster_normale.y + frame.offset_y, 
				frame.width, frame.height
			);
			// Render health bar
			monster_normale.renderHealthBar(display);
		}

		for (let index = game.world.monster_contactjump.length - 1; index > -1; -- index) {
			let monster_contactjump = game.world.monster_contactjump[index];
			frame = game.world.tile_set.frames[monster_contactjump.frame_value];
			display.drawObject(
				assets_manager.dark_skull_image,
				frame.x, frame.y,
				monster_contactjump.x + Math.floor(monster_contactjump.width * 0.5 - frame.width * 0.5) + frame.offset_x,
				monster_contactjump.y + frame.offset_y, 
				frame.width, frame.height
			);
			// Render health bar
			monster_contactjump.renderHealthBar(display);
		}

		for (let index = game.world.monster_fly.length - 1; index > -1; -- index) {
			let monster_fly = game.world.monster_fly[index];
			frame = game.world.tile_set.frames[monster_fly.frame_value];
			display.drawObject(
				assets_manager.ghost_image,
				frame.x, frame.y,
				monster_fly.x + Math.floor(monster_fly.width * 0.5 - frame.width * 0.5) + frame.offset_x,
				monster_fly.y + frame.offset_y, 
				frame.width, frame.height
			);
			// Render health bar
			monster_fly.renderHealthBar(display);
		}

		for (let index = game.world.monster_jumper.length - 1; index > -1; -- index) {
			let monster_jumper = game.world.monster_jumper[index];
			frame = game.world.tile_set.frames[monster_jumper.frame_value];
			display.drawObject(
				assets_manager.fire_skull_image,
				frame.x, frame.y,
				monster_jumper.x + Math.floor(monster_jumper.width * 0.5 - frame.width * 0.5) + frame.offset_x,
				monster_jumper.y + frame.offset_y, 
				frame.width, frame.height
			);
			// Render health bar
			monster_jumper.renderHealthBar(display);
		}

		display.render();
	};

	var update = function() {
		if (controller.left.active) { game.world.player.moveLeft(); }
		if (controller.right.active) { game.world.player.moveRight(); }
		if (controller.squat.active) { game.world.player.squat(); }
		if (controller.attack.active) { game.world.player.attack(); }
		if (controller.up.active) { game.world.player.jump(); controller.up.active = false; }
		if (controller.inventory.active) { controller.inventory.active = false; }
		if (controller.escape.active) { controller.escape.active = false; }
		if (controller.pause.active) { 
			// Use the global togglePause function if available
			if (typeof window.togglePause === 'function') {
				window.togglePause();
			} else if (typeof pauseGame === 'function') {
				pauseGame();
			}
			controller.pause.active = false; 
		}
		game.update();
		if (game.world.door) {
			engine.stop();
			console.log(`Transitioning to zone ${game.world.door.destination_zone} at position (${game.world.door.destination_x}, ${game.world.door.destination_y})`);
			assets_manager.requestJSON(ZONE_PREFIX + game.world.door.destination_zone + ZONE_SUFFIX, (zone) => {
				if (zone) {
					game.world.setup(zone);
					engine.start();
					console.log(`Successfully loaded zone ${game.world.door.destination_zone}`);
				} else {
					console.error(`Failed to load zone ${game.world.door.destination_zone}`);
				}
			});
			return;
		}
	};

	var assets_manager = new AssetsManager();
	var controller = new Controller();
	var display = new Display(document.querySelector("canvas"));
	var game = new Game();
	var engine = new Engine(1000 / 40, render, update);
	
	// Set global game reference for mini-map access
	window.game = game;

	var p = document.createElement("p");
	p.setAttribute("style", "color: red; font-size:28px; position: fixed;");
	p.textContent = "HEALTH: 0";
	document.body.appendChild(p);

	display.buffer.canvas.height = game.world.height;
	display.buffer.canvas.width = game.world.width;
	display.buffer.imageSmoothingEnabled = false;

	playMusic(gameLvl1Music);

	assets_manager.requestJSON(ZONE_PREFIX + game.world.zone_id + ZONE_SUFFIX, (zone) => {
		game.world.setup(zone);

		assets_manager.requestImage("assets/Tiles/tiles_spritesheet.png", (image) => { assets_manager.tile_set_image = image; });
		assets_manager.requestImage("assets/Characters/Alucard(Hero)/alucard.png", (image) => { assets_manager.player_image = image; });
		assets_manager.requestImage("assets/UI/heart_life.png", (image) => { assets_manager.heal_health_image = image; });
		assets_manager.requestImage("assets/Decorations/Animated Decorations/torch_big/torch_big_bg.png", (image) => { assets_manager.torch_image = image; });
		assets_manager.requestImage("assets/Characters/Skull/fire_skull.png", (image) => { assets_manager.fire_skull_image = image; });
		assets_manager.requestImage("assets/Characters/Skull/dark_skull.png", (image) => { assets_manager.dark_skull_image = image; });
		assets_manager.requestImage("assets/Characters/Nightmare/nightmare.png", (image) => { assets_manager.nightmare_image = image; });
		assets_manager.requestImage("assets/Characters/Ghost/ghost_sheet.png", (image) => { assets_manager.ghost_image = image; });
	});
	window.addEventListener("keydown", keyDownUp);
	window.addEventListener("keyup", keyDownUp);
	window.addEventListener("resize", resize);
});

// Create a level completion message
function showLevelComplete(nextLevel) {
	let levelCompleteMsg = document.getElementById('levelCompleteMsg');
	if (!levelCompleteMsg) {
		levelCompleteMsg = document.createElement('div');
		levelCompleteMsg.id = 'levelCompleteMsg';
		Object.assign(levelCompleteMsg.style, {
			position: 'fixed',
			top: '30%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			backgroundColor: 'rgba(0, 0, 0, 0.8)',
			color: 'white',
			padding: '20px 30px',
			fontSize: '32px',
			fontWeight: 'bold',
			textAlign: 'center',
			zIndex: 1000,
			border: '3px solid gold',
			borderRadius: '10px',
			display: 'none'
		});
		document.body.appendChild(levelCompleteMsg);
	}
	
	let levelName = nextLevel || (game.world.currentLevel + 1);
	if (levelName > 4) levelName = 1; // Loop back to level 1
	
	levelCompleteMsg.innerHTML = 'LEVEL ' + game.world.currentLevel + ' COMPLETE<br><span style="font-size: 18px; color: gold;">Move right to continue to Level ' + levelName + '</span>';
	levelCompleteMsg.style.display = 'block';
	
	// Don't auto-hide the message - it will stay until player moves to next level
	// The message will be hidden when the next level starts by the setup function
}

// Show level message
function showLevelMessage(levelNum) {
	// Check if the level complete message is showing - don't show level message in that case
	const levelCompleteMsg = document.getElementById('levelCompleteMsg');
	if (levelCompleteMsg && levelCompleteMsg.style.display === 'block') {
		return; // Skip showing the level message if level complete is showing
	}

	let levelMsg = document.getElementById('levelMsg');
	if (!levelMsg) {
		levelMsg = document.createElement('div');
		levelMsg.id = 'levelMsg';
		Object.assign(levelMsg.style, {
			position: 'fixed',
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			backgroundColor: 'rgba(0, 0, 0, 0.8)',
			color: 'white',
			padding: '20px 30px',
			fontSize: '32px',
			fontWeight: 'bold',
			textAlign: 'center',
			zIndex: 1000,
			border: '3px solid gold',
			borderRadius: '10px',
			display: 'none'
		});
		document.body.appendChild(levelMsg);
	}
	
	// Add different messages based on the level
	let levelText = '';
	switch(levelNum) {
		case 1:
			levelText = 'LEVEL 1<br><span style="font-size: 18px; color: gold;">The Beginning</span>';
			break;
		case 2:
			levelText = 'LEVEL 2<br><span style="font-size: 18px; color: gold;">More Challenges</span>';
			break;
		case 3:
			levelText = 'LEVEL 3<br><span style="font-size: 18px; color: gold;">Growing Darkness</span>';
			break;
		case 4:
			levelText = 'LEVEL 4<br><span style="font-size: 18px; color: gold;">The Final Test</span>';
			break;
		default:
			levelText = 'LEVEL ' + levelNum;
	}
	
	levelMsg.innerHTML = levelText;
	levelMsg.style.display = 'block';
	
	// Hide after 3 seconds
	setTimeout(() => {
		levelMsg.style.display = 'none';
	}, 3000);
}

// Show game completion message
function showGameComplete() {
	let gameCompleteMsg = document.getElementById('gameCompleteMsg');
	if (!gameCompleteMsg) {
		gameCompleteMsg = document.createElement('div');
		gameCompleteMsg.id = 'gameCompleteMsg';
		Object.assign(gameCompleteMsg.style, {
			position: 'fixed',
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			backgroundColor: 'rgba(0, 0, 0, 0.9)',
			color: 'white',
			padding: '30px 40px',
			fontSize: '36px',
			fontWeight: 'bold',
			textAlign: 'center',
			zIndex: 1000,
			border: '5px solid gold',
			borderRadius: '15px',
			boxShadow: '0 0 20px rgba(255, 215, 0, 0.6)',
			display: 'none'
		});
		document.body.appendChild(gameCompleteMsg);
	}
	
	gameCompleteMsg.innerHTML = 'CONGRATULATIONS!<br>' +
		'<span style="font-size: 24px; color: gold; margin: 15px 0; display: block;">You have completed Castlevania JS!</span>' +
		'<span style="font-size: 18px; color: #ccc; display: block;">All levels cleared</span>' +
		'<button id="playAgainBtn" style="margin-top: 20px; padding: 10px 20px; background: #700; color: white; border: 2px solid gold; border-radius: 5px; cursor: pointer; font-size: 16px;">Play Again</button>';
	
	gameCompleteMsg.style.display = 'block';
	
	// Add event listener for the Play Again button
	setTimeout(() => {
		document.getElementById('playAgainBtn').addEventListener('click', function() {
			gameCompleteMsg.style.display = 'none';
			// Reset game to level 1
			if (game && game.world) {
				game.world.currentLevel = 1;
				location.reload(); // Reload the game
			}
		});
	}, 100);
}

// Show game over message
function showGameOver() {
	// Stop the game engine
	if (typeof engine !== 'undefined' && engine.stop) {
		engine.stop();
	}
	
	// Stop all music
	if (typeof stopMusic === 'function') {
		if (typeof gameLvl1Music !== 'undefined') stopMusic(gameLvl1Music);
		if (typeof gameLvl2Music !== 'undefined') stopMusic(gameLvl2Music);
		if (typeof gameLvl3Music !== 'undefined') stopMusic(gameLvl3Music);
		if (typeof gameLvl4Music !== 'undefined') stopMusic(gameLvl4Music);
		if (typeof bossMusic !== 'undefined') stopMusic(bossMusic);
		if (typeof victoryMusic !== 'undefined') stopMusic(victoryMusic);
	}
	
	// Play death sound if available
	if (typeof hitSound !== 'undefined' && typeof hitSound.play === 'function') {
		// Clone and play sound at higher volume
		const deathSound = hitSound.cloneNode(true);
		deathSound.volume = 1.0;
		deathSound.play();
	}
	
	// Create game over overlay if it doesn't exist
	let gameOverMsg = document.getElementById('gameOverMsg');
	if (!gameOverMsg) {
		gameOverMsg = document.createElement('div');
		gameOverMsg.id = 'gameOverMsg';
		Object.assign(gameOverMsg.style, {
			position: 'fixed',
			top: '0',
			left: '0',
			width: '100%',
			height: '100%',
			backgroundColor: 'rgba(0, 0, 0, 0.9)',
			color: '#ff0000',
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'center',
			alignItems: 'center',
			zIndex: 2000,
			fontFamily: 'Arial, sans-serif'
		});
		document.body.appendChild(gameOverMsg);
	}
	
	// Create game over content
	gameOverMsg.innerHTML = 
		'<div style="font-size: 64px; font-weight: bold; text-shadow: 0 0 10px #ff0000; margin-bottom: 30px;">GAME OVER</div>' +
		'<div style="font-size: 20px; color: #999; margin-bottom: 30px;">You have been defeated</div>' +
		'<button id="playAgainGameOverBtn" style="margin-top: 20px; padding: 15px 30px; background: #700; color: white; border: 2px solid #ff0000; border-radius: 5px; cursor: pointer; font-size: 24px; font-weight: bold; transition: all 0.3s ease;">PLAY AGAIN</button>';
	
	// Display the game over message
	gameOverMsg.style.display = 'flex';
	
	// Add hover effect for the button
	setTimeout(() => {
		const playAgainBtn = document.getElementById('playAgainGameOverBtn');
		playAgainBtn.addEventListener('mouseover', function() {
			this.style.backgroundColor = '#a00';
			this.style.transform = 'scale(1.05)';
		});
		playAgainBtn.addEventListener('mouseout', function() {
			this.style.backgroundColor = '#700';
			this.style.transform = 'scale(1)';
		});
		
		// Add event listener for the Play Again button
		playAgainBtn.addEventListener('click', function() {
			location.reload(); // Reload the game
		});
	}, 100);
}
