import { COLORS, GAME_CONFIG } from "./config.js";
const randomInRange = (min, max) => Math.random() * (max - min) + min;
const intersects = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
export class PipeSystem {
    constructor() {
        this.pipes = [];
        this.spawnTimer = 0;
    }
    reset() {
        this.pipes.length = 0;
        this.spawnTimer = 0;
    }
    update(deltaSeconds) {
        this.spawnTimer += deltaSeconds;
        if (this.spawnTimer >= GAME_CONFIG.pipeSpawnInterval) {
            this.spawnTimer = 0;
            this.spawnPipe();
        }
        for (const pipe of this.pipes) {
            pipe.x -= GAME_CONFIG.pipeSpeed * deltaSeconds;
        }
        while (this.pipes.length > 0 && this.pipes[0].x + GAME_CONFIG.pipeWidth < -2) {
            this.pipes.shift();
        }
    }
    spawnPipe() {
        const maxTopHeight = GAME_CONFIG.canvasHeight - GAME_CONFIG.groundHeight - GAME_CONFIG.gapSize - GAME_CONFIG.minPipeTopHeight;
        const topHeight = randomInRange(GAME_CONFIG.minPipeTopHeight, maxTopHeight);
        this.pipes.push({
            x: GAME_CONFIG.canvasWidth + GAME_CONFIG.pipeWidth,
            topHeight,
            passed: false,
        });
    }
    checkAndConsumeScore(birdX) {
        let gained = 0;
        for (const pipe of this.pipes) {
            const centerX = pipe.x + GAME_CONFIG.pipeWidth / 2;
            if (!pipe.passed && birdX > centerX) {
                pipe.passed = true;
                gained += 1;
            }
        }
        return gained;
    }
    checkCollision(birdRect) {
        for (const pipe of this.pipes) {
            const topRect = {
                x: pipe.x,
                y: 0,
                width: GAME_CONFIG.pipeWidth,
                height: pipe.topHeight,
            };
            const bottomRect = {
                x: pipe.x,
                y: pipe.topHeight + GAME_CONFIG.gapSize,
                width: GAME_CONFIG.pipeWidth,
                height: GAME_CONFIG.canvasHeight - GAME_CONFIG.groundHeight - (pipe.topHeight + GAME_CONFIG.gapSize),
            };
            if (intersects(birdRect, topRect) || intersects(birdRect, bottomRect)) {
                return true;
            }
        }
        return false;
    }
    draw(ctx) {
        for (const pipe of this.pipes) {
            this.drawPipePair(ctx, pipe.x, pipe.topHeight);
        }
    }
    drawPipePair(ctx, x, topHeight) {
        const bottomY = topHeight + GAME_CONFIG.gapSize;
        const bottomHeight = GAME_CONFIG.canvasHeight - GAME_CONFIG.groundHeight - bottomY;
        this.drawSinglePipe(ctx, x, 0, GAME_CONFIG.pipeWidth, topHeight, true);
        this.drawSinglePipe(ctx, x, bottomY, GAME_CONFIG.pipeWidth, bottomHeight, false);
    }
    drawSinglePipe(ctx, x, y, width, height, isTop) {
        if (height <= 0) {
            return;
        }
        ctx.fillStyle = COLORS.pipeMain;
        ctx.fillRect(x, y, width, height);
        ctx.fillStyle = COLORS.pipeEdge;
        ctx.fillRect(x, y, 8, height);
        ctx.fillRect(x + width - 8, y, 8, height);
        const capHeight = 28;
        const capWidth = width + 14;
        const capX = x - 7;
        const capY = isTop ? y + height - capHeight : y;
        ctx.fillStyle = COLORS.pipeCap;
        ctx.fillRect(capX, capY, capWidth, capHeight);
        ctx.fillStyle = COLORS.pipeEdge;
        ctx.fillRect(capX, capY, 6, capHeight);
        ctx.fillRect(capX + capWidth - 6, capY, 6, capHeight);
    }
}
