# 🔍 Verificación de Endpoints del Backend

Este documento te ayuda a verificar que los endpoints del frontend coincidan con tu backend.

## ✅ Endpoints Corregidos

### 🔐 Autenticación (AUTH)

```javascript
// Login
POST /api/auth/login
Body: { "email": "erick@gmail.com", "password": "123456" }
Response: { "user": {...}, "token": "..." }

// Register
POST /api/auth/register
Body: { "email": "...", "password": "...", "name": "..." }
Response: { "user": {...}, "token": "..." }

// Get Profile
GET /api/auth/profile
Headers: { "Authorization": "Bearer TOKEN" }
Response: { "id": 1, "email": "...", "name": "...", "role": "..." }
```

### 🎨 Diseños (DESIGNS)

```javascript
// ✅ CORREGIDO: Obtener mis diseños
GET /api/designs/user/me
Headers: { "Authorization": "Bearer TOKEN" }
Response: { "designs": [...], "total": 10 }

// Crear diseño
POST /api/designs
Headers: { "Authorization": "Bearer TOKEN" }
Body: {
  "productId": 1,
  "color": "#FF5733",
  "imageUrl": "/uploads/design123.png",
  "transforms": {
    "position": {"x": 0, "y": 0, "z": 0},
    "rotation": {"x": 0, "y": 0, "z": 0},
    "scale": {"x": 1, "y": 1, "z": 1}
  }
}

// Obtener diseño por ID
GET /api/designs/:id
Headers: { "Authorization": "Bearer TOKEN" }

// Eliminar diseño
DELETE /api/designs/:id
Headers: { "Authorization": "Bearer TOKEN" }

// Obtener diseños pendientes (para diseñadores/admin)
GET /api/designs/pending
Headers: { "Authorization": "Bearer TOKEN" }
```

### 📦 Productos (PRODUCTS)

```javascript
// Listar productos (con filtro opcional)
GET /api/products?category=camisetas
Response: { "products": [...], "total": 10 }

// Obtener producto por ID
GET /api/products/:id

// Crear producto (admin)
POST /api/products
Headers: { "Authorization": "Bearer TOKEN" }
Body: {
  "name": "Camiseta Básica",
  "category": "camisetas",
  "baseModelUrl": "/models/shirt.glb",
  "availableColors": ["#FFFFFF", "#000000"],
  "price": 29.99,
  "thumbnailUrl": "/images/shirt-thumb.jpg",
  "description": "Camiseta de algodón 100%",
  "active": true
}

// Actualizar producto (admin)
PUT /api/products/:id
Headers: { "Authorization": "Bearer TOKEN" }

// Eliminar producto (admin)
DELETE /api/products/:id
Headers: { "Authorization": "Bearer TOKEN" }
```

### ✅ Reviews (REVIEWS)

```javascript
// Aprobar diseño
POST /api/reviews/:designId/approve
Headers: { "Authorization": "Bearer TOKEN" }
Body: { "comment": "Se ve excelente!" }

// Rechazar diseño
POST /api/reviews/:designId/reject
Headers: { "Authorization": "Bearer TOKEN" }
Body: { "comment": "Por favor ajusta el logo" }
```

### 📄 Fichas Técnicas (TECHNICAL SHEETS)

```javascript
// Obtener ficha técnica por diseño
GET /api/technical-sheets/:designId
Headers: { "Authorization": "Bearer TOKEN" }
```

### 📤 Upload (UPLOAD)

```javascript
// Subir imagen
POST /api/upload
Headers: {
  "Authorization": "Bearer TOKEN",
  "Content-Type": "multipart/form-data"
}
Body: FormData con el archivo
Response: { "url": "/uploads/image123.png", "filename": "image123.png" }
```

## 🔧 Cómo Verificar Si Los Endpoints Funcionan

### 1. Prueba de Login

