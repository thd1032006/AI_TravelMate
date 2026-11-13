# Vendor Libraries - AI TravelMate

## 📦 Current Status

This folder contains **stub versions** of vendor libraries for development purposes. For production or full features, please download the complete libraries.

## 🔽 Download Full Versions

### 1. **Lucide Icons** (Current: Stub v1.0)
**Recommended:** Download from CDN
```bash
# Download to this folder:
curl -o lucide.min.js https://unpkg.com/lucide@latest/dist/umd/lucide.min.js
```

**Or use CDN in HTML:**
```html
<script src="https://unpkg.com/lucide@latest"></script>
```

**Size:** ~50KB (minified)  
**Features:** 1000+ modern icons  
**Docs:** https://lucide.dev/

---

### 2. **Leaflet.js** (Current: Stub v1.0)
**Recommended:** Download full library
```bash
# Download JS
curl -o leaflet.js https://unpkg.com/leaflet@1.9.4/dist/leaflet.js

# Download CSS
curl -o leaflet.css https://unpkg.com/leaflet@1.9.4/dist/leaflet.css

# Download images folder
mkdir -p images
cd images
curl -O https://unpkg.com/leaflet@1.9.4/dist/images/{marker-icon.png,marker-icon-2x.png,marker-shadow.png}
cd ..
```

**Or use CDN:**
```html
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
```

**Size:** ~147KB JS + ~15KB CSS  
**Features:** Interactive maps, markers, popups, routing  
**Docs:** https://leafletjs.com/

---

## 🚀 Quick Setup (One Command)

### For Windows (PowerShell):
```powershell
# Navigate to this folder first
cd C:\Users\Admin\Documents\WEB\public\vendor

# Download all libraries
Invoke-WebRequest -Uri "https://unpkg.com/lucide@latest/dist/umd/lucide.min.js" -OutFile "lucide.min.js"
Invoke-WebRequest -Uri "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" -OutFile "leaflet.js"
Invoke-WebRequest -Uri "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" -OutFile "leaflet.css"

# Create images folder
New-Item -ItemType Directory -Force -Path "images"
Invoke-WebRequest -Uri "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png" -OutFile "images/marker-icon.png"
Invoke-WebRequest -Uri "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png" -OutFile "images/marker-icon-2x.png"
Invoke-WebRequest -Uri "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png" -OutFile "images/marker-shadow.png"

Write-Host "✓ All vendor libraries downloaded successfully!" -ForegroundColor Green
```

### For Linux/Mac:
```bash
cd /path/to/WEB/public/vendor

# Download all
curl -o lucide.min.js https://unpkg.com/lucide@latest/dist/umd/lucide.min.js
curl -o leaflet.js https://unpkg.com/leaflet@1.9.4/dist/leaflet.js
curl -o leaflet.css https://unpkg.com/leaflet@1.9.4/dist/leaflet.css

# Leaflet images
mkdir -p images && cd images
curl -O https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png
curl -O https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png
curl -O https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png
cd ..

echo "✓ All vendor libraries downloaded!"
```

---

## 📝 What's Included (Stub vs Full)

| Library | Stub Features | Full Features |
|---------|---------------|---------------|
| **Lucide** | Basic placeholder SVGs | 1000+ professional icons, customizable |
| **Leaflet** | Static map placeholder | Interactive maps, zoom, pan, markers, routing |

---

## 🔧 Current Stub Functionality

### Lucide Stub
- ✅ Creates placeholder icon SVGs
- ✅ Auto-initializes on page load
- ⚠️ Limited to simple circles (not actual icons)

### Leaflet Stub
- ✅ Basic map container with placeholder
- ✅ Marker count display
- ✅ Coordinate display
- ⚠️ No actual tile rendering
- ⚠️ No interactive zoom/pan

---

## 🎯 Recommendation

For **production** or **full demo**, replace stub files with full versions using the commands above.

For **quick development/testing**, the current stubs are sufficient to prevent JavaScript errors.

---

## 📚 Additional Resources

- **Lucide GitHub:** https://github.com/lucide-icons/lucide
- **Leaflet GitHub:** https://github.com/Leaflet/Leaflet
- **OpenStreetMap:** https://www.openstreetmap.org/ (map tiles provider)

---

**Last Updated:** 2024-11-12  
**AI TravelMate v1.0**
