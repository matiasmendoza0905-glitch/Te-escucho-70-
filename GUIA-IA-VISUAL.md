# Activar la IA visual de Sam (paso a paso, sin saber programar)

**Qué consigues:** Sam pasa de reconocer 80 tipos de objetos a describir casi cualquier cosa. También lee etiquetas, precios y fechas de vencimiento, y responde preguntas sobre la foto.
**Qué necesitas:** una cuenta de Gmail, una computadora con navegador (es más cómodo que el celular) y unos 20 minutos.
**Cuánto cuesta:** nada. Las dos cuentas son gratuitas y no piden tarjeta. **No actives la facturación (billing)**: así nunca te cobrarán. Si un día se acaba el uso gratuito, Sam vuelve sola al reconocimiento del teléfono hasta que se renueve.

Vas a hacer tres cosas:

1. **Parte A:** pedirle a Google una clave para usar su IA (Gemini).
2. **Parte B:** crear un «mini servidor» gratuito en Cloudflare que guarde esa clave en secreto.
3. **Parte C:** pegar la dirección de ese mini servidor en la app.

> ¿Por qué no se pone la clave directamente en la app? Porque cualquiera podría sacarla del APK y usarla a tu nombre. El mini servidor la guarda bajo llave.

---

## Parte A: tu clave de Google (5 minutos)

1. Entra en **https://aistudio.google.com** e inicia sesión con tu Gmail.
2. Si te lo pide, acepta los términos de servicio.
3. Busca el botón **«Get API key»** (Obtener clave de API). Suele estar en el menú de la izquierda o arriba, con un icono de llave.
4. Pulsa **«Create API key»** (Crear clave de API). Si te pregunta por un proyecto, elige el que aparece por defecto.
5. Aparece una clave larga que empieza por **`AIza…`**. Pulsa **Copiar** y pégala de momento en un bloc de notas.

⚠️ **Esa clave es como una contraseña: no la compartas ni la publiques.**
ℹ️ En el plan gratuito, Google puede usar lo que envías para mejorar sus productos. Evita fotografiar documentos muy privados, como el DNI o datos bancarios.

---

## Parte B: el mini servidor en Cloudflare (10 minutos)

1. Entra en **https://dash.cloudflare.com/sign-up**, crea una cuenta con tu correo y una contraseña, y confirma el correo que te envían.
2. Dentro del panel, en el menú de la izquierda, entra en **«Workers & Pages»**. A veces aparece como **«Compute (Workers)»**.
3. Pulsa **«Create»** y luego **«Create Worker»**. Si te ofrece plantillas, elige **«Start with Hello World!»**.
4. En el nombre escribe **`sam-vision`** y pulsa **«Deploy»** (Desplegar).
5. Pulsa **«Edit code»** (Editar código). Se abre un editor con un poco de código de ejemplo:
   - selecciona todo el código (Ctrl + A) y bórralo;
   - abre el archivo **`herramientas/ia-vision-cloudflare.js`** del proyecto (está en el ZIP), copia todo su contenido y pégalo en el editor;
   - pulsa **«Deploy»** arriba a la derecha.
6. Vuelve a la página de tu worker (`sam-vision`), entra en **«Settings»** (Configuración) y busca **«Variables and Secrets»**:
   - pulsa **«Add»**;
   - en **Type** (tipo) elige **«Secret»**;
   - en **Variable name** (nombre) escribe exactamente: **`GEMINI_API_KEY`**;
   - en **Value** (valor) pega tu clave `AIza…` de la Parte A;
   - pulsa **«Deploy»** o **«Save»** (Guardar).
7. En la página del worker verás su dirección. Se parece a **`https://sam-vision.tu-nombre.workers.dev`**. Cópiala.
8. **Comprobación:** abre esa dirección en el navegador. Debe aparecer algo como:
   `{"ok":true,"servicio":"Sam · IA visual","claveGuardada":true}`
   - Si dice `"claveGuardada":false`, repite el paso 6: el nombre tiene que ser exactamente `GEMINI_API_KEY`.

---

## Parte C: conectarlo a la app (2 minutos)

1. Instala en el teléfono el APK nuevo de esta versión (1.5).
2. Abre TE ESCUCHO y ve a **Ajustes**. Baja hasta **«🧠 IA visual»**.
3. Pega la dirección de la Parte B (`https://sam-vision….workers.dev`) y pulsa **💾 Guardar**.
4. Pulsa **▶ Probar**. Sam debe decir **«¡Funciona!»** y describir una figura de prueba.

¡Listo! No hace falta recompilar nada: la dirección queda guardada en el teléfono.

---

## Cómo se usa (en la pantalla «Reconocer objetos»)

| Dices | Sam hace |
|---|---|
| «qué hay», «qué es esto», «foto» | Toma una foto y la describe: qué es, dónde está, a qué distancia, colores y textos |
| «qué dice la etiqueta», «cuándo vence», «de qué color es», «cuánto cuesta» | Responde sobre la última foto |
| «busca mis llaves», «busca la billetera» | Si el objeto es de los que el teléfono ya conoce, lo busca en vivo; si no, toma una foto y se lo pregunta a la IA |
| «en vivo» | Va avisando en tiempo real (esto lo hace el teléfono, sin internet) |

**Sin internet,** Sam usa automáticamente el reconocimiento del teléfono (80 objetos comunes).

---

## Si algo falla

| Sam dice o ves | Qué hacer |
|---|---|
| «Google rechazó la clave» | Revisa en Cloudflare que `GEMINI_API_KEY` tenga la clave completa, sin espacios. Si hace falta, crea otra clave en AI Studio. |
| «Se alcanzó el límite gratuito» | Has usado mucho la IA en poco tiempo. Espera un rato o hasta el día siguiente; mientras tanto, Sam usa el teléfono. |
| «No se pudo conectar» | Revisa el internet del teléfono y que la dirección pegada en Ajustes sea exacta (empieza por `https://`). |
| «Falta el secreto GEMINI_API_KEY» | Repite el paso 6 de la Parte B. |
| Google dice que el plan gratuito **no está disponible en tu país** | En algunos países solo se puede usar activando un plan de pago. Avísame y buscamos otra opción. |

## Importante

- La IA es muy buena, pero **puede equivocarse**. Para medicinas, escaleras o para cruzar la calle, confirma siempre por otro medio.
- **Opcional (más seguridad):** en Cloudflare, en *Variables and Secrets*, añade una variable `APP_TOKEN` con una palabra secreta, por ejemplo `girasol82`. Después pega en la app la dirección terminada en `?clave=girasol82`, por ejemplo: `https://sam-vision.tu-nombre.workers.dev/?clave=girasol82`. Así nadie más podrá usar tu mini servidor.
- Los límites del plan gratuito los fija Google y pueden cambiar. Los ves en AI Studio.
