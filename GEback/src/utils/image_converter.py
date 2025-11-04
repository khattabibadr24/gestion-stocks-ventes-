from PIL import Image
import io
import os

def convert_to_webp(image_file, max_width=800, quality=80):
    """
    Convertit une image en WebP et retourne les données
    
    Args:
        image_file: Fichier image (FileStorage de Flask)
        max_width: Largeur maximale (défaut: 800px)
        quality: Qualité de compression (1-100, défaut: 80)
    
    Returns:
        tuple: (données_webp, extension)
    """
    try:
        # Ouvrir l'image avec Pillow
        img = Image.open(image_file)
        
        # Convertir en RGB si nécessaire (pour les PNG avec transparence)
        if img.mode in ('RGBA', 'LA', 'P'):
            # Créer un fond blanc pour les images avec transparence
            background = Image.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'P':
                img = img.convert('RGBA')
            background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
            img = background
        elif img.mode != 'RGB':
            img = img.convert('RGB')
        
        # Redimensionner si nécessaire
        if img.width > max_width:
            ratio = max_width / img.width
            new_height = int(img.height * ratio)
            img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
        
        # Convertir en WebP
        output = io.BytesIO()
        img.save(output, format='WEBP', quality=quality, method=6)
        output.seek(0)
        
        return output.read(), '.webp'
        
    except Exception as e:
        print(f"❌ Erreur conversion WebP: {e}")
        raise

def save_product_image(image_file, filename_prefix, upload_folder='src/static/uploads/products'):
    """
    Sauvegarde une image de produit en WebP
    
    Args:
        image_file: Fichier image (FileStorage)
        filename_prefix: Préfixe du nom de fichier (ex: reference du produit)
        upload_folder: Dossier de destination
    
    Returns:
        str: Chemin relatif de l'image sauvegardée
    """
    try:
        # Créer le dossier s'il n'existe pas
        os.makedirs(upload_folder, exist_ok=True)
        
        # Convertir en WebP
        webp_data, extension = convert_to_webp(image_file)
        
        # Générer le nom de fichier
        filename = f"{filename_prefix}{extension}"
        filepath = os.path.join(upload_folder, filename)
        
        # Sauvegarder
        with open(filepath, 'wb') as f:
            f.write(webp_data)
        
        # Retourner le chemin relatif
        return f"/uploads/products/{filename}"
        
    except Exception as e:
        print(f"❌ Erreur sauvegarde image: {e}")
        raise
