# PIVOT — Plataforma Digital para el Impulso Turístico y Comercio Local

**PIVOT** es una aplicación web full-stack diseñada para conectar a turistas y visitantes con la oferta local de **hoteles, restaurantes, sitios turísticos y comercios** de la región, facilitando la exploración geográfica mediante mapas interactivos y promoviendo el desarrollo económico local.

---

## Características Principales

* **Exploración de Puntos de Interés:** Catálogo detallado de hoteles, restaurantes y sitios emblemáticos con información relevante para el visitante.
* **Geolocalización Interactiva:** Integración con **Mapbox** para visualizar ubicaciones exactas y facilitar la navegación hacia cada establecimiento.
* **Arquitectura Full-Stack:** Separación clara entre la interfaz de usuario reactiva y una API RESTful robusta para la gestión de datos.
* **Gestión Segura de Credenciales:** Uso de variables de entorno (`.env`) para proteger claves de API y credenciales de base de datos.

---

## Stack Tecnológico

### Frontend (`pivot-front/`)
* **React + Vite** — Desarrollo rápido de interfaces modernas y reactivas.
* **JavaScript (ES6+) / CSS3** — Lógica de componentes y diseño responsivo.
* **Mapbox GL** — Renderizado de mapas interactivos y marcadores personalizados.

### Backend (`Pivot_Back/`)
* **Node.js & Express** — Servidor y construcción de endpoints REST.
* **Sequelize ORM** — Modelado de datos, relaciones y consultas SQL.
* **Base de Datos Relacional (SQL)** — Persistencia estructurada de establecimientos, categorías y detalles.

---

## Estructura del Proyecto

```text
├── Pivot_Back/        # API REST, modelos Sequelize, controladores y configuración de BD
├── pivot-front/       # Aplicación cliente en React + Vite y vistas principales
│   └── src/Pages/     # Vistas de detalle (hoteles, restaurantes, sitios turísticos)
└── .gitignore         # Exclusión de node_modules y archivos sensibles (.env)
