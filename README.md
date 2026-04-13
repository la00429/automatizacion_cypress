# Proyecto de Pruebas E2E - ParaBank (Cypress)

## 1. Objetivo

Automatizar y validar el flujo funcional solicitado para ParaBank usando Cypress:

1. Login
2. Apertura de cuenta de ahorros
3. Consulta de saldo y actividad
4. Pago de servicios (Bill Pay)
5. Búsqueda de transacciones
6. Solicitud de préstamo

## 2. Alcance

- Se valida un usuario ya registrado.
- El registro de usuario no hace parte de esta suite.
- Se incluyen escenarios Happy Path y escenarios negativos clave.

## 3. Prerequisitos

- Node.js 18 o superior
- npm
- Conexión a internet (sitio objetivo público de ParaBank)

## 4. Instalación

Ejecutar en la raíz del proyecto:

```bash
npm install
```

## 5. Configuración de credenciales

Crear o editar el archivo cypress.env.json con el usuario de pruebas:

```json
{
  "PARABANK_USERNAME": "test203582358",
  "PARABANK_PASSWORD": "12345678"
}
```

Nota:
- cypress.env.example.json se usa como referencia.
- El valor real que Cypress toma para ejecución es el de cypress.env.json.

## 6. Ejecución

Modo interactivo:

```bash
npx cypress open
```

Modo headless (suite completa):

```bash
npx cypress run
```

Ejecución por archivo:

```bash
npx cypress run --spec "cypress/e2e/login.cy.js"
```

## 7. Cobertura funcional por archivo

- cypress/e2e/login.cy.js
  - Login válido
  - Login inválido
  - Login con campos vacíos

- cypress/e2e/open-savings-account.cy.js
  - Apertura de cuenta Savings
  - Restricción de acceso sin sesión

- cypress/e2e/account-overview.cy.js
  - Consulta de actividad con tipo All
  - Restricción de acceso sin sesión
  - Consulta de cuenta inexistente

- cypress/e2e/bill-pay.cy.js
  - Pago exitoso con datos completos
  - Validación de cuenta de origen (última cuenta)
  - Validaciones de formulario (errores)

- cypress/e2e/find-transactions.cy.js
  - Búsqueda por cuenta
  - Búsqueda por id de transacción
  - Búsqueda por fecha
  - Búsqueda por rango de fecha
  - Búsqueda por cantidad
  - Casos negativos de búsqueda

- cypress/e2e/apply-loan.cy.js
  - Solicitud de préstamo con última cuenta
  - Validación de monto vacío
  - Restricción de acceso sin sesión

## 8. Consideraciones técnicas

- Los tests fueron ajustados para tolerar variaciones del sitio (por ejemplo respuestas 500 en rutas protegidas sin sesión), evitando falsos fallos por comportamiento intermitente del entorno remoto.
- En flujos con selección de cuenta, se usa selección explícita para evitar fallos por cuenta preseleccionada distinta.

## 9. Criterio para reportar "Todo OK"

Puedes reportar "Todo OK" cuando:

1. La suite ejecuta sin errores críticos de framework.
2. Los Happy Path obligatorios pasan en tu ejecución final.
3. Los negativos validan control de errores o bloqueo de acceso esperado.
4. La evidencia (capturas/video/log) corresponde al usuario configurado en cypress.env.json.

## 10. Evidencias recomendadas para el informe

- Captura de cypress.env.json (sin exponer contraseñas reales si aplica).
- Captura del run final en Cypress con estado de cada spec.
- Resumen de casos ejecutados y resultado (Pasó/Falló).
- Registro de incidencias conocidas del ambiente (si las hubo).

## 11. Estructura del proyecto

```text
cypress/
  e2e/
    login.cy.js
    open-savings-account.cy.js
    account-overview.cy.js
    bill-pay.cy.js
    find-transactions.cy.js
    apply-loan.cy.js
  fixtures/
  support/
cypress.config.js
cypress.env.json
cypress.env.example.json
package.json
```
