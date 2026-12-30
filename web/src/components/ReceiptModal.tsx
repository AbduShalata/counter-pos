import { CheckCircle2, Printer, X } from 'lucide-react';
import type { Order } from '../types/pos';
import { formatCurrency, formatDateTime } from '../utils/format';

interface ReceiptModalProps {
  order: Order;
  isNewSale?: boolean;
  onClose: () => void;
}

export function ReceiptModal({
  order,
  isNewSale = false,
  onClose,
}: ReceiptModalProps) {
  const taxPercent = (order.taxRate * 100).toFixed(
    order.taxRate * 100 % 1 === 0 ? 0 : 1
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card receipt-modal-card">
        <div className="modal-header no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isNewSale && (
              <CheckCircle2 size={20} style={{ color: 'var(--success-text)' }} />
            )}
            <h2 id="receipt-modal-title" className="modal-title">
              {isNewSale ? 'Sale Completed' : 'Order Receipt'}
            </h2>
          </div>
          <button
            id="receipt-modal-close"
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close receipt modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="receipt-paper printable-receipt-root">
            <div className="receipt-header">
              <div className="receipt-store-name">COUNTER POS</div>
              <div className="receipt-store-sub">
                Register #01 · Sales Receipt
              </div>
            </div>

            <div className="receipt-meta-grid">
              <span className="receipt-meta-label">Receipt #</span>
              <span className="receipt-meta-value mono">{order.orderNumber}</span>

              <span className="receipt-meta-label">Date &amp; Time</span>
              <span className="receipt-meta-value">
                {formatDateTime(order.createdAtUtc)}
              </span>

              <span className="receipt-meta-label">Payment</span>
              <span className="receipt-meta-value">{order.paymentMethod}</span>

              <span className="receipt-meta-label">Items</span>
              <span className="receipt-meta-value mono">{order.totalItems}</span>
            </div>

            <div className="receipt-items">
              {order.items.map((item) => (
                <div key={item.id} className="receipt-item-row">
                  <div>
                    <div className="receipt-item-title">{item.productName}</div>
                    <div className="receipt-item-sub">
                      {item.quantity} × {formatCurrency(item.unitPrice)} ·{' '}
                      {item.productSku}
                    </div>
                  </div>
                  <div className="receipt-item-amount">
                    {formatCurrency(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="receipt-totals">
              <div className="receipt-total-line">
                <span>Subtotal</span>
                <span className="mono">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="receipt-total-line">
                <span>Tax ({taxPercent}%)</span>
                <span className="mono">{formatCurrency(order.taxAmount)}</span>
              </div>
              <div className="receipt-total-line grand">
                <span>Total Paid</span>
                <span className="mono">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>

            <div className="receipt-thankyou">
              Thank you for your purchase. Keep this receipt for your records.
            </div>
          </div>
        </div>

        <div className="modal-footer no-print">
          <button
            id="receipt-print-btn"
            type="button"
            className="btn btn-secondary"
            onClick={handlePrint}
          >
            <Printer size={16} />
            Print Receipt
          </button>
          <button
            id="receipt-done-btn"
            type="button"
            className="btn btn-primary"
            onClick={onClose}
          >
            {isNewSale ? 'New Sale' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
