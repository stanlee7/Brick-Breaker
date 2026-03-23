import React, { useEffect, useRef } from 'react';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;

    // Game state
    let score = 0;
    let lives = 3;
    let isGameOver = false;
    let isWin = false;
    let animationFrameId: number;

    // Paddle
    const paddleHeight = 12;
    const paddleWidth = 120;
    let paddleX = (canvas.width - paddleWidth) / 2;
    let rightPressed = false;
    let leftPressed = false;

    // Ball
    const ballRadius = 8;
    let x = canvas.width / 2;
    let y = canvas.height - 30;
    let dx = 5;
    let dy = -5;

    // Bricks
    const brickRowCount = 6;
    const brickColumnCount = 9;
    const brickWidth = 72;
    const brickHeight = 24;
    const brickPadding = 12;
    const brickOffsetTop = 60;
    const brickOffsetLeft = 28;

    const bricks: { x: number; y: number; status: number; color: string }[][] = [];
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7'];

    const initBricks = () => {
      for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
          bricks[c][r] = { x: 0, y: 0, status: 1, color: colors[r % colors.length] };
        }
      }
    };
    initBricks();

    // Event listeners
    const keyDownHandler = (e: KeyboardEvent) => {
      if (e.key === 'Right' || e.key === 'ArrowRight') {
        rightPressed = true;
      } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        leftPressed = true;
      }
    };

    const keyUpHandler = (e: KeyboardEvent) => {
      if (e.key === 'Right' || e.key === 'ArrowRight') {
        rightPressed = false;
      } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        leftPressed = false;
      }
    };

    const mouseMoveHandler = (e: MouseEvent) => {
      const relativeX = e.clientX - canvas.getBoundingClientRect().left;
      // Scale relativeX to canvas internal width if CSS scales it
      const scaleX = canvas.width / canvas.getBoundingClientRect().width;
      const scaledX = relativeX * scaleX;
      
      if (scaledX > 0 && scaledX < canvas.width) {
        paddleX = scaledX - paddleWidth / 2;
      }
    };

    const touchMoveHandler = (e: TouchEvent) => {
      e.preventDefault();
      const relativeX = e.touches[0].clientX - canvas.getBoundingClientRect().left;
      const scaleX = canvas.width / canvas.getBoundingClientRect().width;
      const scaledX = relativeX * scaleX;

      if (scaledX > 0 && scaledX < canvas.width) {
        paddleX = scaledX - paddleWidth / 2;
      }
    };

    document.addEventListener('keydown', keyDownHandler, false);
    document.addEventListener('keyup', keyUpHandler, false);
    canvas.addEventListener('mousemove', mouseMoveHandler, false);
    canvas.addEventListener('touchmove', touchMoveHandler, { passive: false });

    // Collision detection
    const collisionDetection = () => {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          const b = bricks[c][r];
          if (b.status === 1) {
            if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
              dy = -dy;
              b.status = 0;
              score += 10;
              if (score === brickRowCount * brickColumnCount * 10) {
                isWin = true;
              }
            }
          }
        }
      }
    };

    // Drawing functions
    const drawBall = () => {
      ctx.beginPath();
      ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.closePath();
    };

    const drawPaddle = () => {
      ctx.beginPath();
      ctx.roundRect(paddleX, canvas.height - paddleHeight - 10, paddleWidth, paddleHeight, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.closePath();
    };

    const drawBricks = () => {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          if (bricks[c][r].status === 1) {
            const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
            const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
            bricks[c][r].x = brickX;
            bricks[c][r].y = brickY;
            ctx.beginPath();
            ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
            ctx.fillStyle = bricks[c][r].color;
            ctx.fill();
            ctx.closePath();
          }
        }
      }
    };

    const drawScore = () => {
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'left';
      ctx.fillText('SCORE: ' + score, 28, 30);
    };

    const drawLives = () => {
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.fillText('LIVES: ' + lives, canvas.width - 28, 30);
    };

    const drawGameOver = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = 'bold 48px Inter, sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
      ctx.font = '24px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Click or tap to restart', canvas.width / 2, canvas.height / 2 + 50);
    };

    const drawWin = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = 'bold 48px Inter, sans-serif';
      ctx.fillStyle = '#22c55e';
      ctx.textAlign = 'center';
      ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2);
      ctx.font = '24px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Click or tap to play again', canvas.width / 2, canvas.height / 2 + 50);
    };

    const resetGame = () => {
      score = 0;
      lives = 3;
      isGameOver = false;
      isWin = false;
      x = canvas.width / 2;
      y = canvas.height - 30;
      dx = 5;
      dy = -5;
      paddleX = (canvas.width - paddleWidth) / 2;
      initBricks();
    };

    const clickHandler = () => {
      if (isGameOver || isWin) {
        resetGame();
      }
    };
    canvas.addEventListener('click', clickHandler);
    canvas.addEventListener('touchstart', clickHandler);

    // Main draw loop
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      drawBricks();
      drawBall();
      drawPaddle();
      drawScore();
      drawLives();

      if (isGameOver) {
        drawGameOver();
        animationFrameId = requestAnimationFrame(draw);
        return;
      }

      if (isWin) {
        drawWin();
        animationFrameId = requestAnimationFrame(draw);
        return;
      }

      collisionDetection();

      // Wall collision
      if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
      }
      if (y + dy < ballRadius) {
        dy = -dy;
      } else if (y + dy > canvas.height - ballRadius - 10) { // -10 for paddle offset
        // Paddle collision
        if (x > paddleX && x < paddleX + paddleWidth && y + dy < canvas.height - 10 + ballRadius) {
          // Calculate hit point on paddle (-1 to 1)
          const hitPoint = (x - (paddleX + paddleWidth / 2)) / (paddleWidth / 2);
          
          // Calculate new velocity based on hit point
          const speed = Math.sqrt(dx * dx + dy * dy);
          const maxBounceAngle = Math.PI / 3; // 60 degrees
          const bounceAngle = hitPoint * maxBounceAngle;
          
          dx = speed * Math.sin(bounceAngle);
          dy = -speed * Math.cos(bounceAngle);
          
          // Ensure minimum vertical speed to avoid horizontal bouncing forever
          if (Math.abs(dy) < 2) {
            dy = dy < 0 ? -2 : 2;
          }
        } else if (y + dy > canvas.height - ballRadius) {
          lives--;
          if (!lives) {
            isGameOver = true;
          } else {
            x = canvas.width / 2;
            y = canvas.height - 40;
            dx = 5 * (Math.random() > 0.5 ? 1 : -1);
            dy = -5;
            paddleX = (canvas.width - paddleWidth) / 2;
          }
        }
      }

      // Paddle movement
      if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 8;
      } else if (leftPressed && paddleX > 0) {
        paddleX -= 8;
      }

      x += dx;
      y += dy;

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener('keydown', keyDownHandler);
      document.removeEventListener('keyup', keyUpHandler);
      canvas.removeEventListener('mousemove', mouseMoveHandler);
      canvas.removeEventListener('touchmove', touchMoveHandler);
      canvas.removeEventListener('click', clickHandler);
      canvas.removeEventListener('touchstart', clickHandler);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 p-4 font-sans">
      <div className="mb-6 text-center">
        <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Brick Breaker</h1>
        <p className="text-slate-400">Use mouse, touch, or arrow keys to move the paddle</p>
      </div>
      <div className="relative w-full max-w-[800px] aspect-[4/3]">
        <canvas
          ref={canvasRef}
          className="w-full h-full bg-slate-900 shadow-2xl rounded-xl border border-slate-800"
          style={{ touchAction: 'none' }}
        />
      </div>
    </div>
  );
}
