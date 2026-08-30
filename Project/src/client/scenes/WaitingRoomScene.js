import Phaser from 'phaser';

/**
 * Handles the online matchmaking and waiting room before a match starts.
 */
export class WaitingRoomScene extends Phaser.Scene {

	constructor() {
		super('WaitingRoomScene');
	}

	preload(){

        this.load.image('backgroundWaiting', 'assets/MenuPausa/ManchaPausa.png');

        this.load.image('returnBtnHover', 'assets/menuCreditos/botonVolverPulsado.png');
        this.load.image('returnBtn', 'assets/menuCreditos/botonVolverSinPulsar.png');

        this.load.audio('button', 'assets/efectosDeSonido/boton.mp3');
        this.load.audio('buttonClick', 'assets/efectosDeSonido/botonClick.mp3');
	}

	create(data) {

		this.ws = data.ws;

		this.add.image(512,378,'backgroundWaiting').setOrigin(0.5);

		this.text = this.add.text(512, 378, 'Buscando jugadores...', {
			fontSize: '48px',
			fontFamily: 'PixelFont',
			color: '#ffffff'
		}).setOrigin(0.5);

		this.waitingHandler = (event) =>{
			const msg = JSON.parse(event.data);

			switch(msg.type){

				case 'queueStatus':
					this.text.setText(
						`En cola (${msg.position}/${msg.total})`
					);
					break;

				case 'gameStart':

					this.ws.removeEventListener('message', this.waitingHandler);
					this.scene.start('GameScene', {
						ws: this.ws,
						roomId: msg.roomId,
						role: msg.role,
						mode: 'online'
					});
					break;
			}
		};

		this.ws.addEventListener('message', this.waitingHandler);

		this.ws.send(JSON.stringify({ type: 'joinQueue' }));

        const returnBtn = this.add.image(300, 570, 'returnBtn').setInteractive({ useHandCursor: true }).setScale(0.8);

        returnBtn.on('pointerover', () => {
            this.sound.play('button');
            returnBtn.setTexture('returnBtnHover');
        });

        returnBtn.on('pointerout', () => {
            returnBtn.setTexture('returnBtn');// RESTAURA TEXTURA NORMAL
        });

        returnBtn.on('pointerdown', () => {
            console.log('Return Menu');
            this.sound.play('buttonClick', {volume:0.5});
			this.ws.send(JSON.stringify({ type: 'leaveQueue' }));
			this.ws.close();
			this.ws.onmessage = null;
			this.scene.stop();
            this.scene.resume('MenuScene');
        });
	}
}
