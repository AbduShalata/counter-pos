import { useMemo, useState } from 'react';
import {
  Loader2,
  PackagePlus,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Product, ProductFormValues } from '../types/pos';
import { formatCurrency } from '../utils/format';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { ProductFormModal } from './ProductFormModal';

export type InventoryStockFilter = 'all' | 'in' | 'low' | 'out' | 'attention';

interface InventoryViewProps {
  products: Product[];
  loading: boolean;
  stockFilter: InventoryStockFilter;
  onChangeStockFilter: (filter: InventoryStockFilter) => void;
  onCreateProduct: (values: ProductFormValues) => Promise<void>;
  onUpdateProduct: (id: number, values: ProductFormValues) => Promise<void>;
  onDeleteProduct: (id: number) => Promise<void>;
}

export function InventoryView({
  products,
  loading,
  stockFilter,
  onChangeStockFilter,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
}: InventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((p) => p.category))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [products]
  );

  const counts = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const p of products) {
      if (p.stockStatus === 'Out of Stock') outOfStock++;
      else if (p.stockStatus === 'Low Stock') lowStock++;
      else inStock++;
    }
    return {
      total: products.length,
      inStock,
      lowStock,
      outOfStock,
      attention: lowStock + outOfStock,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }

      if (stockFilter === 'in' && p.stockStatus !== 'In Stock') return false;
      if (stockFilter === 'low' && p.stockStatus !== 'Low Stock') return false;
      if (stockFilter === 'out' && p.stockStatus !== 'Out of Stock') return false;
      if (
        stockFilter === 'attention' &&
        p.stockStatus !== 'Low Stock' &&
        p.stockStatus !== 'Out of Stock'
      ) {
        return false;
      }

      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    });
  }, [products, searchTerm, selectedCategory, stockFilter]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleFormSubmit = async (values: ProductFormValues) => {
    if (editingProduct) {
      await onUpdateProduct(editingProduct.id, values);
    } else {
      await onCreateProduct(values);
    }
    setModalOpen(false);
    setEditingProduct(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    await onDeleteProduct(deletingProduct.id);
    setDeletingProduct(null);
  };

  const renderStatusBadge = (status: Product['stockStatus']) => {
    if (status === 'Out of Stock') {
      return (
        <span className="badge badge-out-of-stock">
          <span className="badge-dot" />
          Out of Stock
        </span>
      );
    }
    if (status === 'Low Stock') {
      return (
        <span className="badge badge-low-stock">
          <span className="badge-dot" />
          Low Stock
        </span>
      );
    }
    return (
      <span className="badge badge-in-stock">
        <span className="badge-dot" />
        In Stock
      </span>
    );
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Inventory Management</h1>
          <p className="page-subtitle">
            Manage your product catalog, pricing, and stock thresholds in real time.
          </p>
        </div>

        <div className="header-actions">
          <button
            id="inventory-add-product-btn"
            type="button"
            className="btn btn-primary"
            onClick={handleOpenCreate}
          >
            <PackagePlus size={16} />
            Add Product
          </button>
        </div>
      </header>

      <div className="summary-strip" aria-label="Inventory Summary">
        <div className="mini-stat">
          <div className="mini-stat-label">Total Products</div>
          <div className="mini-stat-value">{counts.total}</div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-label">In Stock</div>
          <div className="mini-stat-value" style={{ color: 'var(--success-text)' }}>
            {counts.inStock}
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-label">Low Stock</div>
          <div className="mini-stat-value" style={{ color: 'var(--warning-text)' }}>
            {counts.lowStock}
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-label">Out of Stock</div>
          <div className="mini-stat-value" style={{ color: 'var(--danger-text)' }}>
            {counts.outOfStock}
          </div>
        </div>
      </div>

      <div className="toolbar-card">
        <div className="toolbar-left">
          <div className="input-wrapper" style={{ minWidth: 200, flex: '1 1 210px', maxWidth: 260 }}>
            <Search size={16} className="input-icon" />
            <input
              id="inventory-search-input"
              type="search"
              className="text-input with-icon"
              placeholder="Search name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search inventory"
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

          <select
            id="inventory-category-select"
            className="select-input"
            style={{ width: 'auto', minWidth: 158 }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by stock status">
          {(
            [
              { id: 'all', label: 'All', count: counts.total },
              { id: 'attention', label: 'Low & Out', count: counts.attention },
              { id: 'low', label: 'Low Stock', count: counts.lowStock },
              { id: 'out', label: 'Out of Stock', count: counts.outOfStock },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              id={`inventory-filter-${pill.id}`}
              type="button"
              className={`filter-pill ${stockFilter === pill.id ? 'active' : ''}`}
              onClick={() => onChangeStockFilter(pill.id)}
            >
              <span>{pill.label}</span>
              <span className="pill-count">{pill.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="table-card attached-top">
        {loading && products.length === 0 ? (
          <div className="state-card" style={{ border: 'none' }}>
            <Loader2 size={24} className="spin" />
            <h2 className="state-title">Loading inventory...</h2>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="state-card" style={{ border: 'none' }}>
            <h2 className="state-title">No products match these filters</h2>
            <p className="state-desc">
              Adjust your search or stock filter, or add a new item to your catalog.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                onChangeStockFilter('all');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th className="align-right">Price</th>
                  <th className="align-right">Stock</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="cell-primary">{product.name}</div>
                      {product.description && (
                        <div className="cell-secondary">
                          {product.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="sku-pill">{product.sku}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{product.category}</td>
                    <td className="align-right mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatCurrency(product.price)}
                    </td>
                    <td className="align-right" style={{ whiteSpace: 'nowrap' }}>
                      <span className="mono" style={{ fontWeight: 700 }}>
                        {product.stockQuantity}
                      </span>
                      <span
                        style={{
                          fontSize: 11.5,
                          color: 'var(--text-muted)',
                          marginLeft: 5,
                        }}
                        title={`Low stock alert threshold: ${product.lowStockThreshold}`}
                      >
                        / min {product.lowStockThreshold}
                      </span>
                    </td>
                    <td>{renderStatusBadge(product.stockStatus)}</td>
                    <td className="align-right">
                      <div className="row-actions">
                        <button
                          id={`edit-product-${product.sku.toLowerCase()}`}
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleOpenEdit(product)}
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                        <button
                          id={`delete-product-${product.sku.toLowerCase()}`}
                          type="button"
                          className="btn btn-ghost btn-icon"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`Delete ${product.name}`}
                          title="Delete product"
                        >
                          <Trash2 size={15} style={{ color: 'var(--danger-text)' }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <ProductFormModal
          product={editingProduct}
          existingCategories={categories}
          onSubmit={handleFormSubmit}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
        />
      )}

      {deletingProduct && (
        <ConfirmDeleteModal
          product={deletingProduct}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingProduct(null)}
        />
      )}
    </div>
  );
}
