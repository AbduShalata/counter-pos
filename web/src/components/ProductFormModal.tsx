import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import type { Product, ProductFormValues } from '../types/pos';

const PRESET_CATEGORIES = [
  'Coffee & Espresso',
  'Cold Drinks',
  'Bakery',
  'Pantry & Goods',
];

interface ProductFormModalProps {
  product: Product | null;
  existingCategories: string[];
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  sku?: string;
  category?: string;
  price?: string;
  stockQuantity?: string;
  lowStockThreshold?: string;
}

export function ProductFormModal({
  product,
  existingCategories,
  onSubmit,
  onClose,
}: ProductFormModalProps) {
  const isEditing = product !== null;

  const [name, setName] = useState(product?.name ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [category, setCategory] = useState(
    product?.category ?? PRESET_CATEGORIES[0]
  );
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(
    product ? product.price.toFixed(2) : ''
  );
  const [stockQuantity, setStockQuantity] = useState(
    product ? String(product.stockQuantity) : '15'
  );
  const [lowStockThreshold, setLowStockThreshold] = useState(
    product ? String(product.lowStockThreshold) : '5'
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const categorySuggestions = Array.from(
    new Set([...PRESET_CATEGORIES, ...existingCategories])
  );

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Product name must be at least 2 characters.';
    }
    if (sku.trim().length < 2) {
      nextErrors.sku = 'SKU must be at least 2 characters (e.g. COF-004).';
    }
    if (category.trim().length < 2) {
      nextErrors.category = 'Please enter or choose a category.';
    }

    const parsedPrice = Number(price);
    if (!price.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0.01) {
      nextErrors.price = 'Price must be at least $0.01.';
    }

    const parsedStock = Number(stockQuantity);
    if (
      stockQuantity.trim() === '' ||
      Number.isNaN(parsedStock) ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      nextErrors.stockQuantity = 'Stock quantity must be a whole number (0 or more).';
    }

    const parsedThreshold = Number(lowStockThreshold);
    if (
      lowStockThreshold.trim() === '' ||
      Number.isNaN(parsedThreshold) ||
      !Number.isInteger(parsedThreshold) ||
      parsedThreshold < 0
    ) {
      nextErrors.lowStockThreshold =
        'Low stock alert threshold must be a whole number (0 or more).';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      await onSubmit({
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        category: category.trim(),
        description: description.trim(),
        price: Number(Number(price).toFixed(2)),
        stockQuantity: Number.parseInt(stockQuantity, 10),
        lowStockThreshold: Number.parseInt(lowStockThreshold, 10),
      });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to save product.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="product-form-title" className="modal-title">
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            id="product-form-close"
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close product form"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {serverError && (
              <div className="alert-banner alert-error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{serverError}</span>
              </div>
            )}

            <div className="form-grid">
              <div className="form-field full-width">
                <label htmlFor="product-name-input" className="form-label">
                  Product Name
                </label>
                <input
                  id="product-name-input"
                  type="text"
                  className={`text-input ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. Honey Cinnamon Latte"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={120}
                  autoFocus
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="product-sku-input" className="form-label">
                  SKU
                </label>
                <input
                  id="product-sku-input"
                  type="text"
                  className={`text-input mono ${errors.sku ? 'error' : ''}`}
                  placeholder="e.g. COF-004"
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  maxLength={32}
                />
                {errors.sku && <span className="form-error">{errors.sku}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="product-category-input" className="form-label">
                  Category
                </label>
                <input
                  id="product-category-input"
                  type="text"
                  list="counter-pos-categories"
                  className={`text-input ${errors.category ? 'error' : ''}`}
                  placeholder="Select or type category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  maxLength={60}
                />
                <datalist id="counter-pos-categories">
                  {categorySuggestions.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
                {errors.category && (
                  <span className="form-error">{errors.category}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="product-price-input" className="form-label">
                  Unit Price (USD)
                </label>
                <input
                  id="product-price-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className={`text-input mono ${errors.price ? 'error' : ''}`}
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
                {errors.price && (
                  <span className="form-error">{errors.price}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="product-stock-input" className="form-label">
                  Stock Quantity
                </label>
                <input
                  id="product-stock-input"
                  type="number"
                  step="1"
                  min="0"
                  className={`text-input mono ${errors.stockQuantity ? 'error' : ''}`}
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                />
                {errors.stockQuantity && (
                  <span className="form-error">{errors.stockQuantity}</span>
                )}
              </div>

              <div className="form-field full-width">
                <label htmlFor="product-threshold-input" className="form-label">
                  Low Stock Alert Threshold
                </label>
                <input
                  id="product-threshold-input"
                  type="number"
                  step="1"
                  min="0"
                  className={`text-input mono ${errors.lowStockThreshold ? 'error' : ''}`}
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                />
                <span className="form-hint">
                  Products at or below this count show a Low Stock warning badge.
                </span>
                {errors.lowStockThreshold && (
                  <span className="form-error">{errors.lowStockThreshold}</span>
                )}
              </div>

              <div className="form-field full-width">
                <label htmlFor="product-description-input" className="form-label">
                  Short Description <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                </label>
                <textarea
                  id="product-description-input"
                  rows={2}
                  className="textarea-input"
                  placeholder="Brief product note shown on checkout cards and inventory list"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={280}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              id="product-form-cancel"
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              id="product-form-submit"
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting && <Loader2 size={16} className="spin" />}
              {isEditing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
