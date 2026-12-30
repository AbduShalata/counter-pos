import { useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import type { Product } from '../types/pos';

interface ConfirmDeleteModalProps {
  product: Product;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function ConfirmDeleteModal({
  product,
  onConfirm,
  onClose,
}: ConfirmDeleteModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setDeleting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete product.'
      );
      setDeleting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
    >
      <div className="modal-card confirm-modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={19} style={{ color: 'var(--danger-solid)' }} />
            <h2 id="delete-modal-title" className="modal-title">
              Delete Product
            </h2>
          </div>
          <button
            id="delete-modal-close"
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close delete confirmation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="alert-banner alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.55 }}>
            Remove <strong>{product.name}</strong>{' '}
            <span className="sku-pill">{product.sku}</span> from your active
            inventory?
          </p>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
            This item will no longer appear on the Checkout screen. Existing
            past sales receipts referencing this product will remain intact.
          </p>
        </div>

        <div className="modal-footer">
          <button
            id="delete-modal-cancel"
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            id="delete-modal-confirm"
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={deleting}
          >
            {deleting && <Loader2 size={16} className="spin" />}
            Delete Product
          </button>
        </div>
      </div>
    </div>
  );
}
