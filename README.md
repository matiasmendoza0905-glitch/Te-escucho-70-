# TE ESCUCHO — Tu mundo, sin límites

## Novedades de la versión 1.6: «Guíame al caminar» (en cualquier lugar)
- La opción 4 ya no es «Mi casa»: ahora es **Guíame al caminar**, para clase, calle, casa, tienda o cualquier edificio. El mapa de la casa sigue disponible desde esa pantalla («🏠 Mapa de mi casa») o diciendo «mi casa».
- Al entrar, Sam enciende la cámara y empieza a guiar sola. Con el teléfono, sin internet, avisa de obstáculos en el camino y sugiere hacia qué lado ir; si están muy cerca, vibra. Con la IA visual, cada pocos segundos revisa el camino (escalones, puertas, bordillos, semáforos) y solo habla si hay algo importante.
- Se le dice dónde estás («estoy en clase», «en la calle», «tienda») y adapta en qué se fija. Preguntas en cualquier momento: «¿qué hay delante?», «¿dónde está la puerta?», «¿hay escaleras?», «lee el letrero», «busca un asiento libre». «Para» termina.
- Mini servidor actualizado (`herramientas/ia-vision-cloudflare.js`) con instrucciones especiales para guiar. El anterior también funciona, pero el nuevo responde más corto.
- También: opciones del inicio ordenadas y diseño adaptado a celulares, tablets y computadoras; Sam entiende «detener», «alto», «basta», etc.

## Novedades de la versión 1.5: IA visual (reconoce casi cualquier objeto)
- **Sistema combinado:** con internet y la IA visual activada, Sam describe casi cualquier cosa (qué es, dónde está, distancia, colores, textos y peligros). Sin internet usa, como siempre, el reconocimiento del teléfono (80 objetos). Los modos «en vivo» y «busca» siguen en el teléfono porque responden al instante.
- **Mini servidor gratuito** `herramientas/ia-vision-cloudflare.js` (Cloudflare Workers + Gemini de Google): guarda la clave fuera de la app, prueba varios modelos de Gemini por si uno cambia y da mensajes claros (clave mala, límite gratuito).
- **Ajustes → 🧠 IA visual:** se pega la dirección, se guarda en el teléfono y se prueba. No hace falta recompilar. También puede ir en `js/config.js` → `visionUrl`.
- **Nuevas órdenes en Objetos:** preguntas sobre la última foto («qué dice la etiqueta», «cuándo vence», «de qué color es») y «busca X» para objetos que el teléfono no conoce (toma una foto y se lo pregunta a la IA).
- La primera vez que se usa, Sam avisa en voz alta de que la foto se envía a una IA en internet.
- **Guía paso a paso para activarla:** `GUIA-IA-VISUAL.md`.
- Probado: el mini servidor (10/10 casos con respuestas simuladas de Google) y la app completa con un mini servidor simulado (8/8). Ajustes, Probar, descripción con IA, aviso de privacidad, pregunta sobre la foto, «busca mi billetera», sin internet y ninguna excepción de JavaScript. Pendiente: probarlo con una clave real de Gemini y en el teléfono.

