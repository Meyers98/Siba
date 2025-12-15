from fastapi import FastAPI, APIRouter, HTTPException, WebSocket, WebSocketDisconnect, Request, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Set
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import asyncio
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"

# Stripe Configuration
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

# OpenAI Configuration
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# WebSocket connections manager
active_connections: Dict[str, Set[WebSocket]] = {}

# ===== MODELS =====

class UserRole(str):
    CLIENT = "client"
    DRIVER = "driver"

class UserRegister(BaseModel):
    email: str
    password: str
    name: str
    phone: str
    role: str  # "client" or "driver"
    address: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str
    role: str

class User(BaseModel):
    id: str = Field(alias="_id")
    email: str
    name: str
    phone: str
    role: str
    address: Optional[str] = None
    created_at: str

    class Config:
        populate_by_name = True

class Business(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str
    description: str
    image_url: str
    category: str  # "restaurant", "grocery", "pharmacy", etc
    rating: float = 4.5
    delivery_time: str = "30-45 min"
    delivery_fee: float

    class Config:
        populate_by_name = True

class BusinessCreate(BaseModel):
    name: str
    description: str
    image_url: str
    category: str
    delivery_fee: float

class Product(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    business_id: str
    name: str
    description: str
    price: float
    image_url: str
    category: str
    available: bool = True

    class Config:
        populate_by_name = True

class ProductCreate(BaseModel):
    business_id: str
    name: str
    description: str
    price: float
    image_url: str
    category: str

class CartItem(BaseModel):
    product_id: str
    quantity: int
    price: float

class Order(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    customer_id: str
    customer_name: str
    customer_phone: str
    customer_address: str
    business_id: str
    business_name: str
    items: List[CartItem]
    subtotal: float
    delivery_fee: float
    total: float
    status: str  # "pending", "assigned", "in_transit", "delivered", "cancelled"
    driver_id: Optional[str] = None
    driver_name: Optional[str] = None
    driver_location: Optional[Dict[str, float]] = None
    payment_status: str = "pending"  # "pending", "paid", "failed"
    payment_session_id: Optional[str] = None
    created_at: str
    updated_at: str

    class Config:
        populate_by_name = True

class OrderCreate(BaseModel):
    business_id: str
    items: List[CartItem]
    customer_address: str

class LocationUpdate(BaseModel):
    order_id: str
    latitude: float
    longitude: float

class ChatMessage(BaseModel):
    message: str
    session_id: str

class PaymentTransaction(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    order_id: str
    amount: float
    currency: str = "usd"
    session_id: str
    payment_status: str
    customer_id: str
    created_at: str
    updated_at: str

    class Config:
        populate_by_name = True

# ===== HELPER FUNCTIONS =====

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    payload = decode_token(token)
    user = await db.users.find_one({"_id": payload["user_id"]}, {"password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

async def broadcast_to_order(order_id: str, message: dict):
    """Broadcast message to all clients connected to a specific order"""
    if order_id in active_connections:
        disconnected = set()
        for websocket in active_connections[order_id]:
            try:
                await websocket.send_json(message)
            except:
                disconnected.add(websocket)
        active_connections[order_id] -= disconnected
        if not active_connections[order_id]:
            del active_connections[order_id]

# ===== AUTH ROUTES =====

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email, "role": user_data.role})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "_id": user_id,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "phone": user_data.phone,
        "role": user_data.role,
        "address": user_data.address,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, user_data.email, user_data.role)
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user_data.email,
            "name": user_data.name,
            "role": user_data.role
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email, "role": credentials.role})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["_id"], user["email"], user["role"])
    
    return {
        "token": token,
        "user": {
            "id": user["_id"],
            "email": user["email"],
            "name": user["name"],
            "role": user["role"]
        }
    }

