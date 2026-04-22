import { Bird } from "./bird.js";
import { COLORS, GAME_CONFIG } from "./config.js";
import { PipeSystem } from "./pipe.js";

enum GameState {
  Ready = "ready",
  Playing = "playing",
  GameOver = "game-over",
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export class Game {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly bird = new Bird();
  private readonly pipeSystem = new PipeSystem();
  private state: GameState = GameState.Ready;
  private score = 0;
  private bestScore = 0;
  private lastTime = 0;
  private animationId = 0;
  private scorePopTimer = 0;
  private shakeTimer = 0;
  private readonly boundResize = () => this.resizeCanvas();
  private readonly boundInput = () => this.handleAction();
  private readonly boundKeyInput = (event: KeyboardEvent) => this.handleKeyDown(event);

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas 2D context is not available.");
    }
    this.ctx = context;
    this.resizeCanvas();
    this.bindEvents();
  }

  start(): void {
    this.lastTime = performance.now();
    this.animationId = requestAnimationFrame((t) => this.loop(t));
  }

  destroy(): void {
    cancelAnimationFrame(this.animationId);
    window.removeEventListener("resize", this.boundResize);
    this.canvas.removeEventListener("pointerdown", this.boundInput);
    window.removeEventListener("keydown", this.boundKeyInput);
  }

  private bindEvents(): void {
    window.addEventListener("resize", this.boundResize);
    this.canvas.addEventListener("pointerdown", this.boundInput, { passive: false });
    window.addEventListener("keydown", this.boundKeyInput);
  }

  private resizeCanvas(): void {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.floor(GAME_CONFIG.canvasWidth * dpr);
    this.canvas.height = Math.floor(GAME_CONFIG.canvasHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (event.code === "Space") {
      event.preventDefault();
      this.handleAction();
    }
  }

  private handleAction(): void {
    if (this.state === GameState.Ready) {
      this.startPlaying();
      return;
    }

    if (this.state === GameState.Playing) {
      this.bird.flap();
      return;
    }

    this.reset();
  }

  private startPlaying(): void {
    this.state = GameState.Playing;
    this.bird.flap();
  }

  private reset(): void {
    this.state = GameState.Ready;
    this.score = 0;
    this.scorePopTimer = 0;
    this.shakeTimer = 0;
    this.bird.reset();
    this.pipeSystem.reset();
  }

  private gameOver(): void {
    this.state = GameState.GameOver;
    this.bestScore = Math.max(this.bestScore, this.score);
    this.shakeTimer = GAME_CONFIG.screenShakeDuration;
  }

  private loop(timestamp: number): void {
    const deltaSeconds = clamp((timestamp - this.lastTime) / 1000, 0, 0.033);
    this.lastTime = timestamp;

    this.update(deltaSeconds);
    this.render();

    this.animationId = requestAnimationFrame((t) => this.loop(t));
  }

  private update(deltaSeconds: number): void {
    if (this.scorePopTimer > 0) {
      this.scorePopTimer = Math.max(0, this.scorePopTimer - deltaSeconds);
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - deltaSeconds);
    }

    if (this.state !== GameState.Playing) {
      if (this.state === GameState.Ready) {
        this.bird.update(deltaSeconds * 0.6);
      }
      return;
    }

    this.bird.update(deltaSeconds);
    this.pipeSystem.update(deltaSeconds);

    const gained = this.pipeSystem.checkAndConsumeScore(this.bird.x);
    if (gained > 0) {
      this.score += gained;
      this.scorePopTimer = GAME_CONFIG.scorePopDuration;
    }

    const hitbox = this.bird.getHitbox();
    const hitGround = hitbox.y + hitbox.height >= GAME_CONFIG.canvasHeight - GAME_CONFIG.groundHeight;
    const hitCeiling = hitbox.y <= 0;
    if (hitGround || hitCeiling || this.pipeSystem.checkCollision(hitbox)) {
      this.gameOver();
    }
  }

  private render(): void {
    this.ctx.clearRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);
    this.applyCameraShake();
    this.drawBackground();
    this.pipeSystem.draw(this.ctx);
    this.drawGround();
    this.bird.draw(this.ctx);
    this.drawUI();
    this.ctx.restore();
  }

  private applyCameraShake(): void {
    this.ctx.save();
    if (this.shakeTimer <= 0) {
      return;
    }
    const strength = (this.shakeTimer / GAME_CONFIG.screenShakeDuration) * GAME_CONFIG.screenShakeIntensity;
    const offsetX = (Math.random() * 2 - 1) * strength;
    const offsetY = (Math.random() * 2 - 1) * strength;
    this.ctx.translate(offsetX, offsetY);
  }

  private drawBackground(): void {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.canvasHeight);
    gradient.addColorStop(0, COLORS.skyTop);
    gradient.addColorStop(1, COLORS.skyBottom);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);
  }

  private drawGround(): void {
    const groundY = GAME_CONFIG.canvasHeight - GAME_CONFIG.groundHeight;
    this.ctx.fillStyle = COLORS.ground;
    this.ctx.fillRect(0, groundY, GAME_CONFIG.canvasWidth, GAME_CONFIG.groundHeight);
    this.ctx.fillStyle = COLORS.groundStripe;
    for (let x = 0; x < GAME_CONFIG.canvasWidth; x += 34) {
      this.ctx.fillRect(x, groundY + 10, 22, 8);
    }
  }

  private drawUI(): void {
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";

    const scoreScale = this.scorePopTimer > 0 ? 1 + 0.22 * (this.scorePopTimer / GAME_CONFIG.scorePopDuration) : 1;
    this.ctx.save();
    this.ctx.translate(GAME_CONFIG.canvasWidth / 2, 86);
    this.ctx.scale(scoreScale, scoreScale);
    this.ctx.fillStyle = COLORS.textShadow;
    this.ctx.font = "bold 62px Arial";
    this.ctx.fillText(String(this.score), 2, 2);
    this.ctx.fillStyle = COLORS.white;
    this.ctx.fillText(String(this.score), 0, 0);
    this.ctx.restore();

    if (this.state === GameState.Ready) {
      this.drawCenteredTip("点击 / 空格 开始");
    } else if (this.state === GameState.GameOver) {
      this.drawGameOverPanel();
    }
  }

  private drawCenteredTip(text: string): void {
    this.ctx.fillStyle = "rgba(0,0,0,0.36)";
    this.ctx.font = "bold 36px Arial";
    this.ctx.fillText(text, GAME_CONFIG.canvasWidth / 2 + 2, GAME_CONFIG.canvasHeight * 0.35 + 2);
    this.ctx.fillStyle = COLORS.white;
    this.ctx.fillText(text, GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight * 0.35);
  }

  private drawGameOverPanel(): void {
    const panelWidth = GAME_CONFIG.canvasWidth * 0.74;
    const panelHeight = 240;
    const panelX = (GAME_CONFIG.canvasWidth - panelWidth) / 2;
    const panelY = GAME_CONFIG.canvasHeight * 0.3;

    this.ctx.fillStyle = "rgba(35, 41, 52, 0.42)";
    this.ctx.fillRect(panelX + 5, panelY + 5, panelWidth, panelHeight);

    this.ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    this.ctx.fillRect(panelX, panelY, panelWidth, panelHeight);

    this.ctx.fillStyle = "#2d343f";
    this.ctx.font = "bold 48px Arial";
    this.ctx.fillText("Game Over", GAME_CONFIG.canvasWidth / 2, panelY + 56);

    this.ctx.font = "bold 34px Arial";
    this.ctx.fillText(`Score: ${this.score}`, GAME_CONFIG.canvasWidth / 2, panelY + 126);
    this.ctx.fillText(`Best: ${this.bestScore}`, GAME_CONFIG.canvasWidth / 2, panelY + 172);

    this.ctx.font = "bold 26px Arial";
    this.ctx.fillStyle = "#4e5968";
    this.ctx.fillText("点击 / 空格 重新开始", GAME_CONFIG.canvasWidth / 2, panelY + 214);
  }
}
