// Create and manage the pause button for the game
document.addEventListener('DOMContentLoaded', function() {
    // Create the CSS for the pause button
    const style = document.createElement('style');
    style.textContent = `
        #pauseButton {
            position: fixed;
            top: 10px;
            right: 80px;
            background-color: rgba(0, 0, 0, 0.7);
            color: white;
            border: 2px solid white;
            border-radius: 5px;
            padding: 10px 15px;
            font-size: 18px;
            font-weight: bold;
            cursor: pointer;
            z-index: 1000;
            font-family: Arial, sans-serif;
        }
        #pauseButton:hover {
            background-color: rgba(50, 50, 50, 0.8);
        }
        #pauseOverlay {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: rgba(0, 0, 0, 0.7);
            color: white;
            padding: 20px;
            border-radius: 10px;
            font-size: 24px;
            z-index: 999;
            font-family: Arial, sans-serif;
            display: none;
        }
    `;
    document.head.appendChild(style);

    // Use existing elements if they exist, otherwise create them
    let pauseButton = document.getElementById('pauseButton');
    let pauseOverlay = document.getElementById('pauseOverlay');
    
    // Also check for pauseContainer from other implementation
    let pauseContainer = document.getElementById('pauseContainer');
    if (pauseContainer) {
        // Remove the duplicate button
        pauseContainer.parentNode.removeChild(pauseContainer);
    }
    
    // If elements don't exist, create them
    if (!pauseButton) {
        pauseButton = document.createElement('button');
        pauseButton.id = 'pauseButton';
        pauseButton.textContent = 'PAUSE';
        pauseButton.setAttribute('title', 'Pause Game (P or Enter)');
        document.body.appendChild(pauseButton);
    } else {
        // Update existing button title
        pauseButton.setAttribute('title', 'Pause Game (P or Enter)');
    }
    
    if (!pauseOverlay) {
        pauseOverlay = document.createElement('div');
        pauseOverlay.id = 'pauseOverlay';
        pauseOverlay.textContent = 'GAME PAUSED';
        document.body.appendChild(pauseOverlay);
    }
    
    // Global pause state
    window.gamePaused = false;
    
    // Pause function that will be called by button and keyboard
    window.togglePause = function() {
        window.gamePaused = !window.gamePaused;
        
        if (window.gamePaused) {
            // Pause game
            pauseButton.textContent = 'RESUME';
            pauseButton.style.backgroundColor = 'rgba(255, 0, 0, 0.5)';
            pauseOverlay.style.display = 'block';
            
            // Store current music before stopping
            window.lastPlayingMusic = getCurrentMusic ? getCurrentMusic() : null;
            
            // Stop music if available
            if (typeof stopMusic === 'function') {
                if (typeof gameLvl1Music !== 'undefined') stopMusic(gameLvl1Music);
                if (typeof gameLvl2Music !== 'undefined') stopMusic(gameLvl2Music);
                if (typeof gameLvl3Music !== 'undefined') stopMusic(gameLvl3Music);
                if (typeof gameLvl4Music !== 'undefined') stopMusic(gameLvl4Music);
                if (typeof bossMusic !== 'undefined') stopMusic(bossMusic);
                if (typeof victoryMusic !== 'undefined') stopMusic(victoryMusic);
            }
            console.log('Game paused');
        } else {
            // Resume game
            pauseButton.textContent = 'PAUSE';
            pauseButton.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
            pauseOverlay.style.display = 'none';
            
            // Resume music if available
            if (typeof resumeLevelMusic === 'function') {
                resumeLevelMusic();
            } else if (typeof playMusic === 'function') {
                // Fallback to old method
                var currentLevel = window.levelDisplay || "";
                if (currentLevel === "01" && typeof gameLvl1Music !== 'undefined') playMusic(gameLvl1Music);
                else if (currentLevel === "02" && typeof gameLvl2Music !== 'undefined') playMusic(gameLvl2Music);
                else if (currentLevel === "03" && typeof gameLvl3Music !== 'undefined') playMusic(gameLvl3Music);
                else if (currentLevel === "04" && typeof gameLvl4Music !== 'undefined') playMusic(gameLvl4Music);
                else if (currentLevel === "boss" && typeof bossMusic !== 'undefined') playMusic(bossMusic);
            }
            console.log('Game resumed');
        }
    };
    
    // Add button click event
    pauseButton.addEventListener('click', function() {
        window.togglePause();
        // Play sound if available
        if (typeof clickSound !== 'undefined' && typeof clickSound.play === 'function') {
            clickSound.play();
        }
    });
    
    // Update stats.js pauseGame to use our toggle function
    if (typeof pauseGame === 'function') {
        window.pauseGame = window.togglePause;
        console.log('Pause system initialized and unified');
    }
});

// Override the existing pauseGame function
document.addEventListener('DOMContentLoaded', function() {
    // Wait for game scripts to load
    setTimeout(function() {
        if (typeof pauseGame === 'function') {
            // Replace the pauseGame function with our toggle function
            window.pauseGame = window.togglePause;
            console.log('Pause system initialized');
        }
    }, 1000); // Wait 1 second for other scripts to load
});
