from supabase_service import SupabaseService

def seed_products():
    print("Seeding Marketplace mock data...")
    
    mock_products = [
        {
            "name": "Premium Organic Basmati Seeds (5kg)",
            "category": "seeds",
            "price": 450,
            "seller": "Green Earth Seeds",
            "image": "https://images.unsplash.com/photo-1586201327693-8664397b744d?auto=format&fit=crop&q=80&w=600",
            "description": "High-yield organic basmati seeds, tested for 98% germination rate.",
            "rating": 4.8
        },
        {
            "name": "NPK 19:19:19 Soluble Fertilizer",
            "category": "fertilizers",
            "price": 850,
            "seller": "AgroFlow Solutions",
            "image": "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&q=80&w=600",
            "description": "Water-soluble fertilizer ideal for fertigation and foliar spray.",
            "rating": 4.5
        },
        {
            "name": "Ergonomic Hand Trowel - Stainless Steel",
            "category": "tools",
            "price": 320,
            "seller": "Harvest Equipments",
            "image": "https://images.unsplash.com/photo-1617576621334-4277c082508c?auto=format&fit=crop&q=80&w=600",
            "description": "Heavy-duty rust-resistant hand trowel for easy gardening.",
            "rating": 4.7
        },
        {
            "name": "Natural Neem Pesticide (1L)",
            "category": "pesticides",
            "price": 280,
            "seller": "EcoNative Farms",
            "image": "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&q=80&w=600",
            "description": "100% natural and effective against aphids, mealybugs, and mites.",
            "rating": 4.6
        }
    ]

    for product in mock_products:
        try:
            SupabaseService.add_product(product)
            print(f"Added: {product['name']}")
        except Exception as e:
            print(f"Failed to add {product['name']}: {e}")

if __name__ == "__main__":
    seed_products()
    print("\nSeeding complete! Check your Marketplace.")
