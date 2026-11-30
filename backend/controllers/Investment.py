from config.db import cursor

INVESTMENT_CATEGORIES = [
    'SIP', 'Mutual Fund', 'Stocks', 'Fixed Deposit',
    'Gold', 'Crypto', 'PPF / NPS', 'Other Investment'
]


def get_investment(uid):
    if not uid:
        return {"status": "error", "message": "UID is required", "data": []}

    try:
        placeholders = ', '.join(['%s'] * len(INVESTMENT_CATEGORIES))
        query = f"""
            SELECT * FROM transactions 
            WHERE uid = %s AND category IN ({placeholders})
            ORDER BY date DESC, created_at DESC;
        """
        params = [uid] + INVESTMENT_CATEGORIES
        cursor.execute(query, tuple(params))
        rows = cursor.fetchall() or []

        for r in rows:
            r["amount"] = float(r["amount"])

        total_invested = sum(r["amount"] for r in rows)

        return {
            "status": "success",
            "total": len(rows),
            "total_invested": total_invested,
            "data": rows 
        }
    except Exception as e:
        print(f"Error fetching investments: {e}")
        return {"status": "error", "message": str(e), "data": []}