## Corrección 1.4.1: «Reconocer objetos» se quedaba en silencio
**Causa:** al analizar una foto, la app esperaba sin límite a un segundo modelo (MobileNet, que describe la escena). Ese modelo se descarga desde tfhub.dev, un servicio de Google que trasladó sus modelos; si esa descarga se colgaba, Sam decía «Foto tomada…» y después nada. Tampoco había límite para la descarga del modelo de objetos, una segunda foto durante el análisis se ignoraba en silencio, y un script a medio descargar podía darse por cargado.
**Arreglo** (`lib/vision.ts` y la pantalla de Objetos; la forma de reconocer no cambia):
- La escena es opcional: si su modelo no responde en 1,5 s, Sam describe los objetos igualmente.
- Límites de espera: 25 s por foto y hasta 3 min para la primera descarga. Si se cuelga, el siguiente intento empieza de cero.
- Sam avisa mientras descarga («Sigo descargando…», cada 20 s), dice si falta internet y avisa si llega otra foto mientras analiza.
- Si la GPU del teléfono falla con WebGL, se reintenta en la CPU.
- Probado en Chromium: sin internet, descarga colgada y escena colgada. La versión anterior se quedaba callada en este último caso; la nueva dice «¡Muy bien! Veo una silla…» en 1,5 s.
- **Consejo:** abre Objetos una vez con buena conexión (wifi) y espera a «Reconocimiento de objetos listo». Después queda guardado en el teléfono y funciona sin internet. En teléfonos lentos, en `js/config.js` puedes cambiar `cocoBase` a `"lite_mobilenet_v2"` (más rápido y ligero, algo menos preciso).

## Novedades de la versión 1.4: bienvenida cinematográfica
Nuevo archivo `web-next/src/app/bienvenida.tsx` (bienvenida + carrusel) y su integración en `page.tsx`. Mismos colores, mismo logotipo y el mismo Sam (se reutiliza el componente del orbe). Voz, cámara, reconocimiento y backend sin cambios.
- **Seis escenas:** fondo con partículas, ondas de sonido y objetos 3D flotantes → el logotipo nace en el centro con su trazo luminoso y ondas expansivas, y sube a su sitio → Sam llega desde el fondo, se acerca, gira, flota y saluda inclinándose → «TE ESCUCHO» letra a letra con profundidad y destello, «Tu mundo, sin límites» → saludo de Sam en pantalla y en voz alta → botón **COMENZAR** con relieve 3D, brillo y respuesta al tocarlo. Al entrar, Sam viene hacia la cámara y la bienvenida se disuelve con desenfoque.
- **Carrusel de 4 funciones** (entre Sam y COMENZAR): cámara, objetos con recuadros, ondas de voz y Sam acompañando, con ilustraciones animadas en CSS/SVG. Tiene transición 3D, se puede deslizar con el dedo y usar con flechas, indicadores y teclado (← → Inicio Fin). Avanza solo cada 6,5 s, con botón de pausa, y se detiene en cuanto la persona interactúa. Las ilustraciones solo se animan en la diapositiva visible.
- **Sin bloqueos ni esperas:** COMENZAR, «Omitir presentación» y la tecla Escape funcionan desde el primer instante. Sam saluda y escucha: «comenzar» entra y dice el menú; cualquier otra orden (por ejemplo «qué tengo delante») entra y se ejecuta al momento. Si el navegador bloquea la voz, un toque en cualquier lugar entra.
- **Accesibilidad:** la bienvenida es un diálogo accesible, con la app de fondo inerte y el foco que vuelve al contenido al entrar. Cada diapositiva tiene descripción, y el carrusel solo se anuncia cuando la persona lo mueve, así que nunca interrumpe a Sam. Con «reducir movimiento» se muestra la composición final sin animaciones y la entrada es inmediata. En pantallas pequeñas COMENZAR queda siempre visible.
- **Cuándo aparece:** al abrir la app, no al cambiar de pantalla. En **Ajustes → Accesibilidad visual → Bienvenida** se puede desactivar (`showIntro`) o volver a verla. También se puede decir «ver la presentación».
- **Recursos:** todo se desmonta al entrar. Los temporizadores, el avance automático y las escuchas se liberan al desmontarse, sin fugas.

