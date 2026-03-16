const canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

const window_height = window.innerHeight;
const window_width = window.innerWidth;
canvas.height = window_height;
canvas.width = window_width;

// 1. FONDO
canvas.style.backgroundImage = "url('img/fondo.png')"; 
canvas.style.backgroundSize = "cover";
canvas.style.backgroundPosition = "center";

// 2. CONFIGURACIÓN DE IMÁGENES Y VELOCIDAD
const ghostFiles = {
    'red': 'img/blinky.png',
    'pink': 'img/rosa.png',
    'cyan': 'img/azul.png',
    'orange': 'img/naranja.png',
    'scared': 'img/asustado.png' 
};

const loadedImages = {};
let imagesToLoad = Object.keys(ghostFiles).length;
let score = 0;
let currentDifficulty = "baja"; 
let globalGhostCounter = 0; 

// Pre-carga
for (let key in ghostFiles) {
    loadedImages[key] = new Image();
    loadedImages[key].src = ghostFiles[key];
    loadedImages[key].onload = () => {
        imagesToLoad--;
        if (imagesToLoad === 0) {
            generateGhosts(20);
            animate();
        }
    };
}

class Ghost {
    constructor(x, y, radius, type, text, baseSpeed) {
        this.posX = x;
        this.posY = y;
        this.radius = radius;
        this.type = type;
        this.currentType = type; 
        this.text = text;
        this.baseSpeed = baseSpeed;
        this.updateVelocity();
    }

    updateVelocity() {
        let multiplier = 1;
        if (score > 15) multiplier = 2.5;      
        else if (score > 10) multiplier = 1.7; 

        this.dx = (Math.random() - 0.5) * (this.baseSpeed * multiplier);
        this.dy = Math.abs(this.baseSpeed * multiplier); // Siempre inician cayendo
    }

    draw(context) {
        let img = loadedImages[this.currentType];
        const size = this.radius * 2.5; 
        context.drawImage(img, this.posX - size/2, this.posY - size/2, size, size);

        context.fillStyle = "white";
        context.textAlign = "center";
        context.font = "bold 14px Arial";
        context.fillText(this.text, this.posX, this.posY + this.radius + 10);
    }

    update(context, ghosts) {
        this.currentType = this.type;

        ghosts.forEach(other => {
            if (this !== other && this.checkCollision(other)) {
                this.currentType = 'scared';
                this.resolveCollision(other);
            }
        });

        // 1. Rebotes laterales
        if (this.posX + this.radius >= window_width) this.dx = -Math.abs(this.dx);
        if (this.posX - this.radius <= 0) this.dx = Math.abs(this.dx);

        // 2. ¡EL ARREGLO! Rebote en el techo
        // Si la posición es menor a 0 (sale por arriba) Y se está moviendo hacia arriba (dy < 0)
        if (this.posY - this.radius <= 0 && this.dy < 0) {
            this.dy = Math.abs(this.dy); // Lo obligamos a moverse hacia abajo nuevamente
        }

        // 3. Caída indefinida (Teletransporte al techo SOLO si salen por abajo)
        if (this.posY - this.radius > window_height) {
            this.posY = -this.radius;
            this.posX = Math.random() * (window_width - this.radius * 2) + this.radius;
            // Aseguramos que siempre caiga al reaparecer
            this.dy = Math.abs(this.dy); 
        }

        this.posX += this.dx;
        this.posY += this.dy;
        this.draw(context);
    }

    checkCollision(other) {
        let dx = other.posX - this.posX;
        let dy = other.posY - this.posY;
        let distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (this.radius + other.radius);
    }

    resolveCollision(other) {
        this.dx = -this.dx;
        this.dy = -this.dy;
        let dx = other.posX - this.posX;
        let dy = other.posY - this.posY;
        let distance = Math.sqrt(dx * dx + dy * dy) || 1;
        let overlap = (this.radius + other.radius) - distance;
        this.posX -= (overlap * (dx / distance)) / 2;
        this.posY -= (overlap * (dy / distance)) / 2;
    }

    isPointInside(mouseX, mouseY) {
        const distance = Math.sqrt(Math.pow(mouseX - this.posX, 2) + Math.pow(mouseY - this.posY, 2));
        return distance <= this.radius;
    }
}

let ghostsArray = [];

function drawScore() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(window_width - 180, 10, 170, 60);
    ctx.strokeStyle = "yellow";
    ctx.strokeRect(window_width - 180, 10, 170, 60);
    
    ctx.fillStyle = "yellow";
    ctx.font = "bold 18px Arial";
    ctx.fillText(`PUNTOS: ${score}`, window_width - 95, 35);
    
    let label = "BAJA";
    ctx.fillStyle = "#00ff00";
    if (score > 15) { label = "ALTA"; ctx.fillStyle = "red"; }
    else if (score > 10) { label = "MEDIA"; ctx.fillStyle = "orange"; }
    
    ctx.font = "bold 12px Arial";
    ctx.fillText(`VELOCIDAD: ${label}`, window_width - 95, 55);
}

function checkSpeedUpgrade() {
    if (score === 11 && currentDifficulty === "baja") {
        currentDifficulty = "media";
        ghostsArray.forEach(g => g.updateVelocity());
    } else if (score === 16 && currentDifficulty === "media") {
        currentDifficulty = "alta";
        ghostsArray.forEach(g => g.updateVelocity());
    }
}

canvas.addEventListener("mousedown", (event) => {
    const mouseX = event.offsetX;
    const mouseY = event.offsetY;
    
    for (let i = ghostsArray.length - 1; i >= 0; i--) {
        if (ghostsArray[i].isPointInside(mouseX, mouseY)) {
            ghostsArray.splice(i, 1);
            score++;
            checkSpeedUpgrade(); 
            addSingleGhost(false); 
            break;
        }
    }
});

function addSingleGhost(isInitial = false) {
    const types = ['red', 'pink', 'cyan', 'orange'];
    let radius = 25;
    
    let x = Math.random() * (window_width - radius * 2) + radius;
    let y = isInitial ? (Math.random() * (window_height - radius * 2) + radius) : -radius; 
    
    let type = types[Math.floor(Math.random() * types.length)];
    let baseSpeed = Math.random() * 3 + 1;
    
    globalGhostCounter++; 
    ghostsArray.push(new Ghost(x, y, radius, type, `G${globalGhostCounter}`, baseSpeed));
}

function generateGhosts(n) {
    for (let i = 0; i < n; i++) {
        addSingleGhost(true); 
    }
}

function animate() {
    ctx.clearRect(0, 0, window_width, window_height);
    ghostsArray.forEach(ghost => ghost.update(ctx, ghostsArray));
    drawScore();
    requestAnimationFrame(animate);
}