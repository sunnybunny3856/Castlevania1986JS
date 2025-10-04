// level_manager.js

// Level manager to handle level-specific functionality
const LevelManager = function() {
    this.currentLevel = 1;
    this.maxLevel = 4; // Total number of available levels
    this.levelRequirements = [
        { enemies: true },  // Level 1 requires defeating enemies
        { enemies: true },  // Level 2 requires defeating enemies
        { enemies: true },  // Level 3 requires defeating enemies
        { enemies: true, boss: true }  // Level 4 requires defeating enemies and a boss
    ];
    
    this.levelNames = [
        "Castle Entrance",
        "Inner Corridors",
        "Catacombs",
        "Throne Room"
    ];
    
    // Level-specific UI elements
    this.levelProgressBar = null;
    this.levelNameDisplay = null;
    
    // Initialize UI elements
    this.init = function() {
        // Create level progress container
        let progressContainer = document.createElement("div");
        progressContainer.id = "level-progress-container";
        progressContainer.setAttribute("style", 
            "position: fixed; top: 50px; right: 20px; width: 200px; background: rgba(0,0,0,0.7); " +
            "border-radius: 5px; padding: 10px; color: white; font-family: Arial; z-index: 100;"
        );
        
        // Create level name display
        this.levelNameDisplay = document.createElement("div");
        this.levelNameDisplay.id = "level-name";
        this.levelNameDisplay.setAttribute("style", "margin-bottom: 5px; font-size: 16px; text-align: center;");
        this.levelNameDisplay.textContent = this.levelNames[this.currentLevel - 1];
        
        // Create progress bar
        let progressBarContainer = document.createElement("div");
        progressBarContainer.setAttribute("style", 
            "width: 100%; height: 15px; background: rgba(100,100,100,0.5); border-radius: 3px; overflow: hidden;"
        );
        
        this.levelProgressBar = document.createElement("div");
        this.levelProgressBar.id = "level-progress-bar";
        this.levelProgressBar.setAttribute("style", 
            "width: 0%; height: 100%; background: red; transition: width 0.5s ease-in-out;"
        );
        
        // Assemble elements
        progressBarContainer.appendChild(this.levelProgressBar);
        progressContainer.appendChild(this.levelNameDisplay);
        progressContainer.appendChild(progressBarContainer);
        document.body.appendChild(progressContainer);
    };
    
    // Update level progress based on enemies defeated
    this.updateProgress = function(world) {
        if (!this.levelProgressBar) return;
        
        // Calculate total enemies
        let totalEnemies = world.monster_normale.length + 
                         world.monster_jumper.length + 
                         world.monster_contactjump.length + 
                         world.monster_fly.length;
        
        // Get initial enemy count from the current level requirements
        let initialEnemyCount = 10; // Default value
        
        // Calculate progress percentage
        let progress = (1 - (totalEnemies / initialEnemyCount)) * 100;
        if (progress > 100) progress = 100;
        if (progress < 0) progress = 0;
        
        // Update progress bar
        this.levelProgressBar.style.width = progress + "%";
        
        // Change color based on progress
        if (progress < 30) {
            this.levelProgressBar.style.background = "red";
        } else if (progress < 70) {
            this.levelProgressBar.style.background = "orange";
        } else {
            this.levelProgressBar.style.background = "lime";
        }
    };
    
    // Update current level
    this.setLevel = function(level) {
        if (level < 1) level = 1;
        if (level > this.maxLevel) level = this.maxLevel;
        
        this.currentLevel = level;
        
        // Update level name display
        if (this.levelNameDisplay) {
            this.levelNameDisplay.textContent = this.levelNames[this.currentLevel - 1];
        }
    };
    
    // Show level completion message
    this.showLevelCompleteMessage = function() {
        let message = document.createElement("div");
        message.id = "level-complete-message";
        message.setAttribute("style", 
            "position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); " +
            "background: rgba(0,0,0,0.8); color: yellow; font-size: 32px; padding: 20px; " +
            "border-radius: 10px; font-family: Arial; z-index: 1000; text-align: center;"
        );
        
        message.innerHTML = "Level " + this.currentLevel + " Complete!<br>" +
                           "<span style='font-size: 18px; color: white;'>Press any key to continue</span>";
        
        document.body.appendChild(message);
        
        // Remove the message after 3 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 3000);
    };
};

// Export the level manager
if (typeof Game !== 'undefined') {
    Game.LevelManager = LevelManager;
}
