# API de Compra y Venta de Libros

Este proyecto consiste en una API REST desarrollada con **Node.js**, **TypeScript**, **Express** y **Prisma** para gestionar la compra y venta de libros de segunda mano.

La aplicación permite a los usuarios registrarse, autenticarse mediante JWT y realizar operaciones sobre los libros publicados siguiendo una arquitectura limpia (Clean Architecture).

---

# Tecnologías utilizadas

- Node.js
- TypeScript
- Express
- Prisma ORM
- PostgreSQL
- JWT (JSON Web Token)
- Jest
- Supertest
- Docker


# Funcionalidades


## Usuarios

- Registro de usuarios.
- Inicio de sesión mediante JWT.


## Libros

- Publicar un libro.
- Consultar todos los libros publicados.
- Buscar libros por título o autor.
- Paginación de resultados.
- Consultar los libros del usuario autenticado.
- Comprar un libro.
- Editar un libro propio.
- Eliminar un libro propio.


# Arquitectura

El proyecto está organizado siguiendo los principios de **Clean Architecture**, separando las responsabilidades en distintas capas:

- **Domain**: entidades, casos de uso y contratos.
- **Infrastructure**: Prisma, repositorios y servicios externos.
- **UI**: controladores, rutas y middleware.


# Endpoints principales

| Método | Endpoint | Descripción |
|---------|----------|-------------|
| POST | /authentication/signup | Registro de usuario |
| POST | /authentication/signin | Inicio de sesión |
| POST | /books | Crear un libro |
| GET | /books | Obtener libros publicados |
| GET | /me/books | Obtener mis libros |
| PUT | /books/:id | Actualizar un libro |
| DELETE | /books/:id | Eliminar un libro |
| POST | /books/:id/buy | Comprar un libro |


# Pruebas

El proyecto incluye pruebas de integración desarrolladas con **Jest** y **Supertest**, verificando el funcionamiento de los principales casos de uso de la aplicación.

Se han implementado **36 pruebas**, todas superadas correctamente.


# Autora

Laura Guillén