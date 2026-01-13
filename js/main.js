// Main Application Logic
class GameStore {
    constructor() {
        this.games = [];
        this.filteredGames = [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        
        this.init();
    }
    
    async init() {
        await this.loadGames();
        this.renderGames();
        this.setupEventListeners();
        this.checkCart();
    }
    
    async loadGames() {
        // Mock game data - in real app this would come from API
        this.games = [
            {
                id: 1,
                title: "Cyberpunk 2077",
                description: "Открытый мир в жанре киберпанк от создателей Ведьмака",
                price: 1999,
                originalPrice: 2999,
                category: "rpg",
                platform: "pc",
                rating: 4.5,
                icon: "fas fa-robot",
                imageColor: "linear-gradient(135deg, #1e1b4b, #312e81)",
                features: ["Открытый мир", "Киберпанк", "RPG"]
            },
            {
                id: 2,
                title: "Elden Ring",
                description: "Эпическая фэнтези RPG в открытом мире",
                price: 2499,
                originalPrice: 3499,
                category: "rpg",
                platform: "pc",
                rating: 4.8,
                icon: "fas fa-crown",
                imageColor: "linear-gradient(135deg, #0c4a6e, #0369a1)",
                features: ["Открытый мир", "Фэнтези", "Сложный геймплей"]
            },
            {
                id: 3,
                title: "Call of Duty: Modern Warfare III",
                description: "Продолжение культовой серии тактических шутеров",
                price: 3499,
                originalPrice: 4499,
                category: "action",
                platform: "pc",
                rating: 4.3,
                icon: "fas fa-gun",
                imageColor: "linear-gradient(135deg, #1c1917, #44403c)",
                features: ["Шутер", "Мультиплеер", "Кампания"]
            },
            {
                id: 4,
                title: "Baldur's Gate 3",
                description: "Глубокий RPG с пошаговыми боями от Larian Studios",
                price: 2299,
                originalPrice: 3299,
                category: "rpg",
                platform: "pc",
                rating: 4.9,
                icon: "fas fa-dragon",
                imageColor: "linear-gradient(135deg, #064e3b, #047857)",
                features: ["RPG", "Пошаговые бои", "Фэнтези"]
            },
            {
                id: 5,
                title: "Forza Horizon 5",
                description: "Гонки в открытом мире Мексики",
                price: 1799,
                originalPrice: 2799,
                category: "racing",
                platform: "pc",
                rating: 4.7,
                icon: "fas fa-car",
                imageColor: "linear-gradient(135deg, #7c2d12, #c2410c)",
                features: ["Гонки", "Открытый мир", "Симулятор"]
            },
            {
                id: 6,
                title: "Counter-Strike 2",
                description: "Обновленная версия культового тактического шутера",
                price: 999,
                originalPrice: 1499,
                category: "action",
                platform: "pc",
                rating: 4.6,
                icon: "fas fa-crosshairs",
                imageColor: "linear-gradient(135deg, #1e3a8a, #1d4ed8)",
                features: ["Шутер", "Мультиплеер", "Тактический"]
            },
            {
                id: 7,
                title: "Starfield",
                description: "Космическая RPG от создателей Skyrim и Fallout",
                price: 2799,
                originalPrice: 3799,
                category: "rpg",
                platform: "pc",
                rating: 4.4,
                icon: "fas fa-rocket",
                imageColor: "linear-gradient(135deg, #312e81, #4f46e5)",
                features: ["Космос", "RPG", "Открытый мир"]
            },
            {
                id: 8,
                title: "Hogwarts Legacy",
                description: "Приключения в мире Гарри Поттера",
                price: 2999,
                originalPrice: 3999,
                category: "rpg",
                platform: "pc",
                rating: 4.7,
                icon: "fas fa-hat-wizard",
                imageColor: "linear-gradient(135deg, #3f3f46, #52525b)",
                features: ["Фэнтези", "Открытый мир", "Приключения"]
            }
        ];
        
        this.filteredGames = [...this.games];
    }
    
    renderGames() {
        const gamesGrid = document.getElementById('games-grid');
        if (!gamesGrid) return;
        
        gamesGrid.innerHTML = '';
        
        if (this.filteredGames.length === 0) {
            gamesGrid.innerHTML = `
                <div class="no-games">
                    <i class="fas fa-gamepad"></i>
                    <h3>Игры не найдены</h3>
                    <p>Попробуйте изменить поисковый запрос</p>
                </div>
            `;
            return;
        }
        
        this.filteredGames.forEach(game => {
            const discount = game.originalPrice ? 
                Math.round((1 - game.price / game.originalPrice) * 100) : 0;
            
            const gameCard = document.createElement('div');
            gameCard.className = 'game-card';
            gameCard.innerHTML = `
                <div class="game-image" style="background: ${game.imageColor};">
                    <i class="${game.icon}"></i>
                </div>
                <div class="game-content">
                    <h3 class="game-title">${game.title}</h3>
                    <p class="game-description">${game.description}</p>
                    
                    <div class="game-features">
                        ${game.features.map(feature => 
                            `<span class="game-tag">${feature}</span>`
                        ).join('')}
                    </div>
                    
                    <div class="game-price">
                        <div>
                            <span class="price">${game.price.toLocaleString()} ₽</span>
                            ${game.originalPrice ? 
                                `<span class="original-price">${game.originalPrice.toLocaleString()} ₽</span>` : 
                                ''}
                        </div>
                        ${discount > 0 ? 
                            `<span class="discount">-${discount}%</span>` : 
                            ''}
                    </div>
                    
                    <button class="add-to-cart" data-id="${game.id}">
                        <i class="fas fa-cart-plus"></i>
                        В корзину
                    </button>
                </div>
            `;
            
            gamesGrid.appendChild(gameCard);
        });
        
        // Add event listeners to add-to-cart buttons
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', (e) => {
                const gameId = parseInt(e.target.closest('.add-to-cart').dataset.id);
                this.addToCart(gameId);
            });
        });
    }
    
    addToCart(gameId) {
        const game = this.games.find(g => g.id === gameId);
        if (!game) return;
        
        // Call cart function from cart.js
        if (window.cartManager) {
            window.cartManager.addItem({
                id: game.id,
                title: game.title,
                price: game.price,
                quantity: 1
            });
        }
        
        this.showNotification(`${game.title} добавлена в корзину!`, 'success');
    }
    
    filterGames(category) {
        this.currentFilter = category;
        
        if (category === 'all') {
            this.filteredGames = [...this.games];
        } else {
            this.filteredGames = this.games.filter(game => 
                game.category === category
            );
        }
        
        this.applySearch();
    }
    
    searchGames(query) {
        this.searchQuery = query.toLowerCase();
        this.applySearch();
    }
    
    applySearch() {
        if (!this.searchQuery) {
            this.renderGames();
            return;
        }
        
        const filtered = this.filteredGames.filter(game => 
            game.title.toLowerCase().includes(this.searchQuery) ||
            game.description.toLowerCase().includes(this.searchQuery) ||
            game.features.some(feature => 
                feature.toLowerCase().includes(this.searchQuery)
            )
        );
        
        this.filteredGames = filtered;
        this.renderGames();
    }
    
    showNotification(message, type = 'info') {
        const notifications = document.getElementById('notifications');
        if (!notifications) return;
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        notifications.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    setupEventListeners() {
        // Search functionality
        const searchBtn = document.getElementById('search-btn');
        const searchOverlay = document.getElementById('search-overlay');
        const searchClose = document.getElementById('search-close');
        const searchInput = document.getElementById('search-input');
        
        if (searchBtn && searchOverlay) {
            searchBtn.addEventListener('click', () => {
                searchOverlay.classList.add('active');
                searchInput.focus();
            });
        }
        
        if (searchClose && searchOverlay) {
            searchClose.addEventListener('click', () => {
                searchOverlay.classList.remove('active');
                searchInput.value = '';
                this.searchGames('');
            });
        }
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchGames(e.target.value);
            });
            
            // Close on escape
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    searchOverlay.classList.remove('active');
                    searchInput.value = '';
                    this.searchGames('');
                }
            });
        }
        
        // Close search on overlay click
        if (searchOverlay) {
            searchOverlay.addEventListener('click', (e) => {
                if (e.target === searchOverlay) {
                    searchOverlay.classList.remove('active');
                    searchInput.value = '';
                    this.searchGames('');
                }
            });
        }
        
        // Setup filter buttons (you can add these to your HTML)
        this.setupFilterButtons();
    }
    
    setupFilterButtons() {
        // You can add filter buttons to your HTML and set them up here
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter || 'all';
                
                // Update active state
                filterButtons.forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                
                // Apply filter
                this.filterGames(filter);
            });
        });
    }
    
    checkCart() {
        // Check if cart has items on load
        if (window.cartManager && window.cartManager.getCart().length > 0) {
            this.showNotification('Корзина восстановлена', 'info');
        }
    }
}

// Initialize the store when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.gameStore = new GameStore();
    
    // Add some CSS for no-games state
    const style = document.createElement('style');
    style.textContent = `
        .no-games {
            grid-column: 1 / -1;
            text-align: center;
            padding: 48px 24px;
            background: var(--bg-card);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-lg);
        }
        
        .no-games i {
            font-size: 3rem;
            color: var(--text-muted);
            margin-bottom: 16px;
        }
        
        .no-games h3 {
            margin-bottom: 8px;
            color: var(--text-primary);
        }
        
        .no-games p {
            color: var(--text-secondary);
        }
        
        .game-features {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-bottom: 16px;
        }
        
        .game-tag {
            background: rgba(99, 102, 241, 0.1);
            color: var(--primary);
            padding: 4px 8px;
            border-radius: var(--radius-sm);
            font-size: 0.8rem;
            font-weight: 500;
            border: 1px solid rgba(99, 102, 241, 0.2);
        }
    `;
    document.head.appendChild(style);
});

// Export for debugging
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameStore;
}