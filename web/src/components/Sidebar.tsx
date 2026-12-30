import {
  LayoutGrid,
  Package,
  ReceiptText,
  Store,
} from 'lucide-react';
import type { ActiveTab } from '../types/pos';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cartItemCount: number;
  lowStockCount: number;
  apiOnline: boolean;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  cartItemCount,
  lowStockCount,
  apiOnline,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Primary Navigation">
      <div className="sidebar-brand">
        <div className="brand-mark" aria-hidden="true">
          <Store size={20} strokeWidth={2.25} />
        </div>
        <div className="brand-copy">
          <span className="brand-title">Counter POS</span>
          <span className="brand-subtitle">Retail &amp; Cafe Register</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Workspace</div>

        <button
          id="nav-tab-pos"
          type="button"
          className={`nav-item ${activeTab === 'pos' ? 'active' : ''}`}
          onClick={() => onSelectTab('pos')}
          aria-current={activeTab === 'pos' ? 'page' : undefined}
        >
          <LayoutGrid size={18} className="nav-icon" />
          <span className="nav-label">Checkout</span>
          {cartItemCount > 0 && (
            <span className="nav-badge nav-badge-accent">{cartItemCount}</span>
          )}
        </button>

        <button
          id="nav-tab-inventory"
          type="button"
          className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => onSelectTab('inventory')}
          aria-current={activeTab === 'inventory' ? 'page' : undefined}
        >
          <Package size={18} className="nav-icon" />
          <span className="nav-label">Inventory</span>
          {lowStockCount > 0 && (
            <span className="nav-badge nav-badge-warn" title="Low or out of stock items">
              {lowStockCount}
            </span>
          )}
        </button>

        <button
          id="nav-tab-sales"
          type="button"
          className={`nav-item ${activeTab === 'sales' ? 'active' : ''}`}
          onClick={() => onSelectTab('sales')}
          aria-current={activeTab === 'sales' ? 'page' : undefined}
        >
          <ReceiptText size={18} className="nav-icon" />
          <span className="nav-label">Sales History</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <div className="register-status">
          <span
            className={`status-dot ${apiOnline ? '' : 'offline'}`}
            aria-hidden="true"
          />
          <span>{apiOnline ? 'Register Online' : 'API Disconnected'}</span>
        </div>
        <div className="sidebar-meta">Terminal #01 · SQLite Local</div>
      </div>
    </aside>
  );
}
