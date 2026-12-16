# Prueba técnica Frontend Angular | Productos financieros

Solución a la prueba técnica **Frontend - Angular (2023)** para la gestión de productos financieros de Banco Pichincha. El objetivo es implementar las funcionalidades F1–F6 del enunciado, aplicando buenas prácticas de desarrollo, Clean Code, SOLID y una cobertura mínima de pruebas unitarias del 70 %.

La aplicación está desarrollada con Angular y TypeScript, con una organización modular basada en **Clean Architecture**, principios de **Domain-Driven Design (DDD)** e inversión de dependencias. La maquetación utiliza HTML y CSS propios, sin frameworks de estilos ni bibliotecas de componentes prefabricados. Es una solución de evaluación técnica, no una aplicación oficial del banco.

![Angular](https://img.shields.io/badge/Angular-22.3-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5.1-6E9F18?logo=vitest&logoColor=white)
![Coverage threshold](https://img.shields.io/badge/Cobertura%20mínima-70%25-blue)

## Alcance de la prueba técnica

La solución aborda las seis funcionalidades definidas en el reto, correspondientes al alcance funcional solicitado para el perfil Senior, sin que ello implique una certificación de seniority.

| Requisito                 | Implementación                                                                     |
|---------------------------|------------------------------------------------------------------------------------|
| F1. Listado               | Consulta de productos financieros desde una API y presentación en una tabla.       |
| F2. Búsqueda              | Filtrado local mediante un campo de texto.                                         |
| F3. Cantidad de registros | Contador de resultados y selector de 5, 10 o 20 registros, con paginación.         |
| F4. Agregar               | Formulario reactivo de registro con validaciones, verificación de ID y reinicio.   |
| F5. Editar                | Acceso desde el listado, formulario reutilizado, ID deshabilitado y validaciones.  |
| F6. Eliminar              | Confirmación mediante modal, con opciones para cancelar o ejecutar la eliminación. |

### Criterios técnicos

- Maquetación propia basada en las referencias D1–D4 del enunciado: listado, formulario, acciones por producto y modal de eliminación.
- Separación de responsabilidades e inversión de dependencias para facilitar el mantenimiento y las pruebas.
- Validaciones de dominio y formulario, excepciones de aplicación y mensajes de error visuales.
- Gestión reactiva del estado con Signals, operaciones asíncronas con RxJS e indicadores de carga mediante spinner.
- Pruebas unitarias con Vitest. El enunciado recomienda Jest, pero no lo exige; se utiliza el runner integrado en Angular.

## Stack tecnológico

| Tecnología                      | Uso                                                          |
|---------------------------------|--------------------------------------------------------------|
| Angular 22.3 / Angular CLI 22.3 | Componentes standalone, routing, DI y compilación            |
| TypeScript 6.0                  | Tipado y modelado del dominio                                |
| RxJS 7.8                        | Flujos asíncronos y comunicación HTTP                        |
| Angular Signals                 | Estado reactivo de presentación                              |
| CSS                             | Estilos propios, tokens y componentes visuales reutilizables |
| Vitest 5.1, jsdom y V8          | Pruebas unitarias y medición de cobertura                    |
| ESLint y Prettier               | Calidad y formato del código                                 |

## Requisitos previos

- Git.
- Node.js **24.15.0 o superior dentro de la rama 24.x** (recomendado según las dependencias bloqueadas del proyecto).
- npm 11.6.2 (versión superior).
- Una API compatible de productos financieros ejecutándose en `http://localhost:3002`, para utilizar la aplicación con datos reales. El backend no forma parte de este repositorio.

## Instalación y ejecución

```bash
git clone https://github.com/JoelTapia99/jt-dev-frontend-angular.git
cd jt-dev-frontend-angular
npm ci
npm start
```

Abrir [http://localhost:4200](http://localhost:4200). El servidor de desarrollo recarga la aplicación al modificar el código fuente.

### Configuración de la API

El repositorio HTTP realiza peticiones a la ruta relativa `api/bp/products`. Durante el desarrollo, `proxy.conf.cjs` redirige `/api` hacia `http://localhost:3002` y elimina el prefijo `/api` antes de reenviar la petición.

Si el backend se ejecuta en otra dirección, modificar `target` en `proxy.conf.cjs` y reiniciar el servidor de desarrollo. El identificador `authorId` se configura en `src/environments/environment.development.ts` y `src/environments/environment.ts`; utilizar el valor asignado por el backend correspondiente.

> El campo `apiUrl` de los archivos de entorno no controla actualmente la URL utilizada por `ProductHttpRepository`. Para un despliegue de producción, el servidor deberá resolver las rutas `/api` hacia el backend o se deberá adaptar el repositorio HTTP. El proxy de Angular CLI solo se aplica al servidor de desarrollo configurado.

| Método | Ruta solicitada por el frontend     | Operación            |
|--------|-------------------------------------|----------------------|
| GET    | `/api/bp/products`                  | Listar productos     |
| POST   | `/api/bp/products`                  | Crear producto       |
| PUT    | `/api/bp/products/:id`              | Actualizar producto  |
| DELETE | `/api/bp/products/:id`              | Eliminar producto    |
| GET    | `/api/bp/products/verification/:id` | Verificar existencia |

Las operaciones CRUD envían el encabezado `authorId`; la verificación de existencia no lo envía en la implementación actual.

> **Compatibilidad con el enunciado:** la guía de 2023 documenta una API remota con `PUT /bp/products` y parámetros de consulta para eliminación y verificación (`?id=...`). Esta solución está configurada para un backend local que recibe el ID como segmento de ruta y devuelve respuestas con `message` y `data` cuando corresponde. Las rutas de la tabla describen la implementación efectiva del repositorio. Para utilizar directamente la API original del reto, es necesario verificar su contrato y adaptar el proxy y el repositorio HTTP según corresponda. No se presupone que ambas interfaces sean intercambiables.

## Arquitectura

El código está organizado por funcionalidades. El módulo `products` separa las reglas de negocio, la coordinación de operaciones, los adaptadores externos y la interfaz de usuario. Los elementos transversales se encuentran en `shared`.

```text
src/
├── app/
│   ├── features/
│   │   └── products/
│   │       ├── domain/
│   │       │   ├── errors/
│   │       │   └── model/
│   │       ├── application/
│   │       │   ├── repository/
│   │       │   ├── service/
│   │       │   └── useCases/
│   │       ├── infrastructure/
│   │       │   ├── dto/
│   │       │   ├── mapper/
│   │       │   └── repository/
│   │       ├── presentation/
│   │       │   ├── component/
│   │       │   ├── pages/
│   │       │   ├── stores/
│   │       │   └── validators/
│   │       ├── products.providers.ts
│   │       └── products.routes.ts
│   ├── shared/
│   │   ├── application/
│   │   ├── domain/
│   │   └── presentation/
│   └── app.routes.ts
├── config/
├── environments/
├── styles/
└── main.ts
```

### Responsabilidades por capa

| Capa           | Responsabilidad                                                                                               |
|----------------|---------------------------------------------------------------------------------------------------------------|
| Domain         | Entidad `Product`, contrato `IProduct`, reglas y excepciones de dominio, sin dependencia de Angular.          |
| Application    | `ProductService`, casos de uso de creación, actualización y eliminación, y contrato `IProductHttpRepository`. |
| Infrastructure | Implementación `ProductHttpRepository`, DTO y mapper entre el formato de la API y el modelo de dominio.       |
| Presentation   | Componentes, formularios, validadores y `ProductStore`, responsable del estado de interfaz.                   |

### Flujo de dependencias

```mermaid
flowchart TD
  UI[Componentes y páginas] --> Store[ProductStore]
  Store --> Service[ProductService]
  Service -->|Crear, actualizar, eliminar| UC[Casos de uso]
  Service -->|Consultar| Port[IProductHttpRepository]
  UC --> Port
  Repo[ProductHttpRepository] -. implementa .-> Port
  Repo --> Mapper[ProductMapper]
  Mapper --> Domain[Modelo de dominio]
  Repo --> HTTP[HttpClient / API]
```

`ProductService` actúa como punto de entrada de la capa de aplicación. Las operaciones con reglas de orquestación se delegan a casos de uso específicos; la consulta simple se delega directamente al contrato del repositorio. La implementación HTTP se vincula a ese contrato mediante los providers definidos en `products.providers.ts`, evitando que los casos de uso dependan de la implementación concreta.

## Reglas de negocio

| Campo               | Validación                                            |
|---------------------|-------------------------------------------------------|
| ID                  | Entre 3 y 10 caracteres; debe ser único al registrar. |
| Nombre              | Entre 5 y 100 caracteres.                             |
| Descripción         | Entre 10 y 200 caracteres.                            |
| Logo                | Obligatorio.                                          |
| Fecha de liberación | Fecha válida, igual o posterior al día actual.        |
| Fecha de revisión   | Exactamente un año después de la fecha de liberación. |

Las restricciones de longitud se aplican sobre valores sin espacios en los extremos. El ID no es editable en el formulario de actualización. Los casos de uso verifican la existencia del producto antes de actualizarlo o eliminarlo.

## Navegación

| Ruta                 | Descripción                                 |
|----------------------|---------------------------------------------|
| `/`                  | Redirección al listado                      |
| `/productsList`      | Listado, búsqueda, paginación y eliminación |
| `/products/register` | Formulario de registro                      |
| `/products/edit/:id` | Formulario de edición                       |

La edición utiliza el producto disponible en el store; si no está disponible, redirige al listado.

## Pruebas unitarias y cobertura

Las pruebas se ejecutan con Vitest mediante el builder `@angular/build:unit-test`. Los archivos `*.spec.ts` se mantienen junto a las implementaciones que verifican.

Se incluyen pruebas de dominio, casos de uso, repositorio HTTP, store, formulario, validadores, utilidades, directivas, interceptor y servicios compartidos. El aislamiento HTTP permite simular respuestas y errores sin ejecutar el backend real.

```bash
# Ejecutar la suite una vez
npm run test:unit

# Ejecutar en modo observación
npm run test:watch

# Ejecutar una prueba específica
npm run test:unit -- --include="**/Product.model.spec.ts"

# Generar cobertura y comprobar los umbrales
npm run test:coverage
```

### Umbrales mínimos

La configuración en `angular.json` exige un mínimo global del **70 %** en cada una de las siguientes métricas:

| Métrica    | Mínimo |
|------------|-------:|
| Statements |   70 % |
| Branches   |   70 % |
| Functions  |   70 % |
| Lines      |   70 % |

La cobertura incluye los archivos TypeScript de `src/app/`, excluyendo archivos de pruebas y declaraciones de tipos. Se generan reportes de texto, HTML, LCOV y JSON Summary en `coverage/`. Consultar el reporte HTML para conocer las líneas y ramas pendientes.

La validación de cobertura se ejecuta localmente con `npm run test:coverage`. El porcentaje exacto de cada métrica puede consultarse en el reporte generado. El requisito del reto es del 70 %; el desarrollador reporta haberlo superado.

## Calidad de código y compilación

| Comando                | Descripción                                             |
|------------------------|---------------------------------------------------------|
| `npm run lint`         | Analizar código TypeScript y plantillas HTML con ESLint |
| `npm run format:check` | Comprobar el formato con Prettier                       |
| `npm run format`       | Aplicar el formato de Prettier                          |
| `npm run build`        | Generar la compilación de producción en `dist/`         |
| `npm run watch`        | Compilar en modo desarrollo y observar cambios          |

Antes de entregar cambios, se recomienda ejecutar:

```bash
npm run lint
npm run format:check
npm run test:coverage
npm run build
```

Para publicar la aplicación, servir los artefactos de `dist/` con soporte de fallback a `index.html` para Angular Router y configurar el acceso a la API según el entorno.

## Autor

**Kevin Joel Tapia Andino** · [GitHub](https://github.com/JoelTapia99)
