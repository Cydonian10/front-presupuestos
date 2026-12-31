# FrontPresupuestos

## Screaming Architecture en Angular

Busca primero la funcionalidad en `src/app/feature/`. Cada carpeta agrupa el
código de una sección. Usamos componentes standalone de Angular y rutas por
funcionalidad.

- `auth/` contiene acceso, registro, perfil y sesión.
- `resumen/`, `cuentas/`, `movimientos/`, `presupuestos/`, `categorias/` y
  `configuracion/` tienen por ahora su ruta y título. Añade la página de cada
  sección a su propio directorio cuando la implementes.
- `src/app/shared/components/` reúne elementos independientes del negocio que se reutilizan en
  distintas secciones, como el selector de tema.
- `src/app/layouts/admin-layout/` contiene el marco administrativo y su barra lateral.

Cada funcionalidad tiene un alias en `tsconfig.json`, por ejemplo
`@auth/services/auth-api`. Usa `@shared/components/` para los componentes
compartidos y `@layouts/` para la navegación general. El marco de acceso y
registro vive en `@auth/layout/auth-layout/`.

### Reglas para organizar una funcionalidad

| Directorio    | Qué va aquí                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------- |
| `pages/`      | Pantallas que componen la vista, validan formularios y reciben eventos.                             |
| `components/` | Controles, secciones y diálogos. Para componentes reutilizables usa entradas y salidas.             |
| `services/`   | Clientes HTTP y servicios que agrupan operaciones relacionadas.                                     |
| `interfaces/` | Tipos e interfaces de los datos.                                                                    |
| `utils/`      | Funciones puras, por ejemplo validaciones o cálculos.                                               |

Crea solo los directorios que tengan código. Mantén las rutas junto a su
funcionalidad en `<nombre>.routes.ts`.

Las páginas llaman directamente a los servicios y manejan sus formularios,
errores y navegación. Los componentes comparten datos mediante entradas y salidas.

### Ejemplo en auth

Las páginas `Login` y `Register` tienen formularios independientes y llaman a
`AuthApi`. Comparten los campos de correo y contraseña en `CredentialFields`. `AuthTokens`
guarda los tokens y comparte la renovación entre peticiones simultáneas.
Al entrar a una ruta privada, `profileResolver` carga el perfil o redirige
al inicio de sesión conservando la URL solicitada. El layout recibe el perfil
y actualiza el nombre y las iniciales cuando se edita desde el diálogo.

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
