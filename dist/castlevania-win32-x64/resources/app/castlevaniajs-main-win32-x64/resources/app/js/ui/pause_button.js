function createPauseButton() {
    // Create the pause button
    let pauseButton = document.createElement('button');
    pauseButton.id = 'pauseButton';
    
    // Style the button
    Object.assign(pauseButton.style, {
        position: 'fixed',
        top: '10px',
        right: '10px',
        padding: '5px 10px',
        zIndex: '1000',
        cursor: 'pointer',
        fontSize: '14px',
        borderRadius: '4px',
        border: 'none',
        backgroundColor: 'transparent',
        color: '#fff',
        boxShadow: 'none',
        opacity: '0.7',
        transition: 'opacity 0.3s'
    });
    
    // Hover effect
    pauseButton.onmouseover = function() {
        this.style.opacity = '1';
    };
    pauseButton.onmouseout = function() {
        this.style.opacity = '0.7';
    };
    
    pauseButton.textContent = 'Pause';
    
    // Add the button to the document
    document.body.appendChild(pauseButton);
    
    // Add the click event listener to the button
    pauseButton.addEventListener('click', togglePause);
    
    return pauseButton;
}

// Create the button
let pauseButton = createPauseButton();

// Toggle pause function
function togglePause() {
    isPaused = !isPaused;
    pauseButton.textContent = isPaused ? 'Resume' : 'Pause';
    
    if (isPaused) {
        // Pause the game
        stopMusic(gameLvl1Music);
        stopMusic(gameLvl2Music);
        stopMusic(bossMusic);
    } else {
        // Resume the game
        if (player.alive) {
            if (currentLevel === 1 || currentLevel === 0) {
                playMusic(gameLvl1Music);
            } else if (currentLevel === 2) {
                if (bossActive) {
                    playMusic(bossMusic);
                } else {
                    playMusic(gameLvl2Music);
                }
            }
        }
    }
}

// Override the existing pauseGame function
pauseGame = function() {
    togglePause();
}; 