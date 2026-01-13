// Progressive Web Animation
class WebAnimation {
    constructor() {
        this.container = document.getElementById('web-background');
        this.nodes = [];
        this.lines = [];
        this.connections = [];
        
        this.config = {
            nodeCount: 50,
            lineCount: 80,
            maxDistance: 300,
            nodeSize: { min: 3, max: 6 },
            lineWidth: { min: 1, max: 2 },
            colors: {
                primary: '#6366f1',
                secondary: '#8b5cf6',
                accent: '#10b981'
            }
        };
        
        this.mouse = { x: 0, y: 0 };
        this.isMobile = window.innerWidth <= 768;
        
        this.init();
    }
    
    init() {
        if (!this.container) {
            console.error('Web background container not found');
            return;
        }
        
        // Adjust config for mobile
        if (this.isMobile) {
            this.config.nodeCount = 30;
            this.config.lineCount = 50;
            this.config.maxDistance = 200;
        }
        
        this.createNodes();
        this.createLines();
        this.createConnections();
        this.addEventListeners();
        this.startAnimation();
        
        console.log('Web animation initialized with', this.nodes.length, 'nodes and', this.lines.length, 'lines');
    }
    
    createNodes() {
        for (let i = 0; i < this.config.nodeCount; i++) {
            const node = document.createElement('div');
            node.className = `web-node type-${Math.floor(Math.random() * 3) + 1}`;
            
            const size = Math.random() * 
                (this.config.nodeSize.max - this.config.nodeSize.min) + 
                this.config.nodeSize.min;
            
            const nodeData = {
                element: node,
                x: Math.random() * 100,
                y: Math.random() * 100,
                size: size,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                originalX: 0,
                originalY: 0,
                type: Math.floor(Math.random() * 3) + 1,
                pulseOffset: Math.random() * Math.PI * 2
            };
            
            this.nodes.push(nodeData);
            this.container.appendChild(node);
            
            this.updateNodePosition(nodeData);
        }
    }
    
    createLines() {
        for (let i = 0; i < this.config.lineCount; i++) {
            const line = document.createElement('div');
            line.className = `web-line type-${Math.floor(Math.random() * 3) + 1}`;
            
            const lineData = {
                element: line,
                nodeA: null,
                nodeB: null,
                width: Math.random() * 
                    (this.config.lineWidth.max - this.config.lineWidth.min) + 
                    this.config.lineWidth.min,
                opacity: 0.1 + Math.random() * 0.2,
                pulseSpeed: 0.5 + Math.random() * 1
            };
            
            this.lines.push(lineData);
            this.container.appendChild(line);
        }
    }
    
