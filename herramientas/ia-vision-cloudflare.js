/* =====================================================================
   SAM · IA VISUAL — mini servidor para Cloudflare Workers (gratis)
   ---------------------------------------------------------------------
   Qué hace: recibe la foto desde la app TE ESCUCHO, se la pasa a Gemini
   (la IA de Google) con TU clave, y devuelve la descripción en español.
   Tu clave queda guardada en Cloudflare, NUNCA dentro de la app.

   Cómo se usa (resumen; la guía completa está en GUIA-IA-VISUAL.md):
   1. Cloudflare → Workers → Create → «Hello World» → Edit code.
   2. Borra todo lo que hay y pega ESTE archivo completo → Deploy.
   3. Settings → Variables and Secrets → Add → tipo «Secret»,
      nombre GEMINI_API_KEY, valor = tu clave de Google AI Studio.
   4. Copia la dirección del worker (…workers.dev) y pégala en la app:
      Ajustes → IA visual → Guardar → Probar.

   Opcionales (Settings → Variables):
   - MODEL: fuerza un modelo concreto de Gemini (ej. gemini-2.5-flash).
   - APP_TOKEN: una palabra secreta. Si la pones, añade ?clave=ESA_PALABRA
     al final de la dirección que pegas en la app (evita que otros la usen).
   ===================================================================== */

// Se prueban en orden: si Google cambia o retira uno, se usa el siguiente.
const MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"];

const PROMPT =
  "Eres Sam, la asistente de voz de la app TE ESCUCHO, y describes fotos a una persona ciega o con baja visión. " +
  "Responde en español latino, cálido y claro, en 2 a 4 frases cortas para leer en voz alta, sin listas, sin asteriscos ni símbolos. " +
  "Di primero el objeto principal y qué es exactamente (por ejemplo: un frasco de ibuprofeno, unas llaves, una puerta abierta). " +
  "Después los demás objetos importantes con su posición (a tu izquierda, delante de ti, a tu derecha) y distancia aproximada (muy cerca, cerca, lejos). " +
  "Menciona colores útiles y lee el texto visible importante: etiquetas, nombres de medicinas y dosis, precios, fechas de vencimiento, carteles. " +
  "Avisa de posibles peligros: escalones, escaleras, objetos en el suelo, bordes, cables, fuego, vidrio roto. " +
  "Si te hacen una pregunta concreta, respóndela primero. Si no estás segura o la foto está borrosa u oscura, dilo y sugiere cómo tomarla mejor. " +
  "Nunca inventes, y nunca afirmes que un camino o una calle es seguro para cruzar.";

// Modo «Guíame al caminar»: respuestas muy cortas, como un guía que habla al oído.
const PROMPT_GUIA =
  "Eres Sam y guías al oído a una persona ciega que está caminando con el teléfono a la altura del pecho, cámara hacia delante. " +
  "Responde en español latino, en 1 o 2 frases muy cortas, sin listas ni símbolos. Di primero lo más peligroso. " +
  "Fíjate solo en lo que importa para caminar: escalones, escaleras, desniveles, bordillos, huecos, rampas, puertas (abiertas o cerradas), paredes, " +
  "muebles, mesas o sillas en el paso, mochilas o cables en el suelo, personas, mascotas, postes, árboles, vehículos, bicicletas, charcos o suelo resbaladizo, vidrio. " +
  "Di dónde está (a tu izquierda, delante, a tu derecha) y la distancia en pasos. Termina con una indicación: sigue recto, ve un poco a la izquierda o derecha, o detente. " +
  "Si se ve un semáforo peatonal, di su color, pero nunca digas que es seguro cruzar. Nunca afirmes que el camino es totalmente seguro. " +
  "Si no hay nada importante para caminar, responde exactamente: SIN CAMBIOS";
const PROMPT_GUIA_PREGUNTA =
  "Eres Sam y acompañas a una persona ciega que está caminando. Responde su pregunta sobre la foto en español latino, en 1 a 3 frases cortas para leer en voz alta, sin listas ni símbolos. " +
  "Da direcciones claras (a tu izquierda, delante, a tu derecha) y distancias en pasos. Si te pide leer un letrero o cartel, léelo. " +
  "Si lo que busca no se ve, dilo y sugiere hacia dónde girar el teléfono. Nunca inventes y nunca afirmes que un camino o una calle es seguro para cruzar.";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    // Abrir la dirección en el navegador sirve para comprobar que está bien montado
    if (request.method === "GET") {
      return json({ ok: true, servicio: "Sam · IA visual", claveGuardada: Boolean(env.GEMINI_API_KEY) });
    }
    if (request.method !== "POST") return json({ mode: "local", text: null, error: "Método no permitido" }, 405);
    if (!env.GEMINI_API_KEY) return json({ mode: "local", text: null, error: "Falta el secreto GEMINI_API_KEY en Cloudflare" }, 500);
    if (env.APP_TOKEN && new URL(request.url).searchParams.get("clave") !== env.APP_TOKEN) {
      return json({ mode: "local", text: null, error: "Clave de la app incorrecta" }, 401);
    }

    let body;
    try { body = await request.json(); } catch { return json({ mode: "local", text: null, error: "Petición no válida" }, 400); }
    const image = typeof body.image === "string" ? body.image : "";
    const m = image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!m || image.length > 4_000_000) return json({ mode: "local", text: null, error: "Imagen no válida" }, 400);
    const question = typeof body.question === "string" && body.question.trim() ? body.question.trim().slice(0, 300) : "¿Qué tengo delante?";

    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: body.mode === "guia" ? PROMPT_GUIA : body.mode === "guia-pregunta" ? PROMPT_GUIA_PREGUNTA : PROMPT }] },
      contents: [{ role: "user", parts: [{ text: question }, { inline_data: { mime_type: m[1], data: m[2] } }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 4096 },
    });

    const models = env.MODEL ? [env.MODEL, ...MODELS.filter((x) => x !== env.MODEL)] : MODELS;
    let lastError = "";
    for (const model of models) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
          body: payload,
        });
        const d = await r.json().catch(() => ({}));
        if (r.status === 429) return json({ mode: "local", text: null, error: "Se alcanzó el límite gratuito de Gemini por ahora. Prueba más tarde." }, 429);
        if (r.status === 401 || r.status === 403) return json({ mode: "local", text: null, error: "Google rechazó la clave: revisa GEMINI_API_KEY. " + (d?.error?.message || "") }, 502);
        if (!r.ok) { lastError = `${model}: ${d?.error?.message || "HTTP " + r.status}`; continue; } // modelo no disponible → el siguiente
        const text = (d?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join(" ").replace(/[*#_`]/g, "").trim();
        if (text) return json({ mode: "ai", text, model });
        lastError = `${model}: respuesta vacía`;
      } catch (e) {
        lastError = `${model}: ${String(e)}`;
      }
    }
    return json({ mode: "local", text: null, error: lastError || "Sin respuesta de Gemini" }, 502);
  },
};
