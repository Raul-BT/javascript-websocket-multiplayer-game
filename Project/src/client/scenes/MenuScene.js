import Phaser from 'phaser';

/**
 * Displays the main menu and routes the player to the available game modes and menus.
 */
export class MenuScene extends Phaser.Scene {

    constructor() {
        super('MenuScene');
    }

    preload(){

        this.load.image('wallpaper', 'assets/fondoInicio.png');

        this.load.image('gameTitle', 'assets/spritesInterfaz/tituloJuego.png');

        this.load.image('offline', 'assets/spritesInterfaz/botonOffline.png');

        this.load.image('offlineHover', 'assets/spritesInterfaz/botonOfflineAbierto.png');

        this.load.image('online', 'assets/spritesInterfaz/botonOnline.png');

        this.load.image('onlineHover', 'assets/spritesInterfaz/botonOnlineAbierto.png');

        this.load.image('credits', 'assets/spritesInterfaz/botonCreditos.png');

        this.load.image('creditsHover', 'assets/spritesInterfaz/botonCreditosAbierto.png');

        this.load.image('options', 'assets/menuAjustes/ruedaAjustes.png');

        this.load.image('exit', 'assets/spritesInterfaz/botonSalir.png');

        this.load.image('exitHover', 'assets/spritesInterfaz/botonSalirAbierto.png');

        this.load.image('comicButton', 'assets/botonComic/comicLibroCerrado.png');

        this.load.image('comicButtonHover', 'assets/botonComic/comicLibroAbierto.png');

        this.load.audio('menuMusic', 'assets/efectosDeSonido/musicaMenu.mp3');

        this.load.audio('button', 'assets/efectosDeSonido/boton.mp3');
        this.load.audio('buttonClick', 'assets/efectosDeSonido/botonClick.mp3');
    }

    create() {
        this.sound.stopAll();

        this.mainTheme = this.sound.add('menuMusic', { loop: true, volume: 0.4 });

        this.mainTheme.play();

        let wallpaper = this.add.image(512, 384, 'wallpaper');
        wallpaper.setScale(2.0);

        this.add.image(540, 384, 'gameTitle');

        const comicBtn = this.add.image(this.scale.width - 50, 50, 'comicButton')
            .setInteractive({ useHandCursor: true })
            .setScale(0.5);

        comicBtn.on('pointerover', () => {
            comicBtn.setTexture('comicButtonHover');
            this.sound.play('button');
        });

        comicBtn.on('pointerout', () => {
            comicBtn.setTexture('comicButton');
        });

        comicBtn.on('pointerdown', () => {
            this.sound.play('buttonClick', {volume:0.5});
            this.scene.stop('ComicScene');
            this.scene.start('ComicScene');
        });

        const offlineBtn = this.add.image(512, 300, 'offline').setInteractive({ useHandCursor: true });

        offlineBtn.on('pointerover', () => {
            offlineBtn.setTexture('offlineHover');
            this.sound.play('button');
        })

        offlineBtn.on('pointerout', () => {
            offlineBtn.setTexture('offline');
        })

        offlineBtn.on('pointerdown', () => {
            console.log('Game Init');
            this.sound.play('buttonClick', {volume:0.5});
            this.scene.start('CharacterSelectScene');
        })

        const onlineBtn = this.add.image(512, 420, 'online').setInteractive({ useHandCursor: true });

        onlineBtn.on('pointerover', () => {
            onlineBtn.setTexture('onlineHover');
            this.sound.play('button');
        })

        onlineBtn.on('pointerout', () => {
            onlineBtn.setTexture('online');
        })

        onlineBtn.on('pointerdown', () => {
            this.sound.play('buttonClick', {volume:0.5});

            const wsUrl = `ws://${window.location.host}`;

            const ws = new WebSocket(wsUrl);

            ws.onopen = () => {
                console.log('Conectando al servidor');

                this.scene.launch('WaitingRoomScene', { ws });
                this.scene.pause();
            };

            ws.onerror = (error) => {
                console.error(error);
            };
        })

        const creditsBtn = this.add.image(512, 540, 'credits').setInteractive({ useHandCursor: true });

        creditsBtn.on('pointerover', () => {
            creditsBtn.setTexture('creditsHover');
            this.sound.play('button');
        })

        creditsBtn.on('pointerout', () => {
            creditsBtn.setTexture('credits');
        })

        creditsBtn.on('pointerdown', () => {
            console.log('Credits Menu');
            this.sound.play('buttonClick', {volume:0.5});
            this.scene.start('MenuCredits');
        })

        const optionsBtn = this.add.image(70, 378, 'options').setInteractive({ useHandCursor: true });

        optionsBtn.on('pointerover', () => {
            optionsBtn.setScale(1.2);
            this.sound.play('button');
        })

        optionsBtn.on('pointerout', () => {
            optionsBtn.setScale(1.0);
        })

        optionsBtn.on('pointerdown', () => {
            console.log('Options Menu');
            this.sound.play('buttonClick', {volume:0.5});
            this.scene.start('OptionsScene');
        })

        const exitBtm = this.add.image(512, 660, 'exit').setInteractive({ useHandCursor: true });

        exitBtm.on('pointerover', () => {
            exitBtm.setTexture('exitHover');
            this.sound.play('button');
        })

        exitBtm.on('pointerout', () => {
            exitBtm.setTexture('exit');
        })

        exitBtm.on('pointerdown', () => {
            console.log('Exit game');
            this.sound.play('buttonClick', {volume:0.5});
            this.game.destroy(true);
        })
    }
}
