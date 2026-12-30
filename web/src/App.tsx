import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { dashboardApi, ordersApi, productsApi } from './api/client';
import {
  InventoryView,
  type InventoryStockFilter,
} from './components/InventoryView';
import { PosCheckoutView } from './components/PosCheckoutView';
import { ReceiptModal } from './components/ReceiptModal';
import { SalesHistoryView } from './components/SalesHistoryView';
import { Sidebar } from './components/Sidebar';
import type {
  ActiveTab,
  CartItem,
  DashboardSummary,
  Order,
  PaymentMethod,
  Product,
  ProductFormValues,
} from './types/pos';

interface ToastState {
  id: number;
  type: 'success' | 'error';
  message: string;
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('pos');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState(true);

  // Checkout state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [stockNotice, setStockNotice] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [submittingSale, setSubmittingSale] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState<Order | null>(null);

  // Inventory filter state (shared so KPI card can jump straight to Low/Out items)
  const [inventoryStockFilter, setInventoryStockFilter] =
    useState<InventoryStockFilter>('all');

  // Toast feedback
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [productsData, ordersData, summaryData] = await Promise.all([
        productsApi.getAll(),
        ordersApi.getAll(),
        dashboardApi.getSummary(),
      ]);

      setProducts(productsData);
      setOrders(ordersData);
      setSummary(summaryData);
      setApiOnline(true);
      setApiError(null);

      // Keep active cart items synchronized with latest prices and available stock
      setCart((prevCart) => {
        const productMap = new Map(productsData.map((p) => [p.id, p]));
        return prevCart
          .map((item) => {
            const fresh = productMap.get(item.product.id);
            if (!fresh || fresh.stockQuantity <= 0) return null;
            return {
              product: fresh,
              quantity: Math.min(item.quantity, fresh.stockQuantity),
            };
          })
          .filter((item): item is CartItem => item !== null);
      });
    } catch (err) {
      setApiOnline(false);
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to reach Counter POS API. Ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllData();
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [loadAllData]);

  // Cart handlers with stock ceiling validation
  const handleAddToCart = useCallback((product: Product) => {
    setCheckoutError(null);
    if (product.stockQuantity <= 0) {
      setStockNotice(`${product.name} is currently out of stock.`);
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (!existing) {
        setStockNotice(null);
        return [...prevCart, { product, quantity: 1 }];
      }

      if (existing.quantity >= product.stockQuantity) {
        setStockNotice(
          `Only ${product.stockQuantity} unit${
            product.stockQuantity === 1 ? '' : 's'
          } of ${product.name} available in stock.`
        );
        return prevCart;
      }

      setStockNotice(null);
      return prevCart.map((item) =>
        item.product.id === product.id
          ? { ...item, product, quantity: item.quantity + 1 }
          : item
      );
    });
  }, []);

  const handleUpdateCartQuantity = useCallback(
    (productId: number, nextQuantity: number) => {
      setCheckoutError(null);
      setCart((prevCart) => {
        if (nextQuantity <= 0) {
          setStockNotice(null);
          return prevCart.filter((item) => item.product.id !== productId);
        }

        const target = prevCart.find((item) => item.product.id === productId);
        if (!target) return prevCart;

        if (nextQuantity > target.product.stockQuantity) {
          setStockNotice(
            `Only ${target.product.stockQuantity} unit${
              target.product.stockQuantity === 1 ? '' : 's'
            } of ${target.product.name} available in stock.`
          );
          return prevCart;
        }

        setStockNotice(null);
        return prevCart.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: nextQuantity }
            : item
        );
      });
    },
    []
  );

  const handleRemoveFromCart = useCallback((productId: number) => {
    setStockNotice(null);
    setCheckoutError(null);
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleClearCart = useCallback(() => {
    setStockNotice(null);
    setCheckoutError(null);
    setCart([]);
  }, []);

  const handleCompleteSale = useCallback(
    async (paymentMethod: PaymentMethod) => {
      if (cart.length === 0) return;

      setSubmittingSale(true);
      setCheckoutError(null);
      setStockNotice(null);

      try {
        const order = await ordersApi.create({
          paymentMethod,
          items: cart.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        });

        setCart([]);
        setCompletedReceipt(order);
        showToast(`Order ${order.orderNumber} completed.`, 'success');
        await loadAllData();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to complete sale.';
        setCheckoutError(message);
        showToast(message, 'error');
        await loadAllData();
      } finally {
        setSubmittingSale(false);
      }
    },
    [cart, loadAllData, showToast]
  );

  // Inventory CRUD handlers
  const handleCreateProduct = useCallback(
    async (values: ProductFormValues) => {
      const created = await productsApi.create(values);
      showToast(`Added "${created.name}" (${created.sku}).`, 'success');
      await loadAllData();
    },
    [loadAllData, showToast]
  );

  const handleUpdateProduct = useCallback(
    async (id: number, values: ProductFormValues) => {
      const updated = await productsApi.update(id, values);
      showToast(`Updated "${updated.name}".`, 'success');
      await loadAllData();
    },
    [loadAllData, showToast]
  );

  const handleDeleteProduct = useCallback(
    async (id: number) => {
      const target = products.find((p) => p.id === id);
      await productsApi.remove(id);
      setCart((prev) => prev.filter((item) => item.product.id !== id));
      showToast(
        `Deleted "${target?.name ?? 'product'}" from inventory.`,
        'success'
      );
      await loadAllData();
    },
    [loadAllData, products, showToast]
  );

  const handleInspectLowStock = useCallback(() => {
    setInventoryStockFilter('attention');
    setActiveTab('inventory');
  }, []);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const lowStockCount = summary?.lowStockItemCount ?? 0;
  const taxRate = summary?.taxRate ?? 0.08;

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cartItemCount={cartItemCount}
        lowStockCount={lowStockCount}
        apiOnline={apiOnline}
      />

      <main className="main-content">
        {apiError && (
          <div style={{ padding: '16px 24px 0' }}>
            <div
              className="alert-banner alert-error"
              role="alert"
              style={{
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>
                  <strong>API connection issue:</strong> {apiError}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void loadAllData()}
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          </div>
        )}

        {activeTab === 'pos' && (
          <PosCheckoutView
            products={products}
            loading={loading}
            cart={cart}
            taxRate={taxRate}
            stockNotice={stockNotice}
            checkoutError={checkoutError}
            submittingSale={submittingSale}
            onAddToCart={handleAddToCart}
            onUpdateCartQuantity={handleUpdateCartQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onCompleteSale={handleCompleteSale}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryView
            products={products}
            loading={loading}
            stockFilter={inventoryStockFilter}
            onChangeStockFilter={setInventoryStockFilter}
            onCreateProduct={handleCreateProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        )}

        {activeTab === 'sales' && (
          <SalesHistoryView
            summary={summary}
            orders={orders}
            loading={loading}
            onRefresh={() => void loadAllData()}
            onInspectLowStock={handleInspectLowStock}
          />
        )}
      </main>

      {completedReceipt && (
        <ReceiptModal
          order={completedReceipt}
          isNewSale
          onClose={() => setCompletedReceipt(null)}
        />
      )}

      {toast && (
        <div className="toast-container" role="status" aria-live="polite">
          <div className="toast">
            {toast.type === 'success' ? (
              <CheckCircle2 size={17} className="toast-icon-success" />
            ) : (
              <AlertCircle size={17} className="toast-icon-error" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
