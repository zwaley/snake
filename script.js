class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.gameOverElement = document.getElementById('gameOver');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartBtn = document.getElementById('restartBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        
        // 游戏设置
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 游戏状态
        this.snake = [{x: 10, y: 10}];
        this.food = {};
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.difficulty = 'medium';
        this.gameSpeed = 200;
        
        // 难度设置
        this.difficultySettings = {
            easy: { speed: 300, speedIncrease: 5 },
            medium: { speed: 200, speedIncrease: 10 },
            hard: { speed: 150, speedIncrease: 15 },
            expert: { speed: 100, speedIncrease: 20 }
        };
        
        this.difficultySelector = document.getElementById('difficulty');
        
        this.init();
    }
    
    init() {
        this.highScoreElement.textContent = this.highScore;
        this.generateFood();
        this.setupEventListeners();
        this.gameLoop();
    }
    
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'ArrowUp':
                case 'KeyW':
                    if (this.dy !== 1) {
                        this.dx = 0;
                        this.dy = -1;
                        if (!this.gameRunning) this.startGame();
                    }
                    e.preventDefault();
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    if (this.dy !== -1) {
                        this.dx = 0;
                        this.dy = 1;
                        if (!this.gameRunning) this.startGame();
                    }
                    e.preventDefault();
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    if (this.dx !== 1) {
                        this.dx = -1;
                        this.dy = 0;
                        if (!this.gameRunning) this.startGame();
                    }
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    if (this.dx !== -1) {
                        this.dx = 1;
                        this.dy = 0;
                        if (!this.gameRunning) this.startGame();
                    }
                    e.preventDefault();
                    break;
                case 'Space':
                    this.togglePause();
                    e.preventDefault();
                    break;
            }
            e.preventDefault();
        });
        
        // 触摸控制按钮
        document.getElementById('upBtn').addEventListener('click', () => {
            if (this.dy !== 1) {
                this.dx = 0;
                this.dy = -1;
                if (!this.gameRunning) this.startGame();
            }
        });
        
        document.getElementById('downBtn').addEventListener('click', () => {
            if (this.dy !== -1) {
                this.dx = 0;
                this.dy = 1;
                if (!this.gameRunning) this.startGame();
            }
        });
        
        document.getElementById('leftBtn').addEventListener('click', () => {
            if (this.dx !== 1) {
                this.dx = -1;
                this.dy = 0;
                if (!this.gameRunning) this.startGame();
            }
        });
        
        document.getElementById('rightBtn').addEventListener('click', () => {
            if (this.dx !== -1) {
                this.dx = 1;
                this.dy = 0;
                if (!this.gameRunning) this.startGame();
            }
        });
        
        this.pauseBtn.addEventListener('click', () => {
            this.togglePause();
        });
        
        this.restartBtn.addEventListener('click', () => {
            this.restartGame();
        });
        
        // 难度选择器事件监听
        this.difficultySelector.addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.gameSpeed = this.difficultySettings[this.difficulty].speed;
            if (!this.gameRunning) {
                // 如果游戏未运行，立即应用新难度
                this.restartGame();
            }
        });
        
        // 触摸滑动控制
        let touchStartX = 0;
        let touchStartY = 0;
        
        this.canvas.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            e.preventDefault();
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            if (!touchStartX || !touchStartY) return;
            
            let touchEndX = e.changedTouches[0].clientX;
            let touchEndY = e.changedTouches[0].clientY;
            
            let diffX = touchStartX - touchEndX;
            let diffY = touchStartY - touchEndY;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                // 水平滑动
                if (diffX > 0 && this.dx !== 1) {
                    // 向左滑动
                    this.dx = -1;
                    this.dy = 0;
                } else if (diffX < 0 && this.dx !== -1) {
                    // 向右滑动
                    this.dx = 1;
                    this.dy = 0;
                }
            } else {
                // 垂直滑动
                if (diffY > 0 && this.dy !== 1) {
                    // 向上滑动
                    this.dx = 0;
                    this.dy = -1;
                } else if (diffY < 0 && this.dy !== -1) {
                    // 向下滑动
                    this.dx = 0;
                    this.dy = 1;
                }
            }
            
            if (!this.gameRunning) this.startGame();
            e.preventDefault();
        });
    }
    
    startGame() {
        this.gameRunning = true;
        this.gamePaused = false;
        this.pauseBtn.textContent = '暂停';
        
        // 确保蛇有移动方向，如果没有设置默认向右移动
        if (this.dx === 0 && this.dy === 0) {
            this.dx = 1;
            this.dy = 0;
        }
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        this.pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';
    }
    
    generateFood() {
        this.food = {
            x: Math.floor(Math.random() * this.tileCount),
            y: Math.floor(Math.random() * this.tileCount)
        };
        
        // 确保食物不在蛇身上
        for (let segment of this.snake) {
            if (segment.x === this.food.x && segment.y === this.food.y) {
                this.generateFood();
                return;
            }
        }
    }
    
    update() {
        if (!this.gameRunning || this.gamePaused) return;
        
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // 检查自身碰撞
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        this.snake.unshift(head);
        
        // 检查食物碰撞
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreElement.textContent = this.score;
            this.generateFood();
        } else {
            this.snake.pop();
        }
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制蛇
        this.ctx.fillStyle = '#0f0';
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            if (i === 0) {
                // 蛇头用不同颜色
                this.ctx.fillStyle = '#0a0';
            } else {
                this.ctx.fillStyle = '#0f0';
            }
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        }
        
        // 绘制食物
        this.ctx.fillStyle = '#f00';
        this.ctx.fillRect(
            this.food.x * this.gridSize + 1,
            this.food.y * this.gridSize + 1,
            this.gridSize - 2,
            this.gridSize - 2
        );
        
        // 绘制网格线（可选）
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // 如果游戏暂停，显示暂停信息
        if (this.gamePaused) {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#000';
            this.ctx.font = '30px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('游戏暂停', this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.font = '16px Arial';
            this.ctx.fillText('按空格键或点击继续按钮恢复游戏', this.canvas.width / 2, this.canvas.height / 2 + 40);
        }
        
        // 如果游戏未开始，显示开始提示
        if (!this.gameRunning && !this.gamePaused) {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#000';
            this.ctx.font = '24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('按方向键开始游戏', this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.font = '16px Arial';
            this.ctx.fillText('或点击控制按钮', this.canvas.width / 2, this.canvas.height / 2 + 30);
        }
    }
    
    gameOver() {
        this.gameRunning = false;
        this.gamePaused = false;
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreElement.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
        
        this.finalScoreElement.textContent = this.score;
        this.gameOverElement.style.display = 'block';
    }
    
    restartGame() {
        this.snake = [{x: 10, y: 10}];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.scoreElement.textContent = this.score;
        this.gameRunning = false;
        this.gamePaused = false;
        this.pauseBtn.textContent = '暂停';
        this.gameOverElement.style.display = 'none';
        
        // 应用当前选择的难度
        this.difficulty = this.difficultySelector.value;
        this.gameSpeed = this.difficultySettings[this.difficulty].speed;
        
        this.generateFood();
    }
    
    gameLoop() {
        this.update();
        this.draw();
        
        // 根据难度和分数调整游戏速度
        const diffSetting = this.difficultySettings[this.difficulty];
        const speedDecrease = Math.floor(this.score / 50) * diffSetting.speedIncrease;
        const speed = Math.max(50, diffSetting.speed - speedDecrease);
        
        setTimeout(() => this.gameLoop(), speed);
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});

// 响应式画布大小调整
window.addEventListener('resize', () => {
    const canvas = document.getElementById('gameCanvas');
    const container = canvas.parentElement;
    const maxWidth = Math.min(400, container.clientWidth - 40);
    
    if (maxWidth < 400) {
        canvas.style.width = maxWidth + 'px';
        canvas.style.height = maxWidth + 'px';
    } else {
        canvas.style.width = '400px';
        canvas.style.height = '400px';
    }
});