### Pruebas realizadas (v1.4)
- Compilación con `herramientas/build-www.mjs` sin errores; `node --check js/app.js` correcto.
- 26 pruebas automáticas en Chromium (teléfono 390×844 y 360×640), con cámara de prueba y voz/reconocimiento simulados, **26/26 superadas**: saludo hablado, COMENZAR y Omitir visibles, app de fondo inerte, flechas, teclado, deslizamiento, indicadores, pausa del avance automático al interactuar, anuncio accesible solo tras navegar, entrada por voz con «comenzar» (dice el menú), orden directa que abre Objetos, transición de salida, foco en el contenido, Ajustes → volver a verla, desactivarla, movimiento reducido (sin avance automático y entrada inmediata), COMENZAR visible en 360×640 y ninguna excepción de JavaScript.
- Pendiente: probarla en un teléfono Android real (rendimiento en gama media y voz nativa).

## Novedades de la versión 1.3: movimiento cinematográfico (misma identidad, mismos colores)
Todos los efectos usan solo la paleta original (`#49336D`, `#7655A6`, `#DCCCF5`, `#EDE4F8`, `#55BDB2`, `#BCE9E4`, `#FFF7EE`, `#35313D`) y los naranjas de alerta que ya existían. No cambian la lógica de voz, cámara ni reconocimiento.
- **Sam protagonista en 3D:** flota, gira despacio, se acerca y se aleja; anillos tridimensionales, reflejo, brillo especular y destellos. Estados con personalidad: respira en reposo, se balancea al escuchar, órbita de puntos al pensar, halo luminoso al hablar, alerta naranja.
- **Ondas sincronizadas:** ecualizador circular que late con cada palabra de Sam (evento `onboundary` de la voz web) y con cada fragmento que reconoce de la persona (sin abrir un segundo micrófono). En la voz nativa de Android, que no informa las palabras, las ondas siguen un ritmo propio.
- **Capas flotantes** alrededor de Sam con datos reales (habitación, modo, estado, solo voz) y **mini Sam** en la cabecera de todas las pantallas.
- **Transiciones con profundidad:** cada pantalla entra con perspectiva, desenfoque breve y un barrido de luz; las tarjetas llegan desde distintas direcciones; títulos con tipografía dinámica; tarjetas del menú con giro 3D, brillo e inclinación al tocarlas.
- **Cámara:** apertura cinematográfica (barras, iris, título «CÁMARA ACTIVA», acercamiento), rejilla, líneas luminosas, línea de escaneo, flash al capturar y análisis animado mientras procesa.
- **Detección real, nunca simulada:** recuadros animados en la posición exacta que devuelve el modelo (`bx/by/bw/bh` en `vision.ts`), etiqueta con nombre y lado, y tarjeta 3D con nombre, posición, distancia, color y seguridad. En vivo y en búsqueda los recuadros siguen al objeto. Si la descripción viene del servidor de IA no se dibujan recuadros (no hay coordenadas).
- **Botones vivos:** onda en el punto tocado, pulsación, iconos con microanimaciones, barra inferior con indicador deslizante, confirmación «¡Listo!» al completar acciones, cargas con puntos animados y barra con brillo.
- **Voz más cálida:** «me alegra acompañarte», «estoy aquí contigo», «Un momento, estoy observando», «¡Muy bien!» al detectar, «No te preocupes, podemos intentarlo nuevamente».
- **Rendimiento y accesibilidad:** animaciones de `transform`/`opacity` (gama media Android). Con «reducir movimiento» (Ajustes o sistema) se quitan profundidad, desenfoque, escaneo, partículas y destellos, y se conserva toda la información. En alto contraste se apagan las luces decorativas.

