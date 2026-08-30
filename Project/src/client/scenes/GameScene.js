import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { Bomb } from '../entities/Bomb.js';

import { MapManager } from '../map/MapManager.js';

/**
 * Contains the main gameplay scene, including map creation, players, input, and online state handling.
 */
export class GameScene extends Phaser.Scene {

    constructor() {

        super('GameScene');
    }

    init(data) {
        this.mode = data.mode;
        if(this.mode === 'online'){
            this.ws = data.ws,
            this.roomId = data.roomId,
            this.role = data.role
        }

        this.players = new Map();

        this.inputMappings = [];

        this.isPaused = false;
    }

    preload() {

        this.load.image('floor1', 'assets/spritesFondo/Sprites_cesped/C_1.png');
        this.load.image('floor2', 'assets/spritesFondo/Sprites_cesped/C_2.png');

        this.load.image('floor1G', 'assets/spritesFondo/Sprites_cesped/GC_1.png');
        this.load.image('floor2G', 'assets/spritesFondo/Sprites_cesped/GC_2.png');

        this.load.image('LTCorner', 'assets/spritesFondo/Sprites_muros/M_EsqSI.png');
        this.load.image('RTCorner', 'assets/spritesFondo/Sprites_muros/M_EsqSD.png');
        this.load.image('LBCorner', 'assets/spritesFondo/Sprites_muros/M_EsqII.png');
        this.load.image('RBCorner', 'assets/spritesFondo/Sprites_muros/M_EsqID.png');

        this.load.image('LBorder', 'assets/spritesFondo/Sprites_muros/M_LatI.png');
        this.load.image('RBorder', 'assets/spritesFondo/Sprites_muros/M_LatD.png');
        this.load.image('TBorder', 'assets/spritesFondo/Sprites_muros/M_Sup.png');
        this.load.image('BBorder', 'assets/spritesFondo/Sprites_muros/M_Inf.png');

        this.load.image('LColumn1', 'assets/spritesFondo/Sprites_muros/M_LatEsp3.png');
        this.load.image('LColumn2', 'assets/spritesFondo/Sprites_muros/M_LatEsp4.png');

        this.load.image('RColumn1', 'assets/spritesFondo/Sprites_muros/M_LatEsp1.png');
        this.load.image('RColumn2', 'assets/spritesFondo/Sprites_muros/M_LatEsp2.png');

        this.load.image('TColumn1', 'assets/spritesFondo/Sprites_muros/M_EspSup1.png');
        this.load.image('TColumn2', 'assets/spritesFondo/Sprites_muros/M_EspSup2.png');

        this.load.image('BColumn1', 'assets/spritesFondo/Sprites_muros/M_EspSup3.png');
        this.load.image('BColumn2', 'assets/spritesFondo/Sprites_muros/M_EspSup4.png');

        this.load.image('Bush2', 'assets/spritesFondo/Sprites_otros/Muro_color002.png');
        this.load.image('Bush3', 'assets/spritesFondo/Sprites_otros/Muro_color003.png');
        this.load.image('Bush4', 'assets/spritesFondo/Sprites_otros/Muro_color004.png');
        this.load.image('Bush5', 'assets/spritesFondo/Sprites_otros/Muro_color005.png');
        this.load.image('Bush6', 'assets/spritesFondo/Sprites_otros/Muro_color006.png');
        this.load.image('Bush7', 'assets/spritesFondo/Sprites_otros/Muro_color007.png');
        this.load.image('Bush8', 'assets/spritesFondo/Sprites_otros/Muro_color008.png');
        this.load.image('Bush9', 'assets/spritesFondo/Sprites_otros/Muro_color009.png');
        this.load.image('Bush10', 'assets/spritesFondo/Sprites_otros/Muro_color010.png');
        this.load.image('Bush11', 'assets/spritesFondo/Sprites_otros/Muro_color011.png');
        this.load.image('Bush12', 'assets/spritesFondo/Sprites_otros/Muro_color012.png');
        this.load.image('Bush13', 'assets/spritesFondo/Sprites_otros/Muro_color013.png');
        this.load.image('Bush14', 'assets/spritesFondo/Sprites_otros/Muro_color014.png');
        this.load.image('Bush15', 'assets/spritesFondo/Sprites_otros/Muro_color015.png');
        this.load.image('Bush16', 'assets/spritesFondo/Sprites_otros/Muro_color016.png');
        this.load.image('Bush17', 'assets/spritesFondo/Sprites_otros/Muro_color017.png');
        this.load.image('Bush18', 'assets/spritesFondo/Sprites_otros/Muro_color018.png');
        this.load.image('Bush19', 'assets/spritesFondo/Sprites_otros/Muro_color019.png');
        this.load.image('Bush20', 'assets/spritesFondo/Sprites_otros/Muro_color020.png');
        this.load.image('Bush21', 'assets/spritesFondo/Sprites_otros/Muro_color021.png');
        this.load.image('Bush22', 'assets/spritesFondo/Sprites_otros/Muro_color022.png');

        this.load.image('Box', 'assets/spritesFondo/Sprites_otros/Caja.png');

        this.load.image('pacaUpMove1', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_At1.png');
        this.load.image('pacaUpMove2', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_At2.png');
        this.load.image('pacaUpMove3', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_At2.png');

        this.load.image('pacaDownMove1', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Arr1.png');
        this.load.image('pacaDownMove2', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Arr2.png');
        this.load.image('pacaDownMove3', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Arr2.png');

        this.load.image('pacaRightMove1', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Dch1.png');
        this.load.image('pacaRightMove2', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Dch2.png');
        this.load.image('pacaRightMove3', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Dch3.png');

        this.load.image('pacaLeftMove1', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Izq1.png');
        this.load.image('pacaLeftMove2', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Izq2.png');
        this.load.image('pacaLeftMove3', 'assets/personajes/sprites_Paca/PacaColor/walk/Paca_Izq3.png');

        this.load.image('pacaIdle1', 'assets/personajes/sprites_Paca/PacaColor/idle/PacaArrA.png');
        this.load.image('pacaIdle2', 'assets/personajes/sprites_Paca/PacaColor/idle/PacaArrB.png');

        this.load.image('acopUpMove1', 'assets/personajes/sprites_Acop/Gris/walk/atras/acopGrisDerecha.png');
        this.load.image('acopUpMove2', 'assets/personajes/sprites_Acop/Gris/walk/atras/acopGrisMedio.png');
        this.load.image('acopUpMove3', 'assets/personajes/sprites_Acop/Gris/walk/atras/acopGrisIzquierda.png');

        this.load.image('acopDownMove1', 'assets/personajes/sprites_Acop/Gris/walk/frente/acopGrisDerecha.png');
        this.load.image('acopDownMove2', 'assets/personajes/sprites_Acop/Gris/walk/frente/acopGrisMedio.png');
        this.load.image('acopDownMove3', 'assets/personajes/sprites_Acop/Gris/walk/frente/acopGrisIzquierda.png');

        this.load.image('acopRightMove1', 'assets/personajes/sprites_Acop/Gris/walk/derecha/acopGrisAndar1.png');
        this.load.image('acopRightMove2', 'assets/personajes/sprites_Acop/Gris/walk/derecha/acopGrisAndarMedio.png');
        this.load.image('acopRightMove3', 'assets/personajes/sprites_Acop/Gris/walk/derecha/acopGrisAndar2.png');

        this.load.image('acopLeftMove1', 'assets/personajes/sprites_Acop/Gris/walk/izquierda/acopGrisAndar1.png');
        this.load.image('acopLeftMove2', 'assets/personajes/sprites_Acop/Gris/walk/izquierda/acopGrisAndarMedio.png');
        this.load.image('acopLeftMove3', 'assets/personajes/sprites_Acop/Gris/walk/izquierda/acopGrisAndar2.png');

        this.load.image('acopIdle1', 'assets/personajes/sprites_Acop/Gris/idle/frente/acopGrisAbajo.png');
        this.load.image('acopIdle2', 'assets/personajes/sprites_Acop/Gris/idle/frente/acopGrisArriba.png');

        this.load.image('personaje2UpMove1', 'assets/personajes/sprites_personaje2/Gris/walk/atras/personaje2GrisDerecha.png');
        this.load.image('personaje2UpMove2', 'assets/personajes/sprites_personaje2/Gris/walk/atras/personaje2GrisMedio.png');
        this.load.image('personaje2UpMove3', 'assets/personajes/sprites_personaje2/Gris/walk/atras/personaje2GrisIzquierda.png');

        this.load.image('personaje2DownMove1', 'assets/personajes/sprites_personaje2/Gris/walk/frente/personaje2GrisDerecha.png');
        this.load.image('personaje2DownMove2', 'assets/personajes/sprites_personaje2/Gris/walk/frente/personaje2GrisMedio.png');
        this.load.image('personaje2DownMove3', 'assets/personajes/sprites_personaje2/Gris/walk/frente/personaje2GrisIzquierda.png');

        this.load.image('personaje2RightMove1', 'assets/personajes/sprites_personaje2/Gris/walk/derecha/personaje2GrisAndar1.png');
        this.load.image('personaje2RightMove2', 'assets/personajes/sprites_personaje2/Gris/walk/derecha/personaje2GrisAndarMedio.png');
        this.load.image('personaje2RightMove3', 'assets/personajes/sprites_personaje2/Gris/walk/derecha/personaje2GrisAndar2.png');

        this.load.image('personaje2LeftMove1', 'assets/personajes/sprites_personaje2/Gris/walk/izquierda/personaje2GrisAndar1.png');
        this.load.image('personaje2LeftMove2', 'assets/personajes/sprites_personaje2/Gris/walk/izquierda/personaje2GrisAndarMedio.png');
        this.load.image('personaje2LeftMove3', 'assets/personajes/sprites_personaje2/Gris/walk/izquierda/personaje2GrisAndar2.png');

        this.load.image('personaje2Idle1', 'assets/personajes/sprites_personaje2/Gris/idle/frente/personaje2GrisArriba.png');
        this.load.image('personaje2Idle2', 'assets/personajes/sprites_personaje2/Gris/idle/frente/personaje2GrisAbajo.png');

        this.load.image('personaje3UpMove1', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_At1.png');
        this.load.image('personaje3UpMove2', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_At2.png');
        this.load.image('personaje3UpMove3', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_At3.png');

        this.load.image('personaje3DownMove1', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Arr1.png');
        this.load.image('personaje3DownMove2', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Arr2.png');
        this.load.image('personaje3DownMove3', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Arr3.png');

        this.load.image('personaje3RightMove1', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Dch1.png');
        this.load.image('personaje3RightMove2', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Dch2.png');
        this.load.image('personaje3RightMove3', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Dch3.png');

        this.load.image('personaje3LeftMove1', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Izq1.png');
        this.load.image('personaje3LeftMove2', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Izq2.png');
        this.load.image('personaje3LeftMove3', 'assets/personajes/sprites_personaje3/ChicoColor/Walk/Chico_Izq3.png');

        this.load.image('personaje3Idle1', 'assets/personajes/sprites_personaje3/ChicoColor/Idle/ChicoArrA.png');
        this.load.image('personaje3Idle2', 'assets/personajes/sprites_personaje3/ChicoColor/Idle/ChicoArrB.png');

        this.load.image('bomb1', 'assets/bombas/animacion2/animacion1Grande.png');
        this.load.image('bomb2', 'assets/bombas/animacion2/animacion2Grande.png');

        this.load.image('explosion1', 'assets/bombas/explosion/explosion1.png');
        this.load.image('explosion2', 'assets/bombas/explosion/explosion2.png');
        this.load.image('explosion3', 'assets/bombas/explosion/explosion3.png');
        this.load.image('explosion4', 'assets/bombas/explosion/explosion4.png');
        this.load.image('explosion5', 'assets/bombas/explosion/explosion5.png');
        this.load.image('explosion6', 'assets/bombas/explosion/explosion6.png');

        this.load.image('stain1', 'assets/manchas/manchaAmarilla.png');
        this.load.image('decolored_stain1', 'assets/manchas/manchaAmarillaGris.png');
        this.load.image('stain2', 'assets/manchas/manchaNaranja.png');
        this.load.image('decolored_stain2', 'assets/manchas/manchaNaranjaGris.png');
        this.load.image('stain3', 'assets/manchas/manchaRoja.png');
        this.load.image('decolored_stain3', 'assets/manchas/manchaRojaGris.png');

        this.load.image('heart', 'assets/spriteCorazones/corazonColor.png');
        this.load.image('emptyHeart', 'assets/spriteCorazones/corazonVacio.png');

        this.load.image('boostMoreBombs', 'assets/boost/boostBombas.png');
        this.load.image('boostBiggerExplosion', 'assets/boost/boostExplosionGrande.png');
        this.load.image('boostFasterExplosion', 'assets/boost/boostExploxionRapida.png');
        this.load.image('boostMoreLife', 'assets/boost/boostVida.png');

        this.load.image('tuto', 'assets/tutorialJuego/tutorialJuegoRelleno.png');
        this.load.image('escTuto',"assets/tutorialJuego/salirTuto.png");

        this.load.audio('gameMusic', 'assets/efectosDeSonido/musicaGamePlay.mp3');
        this.load.audio('explosion', 'assets/efectosDeSonido/explosion2.mp3');
        this.load.audio('loseLife', 'assets/efectosDeSonido/perderVida.mp3');
        this.load.audio('bomb', 'assets/efectosDeSonido/ponerBomba.mp3');
        this.load.audio('specialBomb', 'assets/efectosDeSonido/ponerBombaEspecial.mp3');
        this.load.audio('powerUp', 'assets/efectosDeSonido/powerUp.mp3');
    }

    create() {
        this.sound.stopAll();

        this.gameplayMusic = this.sound.add('gameMusic', { loop: true, volume: 0.1 });
        this.gameplayMusic.play();

        this.mapManager = new MapManager(this);
        this.mapManager.createMap();

        this.escapeKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

        this.createAnimations();

        if(this.mode === 'local'){
            this.setUpPlayers();
        }else{
            this.setUpPlayersOnline();
        }

        if(this.mode === 'local'){
            this.esctutorial = this.add.image(275,100,'escTuto');
            this.esctutorial.setScale(0.4);
            this.esctutorial.setDepth(21);

            this.tutorial = this.add.image(512,378, 'tuto');
            this.tutorial.setScale(1.5);
            this.tutorial.setDepth(20);

            this.gameStarted = false;
        }else{
            this.gameStarted = true;
        }

        this.events.on('resume', () => {
            this.isPaused = false;
            this.gameplayMusic.resume();
        });

        this.players.forEach(player => {

            this.physics.add.collider(player.sprite, this.mapManager.exteriorWalls);

            this.physics.add.collider(player.sprite, this.mapManager.interiorWalls);

            this.mapManager.destructibleWalls.forEach(wall => {
                this.physics.add.collider(player.sprite, wall.sprite);
            });
        });

        const player1Life = this.add.text(20, 16, 'Vida Jugador 1: ');
        player1Life.setFontSize('32px');
        player1Life.setStroke('#000000',3);
        player1Life.setColor('#ff0000ff');

        const player2Life = this.add.text(532, 16, 'Vida Jugador 2: ');
        player2Life.setFontSize('32px');
        player2Life.setStroke('#000000',3);
        player2Life.setColor('#ff0000ff');

    }

    setUpPlayers() {

        const pj1Seleccion = this.registry.get('jugador1');
        const pj2Seleccion = this.registry.get('jugador2');

        const personajesMap = {
            'pacaC': { tipo: 'paca', idle: 'pacaIdle1' },
            'per3C': { tipo: 'personaje3', idle: 'personaje3Idle1' },
            'acopC': { tipo: 'acop', idle: 'acopIdle1' },
            'per2C': { tipo: 'personaje2', idle: 'personaje2Idle1' }
        };

        const posP1 = this.mapManager.fromGridToPos(1,1);
        const posP2 = this.mapManager.fromGridToPos(14,10);

        const datosP1 = personajesMap[pj1Seleccion];
        const datosP2 = personajesMap[pj2Seleccion];

        const jugador1 = new Player(this, 'player1', posP1.x, posP1.y, datosP1.idle, datosP1.tipo);
        const jugador2 = new Player(this, 'player2', posP2.x, posP2.y, datosP2.idle, datosP2.tipo);

        this.players.set('player1', jugador1);
        this.players.set('player2', jugador2);

        const InputConfig = [
            {

                playerId: 'player1',

                upKey : 'W',
                downKey : 'S',
                leftKey: 'A',
                rightKey: 'D',

                bombKey: 'SPACE'
            },
            {

                playerId: 'player2',

                upKey : 'UP',
                downKey : 'DOWN',
                leftKey: 'LEFT',
                rightKey: 'RIGHT',

                bombKey: 'ENTER'
            }
        ];

        this.inputMappings = InputConfig.map(config => {
            return {
                playerId : config.playerId,
                upKeyObj : this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[config.upKey]),
                downKeyObj: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[config.downKey]),
                leftKeyObj: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[config.leftKey]),
                rightKeyObj: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[config.rightKey]),
                bombKeyObj: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[config.bombKey]),
            }
        });

        this.events.on('shutdown', () => {
            if (this.gameplayMusic) {
                this.gameplayMusic.stop();
            }
        });
    }

    update() {

        if (Phaser.Input.Keyboard.JustDown(this.escapeKey)) {

            if (!this.isPaused && this.gameStarted) {
                if(this.mode === 'online'){

                    this.scene.launch('MenuPause',{
                        mode: 'online',
                        ws: this.ws
                    });
                }else{
                    this.scene.launch('MenuPause',{
                        mode: 'local'
                    });
                }
                this.scene.pause();
                this.isPaused = true;
                this.gameplayMusic.pause();
            }

            if(!this.gameStarted){
                this.tutorial.destroy();
                this.esctutorial.destroy();
                this.gameStarted = true;
            }
        }

        if(this.gameStarted && this.mode === 'local'){
            this.inputMappings.forEach(mapping => {

                const player = this.players.get(mapping.playerId);
                if (player) {

                    player.controls(mapping);
                }
            });
        }

        if(this.gameStarted && this.mode === 'online'){
            const mapping = this.inputMappings[0];
            const player = this.players.get(this.role);

            if (!player) return;

            let dir = null;

            let bomb = false;

            if (mapping.leftKeyObj.isDown) { dir = 'left'; }
            else if (mapping.rightKeyObj.isDown) { dir = 'right'; }
            else if (mapping.upKeyObj.isDown) { dir = 'up'; }
            else if (mapping.downKeyObj.isDown) { dir = 'down'; }
            if (Phaser.Input.Keyboard.JustDown(mapping.bombKeyObj)) bomb = true;

            this.ws.send(JSON.stringify({
                type: 'playerMove',
                dir
            }));

            if (bomb) {

                (Math.random() < 1/20 ? this.sound.play('specialBomb') : this.sound.play('bomb'));
                this.ws.send(JSON.stringify({
                    type: 'bombPlaced',
                    bomb
                }));
            }
        }
    }

    createAnimations(){

        this.anims.create({
            key: 'paca_walk_up',
            frames: [
                { key: 'pacaUpMove1' },
                { key: 'pacaUpMove2' },
                { key: 'pacaUpMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'paca_walk_down',
            frames: [
                { key: 'pacaDownMove1' },
                { key: 'pacaDownMove2' },
                { key: 'pacaDownMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'paca_walk_right',
            frames: [
                { key: 'pacaRightMove1' },
                { key: 'pacaRightMove2' },
                { key: 'pacaRightMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'paca_walk_left',
            frames: [
                { key: 'pacaLeftMove1' },
                { key: 'pacaLeftMove2' },
                { key: 'pacaLeftMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'paca_idle',
            frames: [
                { key: 'pacaIdle1' },
                { key: 'pacaIdle2' }
            ],
            frameRate: 4,
            repeat: -1
        });

        this.anims.create({
            key: 'acop_walk_up',
            frames: [
                { key: 'acopUpMove1' },
                { key: 'acopUpMove2' },
                { key: 'acopUpMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'acop_walk_down',
            frames: [
                { key: 'acopDownMove1' },
                { key: 'acopDownMove2' },
                { key: 'acopDownMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'acop_walk_right',
            frames: [
                { key: 'acopRightMove1' },
                { key: 'acopRightMove2' },
                { key: 'acopRightMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'acop_walk_left',
            frames: [
                { key: 'acopLeftMove1' },
                { key: 'acopLeftMove2' },
                { key: 'acopLeftMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'acop_idle',
            frames: [
                { key: 'acopIdle1' },
                { key: 'acopIdle2' }
            ],
            frameRate: 4,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje2_walk_up',
            frames: [
                { key: 'personaje2UpMove1' },
                { key: 'personaje2UpMove2' },
                { key: 'personaje2UpMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje2_walk_down',
            frames: [
                { key: 'personaje2DownMove1' },
                { key: 'personaje2DownMove2' },
                { key: 'personaje2DownMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje2_walk_right',
            frames: [
                { key: 'personaje2RightMove1' },
                { key: 'personaje2RightMove2' },
                { key: 'personaje2RightMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje2_walk_left',
            frames: [
                { key: 'personaje2LeftMove1' },
                { key: 'personaje2LeftMove2' },
                { key: 'personaje2LeftMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje2_idle',
            frames: [
                { key: 'personaje2Idle1' },
                { key: 'personaje2Idle2' }
            ],
            frameRate: 4,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje3_walk_up',
            frames: [
                { key: 'personaje3UpMove1' },
                { key: 'personaje3UpMove2' },
                { key: 'personaje3UpMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje3_walk_down',
            frames: [
                { key: 'personaje3DownMove1' },
                { key: 'personaje3DownMove2' },
                { key: 'personaje3DownMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje3_walk_right',
            frames: [
                { key: 'personaje3RightMove1' },
                { key: 'personaje3RightMove2' },
                { key: 'personaje3RightMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje3_walk_left',
            frames: [
                { key: 'personaje3LeftMove1' },
                { key: 'personaje3LeftMove2' },
                { key: 'personaje3LeftMove3' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'personaje3_idle',
            frames: [
                { key: 'personaje3Idle1' },
                { key: 'personaje3Idle2' }
            ],
            frameRate: 4,
            repeat: -1
        });

        this.anims.create({
            key: 'prepBomb',
            frames: [
                { key: 'bomb1' },
                { key: 'bomb2' }
            ],
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'explosionBomb',
            frames: [
                { key: 'explosion1' },
                { key: 'explosion2' },
                { key: 'explosion3' },
                { key: 'explosion4' },
                { key: 'explosion5' },
                { key: 'explosion6' }
            ],
            frameRate: 12,
            repeat: 0,
            hideOnComplete: true
        });
    }

    setUpPlayersOnline() {

        if (!this.ws) {
            console.error('setUpPlayersOnline llamado sin WebSocket');
            return;
        }

        this.gameHandler = (event) => {
            const msg = JSON.parse(event.data);

            switch (msg.type) {

                case 'gameInit': {
                    this.createOnlinePlayers(msg.players);
                    this.configureLocalInput();
                    this.gameStarted = true;
                    break;
                }

                case 'stateUpdate': {
                    msg.players.forEach(p => {
                        const player = this.players.get(p.id);
                        if (player) {
                            player.applyNetworkState(p);
                        }
                    });
                    break;
                }

                case 'bombSpawned': { 
                    const owner = this.players.get(msg.owner);
                    new Bomb(
                        this,
                        msg.x,
                        msg.y,
                        msg.activationSpeed,
                        msg.explosionRange,
                        owner
                    );
                    break;
                }

                case 'blockDestroyed': { 
                    this.mapManager.destroyDestructibleWall(msg.x, msg.y);
                    break;
                }

                case 'powerupSpawned': {
                    this.time.delayedCall(500, () => {
                        this.spawnPowerup(msg.x, msg.y, msg.powerupType);
                    });
                    break;
                }

                case "powerupCollected": {
                    this.sound.play('powerUp', {volume: 0.5});

                    this.removePowerup(msg.x, msg.y);

                    const player = this.players.get(msg.playerId);
                    if (player) {
                        player.applyServerStats(msg.stats);
                    }
                    break;
                }

                case "playerDamaged": { 
                    this.sound.play('loseLife', { volume: 0.3 });
                    const damagedPlayer = this.players.get(msg.playerId);
                    if (!damagedPlayer) return;

                    damagedPlayer.syncLifesFromServer(msg.lifes);
                    break;
                }

                case "playerDied": {
                    const deadPlayerId = msg.playerId;

                    const winnerId = deadPlayerId === 'player1' ? 'player2' : 'player1';

                    this.ws.removeEventListener('message', this.gameHandler);
                    this.ws.close();
                    this.ws = null;

                    if (winnerId === 'player1') {
                        this.scene.start('Player1VictoryScene');
                    } else {
                        this.scene.start('Player2VictoryScene');
                    }
                    break;
                }

                case 'playerDisconnected': {
                    this.scene.stop()
                    this.scene.start('MenuScene');

                    break;
                }
            }
        };
        this.ws.addEventListener('message', this.gameHandler);

        this.ws.send(JSON.stringify({ type: 'readyForGame' }));
    }

    createOnlinePlayers(playersData) {

        const personajesMapOnline = {
            'paca': { idle: 'pacaIdle1' },
            'acop': { idle: 'acopIdle1' }
        };

        playersData.forEach(p => {

            const texture = personajesMapOnline[p.name];

            const player = new Player(
                this,
                p.id,
                p.x,
                p.y,
                texture.idle,
                p.name
            );

            this.players.set(p.id, player);
        });
    }

    configureLocalInput() {
        const config = {
            player1: {
                upKey : 'W',
                downKey : 'S',
                leftKey: 'A',
                rightKey: 'D',
                bombKey: 'SPACE'
            },
            player2: {
                upKey : 'W',
                downKey : 'S',
                leftKey: 'A',
                rightKey: 'D',
                bombKey: 'SPACE'
            }
        };

        const myConfig = config[this.role];

        if (!myConfig) {
            console.error('Rol desconocido:', this.role);
            return;
        }

        this.inputMappings = [{
            playerId: this.role,
            upKeyObj   : this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[myConfig.upKey]),
            downKeyObj : this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[myConfig.downKey]),
            leftKeyObj : this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[myConfig.leftKey]),
            rightKeyObj: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[myConfig.rightKey]),
            bombKeyObj : this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[myConfig.bombKey])
        }];
    }

    spawnPowerup(x, y, type) {
        const worldX = x * 64 + 32;
        const worldY = y * 64 + 32;

        const texture = {
            bombs: "boostMoreBombs",
            range: "boostBiggerExplosion",
            speed: "boostFasterExplosion",
            life: "boostMoreLife"
        }[type];

        const sprite = this.physics.add.sprite(worldX, worldY, texture);
        sprite.setDepth(5);
        sprite.setScale(0.5);
        sprite.body.setAllowGravity(false);
        sprite.body.setImmovable(true);

        if (!this.powerups) this.powerups = new Map();
        this.powerups.set(`${x},${y}`, sprite);

        sprite.setData("picked", false);

        this.players.forEach(player => {
            this.physics.add.overlap(player.sprite, sprite, () => {
                if (sprite.getData("picked")) return;
                sprite.setData("picked", true);
                this.ws.send(JSON.stringify({
                    type: "powerupPickup",
                    x,
                    y
                }));
            });
        });
    }

    removePowerup(x, y) {
        const key = `${x},${y}`;
        const sprite = this.powerups?.get(key);
        if (sprite) sprite.destroy();
        this.powerups?.delete(key);
    }
}