```bash
curl -X POST 'http://localhost:3000/api/auth/login' \
  -H 'Content-Type: application/json' \
  -d '{"email":"erick@gmail.com","password":"123456"}'
```

**Si obtienes un token, ¡funciona! ✅**

### 2. Prueba de Obtener Diseños

```bash
# Reemplaza TU_TOKEN con el token del paso 1
curl 'http://localhost:3000/api/designs/user/me' \
  -H 'Authorization: Bearer TU_TOKEN' \
  -H 'Content-Type: application/json'
```

**Si obtienes una lista (puede estar vacía), ¡funciona! ✅**

### 3. Prueba de Productos

```bash
curl 'http://localhost:3000/api/products' \
  -H 'Content-Type: application/json'
```

**Si obtienes una lista de productos, ¡funciona! ✅**

## ❌ Si Sigues Teniendo Errores 404

Si algún endpoint sigue dando 404, es probable que tu backend use rutas diferentes. Aquí te muestro cómo ajustarlas:

### Opción 1: Verifica tu backend

Revisa el archivo de rutas de tu backend (probablemente en `routes/` o similar) para ver las rutas exactas.

### Opción 2: Ajusta el frontend

Si tu backend usa rutas diferentes, edita `src/services/api.js`:

**Ejemplo:** Si tu backend usa `/api/user/designs` en lugar de `/api/designs/user/me`:

```javascript
// En src/services/api.js, línea 102
getMyDesigns: async () => {
  const response = await api.get('/user/designs'); // ← Cambia aquí
  return response.data;
},
```

## 📝 Endpoints Comunes en Diferentes Backends

| Frontend Actual | Alternativa Común 1 | Alternativa Común 2 |
|----------------|---------------------|---------------------|
| `/designs/user/me` | `/user/designs` | `/me/designs` |
| `/products` | `/catalog` | `/items` |
| `/auth/login` | `/login` | `/signin` |
| `/auth/register` | `/register` | `/signup` |

## 🐛 Debugging Tips

### Ver todas las peticiones en la consola del navegador

Abre DevTools (F12) → Network → Filtra por "XHR" → Intenta hacer una acción en la app

Verás:
- La URL exacta que se está llamando
- El código de error (404, 401, 500, etc.)
- La respuesta del servidor

### Verificar CORS

Si obtienes errores de CORS en lugar de 404, necesitas configurar CORS en tu backend:

```javascript
// En tu backend (Express ejemplo)
app.use(cors({
  origin: 'http://localhost:5173', // Tu frontend
  credentials: true
}));
```

## ✅ Checklist de Verificación

- [ ] El backend está corriendo en `http://localhost:3000`
- [ ] Puedes hacer login con curl y obtienes un token
- [ ] El token funciona para obtener diseños
- [ ] Puedes listar productos sin autenticación
- [ ] El `.env` tiene la URL correcta: `VITE_API_URL=http://localhost:3000/api`
- [ ] No hay errores de CORS en la consola

## 🎯 Solución Rápida

Si quieres verificar rápidamente todos los endpoints, copia este script bash:

```bash
#!/bin/bash

API_URL="http://localhost:3000/api"

echo "🔐 Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"erick@gmail.com","password":"123456"}')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed"
  echo $LOGIN_RESPONSE
  exit 1
fi

echo "✅ Login successful"
echo ""

echo "📦 Testing Products..."
curl -s "$API_URL/products" | head -c 100
echo ""
echo ""

echo "🎨 Testing My Designs..."
curl -s "$API_URL/designs/user/me" \
  -H "Authorization: Bearer $TOKEN" | head -c 100
echo ""
echo ""

echo "✅ All tests completed!"
```

Guarda esto como `test-api.sh`, dale permisos (`chmod +x test-api.sh`) y ejecútalo (`./test-api.sh`).

---

¿Necesitas ayuda adicional? Comparte el mensaje de error exacto que obtienes y te ayudaré a solucionarlo.