## Novedades de la versión 1.2: tu asistente se llama **Sam**
- **Sam reconoce objetos de verdad.** Con IA en el teléfono (TensorFlow.js: COCO-SSD + MobileNet) dice *qué* objetos hay, *dónde* (a tu izquierda, delante, a tu derecha), *a qué distancia aproximada* y de qué color. Si no está segura, lo dice. Con el servidor configurado (`/api/vision`) usa además IA visual para descripciones completas y lectura de etiquetas.
- **Una sola orden, sin tocar nada.** La cámara se enciende sola al entrar en Leer, Objetos y Colores; basta decir «foto» o «qué hay». Desde cualquier pantalla: «¿qué tengo delante?» abre la cámara, hace la foto y describe.
- **Modo en vivo:** «en vivo» → Sam avisa de lo que va apareciendo mientras mueves el teléfono (vibra si algo está muy cerca delante). «para» lo detiene.
- **Buscar objetos:** «busca mi móvil», «¿dónde están mis llaves?» → Sam guía: «a tu derecha, cerca… gira un poco».
- **Oye mejor:** pide hasta 5 interpretaciones al reconocedor y elige la que tiene sentido; rescata frases que Chrome dejaba a medias; ignora su propia voz si se cuela por el micrófono; corrige confusiones típicas («photo» → foto).
- **Palabra de activación «Sam»:** cuando nadie habla, Sam se queda *en espera* escuchando solo su nombre (ya no hace falta tocar la pantalla para despertarla). «Sam», «Oye Sam» o «Sam, menú» la despiertan. «Duérmete» → en espera; «apaga el micrófono» → se apaga del todo.

Aplicación móvil inteligente de asistencia, orientación y acompañamiento por voz para personas ciegas y con discapacidad visual. **Escucha, comprende, pregunta, explica, confirma y acompaña** — no es un simple lanzador de comandos.

## Qué incluye esta entrega

### Experiencia y diseño premium
- Identidad morado/lavanda/turquesa/crema (`#49336D`, `#7655A6`, `#DCCCF5`, `#EDE4F8`, `#55BDB2`, `#BCE9E4`, `#FFF7EE`, `#35313D`), glassmorphism, fondo vivo con partículas.
- Logotipo original (oído + ondas de sonido) en bienvenida, cabecera y accesos, con animación de entrada por trazos.
- **Orbe central con estados**: reposo (respira), escuchando, pensando, hablando y alerta (cambia y vibra). Tócalo para interrumpir la voz o hablar.
- Diseño sonoro propio con WebAudio (abrir, escuchar, pensar, confirmar, alerta, éxito, volver) y vibraciones diferenciadas (confirmación, éxito, alerta, obstáculo). Todo regulable en Ajustes.
- Alto contraste claro y oscuro conservando la identidad, tamaño de texto x4, `prefers-reduced-motion` y modo “reducir movimiento”.

### Se usa solo con la voz (la función principal)
- **Habla desde el primer segundo:** al abrir la app saluda y dice las opciones numeradas (1 Leer, 2 Objetos, 3 Colores, 4 Mi casa, 5 Calle, 6 Mensajes, 7 Aprender, 8 Historial, 9 Ajustes, 10 Conversar). No hay pantallas de bienvenida ni de registro que tocar.
- **Bucle hablar → tono → escuchar:** después de cada respuesta suena un tono y la app escucha. El usuario contesta y la app entra, pregunta lo que falta y confirma con «sí/no» antes de acciones importantes (enviar, llamar, borrar, guardar).
- **Órdenes que funcionan en cualquier pantalla:** «menú», «opciones» (qué puedo decir aquí), «repite», «detente», «más despacio / más rápido», «sube / baja el volumen», «voz masculina / femenina», «modo guiado / independiente / experto», «emergencia», «duérmete», «cierra la aplicación». Los números del 1 al 10 llevan a cada opción desde cualquier sitio.
- **Cada pantalla se maneja hablando:** «cámara», «foto», «leer», «párrafos», «siguiente» · «es una silla» · «llévame a la cocina» → «llegué» (ruta paso a paso) · «registrar habitación» y «agregar contacto de emergencia» (asistentes por preguntas) · «dónde estoy», «regresar a casa», «busca una farmacia» · «para María» → dictado → «enviar» → «sí».
- **Si nadie responde**, insiste dos veces con calma y luego queda en reposo para no gastar batería; un toque en cualquier parte de la pantalla la despierta. Al volver a la app desde otra (mapas, llamada) saluda y sigue escuchando.
- **Android (APK):** usa la voz y el reconocedor nativos del teléfono (plugins `cordova-plugin-tts` y `cordova-plugin-speech-recognition`), así que habla y escucha sin ningún toque. **Navegador:** usa la Web Speech API; algunos navegadores (Chrome, Safari) bloquean la voz hasta el primer toque: en ese caso aparece una pantalla completa «Toca en cualquier lugar» y desde ahí todo sigue por voz. El reconocimiento de Chrome necesita internet.
- Cerebro local sin internet + backend de IA opcional (`/api/chat`) para la conversación libre; la clave nunca está en la app.

