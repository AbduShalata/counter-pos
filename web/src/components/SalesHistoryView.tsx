import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CreditCard,
  DollarSign,
  Eye,
  Loader2,
  ReceiptText,
  RefreshCw,
} from 'lucide-react';
import type { DashboardSummary, Order } from '../types/pos';
import { formatCurrency, formatOrderTimestamp } from '../utils/format';
import { ReceiptModal } from './ReceiptModal';

interface SalesHistoryViewProps {
  summary: DashboardSummary | null;
  orders: Order[];
  loading: boolean;
  onRefresh: () => void;
  onInspectLowStock: () => void;
}

export function SalesHistoryView({
  summary,
  orders,
  loading,
  onRefresh,
  onInspectLowStock,
}: SalesHistoryViewProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const summarizeItems = (order: Order) => {
    if (order.items.length === 0) return 'No items';
    const first = order.items[0];
    if (order.items.length === 1) {
      return `${first.quantity}× ${first.productName}`;
    }
    return `${first.quantity}× ${first.productName} + ${
      order.items.length - 1
    } more`;
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Sales History &amp; Overview</h1>
          <p className="page-subtitle">
            Track daily register performance, monitor stock alerts, and inspect completed receipts.
          </p>
        </div>

        <div className="header-actions">
          <button
            id="sales-refresh-btn"
            type="button"
            className="btn btn-secondary"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </header>

      {/* KPI Summary Cards */}
      <section className="kpi-grid" aria-label="Key Performance Indicators">
        <article className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Today&apos;s Sales</span>
            <div className="kpi-icon orange" aria-hidden="true">
              <DollarSign size={18} />
            </div>
          </div>
          <div id="kpi-todays-sales" className="kpi-value">
            {summary ? formatCurrency(summary.todaysSales) : '—'}
          </div>
          <div className="kpi-footer">
            <span>
              {summary
                ? `${summary.todaysOrderCount} ${
                    summary.todaysOrderCount === 1 ? 'order' : 'orders'
                  } completed today`
                : 'Loading today’s totals...'}
            </span>
          </div>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Total Orders</span>
            <div className="kpi-icon" aria-hidden="true">
              <ReceiptText size={18} />
            </div>
          </div>
          <div id="kpi-total-orders" className="kpi-value">
            {summary ? summary.totalOrders : '—'}
          </div>
          <div className="kpi-footer">
            <span>
              {summary
                ? `${formatCurrency(summary.totalRevenue)} gross · ${formatCurrency(
                    summary.averageOrderValue
                  )} avg`
                : 'Loading order history...'}
            </span>
          </div>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Low Stock Items</span>
            <div className="kpi-icon amber" aria-hidden="true">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div id="kpi-low-stock" className="kpi-value">
            {summary ? summary.lowStockItemCount : '—'}
          </div>
          <div className="kpi-footer">
            <span>
              {summary
                ? `${summary.outOfStockItemCount} out of stock · ${summary.totalProducts} SKUs`
                : 'Checking inventory levels...'}
            </span>
            <button
              id="kpi-view-low-stock-btn"
              type="button"
              className="kpi-link-btn"
              onClick={onInspectLowStock}
            >
              Review
              <ArrowRight size={13} />
            </button>
          </div>
        </article>
      </section>

      {/* Completed Sales Table */}
      <section className="table-card" aria-label="Completed Sales">
        <div className="section-header-bar">
          <div>
            <h2 className="section-title">Completed Orders</h2>
          </div>
          <span className="section-meta mono">
            {orders.length} {orders.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {loading && orders.length === 0 ? (
          <div className="state-card" style={{ border: 'none' }}>
            <Loader2 size={24} className="spin" />
            <h3 className="state-title">Loading sales history...</h3>
          </div>
        ) : orders.length === 0 ? (
          <div className="state-card" style={{ border: 'none' }}>
            <ReceiptText size={24} />
            <h3 className="state-title">No completed orders yet</h3>
            <p className="state-desc">
              Complete a transaction on the Checkout screen to see receipts appear here.
            </p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th className="align-right">Subtotal</th>
                  <th className="align-right">Tax</th>
                  <th className="align-right">Total</th>
                  <th className="align-right">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span className="sku-pill">{order.orderNumber}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                      {formatOrderTimestamp(order.createdAtUtc)}
                    </td>
                    <td>
                      <div className="cell-primary">
                        {order.totalItems}{' '}
                        {order.totalItems === 1 ? 'item' : 'items'}
                      </div>
                      <div className="cell-secondary" style={{ maxWidth: 145 }}>
                        {summarizeItems(order)}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">
                        {order.paymentMethod.toLowerCase() === 'cash' ? (
                          <Banknote size={12} />
                        ) : (
                          <CreditCard size={12} />
                        )}
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="align-right mono" style={{ whiteSpace: 'nowrap' }}>
                      {formatCurrency(order.subtotal)}
                    </td>
                    <td className="align-right mono" style={{ whiteSpace: 'nowrap' }}>
                      {formatCurrency(order.taxAmount)}
                    </td>
                    <td
                      className="align-right mono"
                      style={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                    >
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="align-right">
                      <button
                        id={`view-receipt-${order.orderNumber.toLowerCase()}`}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye size={14} />
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <ReceiptModal
          order={selectedOrder}
          isNewSale={false}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
