// Cart Management System
class CartManager {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('gamekeys_cart')) || [];
        this.init();
    }
    
    init() {
        this.updateCartCount();
        this.setupCartEvents();
    }
    
    // Cart operations
    addItem(item) {
        const existingItem = this.cart.find(cartItem => cartItem.id === item.id);
        
        if (existingItem) {
            existingItem.quantity += item.quantity || 1;
        } else {
            this.cart.push({
                ...item,
                quantity: item.quantity || 1
            });
        }
        
        this.saveCart();
        this.updateCartCount();
        this.renderCart();
        
        // Animate cart button
        this.animateCartButton();
        
        return this.cart;
    }
    
    removeItem(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCart();
        this.updateCartCount();
        this.renderCart();
        
        return this.cart;
    }
    
    updateQuantity(itemId, quantity) {
        const item = this.cart.find(item => item.id === itemId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeItem(itemId);
            } else {
                item.quantity = quantity;
                this.saveCart();
                this.updateCartCount();
                this.renderCart();
            }
        }
        
        return this.cart;
    }
    
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
        this.renderCart();
        
        return this.cart;
    }
    
    getCart() {
        return [...this.cart];
    }
    
    getTotal() {
        return this.cart.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    }
    
    getItemCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    }
    
    // Cart UI
    updateCartCount() {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) {
            const count = this.getItemCount();
            cartCount.textContent = count;
            cartCount.style.display = count > 0 ? 'flex' : 'none';
        }
    }
    
    renderCart() {
        const cartItems = document.getElementById('cart-items');
        const emptyCart = document.getElementById('empty-cart');
        const totalPrice = document.getElementById('total-price');
        
        if (!cartItems) return;
        
        if (this.cart.length === 0) {
            if (emptyCart) {
                emptyCart.style.display = 'flex';
            }
            cartItems.innerHTML = '';
            cartItems.appendChild(emptyCart);
            
            if (totalPrice) {
                totalPrice.textContent = '0 ₽';
            }
            
            return;
        }
        
        if (emptyCart) {
            emptyCart.style.display = 'none';
        }
        
        cartItems.innerHTML = '';
        
        this.cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.title}</h4>
                    <p>${item.price.toLocaleString()} ₽ × ${item.quantity}</p>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn minus" data-id="${item.id}">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="item-quantity">${item.quantity}</span>
                    <button class="quantity-btn plus" data-id="${item.id}">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            cartItems.appendChild(cartItem);
        });
        
        // Add event listeners to cart item buttons
        this.setupCartItemEvents();
        
        // Update total price
        if (totalPrice) {
            totalPrice.textContent = `${this.getTotal().toLocaleString()} ₽`;
        }
    }
    
    setupCartItemEvents() {
        // Quantity minus buttons
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.closest('.quantity-btn').dataset.id);
                const item = this.cart.find(item => item.id === itemId);
                if (item) {
                    this.updateQuantity(itemId, item.quantity - 1);
                }
            });
        });
        
        // Quantity plus buttons
        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.closest('.quantity-btn').dataset.id);
                const item = this.cart.find(item => item.id === itemId);
                if (item) {
                    this.updateQuantity(itemId, item.quantity + 1);
                }
            });
        });
        
        // Remove item buttons
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.closest('.remove-item').dataset.id);
                this.removeItem(itemId);
                
                // Show notification
                if (window.gameStore) {
                    window.gameStore.showNotification('Товар удален из корзины', 'info');
                }
            });
        });
    }
    
    setupCartEvents() {
        // Cart toggle
        const cartBtn = document.getElementById('cart-btn');
        const cartModal = document.getElementById('cart-modal');
        const cartClose = document.getElementById('cart-close');
        const checkoutBtn = document.getElementById('checkout-btn');
        
        if (cartBtn && cartModal) {
            cartBtn.addEventListener('click', () => {
                this.renderCart();
                cartModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }
        
        if (cartClose && cartModal) {
            cartClose.addEventListener('click', () => {
                cartModal.classList.remove('active');
                document.body.style.overflow = '';
            });
        }
        
        // Close cart on overlay click
        if (cartModal) {
            cartModal.addEventListener('click', (e) => {
                if (e.target === cartModal) {
                    cartModal.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        }
        
        // Checkout button
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (this.cart.length === 0) {
                    if (window.gameStore) {
                        window.gameStore.showNotification('Корзина пуста', 'error');
                    }
                    return;
                }
                
                const total = this.getTotal();
                
                // Show checkout simulation
                if (window.gameStore) {
                    window.gameStore.showNotification(`Заказ оформлен на сумму ${total.toLocaleString()} ₽`, 'success');
                }
                
                // Clear cart after checkout
                this.clearCart();
                
                // Close cart modal
                if (cartModal) {
                    cartModal.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        }
        
        // Close cart on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && cartModal && cartModal.classList.contains('active')) {
                cartModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
    
    animateCartButton() {
        const cartBtn = document.getElementById('cart-btn');
        if (!cartBtn) return;
        
        cartBtn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartBtn.style.transform = 'scale(1)';
        }, 200);
    }
    
    saveCart() {
        localStorage.setItem('gamekeys_cart', JSON.stringify(this.cart));
    }
}

// Initialize cart manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cartManager = new CartManager();
    
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes cartBounce {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
        }
        
        .cart-btn.animated {
            animation: cartBounce 0.3s ease;
        }
        
        .cart-item {
            animation: slideIn 0.3s ease;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(-20px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
    `;
    document.head.appendChild(style);
});

// Export for debugging
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CartManager;
}