### Módulos funcionales (sin botones decorativos)
| Módulo | Función real |
|---|---|
| **Leer textos** | Cámara/galería → **OCR real con Tesseract.js (spa+eng)** en el dispositivo → lectura en voz alta, pausa/continuar/repetir, velocidad, lectura por párrafos anterior/siguiente, edición y guardado en historial. Si la foto no es clara, lo dice y pide otra. |
| **Reconocer objetos** | Cámara automática → **detección real con IA en el teléfono** (80 tipos de objetos con posición, distancia aproximada y color + clasificación de escena) → descripción hablada honesta. Modo **en vivo** y **búsqueda** de objetos («busca mi móvil»). IA visual opcional del servidor (`/api/vision`). |
| **Colores** | Paleta dominante con nombres en español, porcentajes, zonas (izquierda/centro/derecha) y combinaciones; cada color se puede escuchar. |
| **Mi espacio seguro** | Mapa del hogar: registrar habitaciones (nombre, tipo, referencias, muebles, entrada principal), conexiones entre ellas, **grafo visual + rutas habladas con búsqueda de caminos** (“llévame a la cocina”), “Ayúdame a salir” hasta la puerta principal, exploración con cámara, contactos de emergencia. Avisos de seguridad: nunca afirma que un camino está libre sin evidencia. |
| **Orientación exterior** | GPS en vivo (`watchPosition`) con precisión, distancia a casa guardada, lugares cercanos (Maps), búsqueda de lugares, compartir ubicación, destinos guardados, “quiero regresar a casa” y “¿cuánto falta?”. Con límites honestos del GPS. |
| **Mensajes** | Dictar por voz o escribir, escuchar antes de enviar, confirmación explícita, compartir con el menú nativo (WhatsApp/SMS/correo), copiar. |
| **Aprender** | Biblioteca narrada (primeros pasos, lectura con cámara, hogar, seguridad, audiolibro, privacidad) con reproducir/pausar/repetir/resumen y filtros por categoría. |
| **Historial** | Conversaciones, textos leídos, objetos, colores, exploraciones y mensajes; escuchar de nuevo, filtrar, eliminar y borrar todo. |
| **Ajustes** | Voz, idioma, velocidad, volumen, modo, contraste, texto, sonidos, vibración, escucha continua, permisos (micrófono/cámara/ubicación), emergencia, privacidad. |
| **Acceso** | Opcional: la app arranca directamente como invitado y hablando. Crear cuenta / iniciar sesión desde Ajustes o diciendo «crear cuenta» (necesita escribir correo y contraseña). |

### Datos y backend
PostgreSQL (Drizzle): usuarios, ajustes, habitaciones y conexiones del hogar, historial, destinos, contactos de emergencia y mensajes de chat, por propietario (cuenta o invitado). Sin conexión, todo se guarda en el dispositivo y la app sigue funcionando.

## Ejecutar y generar el APK (Apache Cordova)

`index.html`, `css/`, `js/`, `images/` y `config.xml` están juntos en la raíz (ya no hay carpeta `www/`), que es lo que piden los compiladores en línea que reciben un `.zip` (formato PhoneGap Build / VoltBuilder). `config.xml` ya declara los plugins de voz, permisos (`RECORD_AUDIO`, `CAMERA`, ubicación, vibración, internet), las consultas de Android 11+ para que el teléfono deje usar su reconocedor y su voz, y `MediaPlaybackRequiresUserAction=false` para que hable al abrir.

