import Phaser from 'phaser';
import { ComicScene } from './scenes/ComicScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';
import { GameScene } from './scenes/GameScene.js';
import { MenuPause } from './scenes/MenuPause.js';
import { MenuCredits } from './scenes/MenuCredits.js';
import { Player1VictoryScene } from './scenes/Player1VictoryScene.js';
import { Player2VictoryScene } from './scenes/Player2VictoryScene.js';
import { OptionsScene } from './scenes/OptionsScene.js';
import { WaitingRoomScene } from './scenes/WaitingRoomScene.js';

/**
 * Creates and configures the Phaser game instance and registers all scenes.
 */

const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: false
        }
    },
    scene: [
        ComicScene,
        MenuScene,
        CharacterSelectScene,
        GameScene,
        MenuPause,
        MenuCredits,
        Player1VictoryScene,
        Player2VictoryScene,
        OptionsScene,
        WaitingRoomScene
    ],
    backgroundColor: '#1a1a2e',
}

new Phaser.Game(config);
