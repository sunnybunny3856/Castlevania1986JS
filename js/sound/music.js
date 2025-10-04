///////* ------- Setup music background ------- */////// 
var mainMenuMusic = new Audio("assets/Sound/music_main_menu.ogg");
var creditsMenuMusic = null;
var gameLvl1Music = new Audio("assets/Sound/lvl1_music.wav");
var gameLvl2Music = new Audio("assets/Sound/lvl2-music.wav");
var gameLvl3Music = new Audio("assets/Sound/lvl2-music.wav"); // Reusing lvl2 music for lvl3
var gameLvl4Music = new Audio("assets/Sound/lvl2-music_boss.wav"); // Using boss music for lvl4
var bossMusic = new Audio("assets/Sound/lvl2-music_boss.wav");
var victoryMusic = new Audio("assets/Sound/death_music.wav");

var musicMute = false;
var currentPlayingMusic = null;

function setMusicVolume(volume) {
	volume = Math.max(0, Math.min(1, volume));
	if (volume == 0) musicMute = true;
	else {
		musicMute = false;
		mainMenuMusic.volume = volume;
		gameLvl1Music.volume = volume;
		gameLvl2Music.volume = volume;
		gameLvl3Music.volume = volume;
		gameLvl4Music.volume = volume;
		bossMusic.volume = volume;
		victoryMusic.volume = volume;
	}
};

function playMusic(music) {
	if (!music || musicMute) return;
	
	// Stop any currently playing music
	if (currentPlayingMusic && currentPlayingMusic !== music) {
		stopMusic(currentPlayingMusic);
	}
	
	music.loop = true;
	// Make victory music play only once
	if (music === victoryMusic) {
		music.loop = false;
	}
	
	currentPlayingMusic = music;
	
	if (typeof music.play === 'function') {
		// Handle promise returned by play() method
		const playPromise = music.play();
		
		if (playPromise !== undefined) {
			playPromise.then(() => {
				console.log("Music playing successfully");
			}).catch((error) => {
				console.log("Music playback failed: " + error);
				// Autoplay was prevented, we'll try again when user interacts
				document.addEventListener('click', function playOnClick() {
					music.play();
					document.removeEventListener('click', playOnClick);
				}, { once: true });
			});
		}
	}
};

function stopMusic(music) {
	if (!music) return;
	
	try {
		music.pause();
		music.currentTime = 0;
		if (currentPlayingMusic === music) {
			currentPlayingMusic = null;
		}
	} catch (e) {
		console.log("Error stopping music: " + e);
	}
};

// Function to get current playing music
function getCurrentMusic() {
	return currentPlayingMusic;
}

// Function to resume the current level's music
function resumeLevelMusic() {
	const currentLevel = window.levelDisplay || "";
	if (currentLevel === "01") playMusic(gameLvl1Music);
	else if (currentLevel === "02") playMusic(gameLvl2Music);
	else if (currentLevel === "03") playMusic(gameLvl3Music);
	else if (currentLevel === "04") playMusic(gameLvl4Music);
	else if (currentLevel === "boss") playMusic(bossMusic);
}

