// frontend/Navbar/store.js
// Single shared client-side store for transactions & monthly outflow
(function (global) {
  function getUserKey(prefix) {
    try {
      const auth = JSON.parse(localStorage.getItem('auth') || 'null');
      if (auth && (auth.uid || auth.email)) {
        return `${prefix}_${auth.uid || auth.email}`;
      }
    } catch (_) {}
    return prefix;
  }

  const Store = {
    /**
     * Retrieve locally cached transactions list for active user
     */
    getTransactions() {
      try {
        const key = getUserKey('rv_transactions');
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    },

    /**
     * Save transactions and recompute shared monthly outflow
     */
    saveTransactions(txList) {
      try {
        const txKey = getUserKey('rv_transactions');
        const outflowKey = getUserKey('rv_current_month_outflow');
        localStorage.setItem(txKey, JSON.stringify(txList));
        const monthExp = this.calculateMonthOutflow(txList);
        localStorage.setItem(outflowKey, String(monthExp));

        // Dispatch a custom event for real-time reactive sync across components
        window.dispatchEvent(new CustomEvent('rv-store-updated', {
          detail: { transactions: txList, monthOutflow: monthExp }
        }));
      } catch (e) {
        console.warn('Store save failed:', e);
      }
    },

    /**
     * Sum actual expense transactions for the current month
     */
    calculateMonthOutflow(txList) {
      if (!Array.isArray(txList) || txList.length === 0) return 0.0;
      const now = new Date();
      const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      const expenseSum = txList
        .filter(t => {
          const isExpense = String(t.type || '').toLowerCase() === 'expense';
          const d = t.date || (t.created_at ? String(t.created_at).split('T')[0] : '');
          return isExpense && d.startsWith(currentYearMonth);
        })
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      return Math.round(expenseSum * 100) / 100;
    },

    /**
     * Calculate actual all-time total expenditure
     */
    calculateTotalExpenditure(txList) {
      if (!Array.isArray(txList) || txList.length === 0) return 0.0;
      const expenseSum = txList
        .filter(t => String(t.type || '').toLowerCase() === 'expense')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      return Math.round(expenseSum * 100) / 100;
    },

    /**
     * Get the current month outflow for the active user
     */
    getCurrentMonthOutflow() {
      const outflowKey = getUserKey('rv_current_month_outflow');
      const stored = localStorage.getItem(outflowKey);
      if (stored !== null && !isNaN(Number(stored))) return Number(stored);
      const txs = this.getTransactions();
      if (txs && txs.length) return this.calculateMonthOutflow(txs);
      return 0.0;
    },

    /**
     * Clear all cached store data
     */
    clear() {
      try {
        const txKey = getUserKey('rv_transactions');
        const outflowKey = getUserKey('rv_current_month_outflow');
        localStorage.removeItem(txKey);
        localStorage.removeItem(outflowKey);
        localStorage.removeItem('rv_transactions');
        localStorage.removeItem('rv_current_month_outflow');
      } catch (_) {}
    }
  };

  global.RVStore = Store;
})(typeof window !== 'undefined' ? window : this);
