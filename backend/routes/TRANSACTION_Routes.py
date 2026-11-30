from fastapi import APIRouter, Body, Query
from typing import Optional, Dict, Any
from controllers.Transactions import *
from controllers.Investment import *

tr_router = APIRouter(prefix="/tran", tags=['Transaction'])


@tr_router.post("/add")  
def add(data: Dict[str, Any] = Body(...)):
    return add_transaction(data)


@tr_router.post('/delete')
def delete(data: Dict[str, Any] = Body(...)):
    return delete_transaction(data)


@tr_router.get('/fetch')
def get(uid: Optional[str] = Query(None), month: Optional[str] = Query(None)):
    return get_transaction({"uid": uid, "month": month})


@tr_router.post('/update')
def update(data: Dict[str, Any] = Body(...)):
    return update_transaction(data)

@tr_router.get('/investments')
def fetch_investments(uid: Optional[str] = Query(None)):
    return get_investment(uid)