// level_messages.js - Handles level messages and notifications

// Store references to message overlays
let levelMessageOverlay = null;
let levelCompleteOverlay = null;
let gameCompleteOverlay = null;
let gameOverOverlay = null;

// Show level message at the start of each level
function showLevelMessage(levelNumber) {
    // Remove any existing message
    if (levelMessageOverlay) {
        document.body.removeChild(levelMessageOverlay);
    }
    
    // Create overlay
    levelMessageOverlay = document.createElement('div');
    levelMessageOverlay.id = 'levelMessageOverlay';
    
    // Style the overlay
    Object.assign(levelMessageOverlay.style, {
        position: 'fixed',
        top: '30%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '20px',
        borderRadius: '10px',
        fontFamily: 'Arial, sans-serif',
        zIndex: '1000',
        textAlign: 'center',
        border: '2px solid #800000',
        boxShadow: '0 0 20px rgba(255, 0, 0, 0.5)',
        opacity: '0',
        transition: 'opacity 0.5s ease-in'
    });
    
    // Set content based on level
    levelMessageOverlay.innerHTML = `
        <h2 style="color: #ff0000; margin-bottom: 10px;">LEVEL ${levelNumber}</h2>
        <p style="margin-top: 5px;">Defeat all enemies to proceed</p>
    `;
    
    // Add to document
    document.body.appendChild(levelMessageOverlay);
    
    // Fade in
    setTimeout(() => {
        levelMessageOverlay.style.opacity = '1';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (levelMessageOverlay) {
            levelMessageOverlay.style.opacity = '0';
            setTimeout(() => {
                if (levelMessageOverlay && levelMessageOverlay.parentNode) {
                    levelMessageOverlay.parentNode.removeChild(levelMessageOverlay);
                    levelMessageOverlay = null;
                }
            }, 500);
        }
    }, 3000);
}

// Show level complete message
function showLevelComplete(nextLevel) {
    // Remove any existing message
    if (levelCompleteOverlay) {
        document.body.removeChild(levelCompleteOverlay);
    }
    
    // Create overlay
    levelCompleteOverlay = document.createElement('div');
    levelCompleteOverlay.id = 'levelCompleteOverlay';
    
    // Style the overlay
    Object.assign(levelCompleteOverlay.style, {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '20px',
        borderRadius: '10px',
        fontFamily: 'Arial, sans-serif',
        zIndex: '1000',
        textAlign: 'center',
        border: '2px solid #800000',
        boxShadow: '0 0 20px rgba(255, 0, 0, 0.5)',
        opacity: '0',
        transition: 'opacity 0.5s ease-in'
    });
    
    // Set content based on level
    levelCompleteOverlay.innerHTML = `
        <h2 style="color: #ff0000; margin-bottom: 10px;">LEVEL COMPLETE!</h2>
        <p style="margin-top: 5px;">Proceed to the right for Level ${nextLevel}</p>
    `;
    
    // Add to document
    document.body.appendChild(levelCompleteOverlay);
    
    // Fade in
    setTimeout(() => {
        levelCompleteOverlay.style.opacity = '1';
    }, 100);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (levelCompleteOverlay) {
            levelCompleteOverlay.style.opacity = '0';
            setTimeout(() => {
                if (levelCompleteOverlay && levelCompleteOverlay.parentNode) {
                    levelCompleteOverlay.parentNode.removeChild(levelCompleteOverlay);
                    levelCompleteOverlay = null;
                }
            }, 500);
        }
    }, 5000);
}

// Show game complete message
function showGameComplete() {
    // Create overlay
    gameCompleteOverlay = document.createElement('div');
    gameCompleteOverlay.id = 'gameCompleteOverlay';
    
    // Style the overlay
    Object.assign(gameCompleteOverlay.style, {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        color: 'white',
        padding: '30px',
        borderRadius: '10px',
        fontFamily: 'Arial, sans-serif',
        zIndex: '1000',
        textAlign: 'center',
        border: '3px solid #800000',
        boxShadow: '0 0 30px rgba(255, 0, 0, 0.7)',
        opacity: '0',
        transition: 'opacity 1s ease-in'
    });
    
    // Set content
    gameCompleteOverlay.innerHTML = `
        <h2 style="color: #ff0000; margin-bottom: 20px; font-size: 28px;">CONGRATULATIONS!</h2>
        <p style="margin-top: 10px; font-size: 20px;">You have completed all levels!</p>
        <p style="margin-top: 20px; font-size: 16px;">Thanks for playing!</p>
        <button id="restartButton" style="margin-top: 20px; padding: 10px 20px; background-color: #800000; color: white; border: none; border-radius: 5px; cursor: pointer;">Restart Game</button>
    `;
    
    // Add to document
    document.body.appendChild(gameCompleteOverlay);
    
    // Fade in
    setTimeout(() => {
        gameCompleteOverlay.style.opacity = '1';
    }, 100);
    
    // Add event listener to restart button
    document.getElementById('restartButton').addEventListener('click', () => {
        window.location.reload();
    });
}

// Show game over message
function showGameOver() {
    // Create overlay
    gameOverOverlay = document.createElement('div');
    gameOverOverlay.id = 'gameOverOverlay';
    
    // Style the overlay
    Object.assign(gameOverOverlay.style, {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        color: 'white',
        padding: '30px',
        borderRadius: '10px',
        fontFamily: 'Arial, sans-serif',
        zIndex: '1000',
        textAlign: 'center',
        border: '3px solid #800000',
        boxShadow: '0 0 30px rgba(255, 0, 0, 0.7)',
        opacity: '0',
        transition: 'opacity 1s ease-in'
    });
    
    // Set content
    gameOverOverlay.innerHTML = `
        <h2 style="color: #ff0000; margin-bottom: 20px; font-size: 28px;">GAME OVER</h2>
        <p style="margin-top: 10px; font-size: 20px;">You have died!</p>
        <button id="tryAgainButton" style="margin-top: 20px; padding: 10px 20px; background-color: #800000; color: white; border: none; border-radius: 5px; cursor: pointer;">Try Again</button>
    `;
    
    // Add to document
    document.body.appendChild(gameOverOverlay);
    
    // Fade in
    setTimeout(() => {
        gameOverOverlay.style.opacity = '1';
    }, 100);
    
    // Add event listener to try again button
    document.getElementById('tryAgainButton').addEventListener('click', () => {
        window.location.reload();
    });
} 