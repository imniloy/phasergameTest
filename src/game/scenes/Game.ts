import { Scene } from 'phaser';

export class Game extends Scene {
    camera: Phaser.Cameras.Scene2D.Camera;
    background: Phaser.GameObjects.Image;
    msg_text: Phaser.GameObjects.Text;

    allyShips: Phaser.GameObjects.Container[] = [];
    enemyShips: Phaser.GameObjects.Container[] = [];
    selectedShip: Phaser.GameObjects.Container | null = null;

    dragStart: Phaser.Math.Vector2 | null = null;
    dragEnd: Phaser.Math.Vector2 | null = null;
    dragLine: Phaser.GameObjects.Graphics;

    constructor() {
        super('Game');
    }

    preload() {
        this.load.image('background', 'assets/background.png');
        this.load.image('ally', 'assets/ship.png');
        this.load.image('enemy', 'assets/enemy.png');
    }

    create() {
        // Background
        this.camera = this.cameras.main;
        this.camera.setBackgroundColor(0x000000);
        this.background = this.add.image(512, 384, 'background').setAlpha(0.5);

        // Green drag trail
        this.dragLine = this.add.graphics();

        // Instructions
        this.msg_text = this.add.text(512, 50, 'Click ally → Drag waypoint OR Click enemy to lock-on', {
            fontFamily: 'Arial Black',
            fontSize: 20,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6,
            align: 'center'
        }).setOrigin(0.5);

        // === SPAWN ALLY SHIPS ===
        // for (let i = 0; i < 3; i++) {
        //     const shipSprite = this.add.image(0, 0, 'ally').setScale(0.9);

        //     const arrow = this.add.graphics();
        //     arrow.fillStyle(0x00ff00, 1);
        //     arrow.fillRect(-3, -20, 6, 25);
        //     arrow.beginPath();
        //     arrow.moveTo(0, -40);
        //     arrow.lineTo(12, -20);
        //     arrow.lineTo(-12, -20);
        //     arrow.closePath();
        //     arrow.fillPath();

        //     const outline = this.add.graphics();
        //     outline.lineStyle(3, 0x00ff00, 0);
        //     outline.strokeCircle(0, 0, 40);

        //     const container = this.add.container(200 + i * 200, 400, [shipSprite, arrow, outline]);
        //     this.physics.add.existing(container);

        //     const body = container.body as Phaser.Physics.Arcade.Body;
        //     body.setDamping(true).setDrag(0.98).setMaxVelocity(300);

        //     container.setData('ship', shipSprite);
        //     container.setData('arrow', arrow);
        //     container.setData('outline', outline);
        //     container.setData('waypoint', null);
        //     container.setData('moving', false);
        //     container.setData('rotating', false);
        //     container.setData('lockedTarget', null);

        //     this.allyShips.push(container);

        //     // Select ally ship
        //     shipSprite.setInteractive();
        //     shipSprite.on('pointerdown', () => {
        //         this.allyShips.forEach(s => {
        //             const o = s.getData('outline') as Phaser.GameObjects.Graphics;
        //             o.clear();
        //             o.lineStyle(3, 0x00ff00, 0);
        //             o.strokeCircle(0, 0, 40);
        //         });

        //         this.selectedShip = container;

        //         const selOutline = container.getData('outline') as Phaser.GameObjects.Graphics;
        //         selOutline.clear();
        //         selOutline.lineStyle(4, 0x00ff00, 1);
        //         selOutline.strokeCircle(0, 0, 40);
        //     });
        // }
        // === SPAWN ALLY SHIPS ===
        for (let i = 0; i < 3; i++) {
            const shipSprite = this.add.image(0, 0, 'ally').setScale(0.9);

            // ✅ Removed arrow code completely

            const outline = this.add.graphics();
            outline.lineStyle(3, 0x00ff00, 0);
            outline.strokeCircle(0, 0, 40);

            // Only sprite + outline
            const container = this.add.container(200 + i * 200, 400, [shipSprite, outline]);
            this.physics.add.existing(container);

            const body = container.body as Phaser.Physics.Arcade.Body;
            body.setDamping(true).setDrag(0.98).setMaxVelocity(300);

            container.setData('ship', shipSprite);
            container.setData('outline', outline);
            container.setData('waypoint', null);
            container.setData('moving', false);
            container.setData('rotating', false);
            container.setData('lockedTarget', null);

            this.allyShips.push(container);

            // Select ally ship
            shipSprite.setInteractive();
            shipSprite.on('pointerdown', () => {
                this.allyShips.forEach(s => {
                    const o = s.getData('outline') as Phaser.GameObjects.Graphics;
                    o.clear();
                    o.lineStyle(3, 0x00ff00, 0);
                    o.strokeCircle(0, 0, 40);
                });

                this.selectedShip = container;

                const selOutline = container.getData('outline') as Phaser.GameObjects.Graphics;
                selOutline.clear();
                selOutline.lineStyle(4, 0x00ff00, 1);
                selOutline.strokeCircle(0, 0, 40);
            });
        }

        // === SPAWN ENEMY SHIPS ===
        for (let i = 0; i < 2; i++) {
            const enemySprite = this.add.sprite(0, 0, 'enemy');

            const enemyOutline = this.add.graphics();
            enemyOutline.lineStyle(3, 0xff0000, 0); // invisible initially
            enemyOutline.strokeCircle(0, 0, 45);

            const enemyContainer = this.add.container(150 + i * 150, 200, [enemySprite, enemyOutline]);
            this.physics.add.existing(enemyContainer);

            const body = enemyContainer.body as Phaser.Physics.Arcade.Body;
            body.setCollideWorldBounds(true);
            this.randomizeEnemyVelocity(body);

            enemyContainer.setData('sprite', enemySprite);
            enemyContainer.setData('outline', enemyOutline);

            this.enemyShips.push(enemyContainer);

            // Click enemy to lock-on
            enemySprite.setInteractive();
            enemySprite.on('pointerdown', () => {
                if (this.selectedShip) {
                    // Hide all enemy outlines
                    this.enemyShips.forEach(e => {
                        const o = e.getData('outline') as Phaser.GameObjects.Graphics;
                        o.clear();
                        o.lineStyle(3, 0xff0000, 0);
                        o.strokeCircle(0, 0, 45);
                    });

                    // Lock-on
                    this.selectedShip.setData('lockedTarget', enemyContainer);
                    this.selectedShip.setData('waypoint', null);
                    this.selectedShip.setData('rotating', false);
                    this.selectedShip.setData('moving', true);

                    // Show red outline on locked enemy
                    const selOutline = enemyContainer.getData('outline') as Phaser.GameObjects.Graphics;
                    selOutline.clear();
                    selOutline.lineStyle(4, 0xff0000, 1);
                    selOutline.strokeCircle(0, 0, 45);
                }
            });
        }

        // === INPUT HANDLERS ===
        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (this.selectedShip) {
                this.dragStart = new Phaser.Math.Vector2(pointer.x, pointer.y);
            }
        });

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            if (pointer.isDown && this.dragStart && this.selectedShip) {
                this.dragLine.clear();
                this.dragLine.lineStyle(3, 0x00ff00, 1);

                const end = new Phaser.Math.Vector2(pointer.x, pointer.y);
                this.dragLine.beginPath();
                this.dragLine.moveTo(this.dragStart.x, this.dragStart.y);
                this.dragLine.lineTo(end.x, end.y);
                this.dragLine.strokePath();

                // Arrowhead
                const angle = Phaser.Math.Angle.Between(this.dragStart.x, this.dragStart.y, end.x, end.y);
                const arrowSize = 12;
                this.dragLine.fillStyle(0x00ff00, 1);
                this.dragLine.beginPath();
                this.dragLine.moveTo(end.x, end.y);
                this.dragLine.lineTo(
                    end.x - arrowSize * Math.cos(angle - Math.PI / 6),
                    end.y - arrowSize * Math.sin(angle - Math.PI / 6)
                );
                this.dragLine.lineTo(
                    end.x - arrowSize * Math.cos(angle + Math.PI / 6),
                    end.y - arrowSize * Math.sin(angle + Math.PI / 6)
                );
                this.dragLine.closePath();
                this.dragLine.fillPath();
            }
        });

        this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
            if (this.selectedShip && this.dragStart) {
                this.dragEnd = new Phaser.Math.Vector2(pointer.x, pointer.y);
                this.dragLine.clear();

                if (this.dragStart.distance(this.dragEnd) > 10) {
                    this.selectedShip.setData('waypoint', this.dragEnd.clone());
                    this.selectedShip.setData('lockedTarget', null); // cancel lock-on
                    this.selectedShip.setData('rotating', true);
                    this.selectedShip.setData('moving', false);

                    // remove red circle on enemies
                    this.enemyShips.forEach(e => {
                        const o = e.getData('outline') as Phaser.GameObjects.Graphics;
                        o.clear();
                        o.lineStyle(3, 0xff0000, 0);
                        o.strokeCircle(0, 0, 45);
                    });
                }
            }
            this.dragStart = null;
        });
    }

    update() {
        // Update enemy wandering
        this.enemyShips.forEach(enemy => {
            if (Phaser.Math.Between(0, 1000) < 5) {
                this.randomizeEnemyVelocity(enemy.body as Phaser.Physics.Arcade.Body);
            }
        });

        // Update ally ships
        this.allyShips.forEach((ship) => {
            const body = ship.body as Phaser.Physics.Arcade.Body;
            const targetEnemy: Phaser.GameObjects.Container | null = ship.getData('lockedTarget');
            let waypoint: Phaser.Math.Vector2 | null = ship.getData('waypoint');

            // If locked-on → waypoint = enemy
            if (targetEnemy) {
                waypoint = new Phaser.Math.Vector2(targetEnemy.x, targetEnemy.y);
            }

            if (!waypoint) return;

            const dx = waypoint.x - ship.x;
            const dy = waypoint.y - ship.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            const targetAngle = Phaser.Math.Angle.Between(ship.x, ship.y, waypoint.x, waypoint.y);
            const currentAngle = ship.rotation;

            // Always rotate toward target (enemy or waypoint)
            const newAngle = Phaser.Math.Angle.RotateTo(currentAngle, targetAngle, 0.03);
            ship.rotation = newAngle;

            // If facing target closely enough → thrust forward
            if (Phaser.Math.Within(Phaser.Math.Angle.Wrap(targetAngle - newAngle), 0, 0.08)) {
                if (distance > 20) {
                    const thrust = this.physics.velocityFromRotation(ship.rotation, 150);
                    body.setVelocity(thrust.x, thrust.y);
                } else {
                    // Reached waypoint
                    body.setVelocity(0, 0);

                    if (!targetEnemy) {
                        // Stop if it was a drag waypoint
                        ship.setData('waypoint', null);
                        ship.setData('moving', false);
                        ship.setData('rotating', false);
                    }
                }
            } else {
                // Still rotating → stop movement
                body.setVelocity(0, 0);
            }
        });

        // Wrap around screen
        this.allyShips.forEach((ship) => {
            this.physics.world.wrap(ship, 50);
        });
        this.enemyShips.forEach((enemy) => {
            this.physics.world.wrap(enemy, 50);
        });
    }

    // Utility: randomize enemy velocity
    randomizeEnemyVelocity(body: Phaser.Physics.Arcade.Body) {
        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const speed = Phaser.Math.Between(50, 120);
        body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
}
