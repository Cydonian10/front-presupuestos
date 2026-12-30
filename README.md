# FrontPresupuestos

## Screaming Architecture en Angular

Busca primero la funcionalidad en `src/app/modules/`. Cada carpeta agrupa el
código de una sección. Usamos componentes standalone de Angular y rutas por
funcionalidad. El nombre `modules` describe la organización de archivos.

- `auth/` contiene acceso, registro, perfil y sesión.
- `resumen/`, `cuentas/`, `movimientos/`, `presupuestos/`, `categorias/` y
  `configuracion/` tienen por ahora su ruta y título. Añade la página de cada
  sección a su propio directorio cuando la implementes.
- `core/` reúne elementos independientes del negocio que se reutilizan en
  distintas secciones, como el selector de tema.
- `src/app/layout/` contiene el marco de navegación y la barra lateral.

### Reglas para organizar una funcionalidad

| Directorio    | Qué va aquí                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------- |
| `pages/`      | Pantallas que componen la vista, validan formularios y reciben eventos.                             |
| `components/` | Controles, secciones y diálogos. Para componentes reutilizables usa entradas y salidas.             |
| `facades/`    | Coordinación de un flujo de pantalla, incluyendo peticiones, estado de carga, errores y navegación. |
| `state/`      | Stores con Signals para datos compartidos, valores derivados y acciones que los actualizan.         |
| `services/`   | Clientes HTTP y servicios que agrupan operaciones relacionadas.                                     |
| `models/`     | Tipos e interfaces de los datos.                                                                    |
| `utils/`      | Funciones puras, por ejemplo validaciones o cálculos.                                               |

Crea solo los directorios que tengan código. Mantén las rutas junto a su
funcionalidad en `<nombre>.routes.ts`.

1. Si una pantalla coordina varias API, dale una fachada por flujo. Regístrala
   en `providers` de la página para que el estado temporal se descarte al salir.
   Una vista sencilla puede consumir directamente un servicio o store.
2. Si la fachada crece, separa las operaciones por responsabilidad. Por ejemplo,
   al crear un presupuesto, un servicio puede cargar cuentas y categorías,
   un store manejar las partidas y una función pura calcular el total.
   La fachada coordina la carga y el guardado. El listado puede tener su propia
   fachada si necesita filtros, paginación y otras operaciones.
3. Mantén el estado en el ámbito más pequeño que lo necesite. Un borrador que
   solo usa una página puede tener su store en los `providers` de la página.
   Reserva `providedIn: 'root'` para estado global como la sesión.
4. Expón señales de solo lectura y deriva valores con `computed`. Actualiza
   el estado mediante acciones. Evita duplicar el mismo dato en la fachada y
   el store. Conserva en el componente los detalles visuales como mostrar
   una contraseña o abrir un diálogo.

### Ejemplo en auth

`pages/login/login.ts` registra `LoginFacade` y llama a `facade.submit(datos)`.
La [fachada](src/app/modules/auth/facades/login.facade.ts) gestiona el envío,
los errores y la redirección. Para registrar una cuenta usa `AuthApi`. Para
iniciar sesión llama al [store](src/app/modules/auth/state/auth.store.ts).

El perfil, el layout, la barra lateral y el guard comparten `AuthStore`.
El store expone `user()`, `name()` e `initials()`. Las peticiones HTTP viven en
`services/auth-api.ts`. El interceptor usa `services/auth-tokens.ts` para
compartir la renovación entre peticiones simultáneas.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.0.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
