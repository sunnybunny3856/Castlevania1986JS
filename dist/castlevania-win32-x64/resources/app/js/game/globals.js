// globals.js - Define global variables for the game

// Initial player position
var playerPosX = 200;
var playerPosY = 200;

// Current zone
var currentZone = "00";

// Zone prefix and suffix for loading
var ZONE_PREFIX = "./js/game/zone";
var ZONE_SUFFIX = ".json";

// Game state
var gamePaused = false;

// Current level display for music
var levelDisplay = "01";

// Completion tracker for zone 04
var zone04Completed = false;

// Function to force game completion for zone 04
function forceZone04Completion() {
    console.log("FORCING ZONE 04 COMPLETION");
    
    // Create completion overlay
    const completionOverlay = document.createElement('div');
    completionOverlay.id = 'forcedCompletionOverlay';
    completionOverlay.style.position = 'fixed';
    completionOverlay.style.top = '0';
    completionOverlay.style.left = '0';
    completionOverlay.style.width = '100%';
    completionOverlay.style.height = '100%';
    completionOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
    completionOverlay.style.zIndex = '99999';
    completionOverlay.style.display = 'flex';
    completionOverlay.style.flexDirection = 'column';
    completionOverlay.style.justifyContent = 'center';
    completionOverlay.style.alignItems = 'center';
    completionOverlay.style.color = 'white';
    completionOverlay.style.fontFamily = 'Arial, sans-serif';
    
    completionOverlay.innerHTML = `
        <h1 style="color: #ff0000; font-size: 48px; margin-bottom: 20px;">CONGRATULATIONS!</h1>
        <h2 style="font-size: 32px; margin-bottom: 20px;">You've completed the game!</h2>
        <p style="font-size: 24px; margin-bottom: 40px;">All enemies have been defeated</p>
        <button id="forcedRestartButton" style="padding: 15px 30px; font-size: 24px; background-color: #800000; color: white; border: none; border-radius: 8px; cursor: pointer;">RESTART GAME</button>
    `;
    
    document.body.appendChild(completionOverlay);
    
    // Add restart button functionality
    document.getElementById('forcedRestartButton').addEventListener('click', function() {
        window.location.reload();
    });
    
    // Set global completion flag
    zone04Completed = true;
    
    // Stop any other game updates
    if (window.game && window.game.world) {
        window.game.world.gameCompleted = true;
    }
}

console.log("Global variables initialized"); 