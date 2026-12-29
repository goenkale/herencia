# Herencia

Cada vez que mueves una piedra, tu rival recibe otra en el punto que acabas de dejar. Antes de elegir el destino, mira qué puede hacer tu rival con la piedra que le dejas.

## Jugar

Descarga [index.html](index.html) y ábrelo en el navegador. Funciona sin conexión. Puedes jugar contra la máquina en tres niveles de dificultad, compartir el dispositivo con otra persona o resolver cuatro retos con pistas.

Para jugar en mesa, imprime [Herencia-Mesa.pdf](docs/Herencia-Mesa.pdf) en papel A4. Incluye las reglas, el tablero, 49 piedras recortables y los cuatro retos con las soluciones en una franja que puedes doblar.

## Reglas

1. Coloca una sola piedra de Marfil en D4, en el centro del tablero de 7 × 7 puntos. Marfil mueve primero.
2. Desliza una piedra tuya hasta un punto vacío de su fila o columna. Puedes recorrer cualquier distancia sin saltar otras piedras.
3. Deja una piedra del rival donde estaba la tuya. Esa es la **herencia**.
4. Gana quien ocupe las cuatro esquinas de un cuadrado de cualquier tamaño con los lados paralelos al tablero. Solo cuentan las esquinas.
5. Comprueba primero la herencia. Si completa un cuadrado del rival, gana el rival, incluso si tu llegada también forma un cuadrado. Después comprueba tu destino.
6. Si nadie ha ganado, pasa el turno. Quien se quede sin movimientos pierde.

Cada jugada añade una piedra al tablero. La partida dura como máximo 48 jugadas.

## El dilema de D5

Juegas con Marfil. Tanto D4 como F5 pueden llegar a D5 y cerrar el mismo cuadrado. ¿Qué piedra debes mover para ganar?

<img src="docs/Herencia-Dilema.png" alt="Tablero de Herencia con dos flechas desde D4 y F5 hacia D5" width="480">

<details>
<summary>Ver la solución</summary>

**F5 → D5** completa el cuadrado B5, D5, D7 y B7. Si mueves desde D4, Tinta hereda D4 y gana antes con B4, D4, D6 y B6.

</details>

## Desarrollo

El motor y los retos están en `src/engine.js`. Los controles, el sonido y el guardado local están en `src/ui.js`. La plantilla está en `src/page.html` y las fuentes Cormorant Garamond y DM Sans se incluyen con sus licencias en `src/font.css`.

Desde la raíz del proyecto, con Node.js y npm, puedes ejecutar los dos comandos sin instalar dependencias.

- `npm run build` regenera el archivo autónomo `index.html`.
- `npm test` comprueba que el HTML coincide con el código fuente, verifica el dilema y los cuatro retos y simula partidas en los tres niveles. También prueba la interfaz, el guardado y las revanchas.
