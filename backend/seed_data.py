import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
import uuid

load_dotenv()

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_database():
    print("Seeding database...")
    
    # Clear existing data
    await db.businesses.delete_many({})
    await db.products.delete_many({})
    
    # Seed businesses
    businesses = [
        {
            "_id": str(uuid.uuid4()),
            "name": "Burger Palace",
            "description": "Las mejores hamburguesas gourmet de la ciudad",
            "image_url": "https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg",
            "category": "restaurant",
            "rating": 4.7,
            "delivery_time": "25-35 min",
            "delivery_fee": 3.5
        },
        {
            "_id": str(uuid.uuid4()),
            "name": "Sushi Express",
            "description": "Sushi fresco y delicioso",
            "image_url": "https://images.pexels.com/photos/5900883/pexels-photo-5900883.jpeg",
            "category": "restaurant",
            "rating": 4.8,
            "delivery_time": "30-40 min",
            "delivery_fee": 4.0
        },
        {
            "_id": str(uuid.uuid4()),
            "name": "Fresh Market",
            "description": "Supermercado con productos frescos",
            "image_url": "https://images.pexels.com/photos/6613044/pexels-photo-6613044.jpeg",
            "category": "grocery",
            "rating": 4.5,
            "delivery_time": "40-50 min",
            "delivery_fee": 2.5
        },
        {
            "_id": str(uuid.uuid4()),
            "name": "Pizza Italiana",
            "description": "Auténtica pizza italiana",
            "image_url": "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg",
            "category": "restaurant",
            "rating": 4.6,
            "delivery_time": "30-40 min",
            "delivery_fee": 3.0
        }
    ]
    
    await db.businesses.insert_many(businesses)
    print(f"Inserted {len(businesses)} businesses")
    
    # Seed products for each business
    products = []
    
    # Burger Palace products
    burger_business_id = businesses[0]["_id"]
    products.extend([
        {
            "_id": str(uuid.uuid4()),
            "business_id": burger_business_id,
            "name": "Classic Burger",
            "description": "Hamburguesa clásica con queso cheddar",
            "price": 12.99,
            "image_url": "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg",
            "category": "burgers",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": burger_business_id,
            "name": "Bacon Burger",
            "description": "Hamburguesa con bacon crujiente",
            "price": 14.99,
            "image_url": "https://images.pexels.com/photos/3915857/pexels-photo-3915857.jpeg",
            "category": "burgers",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": burger_business_id,
            "name": "Veggie Burger",
            "description": "Hamburguesa vegetariana",
            "price": 11.99,
            "image_url": "https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg",
            "category": "burgers",
            "available": True
        }
    ])
    
    # Sushi Express products
    sushi_business_id = businesses[1]["_id"]
    products.extend([
        {
            "_id": str(uuid.uuid4()),
            "business_id": sushi_business_id,
            "name": "California Roll",
            "description": "Rollo clásico con cangrejo y aguacate",
            "price": 10.99,
            "image_url": "https://images.pexels.com/photos/2098085/pexels-photo-2098085.jpeg",
            "category": "sushi",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": sushi_business_id,
            "name": "Salmon Nigiri",
            "description": "Nigiri de salmón fresco",
            "price": 12.99,
            "image_url": "https://images.pexels.com/photos/357756/pexels-photo-357756.jpeg",
            "category": "sushi",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": sushi_business_id,
            "name": "Dragon Roll",
            "description": "Rollo especial con anguila",
            "price": 15.99,
            "image_url": "https://images.pexels.com/photos/16743486/pexels-photo-16743486.jpeg",
            "category": "sushi",
            "available": True
        }
    ])
    
    # Fresh Market products
    market_business_id = businesses[2]["_id"]
    products.extend([
        {
            "_id": str(uuid.uuid4()),
            "business_id": market_business_id,
            "name": "Manzanas Orgánicas",
            "description": "1 kg de manzanas orgánicas",
            "price": 4.99,
            "image_url": "https://images.pexels.com/photos/206959/pexels-photo-206959.jpeg",
            "category": "fruits",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": market_business_id,
            "name": "Leche Entera",
            "description": "1 litro de leche entera",
            "price": 2.99,
            "image_url": "https://images.pexels.com/photos/236010/pexels-photo-236010.jpeg",
            "category": "dairy",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": market_business_id,
            "name": "Pan Integral",
            "description": "Pan integral fresco",
            "price": 3.49,
            "image_url": "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg",
            "category": "bakery",
            "available": True
        }
    ])
    
    # Pizza Italiana products
    pizza_business_id = businesses[3]["_id"]
    products.extend([
        {
            "_id": str(uuid.uuid4()),
            "business_id": pizza_business_id,
            "name": "Pizza Margherita",
            "description": "Pizza clásica con tomate y mozzarella",
            "price": 13.99,
            "image_url": "https://images.pexels.com/photos/2147491/pexels-photo-2147491.jpeg",
            "category": "pizza",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": pizza_business_id,
            "name": "Pizza Pepperoni",
            "description": "Pizza con pepperoni y queso",
            "price": 15.99,
            "image_url": "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg",
            "category": "pizza",
            "available": True
        },
        {
            "_id": str(uuid.uuid4()),
            "business_id": pizza_business_id,
            "name": "Pizza Vegetariana",
            "description": "Pizza con vegetales frescos",
            "price": 14.99,
            "image_url": "https://images.pexels.com/photos/1653877/pexels-photo-1653877.jpeg",
            "category": "pizza",
            "available": True
        }
    ])
    
    await db.products.insert_many(products)
    print(f"Inserted {len(products)} products")
    
    print("Database seeded successfully!")

if __name__ == "__main__":
    asyncio.run(seed_database())
    client.close()