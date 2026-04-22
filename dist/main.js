import { Game } from "./game.js";
const bootstrap = () => {
    const canvas = document.getElementById("gameCanvas");
    if (!(canvas instanceof HTMLCanvasElement)) {
        throw new Error("Cannot find #gameCanvas");
    }
    const game = new Game(canvas);
    game.start();
    window.addEventListener("beforeunload", () => {
        game.destroy();
    });
};
bootstrap();
