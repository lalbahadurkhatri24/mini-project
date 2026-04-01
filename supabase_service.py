import os
import uuid
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

# Supabase configuration
URL: str = os.getenv("SUPABASE_URL", "")
KEY: str = os.getenv("SUPABASE_KEY", "")

# Initialize client
# Note: In production, ensure these are NOT empty
supabase: Client = create_client(URL, KEY) if URL and KEY else None

class SupabaseService:
    @staticmethod
    def get_products():
        if not supabase:
            return [] # Fallback or error
        
        # Fetch all products (sorting available ones first)
        response = supabase.table("products").select("*").order("quantity", desc=True).order("created_at", desc=True).execute()
        return response.data

    @staticmethod
    def upload_image(file_bytes: bytes, file_name: str, content_type: str):
        if not supabase:
            return None
        
        # Generate a unique file name to avoid collisions
        ext = file_name.split('.')[-1]
        unique_name = f"{uuid.uuid4()}.{ext}"
        path = f"public/{unique_name}"
        
        # Upload to 'crop-images' bucket
        supabase.storage.from_("crop-images").upload(
            path=path,
            file=file_bytes,
            file_options={"content-type": content_type}
        )
        
        # Get public URL
        url_data = supabase.storage.from_("crop-images").get_public_url(path)
        return url_data

    @staticmethod
    def add_product(product_data: dict):
        if not supabase:
            return None
        
        response = supabase.table("products").insert(product_data).execute()
        return response.data

    @staticmethod
    def add_order(order_data: dict):
        if not supabase:
            return None
        
        # 1. Record the order
        order_response = supabase.table("orders").insert(order_data).execute()
        
        # 2. Decrement the product quantity
        product_id = order_data.get("product_id")
        if product_id:
            # Get current quantity
            prod_resp = supabase.table("products").select("quantity").eq("id", product_id).single().execute()
            if prod_resp.data:
                new_qty = max(0, prod_resp.data["quantity"] - 1)
                supabase.table("products").update({"quantity": new_qty}).eq("id", product_id).execute()
                
        return order_response.data
