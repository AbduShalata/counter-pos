import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Banknote,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, PaymentMethod, Product } from '../types/pos';
import { formatCurrency, roundMoney } from '../utils/format';

interface PosCheckoutViewProps {
  products: Product[];
  loading: boolean;
  cart: CartItem[];
  taxRate: number;
  stockNotice: string | null;
  checkoutError: string | null;
  submittingSale: boolean;
  onAddToCart: (product: Product) => void;
  onUpdateCartQuantity: (productId: number, nextQuantity: number) => void;
  onRemoveFromCart: (productId: number) => void;
  onClearCart: () => void;
  onCompleteSale: (paymentMethod: PaymentMethod) => Promise<void>;
}

export function PosCheckoutView({
  products,
  loading,
  cart,
  taxRate,
  stockNotice,
  checkoutError,
  submittingSale,
  onAddToCart,
  onUpdateCartQuantity,
  onRemoveFromCart,
  onClearCart,
  onCompleteSale,
}: PosCheckoutViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');

  const cartQtyByProductId = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cart) {
      map.set(item.product.id, item.quantity);
    }
    return map;
  }, [cart]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return [
      { name: 'All', count: products.length },
      ...Array.from(counts.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, count })),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      );
    });
  }, [products, searchTerm, selectedCategory]);

  const subtotal = useMemo(
    () =>
      roundMoney(
        cart.reduce(
          (sum, item) => sum + roundMoney(item.product.price * item.quantity),
          0
        )
      ),
    [cart]
  );

  const taxAmount = useMemo(
    () => roundMoney(subtotal * taxRate),
    [subtotal, taxRate]
  );

  const totalAmount = useMemo(
    () => roundMoney(subtotal + taxAmount),
    [subtotal, taxAmount]
  );

  const totalItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const taxPercentLabel = (taxRate * 100).toFixed(
    (taxRate * 100) % 1 === 0 ? 0 : 1
  );

  return (
    <div className="pos-layout">
      {/* Left: Catalog Workspace */}
      <section className="pos-catalog" aria-label="Product Catalog">
        <header className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="page-title">Point of Sale</h1>
            <p className="page-subtitle">
              Tap or click items to build an order. Stock levels update automatically on checkout.
            </p>
          </div>
        </header>

        <div className="pos-toolbar">
          <div className="pos-search-row">
            <div className="input-wrapper pos-search-box">
              <Search size={16} className="input-icon" />
              <input
                id="pos-search-input"
                type="search"
                className="text-input with-icon"
                placeholder="Search products by name, SKU, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search products"
              />
              {searchTerm && (
                <button
                  type="button"
                  className="input-clear-btn"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Product Categories">
            {categories.map((cat) => (
              <button
                key={cat.name}
                id={`pos-category-${cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.name}
                className={`filter-pill ${
                  selectedCategory === cat.name ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                <span>{cat.name}</span>
                <span className="pill-count">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>

        {loading && products.length === 0 ? (
          <div className="state-card">
            <Loader2 size={24} className="spin" />
            <h2 className="state-title">Loading catalog...</h2>
            <p className="state-desc">
              Fetching current products and real-time inventory quantities.
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="state-card">
            <Search size={24} />
            <h2 className="state-title">No matching products</h2>
            <p className="state-desc">
              Try clearing your search term or selecting a different category.
            </p>
            {(searchTerm || selectedCategory !== 'All') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const inCartQty = cartQtyByProductId.get(product.id) ?? 0;
              const isOutOfStock = product.stockQuantity <= 0;
              const isAtStockLimit =
                !isOutOfStock && inCartQty >= product.stockQuantity;
              const stockClass =
                product.stockStatus === 'Out of Stock'
                  ? 'out-of-stock'
                  : product.stockStatus === 'Low Stock'
                  ? 'low-stock'
                  : 'in-stock';

              return (
                <button
                  key={product.id}
                  id={`pos-product-card-${product.sku.toLowerCase()}`}
                  type="button"
                  className={`product-card ${inCartQty > 0 ? 'in-cart' : ''} ${
                    isOutOfStock ? 'unavailable' : ''
                  }`}
                  disabled={isOutOfStock}
                  onClick={() => onAddToCart(product)}
                >
                  <div className="product-card-top">
                    <span className="product-category-label">
                      {product.category}
                    </span>
                    {inCartQty > 0 && (
                      <span className="cart-qty-chip">{inCartQty} in cart</span>
                    )}
                  </div>

                  <div className="product-card-body">
                    <div className="product-card-name">{product.name}</div>
                    {product.description && (
                      <div className="product-card-desc">
                        {product.description}
                      </div>
                    )}
                  </div>

                  <div className="product-card-footer">
                    <div>
                      <div className="product-price">
                        {formatCurrency(product.price)}
                      </div>
                      <div className="product-sku-meta">{product.sku}</div>
                    </div>

                    <div className="stock-meta">
                      <span className={`stock-count-text ${stockClass}`}>
                        {isOutOfStock
                          ? 'Out of stock'
                          : `${product.stockQuantity} left`}
                      </span>
                      <span className="add-pill-hint">
                        {isOutOfStock ? (
                          'Unavailable'
                        ) : isAtStockLimit ? (
                          'Max in cart'
                        ) : (
                          <>
                            <Plus size={13} /> Add
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Right: Shopping Cart Register Panel */}
      <aside className="cart-panel" aria-label="Current Order Cart">
        <div className="cart-header">
          <div className="cart-title-group">
            <h2 className="cart-title">Current Order</h2>
            <span className="cart-count-pill">{totalItemCount}</span>
          </div>
          {cart.length > 0 && (
            <button
              id="cart-clear-btn"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClearCart}
              disabled={submittingSale}
            >
              Clear
            </button>
          )}
        </div>

        {stockNotice && (
          <div style={{ padding: '12px 20px 0' }}>
            <div className="alert-banner alert-warning" role="status">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{stockNotice}</span>
            </div>
          </div>
        )}

        {checkoutError && (
          <div style={{ padding: '12px 20px 0' }}>
            <div className="alert-banner alert-error" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{checkoutError}</span>
            </div>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={22} />
            </div>
            <h3 className="cart-empty-title">Cart is empty</h3>
            <p className="cart-empty-desc">
              Select products from the catalog to start ringing up an order.
            </p>
          </div>
        ) : (
          <div className="cart-items-list">
            {cart.map(({ product, quantity }) => {
              const lineTotal = roundMoney(product.price * quantity);
              const atLimit = quantity >= product.stockQuantity;

              return (
                <div key={product.id} className="cart-item-row">
                  <div className="cart-item-top">
                    <div>
                      <div className="cart-item-name">{product.name}</div>
                      <div className="cart-item-meta">
                        {formatCurrency(product.price)} each · {product.sku}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => onRemoveFromCart(product.id)}
                      disabled={submittingSale}
                      aria-label={`Remove ${product.name} from cart`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="cart-item-bottom">
                    <div className="qty-stepper" aria-label={`Quantity for ${product.name}`}>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() =>
                          onUpdateCartQuantity(product.id, quantity - 1)
                        }
                        disabled={submittingSale}
                        aria-label={`Decrease quantity of ${product.name}`}
                      >
                        <Minus size={13} />
                      </button>
                      <span className="qty-value">{quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() =>
                          onUpdateCartQuantity(product.id, quantity + 1)
                        }
                        disabled={submittingSale || atLimit}
                        aria-label={`Increase quantity of ${product.name}`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <span className="cart-line-total">
                      {formatCurrency(lineTotal)}
                    </span>
                  </div>

                  {atLimit && (
                    <div className="cart-stock-limit-note">
                      <AlertTriangle size={12} />
                      <span>
                        Maximum stock reached ({product.stockQuantity} available)
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="cart-footer">
          <div className="payment-selector" role="group" aria-label="Payment Method">
            <button
              id="payment-method-card"
              type="button"
              className={`payment-option ${
                paymentMethod === 'Card' ? 'active' : ''
              }`}
              onClick={() => setPaymentMethod('Card')}
              disabled={submittingSale}
            >
              <CreditCard size={15} />
              Card
            </button>
            <button
              id="payment-method-cash"
              type="button"
              className={`payment-option ${
                paymentMethod === 'Cash' ? 'active' : ''
              }`}
              onClick={() => setPaymentMethod('Cash')}
              disabled={submittingSale}
            >
              <Banknote size={15} />
              Cash
            </button>
          </div>

          <div className="totals-block">
            <div className="total-row">
              <span>Subtotal</span>
              <span className="mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="total-row">
              <span>Tax ({taxPercentLabel}%)</span>
              <span className="mono">{formatCurrency(taxAmount)}</span>
            </div>
            <div className="total-row grand-total">
              <span>Total</span>
              <span className="mono">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <button
            id="complete-sale-btn"
            type="button"
            className="btn btn-primary checkout-btn"
            disabled={cart.length === 0 || submittingSale}
            onClick={() => onCompleteSale(paymentMethod)}
          >
            {submittingSale ? (
              <>
                <Loader2 size={18} className="spin" />
                Processing Sale...
              </>
            ) : cart.length === 0 ? (
              'Complete Sale'
            ) : (
              `Complete Sale · ${formatCurrency(totalAmount)}`
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
