// Pricing Page JavaScript
class PricingManager {
    constructor() {
        this.apiBaseUrl = 'https://0vhlizc3wmlz.manus.space/api/pricing';
        this.products = [];
        this.categories = [];
        this.currentView = 'grid';
        this.currentFilter = '';
        this.isLoading = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadPricingData();
        this.loadCategories();
    }
    
    bindEvents() {
        // View toggle buttons
        document.getElementById('grid-view')?.addEventListener('click', () => this.setView('grid'));
        document.getElementById('list-view')?.addEventListener('click', () => this.setView('list'));
        
        // Refresh button
        document.getElementById('refresh-btn')?.addEventListener('click', () => this.refreshPricing());
        
        // Category filter
        document.getElementById('category-filter')?.addEventListener('change', (e) => this.filterByCategory(e.target.value));
        
        // Retry button
        document.querySelector('.retry-btn')?.addEventListener('click', () => this.loadPricingData());
    }
    
    async loadPricingData() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.showLoading();
        this.updateStatus('loading', 'Loading pricing data...');
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/products`);
            const data = await response.json();
            
            if (data.success) {
                this.products = data.data;
                this.renderProducts();
                this.updateStatus('success', `${data.total_count} products loaded • Last updated: ${this.formatDate(data.last_updated)}`);
                this.hideError();
                
                // Show update banner if using simulated data
                if (data.using_simulated_data) {
                    this.showUpdateBanner('Using simulated pricing data for demonstration');
                }
            } else {
                throw new Error(data.message || 'Failed to load pricing data');
            }
        } catch (error) {
            console.error('Error loading pricing data:', error);
            this.showError();
            this.updateStatus('error', 'Failed to load pricing data');
        } finally {
            this.isLoading = false;
            this.hideLoading();
        }
    }
    
    async loadCategories() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/categories`);
            const data = await response.json();
            
            if (data.success) {
                this.categories = data.data;
                this.renderCategoryFilter();
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }
    
    async refreshPricing() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.updateStatus('loading', 'Refreshing pricing data...');
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/refresh`, {
                method: 'POST'
            });
            const data = await response.json();
            
            if (data.success) {
                await this.loadPricingData();
                this.showUpdateBanner('Pricing data refreshed successfully!');
            } else {
                throw new Error(data.message || 'Failed to refresh pricing data');
            }
        } catch (error) {
            console.error('Error refreshing pricing data:', error);
            this.updateStatus('error', 'Failed to refresh pricing data');
        } finally {
            this.isLoading = false;
        }
    }
    
    renderProducts() {
        const grid = document.getElementById('pricing-grid');
        if (!grid) return;
        
        const filteredProducts = this.currentFilter 
            ? this.products.filter(p => p.category.toLowerCase() === this.currentFilter.toLowerCase())
            : this.products;
        
        if (filteredProducts.length === 0) {
            grid.innerHTML = `
                <div class="no-products">
                    <h3>No products found</h3>
                    <p>Try adjusting your filter or refresh the data.</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = filteredProducts.map(product => this.createProductCard(product)).join('');
        
        // Add animation classes
        setTimeout(() => {
            grid.querySelectorAll('.product-card').forEach((card, index) => {
                setTimeout(() => {
                    card.classList.add('fade-in');
                }, index * 100);
            });
        }, 50);
    }
    
    createProductCard(product) {
        const categoryClass = product.category.toLowerCase().replace(/\s+/g, '-');
        const actionButton = this.createActionButton(product);
        
        return `
            <div class="product-card ${this.currentView === 'list' ? 'list-view' : ''}" data-category="${product.category}">
                <div class="product-content">
                    <div class="product-info">
                        <div class="product-category ${categoryClass}">${product.category}</div>
                        <div class="product-header">
                            <h3 class="product-name">${product.name}</h3>
                            <p class="product-description">${product.description}</p>
                        </div>
                    </div>
                    <div class="product-pricing">
                        <div class="product-price">
                            <span class="price-currency">${product.currency}</span>
                            <span class="price-amount">${this.formatPrice(product.price)}</span>
                            <span class="price-period">/${product.billing_cycle}</span>
                        </div>
                        <div class="billing-cycle">${this.formatBillingCycle(product.billing_cycle)}</div>
                    </div>
                    <div class="product-actions">
                        ${actionButton}
                    </div>
                </div>
            </div>
        `;
    }
    
    createActionButton(product) {
        if (product.action_type === 'contact_sales') {
            return `
                <a href="contact.html" class="action-btn primary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                    </svg>
                    Contact Sales
                </a>
                <button class="action-btn secondary" onclick="window.open('https://api.whatsapp.com/send/?phone=1234567890&text=I%20am%20interested%20in%20${encodeURIComponent(product.name)}&type=phone_number&app_absent=0', '_blank')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488"/>
                    </svg>
                    WhatsApp
                </button>
            `;
        } else {
            return `
                <button class="action-btn primary" onclick="this.showPurchaseModal('${product.id}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                    Buy Now
                </button>
                <a href="contact.html" class="action-btn secondary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                    Get Quote
                </a>
            `;
        }
    }
    
    renderCategoryFilter() {
        const select = document.getElementById('category-filter');
        if (!select) return;
        
        select.innerHTML = '<option value="">All Categories</option>';
        this.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            select.appendChild(option);
        });
    }
    
    setView(view) {
        this.currentView = view;
        
        // Update button states
        document.getElementById('grid-view')?.classList.toggle('active', view === 'grid');
        document.getElementById('list-view')?.classList.toggle('active', view === 'list');
        
        // Update grid class
        const grid = document.getElementById('pricing-grid');
        if (grid) {
            grid.classList.toggle('list-view', view === 'list');
        }
        
        // Re-render products with new view
        this.renderProducts();
    }
    
    filterByCategory(category) {
        this.currentFilter = category;
        this.renderProducts();
    }
    
    showLoading() {
        const spinner = document.getElementById('loading-spinner');
        const grid = document.getElementById('pricing-grid');
        
        if (spinner) spinner.style.display = 'block';
        if (grid) grid.style.display = 'none';
    }
    
    hideLoading() {
        const spinner = document.getElementById('loading-spinner');
        const grid = document.getElementById('pricing-grid');
        
        if (spinner) spinner.style.display = 'none';
        if (grid) grid.style.display = 'grid';
    }
    
    showError() {
        const error = document.getElementById('error-message');
        const grid = document.getElementById('pricing-grid');
        
        if (error) error.style.display = 'block';
        if (grid) grid.style.display = 'none';
    }
    
    hideError() {
        const error = document.getElementById('error-message');
        if (error) error.style.display = 'none';
    }
    
    updateStatus(type, message) {
        const indicator = document.getElementById('status-indicator');
        const text = document.getElementById('status-text');
        
        if (indicator) {
            indicator.className = `status-indicator ${type}`;
        }
        
        if (text) {
            text.textContent = message;
        }
    }
    
    showUpdateBanner(message) {
        // Remove existing banner
        const existingBanner = document.querySelector('.update-banner');
        if (existingBanner) {
            existingBanner.remove();
        }
        
        // Create new banner
        const banner = document.createElement('div');
        banner.className = 'update-banner';
        banner.textContent = message;
        document.body.appendChild(banner);
        
        // Show banner
        setTimeout(() => banner.classList.add('show'), 100);
        
        // Hide banner after 5 seconds
        setTimeout(() => {
            banner.classList.remove('show');
            setTimeout(() => banner.remove(), 300);
        }, 5000);
    }
    
    formatPrice(price) {
        if (typeof price === 'number') {
            return price.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
        return price;
    }
    
    formatBillingCycle(cycle) {
        const cycles = {
            'monthly': 'Billed Monthly',
            'yearly': 'Billed Yearly',
            'per GB/month': 'Per GB Monthly',
            'one-time': 'One-time Payment'
        };
        return cycles[cycle] || cycle;
    }
    
    formatDate(dateString) {
        if (!dateString) return 'Unknown';
        
        try {
            const date = new Date(dateString);
            return date.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return 'Unknown';
        }
    }
    
    showPurchaseModal(productId) {
        // This would typically open a purchase modal or redirect to a purchase flow
        const product = this.products.find(p => p.id === productId);
        if (product) {
            alert(`Purchase flow for ${product.name} would be implemented here. For now, please contact our sales team.`);
        }
    }
}

// Initialize pricing manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pricingManager = new PricingManager();
});

// Global function for retry button
function loadPricingData() {
    if (window.pricingManager) {
        window.pricingManager.loadPricingData();
    }
}

// Auto-refresh pricing data every 30 minutes
setInterval(() => {
    if (window.pricingManager && !window.pricingManager.isLoading) {
        window.pricingManager.loadPricingData();
    }
}, 30 * 60 * 1000); // 30 minutes