@api_router.get("/auth/me")
async def get_me(authorization: str = Header(None)):
    user = await get_current_user(authorization)
    return {
        "id": user["_id"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "phone": user.get("phone", ""),
        "address": user.get("address", "")
    }

# ===== BUSINESS ROUTES =====

@api_router.get("/businesses")
async def list_businesses(category: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    
    businesses = await db.businesses.find(query, {"_id": 1, "name": 1, "description": 1, "image_url": 1, "category": 1, "rating": 1, "delivery_time": 1, "delivery_fee": 1}).to_list(100)
    
    return [{"id": b["_id"], **{k: v for k, v in b.items() if k != "_id"}} for b in businesses]

@api_router.get("/businesses/{business_id}")
async def get_business(business_id: str):
    business = await db.businesses.find_one({"_id": business_id})
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")
    
    return {"id": business["_id"], **{k: v for k, v in business.items() if k != "_id"}}

@api_router.post("/businesses")
async def create_business(business: BusinessCreate):
    business_id = str(uuid.uuid4())
    business_doc = {
        "_id": business_id,
        **business.model_dump(),
        "rating": 4.5,
        "delivery_time": "30-45 min"
    }
    
    await db.businesses.insert_one(business_doc)
    return {"id": business_id, **business.model_dump()}

# ===== PRODUCT ROUTES =====

@api_router.get("/products")
async def list_products(business_id: Optional[str] = None):
    query = {"available": True}
    if business_id:
        query["business_id"] = business_id
    
    products = await db.products.find(query, {"_id": 1, "business_id": 1, "name": 1, "description": 1, "price": 1, "image_url": 1, "category": 1, "available": 1}).to_list(200)
    
    return [{"id": p["_id"], **{k: v for k, v in p.items() if k != "_id"}} for p in products]

@api_router.post("/products")
async def create_product(product: ProductCreate):
    product_id = str(uuid.uuid4())
    product_doc = {
        "_id": product_id,
        **product.model_dump(),
        "available": True
    }
    
    await db.products.insert_one(product_doc)
    return {"id": product_id, **product.model_dump()}

# ===== ORDER ROUTES =====

@api_router.post("/orders")
async def create_order(order_data: OrderCreate, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    if user["role"] != "client":
        raise HTTPException(status_code=403, detail="Only clients can create orders")
    
    # Get business info
    business = await db.businesses.find_one({"_id": order_data.business_id})
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")
    
    # Calculate totals
    subtotal = sum(item.price * item.quantity for item in order_data.items)
    delivery_fee = business["delivery_fee"]
    total = subtotal + delivery_fee
    
    # Create order
    order_id = str(uuid.uuid4())
    order_doc = {
        "_id": order_id,
        "customer_id": user["_id"],
        "customer_name": user["name"],
        "customer_phone": user["phone"],
        "customer_address": order_data.customer_address,
        "business_id": order_data.business_id,
        "business_name": business["name"],
        "items": [item.model_dump() for item in order_data.items],
        "subtotal": subtotal,
        "delivery_fee": delivery_fee,
        "total": total,
        "status": "pending",
        "driver_id": None,
        "driver_name": None,
        "driver_location": None,
        "payment_status": "pending",
        "payment_session_id": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.orders.insert_one(order_doc)
    
    return {"id": order_id, **{k: v for k, v in order_doc.items() if k != "_id"}}

@api_router.get("/orders")
async def list_orders(authorization: str = Header(None), status: Optional[str] = None):
    user = await get_current_user(authorization)
    
    query = {}
    if user["role"] == "client":
        query["customer_id"] = user["_id"]
    elif user["role"] == "driver":
        query["driver_id"] = user["_id"]
    
    if status:
        query["status"] = status
    
    orders = await db.orders.find(query).sort("created_at", -1).to_list(100)
    
    return [{"id": o["_id"], **{k: v for k, v in o.items() if k != "_id"}} for o in orders]

@api_router.get("/orders/available")
async def list_available_orders(authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    if user["role"] != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can view available orders")
    
    orders = await db.orders.find({"status": "pending", "driver_id": None}).sort("created_at", -1).to_list(50)
    
    return [{"id": o["_id"], **{k: v for k, v in o.items() if k != "_id"}} for o in orders]

@api_router.put("/orders/{order_id}/assign")
async def assign_order(order_id: str, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    if user["role"] != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can assign orders")
    
    order = await db.orders.find_one({"_id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order["driver_id"]:
        raise HTTPException(status_code=400, detail="Order already assigned")
    
    await db.orders.update_one(
        {"_id": order_id},
        {"$set": {
            "driver_id": user["_id"],
            "driver_name": user["name"],
            "status": "assigned",
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Broadcast update
    await broadcast_to_order(order_id, {
        "type": "order_assigned",
        "order_id": order_id,
        "driver_name": user["name"]
    })
    
    return {"message": "Order assigned successfully"}

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    order = await db.orders.find_one({"_id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Only driver can update status
    if user["role"] == "driver" and order["driver_id"] != user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.orders.update_one(
        {"_id": order_id},
        {"$set": {
            "status": status,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Broadcast update
    await broadcast_to_order(order_id, {
        "type": "status_update",
        "order_id": order_id,
        "status": status
    })
    
    return {"message": "Status updated successfully"}

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    order = await db.orders.find_one({"_id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check authorization
    if user["role"] == "client" and order["customer_id"] != user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    elif user["role"] == "driver" and order["driver_id"] != user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return {"id": order["_id"], **{k: v for k, v in order.items() if k != "_id"}}

# ===== LOCATION UPDATE ROUTES (WebSocket) =====

@api_router.post("/location/update")
async def update_location(location: LocationUpdate, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    if user["role"] != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can update location")
    
    order = await db.orders.find_one({"_id": location.order_id})
    if not order or order["driver_id"] != user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Update order with driver location
    await db.orders.update_one(
        {"_id": location.order_id},
        {"$set": {
            "driver_location": {
                "lat": location.latitude,
                "lng": location.longitude
            },
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Broadcast location update
    await broadcast_to_order(location.order_id, {
        "type": "location_update",
        "order_id": location.order_id,
        "latitude": location.latitude,
        "longitude": location.longitude
    })
    
    return {"message": "Location updated successfully"}

@app.websocket("/ws/orders/{order_id}")
async def websocket_order_tracking(websocket: WebSocket, order_id: str):
    await websocket.accept()
    
    # Add connection
    if order_id not in active_connections:
        active_connections[order_id] = set()
    active_connections[order_id].add(websocket)
    
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        # Remove connection
        if order_id in active_connections:
            active_connections[order_id].discard(websocket)
            if not active_connections[order_id]:
                del active_connections[order_id]

# ===== PAYMENT ROUTES =====

@api_router.post("/payments/checkout")
async def create_checkout_session(order_id: str, origin_url: str, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    order = await db.orders.find_one({"_id": order_id})
    if not order or order["customer_id"] != user["_id"]:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order["payment_status"] == "paid":
        raise HTTPException(status_code=400, detail="Order already paid")
    
    # Initialize Stripe checkout
    host_url = origin_url
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Create checkout session
    success_url = f"{origin_url}/payment/success?session_id={{{{CHECKOUT_SESSION_ID}}}}"
    cancel_url = f"{origin_url}/payment/cancel"
    
    checkout_request = CheckoutSessionRequest(
        amount=order["total"],
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "order_id": order_id,
            "customer_id": user["_id"]
        }
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction
    transaction_id = str(uuid.uuid4())
    transaction_doc = {
        "_id": transaction_id,
        "order_id": order_id,
        "amount": order["total"],
        "currency": "usd",
        "session_id": session.session_id,
        "payment_status": "pending",
        "customer_id": user["_id"],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.payment_transactions.insert_one(transaction_doc)
    
    # Update order with session ID
    await db.orders.update_one(
        {"_id": order_id},
        {"$set": {"payment_session_id": session.session_id}}
    )
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payments/status/{session_id}")
async def get_payment_status(session_id: str, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    # Find transaction
    transaction = await db.payment_transactions.find_one({"session_id": session_id})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Initialize Stripe checkout
    host_url = os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Get checkout status
    checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction and order if paid
    if checkout_status.payment_status == "paid" and transaction["payment_status"] != "paid":
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {
                "payment_status": "paid",
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        await db.orders.update_one(
            {"_id": transaction["order_id"]},
            {"$set": {"payment_status": "paid"}}
        )
    
    return {
        "status": checkout_status.status,
        "payment_status": checkout_status.payment_status,
        "amount_total": checkout_status.amount_total,
        "currency": checkout_status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    # Initialize Stripe checkout
    host_url = os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.event_type == "checkout.session.completed":
            session_id = webhook_response.session_id
            
            # Update transaction and order
            transaction = await db.payment_transactions.find_one({"session_id": session_id})
            if transaction and transaction["payment_status"] != "paid":
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {
                        "payment_status": "paid",
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }}
                )
                
                await db.orders.update_one(
                    {"_id": transaction["order_id"]},
                    {"$set": {"payment_status": "paid"}}
                )
        
        return {"status": "success"}
    except Exception as e:
        logging.error(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=400, detail="Webhook error")

# ===== AI ASSISTANT ROUTES =====

@api_router.post("/chat")
async def chat_with_assistant(message: ChatMessage, authorization: str = Header(None)):
    user = await get_current_user(authorization)
    
    # Initialize LLM Chat
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=message.session_id,
        system_message="Eres un asistente virtual para una app de domicilios. Ayudas a los usuarios con preguntas sobre pedidos, negocios, productos y entregas. Responde de manera amable y concisa en español."
    ).with_model("openai", "gpt-5.1")
    
    user_message = UserMessage(text=message.message)
    response = await chat.send_message(user_message)
    
    return {"response": response}

# ===== ROOT ROUTE =====

@api_router.get("/")
async def root():
    return {"message": "Delivery App API"}

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()