import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { MainMenu } from './scenes/MainMenu';
import { AUTO, Game } from 'phaser';
import { Preloader } from './scenes/Preloader';

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#028af8',
    scene: [
        Boot,
        Preloader,
        MainMenu,
        MainGame,
        GameOver
    ],

        // PHYSICS SETTINGS - How objects move and interact
    physics: {
        default: 'arcade', // Use simple arcade physics (good for 2D games)
        arcade: {
        gravity: { x: 0, y: 0 }, // No gravity (space game!)
        debug: Boolean(import.meta.env.VITE_DEBUG), // Show collision boxes in debug mode
        },
    },

};

const StartGame = (parent: string) => {

    return new Game({ ...config, parent });

}

export default StartGame;