Con la línea de comandos de Cordova, que sí exige una carpeta `www/`:

```bash
npm install -g cordova
cordova create te-escucho com.teescucho.app "TE ESCUCHO"
# copia index.html, manifest.webmanifest, css/, js/ e images/ dentro de te-escucho/www/
# y reemplaza te-escucho/config.xml por el de este proyecto
cd te-escucho
cordova platform add android
cordova build android          # APK en platforms/android/app/build/outputs/apk/debug/
```

> **Honestidad técnica:** el reconocimiento en el teléfono conoce unos 80 tipos de objetos comunes (personas, muebles, vajilla, aparatos, vehículos…) y cientos de categorías de escena; objetos pequeños como llaves o gafas solo se detectan si ocupan buena parte de la imagen. Los modelos (~30 MB) se descargan la primera vez con internet y quedan guardados. Las distancias son aproximadas y Sam nunca afirma que un camino está libre.
>
> **Android y la escucha en espera:** el reconocedor de Android suele emitir un pitido corto cada vez que abre el micrófono. En modo espera eso puede oírse cada pocos segundos; si molesta, se puede silenciar el volumen de notificaciones del sistema o decir «apaga el micrófono».
>
> **IA visual del servidor (opcional):** en el backend `web-next/`, define `OPENAI_API_KEY` (o `AI_API_KEY`, con `AI_API_URL` para otro proveedor compatible) y opcionalmente `AI_VISION_MODEL`. Pon la URL del servidor en `apiBase` de `js/config.js`. Ninguna función de esta app sustituye el bastón blanco, el perro guía ni la formación en orientación y movilidad.

## Estructura de la carpeta
```
config.xml              Proyecto Apache Cordova / Android
index.html              Página principal (abre la app)
manifest.webmanifest    PWA
css/tailwind.css        Utilidades compiladas (generado)
css/estilos.css         Sistema de diseño propio + accesibilidad
js/config.js            Servidor (apiBase), OCR y redirección de /api
js/vendor/react.min.js  React (librería)
js/app.js               Toda la app: interfaz, voz, cerebro conversacional (generado)
images/                 Poner aquí bienvenida.jpg (icono del manifiesto)
web-next/               Proyecto fuente Next.js/TypeScript + backend PostgreSQL
  src/app/page.tsx      Interfaz y bucle de voz (menú hablado, órdenes de cada pantalla)
  src/lib/voice.ts      Voz nativa (Cordova) o Web Speech, sonido y vibración
  src/lib/brain.ts      Cerebro conversacional, menú hablado, palabra «Sam», rutas del hogar, biblioteca
  src/lib/vision.ts     Reconocimiento de objetos (TensorFlow.js), modo en vivo y búsqueda
  src/app/api/          Backend: chat y vision (IA opcional), data, health
  src/db/schema.ts      Esquema PostgreSQL
herramientas/build-www.mjs   Regenera js/ y css/ desde web-next/ tras cambiar el código
```
Abre `index.html` en el navegador (mejor Google Chrome). Sin servidor la app guarda todo en el dispositivo; para usar el backend, pon su URL en `apiBase` de `js/config.js`. Si editas `web-next/src`, regenera con `node herramientas/build-www.mjs` (requiere `npm i esbuild tailwindcss react react-dom` dentro de `herramientas/`). Al empaquetar el APK con un compilador en línea, puedes dejar fuera `web-next/` y `herramientas/`: no los necesita la app.

## Pruebas recomendadas antes de producción
Probar con usuarios con discapacidad visual y especialistas en accesibilidad y orientación/movilidad: TalkBack, dictado en distintos navegadores/WebView, OCR con documentos reales, GPS en exteriores, brillo bajo, gama media y el modo “reducir movimiento”.
