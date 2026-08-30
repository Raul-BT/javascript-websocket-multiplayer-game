/**
 * Handles explosion propagation, stains, damage, and destructible wall interaction.
 */
export class Explosion {

    constructor(scene, x, y, range, player) {

        this.scene = scene;

        this.player = player;

        this.createStain(x, y);

        this.propagate(x, y, range, 1, 0);

        this.propagate(x, y, range, -1, 0);

        this.propagate(x, y, range, 0, 1);

        this.propagate(x, y, range, 0, -1);
    }

    createStain(x, y) {

        const randomValue = Math.floor(Math.random() * 3);

        let textureKey;
        switch (randomValue) {
            case 0:
                textureKey = this.player.id === 'player1' ? 'stain1' : 'decolored_stain1';
                break;
            case 1:
                textureKey = this.player.id === 'player1' ? 'stain2' : 'decolored_stain2';
                break;
            case 2:
                textureKey = this.player.id === 'player1' ? 'stain3' : 'decolored_stain3';
                break;
        }

        const stain = this.scene.physics.add.sprite(x, y, textureKey);

        this.scene.players.forEach(player => {
            this.scene.physics.add.overlap(player.sprite, stain, () => {
                if(this.scene.mode === 'local'){
                    player.takeDamage();
                }
            });
        });

        this.scene.time.delayedCall(2000, () => {
            stain.destroy();
        });

        const gridPos = this.scene.mapManager.fromPosToGrid(x, y);

        if (this.player.id == 'player1') {

            if (this.scene.mapManager.ground[gridPos.x][gridPos.y].texture.key === 'floor1G') {
                this.scene.mapManager.ground[gridPos.x][gridPos.y].setTexture('floor1');
            } else if (this.scene.mapManager.ground[gridPos.x][gridPos.y].texture.key === 'floor2G') {
                this.scene.mapManager.ground[gridPos.x][gridPos.y].setTexture('floor2');
            }
        } else {

            if (this.scene.mapManager.ground[gridPos.x][gridPos.y].texture.key === 'floor1') {
                this.scene.mapManager.ground[gridPos.x][gridPos.y].setTexture('floor1G');
            } else if (this.scene.mapManager.ground[gridPos.x][gridPos.y].texture.key === 'floor2') {
                this.scene.mapManager.ground[gridPos.x][gridPos.y].setTexture('floor2G');
            }
        }
    }

    /**
     * Propagates the explosion in a direction until the maximum range or an obstacle is reached.
     */

    propagate(x, y, range, dx, dy) {

        for (let i = 1; i <= range; i++) {

            const gridPos = this.scene.mapManager.fromPosToGrid(
                x + dx * i * this.scene.mapManager.baseTileSize,
                y + dy * i * this.scene.mapManager.baseTileSize
            );

            const worldPos = this.scene.mapManager.fromGridToPos(gridPos.x, gridPos.y);

            const isIndestructible = this.scene.mapManager.exteriorWalls.getChildren().some(wall =>
                wall.x === worldPos.x && wall.y === worldPos.y
            ) || this.scene.mapManager.interiorWalls.getChildren().some(wall =>
                wall.x === worldPos.x && wall.y === worldPos.y
            );

            if (isIndestructible) {
                break;
            }

            const wall = this.scene.mapManager.destructibleWalls.find(w => w.sprite.x === worldPos.x && w.sprite.y === worldPos.y);
            if (wall) {
                wall.destroy();
                break;
            }

            this.createStain(worldPos.x, worldPos.y);
        }
    }
}
