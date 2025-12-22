# 🚀 Sibaya – Guía de Instalación y Ejecución Local

Sibaya es una aplicación **fullstack** (Backend en **FastAPI** + Frontend en **React**) diseñada para ejecutarse tanto en entornos locales como posteriormente en producción y móvil.

Este documento explica **paso a paso** cómo clonar, configurar y ejecutar el proyecto localmente para cualquier miembro del equipo.

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

* **Git** → [https://git-scm.com/downloads](https://git-scm.com/downloads)
  ✔ Marcar *Add Git to PATH*

* **Python 3.10+** → [https://www.python.org/downloads/](https://www.python.org/downloads/)
  ✔ Marcar *Add Python to PATH*

* **Node.js 18 LTS (recomendado)** → [https://nodejs.org/](https://nodejs.org/)

* **MongoDB** (elige una opción):

  * Local: [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
  * Cloud (Recomendado): [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

---

## 📦 Clonar el Repositorio

```bash
git clone https://github.com/TU_USUARIO/sibaya.git
cd sibaya
```

---

## 🐍 Configuración del Backend (FastAPI)

### 1️⃣ Entrar a la carpeta backend

```bash
cd backend
```

### 2️⃣ Crear entorno virtual

```bash
python -m venv venv
```

### 3️⃣ Activar entorno virtual

**Windows:**

```bash
venv\Scripts\activate
```

**Mac / Linux:**

```bash
source venv/bin/activate
```

### 4️⃣ Instalar dependencias

```bash
pip install fastapi uvicorn motor python-dotenv bcrypt pyjwt python-multipart
```

### 5️⃣ Crear archivo `.env`

Crear el archivo `backend/.env`:

```env
MONGO_URL=mongodb://localhost:27017/
DB_NAME=sibaya
JWT_SECRET=clave-super-secreta-cambiar
```

> Si usas MongoDB Atlas, reemplaza `MONGO_URL` por la cadena de conexión.

### 6️⃣ (Opcional) Cargar datos de prueba

```bash
python seed_data.py
```

---

## ⚛️ Configuración del Frontend (React)

### 1️⃣ Entrar a la carpeta frontend

```bash
cd ../frontend
```

### 2️⃣ Instalar dependencias

```bash
npm install --legacy-peer-deps
```

> Si ocurre algún error:

```bash
npm install --force
```

### 3️⃣ Crear archivo `.env`

Crear `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:8001/api
```

---

## ▶️ Ejecución del Proyecto

### 🔥 Método recomendado (un solo paso)

Desde la raíz del proyecto:

```bash
start-all.bat
```

Esto abrirá automáticamente:

* 🟢 Backend (FastAPI)
* 🟢 Frontend (React)

---

## 🌐 URLs Importantes

* **Frontend:** [http://localhost:3000](http://localhost:3000)
* **Backend (Swagger):** [http://localhost:8001/docs](http://localhost:8001/docs)
* **Health Check:** [http://localhost:8001/api/health](http://localhost:8001/api/health)

---

## 🧪 Pruebas Básicas

Desde la aplicación puedes registrar usuarios con los siguientes roles:

* `client` → Cliente
* `driver` → Domiciliario
* `vendor` → Vendedor

---

## ❌ Solución de Problemas

### 🔴 `uvicorn` no se reconoce

```bash
cd backend
venv\Scripts\activate
pip install uvicorn
```

### 🔴 `npm start` falla

Asegúrate de estar en la carpeta:

```
sibaya/frontend
```

### 🔴 Error de conexión a MongoDB

* Verifica que MongoDB esté encendido
* Revisa `MONGO_URL` en `backend/.env`

### 🔴 Puerto en uso

Cambiar puertos:

```bash
python -m uvicorn server:app --port 8002
```

```bash
PORT=3001 npm start
```

---

## 🗂️ Estructura del Proyecto

```text
sibaya/
├── start-all.bat
│
├── backend/
│   ├── server.py
│   ├── seed_data.py
│   ├── .env              # NO subir a Git
│   └── venv/             # NO subir a Git
│
└── frontend/
    ├── src/
    ├── public/
    ├── .env              # NO subir a Git
    └── node_modules/     # NO subir a Git
```

---

## 🔒 .gitignore (Obligatorio)

```gitignore
backend/venv/
frontend/node_modules/
backend/.env
frontend/.env
```

---

## ✅ Checklist de Instalación

* [ ] Git instalado
* [ ] Python 3.10+ instalado
* [ ] Node.js instalado
* [ ] MongoDB configurado
* [ ] Repositorio clonado
* [ ] Backend configurado
* [ ] Frontend configurado
* [ ] Proyecto ejecutándose correctamente

---

## 🤝 Contribución

1. Crear una rama:

```bash
git checkout -b feature/nueva-funcionalidad
```

2. Subir cambios:

```bash
git add .
git commit -m "Descripción del cambio"
git push origin feature/nueva-funcionalidad
```

3. Crear Pull Request en GitHub

---

## 📞 Soporte

* API Docs: [http://localhost:8001/docs](http://localhost:8001/docs)
* Issues: [https://github.com/TU_USUARIO/sibaya/issues](https://github.com/TU_USUARIO/sibaya/issues)

---

🎉 **¡Listo!** Ahora cualquier miembro del equipo puede ejecutar Sibaya localmente de forma sencilla y consistente.