    createConnections() {
        // Create connections between nodes
        this.connections = [];
        
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const distance = this.calculateDistance(
                    this.nodes[i].x, this.nodes[i].y,
                    this.nodes[j].x, this.nodes[j].y
                );
                
                if (distance < this.config.maxDistance) {
                    this.connections.push({
                        nodeA: this.nodes[i],
                        nodeB: this.nodes[j],
                        distance: distance,
                        strength: 1 - (distance / this.config.maxDistance)
                    });
                }
            }
        }
        
        // Assign lines to connections
        let lineIndex = 0;
        for (const connection of this.connections) {
            if (lineIndex >= this.lines.length) break;
            
            this.lines[lineIndex].nodeA = connection.nodeA;
            this.lines[lineIndex].nodeB = connection.nodeB;
            this.updateLine(this.lines[lineIndex]);
            lineIndex++;
        }
    }
    
    calculateDistance(x1, y1, x2, y2) {
        const dx = (x1 - x2) * window.innerWidth / 100;
        const dy = (y1 - y2) * window.innerHeight / 100;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    updateNodePosition(node) {
        const x = (node.x / 100) * window.innerWidth;
        const y = (node.y / 100) * window.innerHeight;
        
        node.element.style.cssText = `
            left: ${x}px;
            top: ${y}px;
            width: ${node.size}px;
            height: ${node.size}px;
        `;
    }
    
    updateLine(line) {
        if (!line.nodeA || !line.nodeB) return;
        
        const x1 = (line.nodeA.x / 100) * window.innerWidth;
        const y1 = (line.nodeA.y / 100) * window.innerHeight;
        const x2 = (line.nodeB.x / 100) * window.innerWidth;
        const y2 = (line.nodeB.y / 100) * window.innerHeight;
        
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        
        line.element.style.cssText = `
            left: ${x1}px;
            top: ${y1}px;
            width: ${length}px;
            height: ${line.width}px;
            transform: rotate(${angle}deg);
            opacity: ${line.opacity};
        `;
    }
    
    addEventListeners() {
        window.addEventListener('resize', () => {
            this.isMobile = window.innerWidth <= 768;
            this.updateAllPositions();
        });
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        window.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.mouse.x = e.touches[0].clientX;
            this.mouse.y = e.touches[0].clientY;
        }, { passive: false });
    }
    
    updateAllPositions() {
        this.nodes.forEach(node => this.updateNodePosition(node));
        this.lines.forEach(line => this.updateLine(line));
    }
    
    startAnimation() {
        let lastTime = 0;
        const animate = (currentTime) => {
            const deltaTime = currentTime - lastTime;
            lastTime = currentTime;
            
            this.updateNodes(deltaTime);
            this.updateLines(deltaTime);
            this.applyMouseInfluence();
            
            requestAnimationFrame(animate);
        };
        
        requestAnimationFrame(animate);
    }
    
    updateNodes(deltaTime) {
        const time = Date.now() * 0.001;
        
        for (const node of this.nodes) {
            // Save original position
            if (!node.originalX) {
                node.originalX = node.x;
                node.originalY = node.y;
            }
            
            // Float animation
            node.x = node.originalX + Math.sin(time + node.pulseOffset) * 2;
            node.y = node.originalY + Math.cos(time * 1.3 + node.pulseOffset) * 1.5;
            
            // Apply velocity
            node.x += node.vx;
            node.y += node.vy;
            
            // Keep within bounds
            if (node.x < 0 || node.x > 100) node.vx *= -1;
            if (node.y < 0 || node.y > 100) node.vy *= -1;
            node.x = Math.max(0, Math.min(100, node.x));
            node.y = Math.max(0, Math.min(100, node.y));
            
            this.updateNodePosition(node);
        }
    }
    
    updateLines(deltaTime) {
        const time = Date.now() * 0.001;
        
        for (const line of this.lines) {
            if (!line.nodeA || !line.nodeB) continue;
            
            // Update line opacity with pulse
            const pulse = Math.sin(time * line.pulseSpeed) * 0.5 + 0.5;
            line.element.style.opacity = line.opacity * (0.8 + pulse * 0.4);
            
            this.updateLine(line);
        }
    }
    
    applyMouseInfluence() {
        if (!this.mouse.x && !this.mouse.y) return;
        
        const mouseXPercent = (this.mouse.x / window.innerWidth) * 100;
        const mouseYPercent = (this.mouse.y / window.innerHeight) * 100;
        const influenceRadius = this.isMobile ? 15 : 20;
        
        for (const node of this.nodes) {
            const distance = this.calculateDistance(
                node.x, node.y,
                mouseXPercent, mouseYPercent
            );
            
            if (distance < influenceRadius * (window.innerWidth / 100)) {
                const force = (influenceRadius - distance / (window.innerWidth / 100)) / influenceRadius;
                const angle = Math.atan2(
                    mouseYPercent - node.y,
                    mouseXPercent - node.x
                );
                
                node.vx -= Math.cos(angle) * force * 0.1;
                node.vy -= Math.sin(angle) * force * 0.1;
            }
        }
    }
    
    // Public method to reset animation
    reset() {
        this.nodes.forEach(node => {
            if (node.element && node.element.parentNode) {
                node.element.parentNode.removeChild(node.element);
            }
        });
        
        this.lines.forEach(line => {
            if (line.element && line.element.parentNode) {
                line.element.parentNode.removeChild(line.element);
            }
        });
        
        this.nodes = [];
        this.lines = [];
        this.connections = [];
        
        this.createNodes();
        this.createLines();
        this.createConnections();
    }
}

// Initialize web animation when page loads
window.addEventListener('DOMContentLoaded', () => {
    // Create web background container if it doesn't exist
    if (!document.getElementById('web-background')) {
        const webBg = document.createElement('div');
        webBg.id = 'web-background';
        document.body.insertBefore(webBg, document.body.firstChild);
    }
    
    // Start animation
    window.webAnimation = new WebAnimation();
});

// Export for debugging
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WebAnimation;
}