const canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

const window_height = window.innerHeight;
const window_width = window.innerWidth;

canvas.height = window_height;
canvas.width = window_width;
canvas.style.background = "#ff8";

class Circle {
    constructor(x, y, radius, color, text, speed) {
        this.posX = x;
        this.posY = y;
        this.radius = radius;
        this.color = color;
        this.originalColor = color;
        this.text = text;
        this.speed = speed;
        // Dirección inicial aleatoria
        this.dx = (Math.random() < 0.5 ? 1 : -1) * this.speed;
        this.dy = (Math.random() < 0.5 ? 1 : -1) * this.speed;
    }

    draw(context) {
        context.beginPath();
        context.strokeStyle = this.color;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.font = "20px Arial";
        context.fillStyle = this.color;
        context.fillText(this.text, this.posX, this.posY);
        context.lineWidth = 5;
        context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
        context.stroke();
        context.closePath();
    }

    update(context, circles) {
        // Reset de color al inicio del frame
        this.color = this.originalColor;

        // Revisar colisiones con otros círculos
        circles.forEach(other => {
            if (this !== other) {
                if (this.checkCollision(other)) {
                    this.color = "#0000FF"; // Flash azul
                    this.resolveCollision(other); // Rebotar y SEPARAR
                }
            }
        });

        // Colisión con bordes
        if (this.posX + this.radius > window_width || this.posX - this.radius < 0) {
            this.dx = -this.dx;
        }
        if (this.posY + this.radius > window_height || this.posY - this.radius < 0) {
            this.dy = -this.dy;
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
        // 1. INVERTIR DIRECCIÓN (Rebote)
        this.dx = -this.dx;
        this.dy = -this.dy;
        
        // 2. RESOLUCIÓN ESTÁTICA (El truco para que no se traben)
        // Calculamos cuánto están metidos uno dentro del otro
        let dx = other.posX - this.posX;
        let dy = other.posY - this.posY;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let overlap = (this.radius + other.radius) - distance;

        // Movemos el círculo actual un poco hacia atrás para sacarlo del otro
        // Usamos una pequeña compensación basada en el vector unitario
        if (distance === 0) distance = 1; // Prevenir división por cero
        this.posX -= (overlap * (dx / distance)) / 2;
        this.posY -= (overlap * (dy / distance)) / 2;
    }
}

let circles = [];

function generateCircles(n) {
    for (let i = 0; i < n; i++) {
        let radius = Math.random() * 20 + 20;
        let x = Math.random() * (window_width - radius * 2) + radius;
        let y = Math.random() * (window_height - radius * 2) + radius;
        let color = `#${Math.floor(Math.random()*16777215).toString(16)}`;
        let speed = Math.random() * 4 + 1; // Velocidad 1 a 5
        let text = `C${i + 1}`;
        circles.push(new Circle(x, y, radius, color, text, speed));
    }
}

function animate() {
    ctx.clearRect(0, 0, window_width, window_height);
    circles.forEach(circle => circle.update(ctx, circles));
    requestAnimationFrame(animate);
}

generateCircles(20);
animate();