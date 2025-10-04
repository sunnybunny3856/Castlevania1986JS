// tutorial.js - Handles the tutorial UI elements

// Tutorial overlay that shows controls
let tutorialOverlay = null;

// Function to show tutorial controls
function showTutorialControls() {
    // Create overlay if it doesn't exist
    if (!tutorialOverlay) {
        tutorialOverlay = document.createElement('div');
        tutorialOverlay.id = 'tutorialOverlay';
        
        // Style the overlay
        Object.assign(tutorialOverlay.style, {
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
            width: '400px'
        });
        
        // Add content
        tutorialOverlay.innerHTML = `
            <h2 style="color: #ff0000; margin-bottom: 20px;">TUTORIAL</h2>
            <div style="text-align: left; margin-bottom: 15px;">
                <p><strong>Movement:</strong></p>
                <p>→ or D: Move right</p>
                <p>← or A: Move left</p>
                <p>↑ or W or Space: Jump</p>
                <p>↓ or S: Crouch</p>
                <p><strong>Actions:</strong></p>
                <p>F or Z: Attack</p>
                <p>P or Enter: Pause game</p>
            </div>
            <p style="margin-top: 15px; font-style: italic;">Press arrow keys or spacebar to dismiss</p>
        `;
        
        // Add to document
        document.body.appendChild(tutorialOverlay);
    } else {
        // Show existing overlay
        tutorialOverlay.style.display = 'block';
    }
}

// Function to hide tutorial controls
function hideTutorialControls() {
    if (tutorialOverlay) {
        // Add fade-out animation
        tutorialOverlay.style.transition = 'opacity 0.5s ease-out';
        tutorialOverlay.style.opacity = '0';
        
        // Remove after animation completes
        setTimeout(() => {
            if (tutorialOverlay && tutorialOverlay.parentNode) {
                tutorialOverlay.parentNode.removeChild(tutorialOverlay);
            }
            tutorialOverlay = null;
        }, 500);
    }
}

// Wave messages
let waveMessageOverlay = null;

// Function to show wave message
function showWaveMessage(currentWave, maxWaves) {
    // Remove existing message if there is one
    if (waveMessageOverlay && waveMessageOverlay.parentNode) {
        waveMessageOverlay.parentNode.removeChild(waveMessageOverlay);
    }
    
    // Create new message overlay
    waveMessageOverlay = document.createElement('div');
    
    // Style the overlay
    Object.assign(waveMessageOverlay.style, {
        position: 'fixed',
        top: '30%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '15px',
        borderRadius: '10px',
        fontFamily: 'Arial, sans-serif',
        zIndex: '1000',
        textAlign: 'center',
        border: '2px solid #800000',
        boxShadow: '0 0 20px rgba(255, 0, 0, 0.5)',
        fontSize: '24px'
    });
    
    // Special message for boss wave
    if (currentWave === maxWaves && maxWaves === 4) {
        waveMessageOverlay.innerHTML = `
            <h2 style="color: #ff0000; margin: 5px 0;">BOSS WAVE!</h2>
            <p style="margin: 5px 0;">Defeat the giant ghost to complete the level!</p>
        `;
    } else {
        waveMessageOverlay.innerHTML = `
            <h2 style="color: #ff0000; margin: 5px 0;">WAVE ${currentWave} / ${maxWaves}</h2>
            <p style="margin: 5px 0;">Defeat all enemies to continue!</p>
        `;
    }
    
    // Add to document
    document.body.appendChild(waveMessageOverlay);
    
    // Remove after a few seconds
    setTimeout(() => {
        if (waveMessageOverlay && waveMessageOverlay.parentNode) {
            waveMessageOverlay.style.transition = 'opacity 0.5s ease-out';
            waveMessageOverlay.style.opacity = '0';
            setTimeout(() => {
                if (waveMessageOverlay && waveMessageOverlay.parentNode) {
                    waveMessageOverlay.parentNode.removeChild(waveMessageOverlay);
                }
                waveMessageOverlay = null;
            }, 500);
        }
    }, 3000);
}

// Function to show wave complete message
function showWaveComplete(nextWave, maxWaves) {
    // Remove existing message if there is one
    if (waveMessageOverlay && waveMessageOverlay.parentNode) {
        waveMessageOverlay.parentNode.removeChild(waveMessageOverlay);
    }
    
    // Create new message overlay
    waveMessageOverlay = document.createElement('div');
    
    // Style the overlay
    Object.assign(waveMessageOverlay.style, {
        position: 'fixed',
        top: '30%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '15px',
        borderRadius: '10px',
        fontFamily: 'Arial, sans-serif',
        zIndex: '1000',
        textAlign: 'center',
        border: '2px solid #008000',
        boxShadow: '0 0 20px rgba(0, 255, 0, 0.5)',
        fontSize: '24px'
    });
    
    // Special message for final wave completed
    if (nextWave > maxWaves) {
        waveMessageOverlay.innerHTML = `
            <h2 style="color: #00ff00; margin: 5px 0;">ALL WAVES CLEARED!</h2>
            <p style="margin: 5px 0;">Level complete!</p>
        `;
    } else if (nextWave === maxWaves && maxWaves === 4) {
        waveMessageOverlay.innerHTML = `
            <h2 style="color: #00ff00; margin: 5px 0;">WAVE COMPLETE!</h2>
            <p style="margin: 5px 0;">Prepare for the BOSS wave!</p>
        `;
    } else {
        waveMessageOverlay.innerHTML = `
            <h2 style="color: #00ff00; margin: 5px 0;">WAVE COMPLETE!</h2>
            <p style="margin: 5px 0;">Next wave incoming: ${nextWave} / ${maxWaves}</p>
        `;
    }
    
    // Add to document
    document.body.appendChild(waveMessageOverlay);
    
    // Remove after a few seconds
    setTimeout(() => {
        if (waveMessageOverlay && waveMessageOverlay.parentNode) {
            waveMessageOverlay.style.transition = 'opacity 0.5s ease-out';
            waveMessageOverlay.style.opacity = '0';
            setTimeout(() => {
                if (waveMessageOverlay && waveMessageOverlay.parentNode) {
                    waveMessageOverlay.parentNode.removeChild(waveMessageOverlay);
                }
                waveMessageOverlay = null;
            }, 500);
        }
    }, 2000);
}

// Function to play boss music
function playBossMusic() {
    // If we have a boss music defined, play it
    if (typeof bossMusic !== 'undefined' && typeof playMusic === 'function') {
        playMusic(bossMusic);
    } else {
        console.log("Boss music not available or playMusic function not found");
    }
} 