///////* ------- Setup sound effects ------- */////// 
var clickSound = new Audio("assets/Sound/btn_click.wav");

// Set click sound volume
clickSound.volume = 0.5; 

// Define hit sound using the same click sound file for now
// In a production game, you would use a dedicated hit sound file
var hitSound = new Audio("assets/Sound/btn_click.wav"); 
hitSound.volume = 0.4; // Slightly lower volume

// Function to adjust sound effect volumes
function setSoundEffectsVolume(volume) {
    volume = Math.max(0, Math.min(1, volume)); // Ensure volume is between 0 and 1
    clickSound.volume = volume * 0.5;
    hitSound.volume = volume * 0.4;
} 