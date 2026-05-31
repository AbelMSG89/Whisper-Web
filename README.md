# Whisper + Web 🎙️

Esta es una implementación sencilla de reconocimiento de voz usando el modelo **Whisper** de OpenAI, separada en una arquitectura cliente-servidor (Frontend y Backend).

Este proyecto permite a los usuarios grabar o subir audio desde una interfaz en el navegador y procesarlo en el backend para obtener la transcripción del texto de manera rápida.

## 🚀 Tecnologías utilizadas

### Backend
- **Python**: Lenguaje principal.
- **FastAPI**: Framework web de alto rendimiento para exponer la API.
- **OpenAI Whisper**: Modelo de inteligencia artificial para la transcripción de audio.
- **Uvicorn**: Servidor ASGI para ejecutar la aplicación FastAPI.

### Frontend
- **React 19**: Biblioteca de interfaces de usuario.
- **Vite**: Herramienta de construcción y servidor de desarrollo ultrarrápido.
- **TypeScript**: Para un desarrollo más seguro con tipado estático.

## 📁 Estructura del Proyecto

```
/
├── backend/    # Código del servidor (FastAPI + Whisper)
└── frontend/   # Código de la aplicación web (React + Vite)
```

## 🛠️ Cómo ejecutar el proyecto

### 1. Configurar y ejecutar el Backend

```bash
cd backend
# Se recomienda crear y activar un entorno virtual
# python -m venv venv
# source venv/bin/activate (Linux/Mac) o venv\Scripts\activate (Windows)

pip install -r pyproject.toml # O usando tu gestor preferido (uv, uv pip, etc.)
uvicorn main:app --reload
```
El servidor backend estará corriendo en `http://localhost:8000` (por defecto).

### 2. Configurar y ejecutar el Frontend

Abre una nueva terminal y ejecuta:

```bash
cd frontend
npm install
npm run dev
```

La aplicación web estará disponible en la dirección que indique Vite (frecuentemente `http://localhost:5173`).

---
¡Listo! Ya puedes utilizar la interfaz web para transcribir audios utilizando la potencia de Whisper desde tu navegador.
