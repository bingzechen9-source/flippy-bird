import { COLORS, GAME_CONFIG } from "./config.js";

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const lerp = (start: number, end: number, t: number): number => start + (end - start) * t;

export class Bird {
  public x: number;
  public y: number;
  public velocityY: number;
  public rotationRad: number;
  public readonly width: number;
  public readonly height: number;

  constructor() {
    this.width = GAME_CONFIG.birdWidth;
    this.height = GAME_CONFIG.birdHeight;
    this.x = GAME_CONFIG.canvasWidth * GAME_CONFIG.birdStartXRatio;
    this.y = GAME_CONFIG.canvasHeight * GAME_CONFIG.birdStartYRatio;
    this.velocityY = 0;
    this.rotationRad = 0;
  }

  reset(): void {
    this.x = GAME_CONFIG.canvasWidth * GAME_CONFIG.birdStartXRatio;
    this.y = GAME_CONFIG.canvasHeight * GAME_CONFIG.birdStartYRatio;
    this.velocityY = 0;
    this.rotationRad = 0;
  }

  flap(): void {
    this.velocityY = GAME_CONFIG.jumpForce;
  }

  update(deltaSeconds: number): void {
    this.velocityY += GAME_CONFIG.gravity * deltaSeconds;
    this.velocityY = Math.min(this.velocityY, GAME_CONFIG.maxFallSpeed);
    this.y += this.velocityY * deltaSeconds;

    const t = clamp((this.velocityY + 320) / 1180, 0, 1);
    const targetDeg = lerp(GAME_CONFIG.birdRotationUpDeg, GAME_CONFIG.birdRotationDownDeg, t);
    this.rotationRad = (targetDeg * Math.PI) / 180;
  }

  getHitbox(): Rect {
    const paddingX = 7;
    const paddingY = 5;
    return {
      x: this.x - this.width / 2 + paddingX,
      y: this.y - this.height / 2 + paddingY,
      width: this.width - paddingX * 2,
      height: this.height - paddingY * 2,
    };
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotationRad);

    ctx.fillStyle = COLORS.birdBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.birdWing;
    ctx.beginPath();
    ctx.ellipse(-4, 3, this.width * 0.18, this.height * 0.26, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.white;
    ctx.beginPath();
    ctx.arc(10, -7, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(12, -7, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.birdBeak;
    ctx.beginPath();
    ctx.moveTo(this.width / 2 - 2, 0);
    ctx.lineTo(this.width / 2 + 14, 4);
    ctx.lineTo(this.width / 2 - 2, 8);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
