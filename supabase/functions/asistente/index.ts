
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const MODELO = 'gemini-3.5-flash-lite';
const TIEMPO_MAXIMO = 30000;

// Generar respuesta JSON
function responder(cuerpo: unknown, status = 200): Response {
    return new Response(JSON.stringify(cuerpo), {
        status,
        headers: {
            ...CORS,
            'Content-Type': 'application/json'
        }
    });
}

Deno.serve(async (req) => {

    // Permitir solicitudes CORS
    if (req.method === 'OPTIONS') {
        return new Response('ok', {
            headers: CORS
        });
    }

    // Validar método HTTP
    if (req.method !== 'POST') {
        return responder({
            error: 'Método no permitido.'
        }, 405);
    }

    // Comprobar autenticación
    const authHeader = req.headers.get('Authorization');

    if (!authHeader) {
        return responder({
            error: 'Debe iniciar sesión para usar el asistente.'
        }, 401);
    }

    const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        {
            global: {
                headers: {
                    Authorization: authHeader
                }
            }
        }
    );

    // Validar usuario autenticado
    const {
        data: { user },
        error: errorAuth
    } = await supabase.auth.getUser();

    if (errorAuth || !user) {
        return responder({
            error: 'Sesión no válida o vencida.'
        }, 401);
    }

    // Recuperar datos de la petición
    let body: {
        idea?: string;
        titulo?: string;
        tipoArte?: string;
    };

    try {

        body = await req.json();

    } catch {

        return responder({
            error: 'Cuerpo JSON inválido.'
        }, 400);
    }

    // Validar los tipos de datos recibidos
    if (
        !body ||
        typeof body.idea !== 'string' ||
        (body.titulo !== undefined &&
            typeof body.titulo !== 'string') ||
        (body.tipoArte !== undefined &&
            typeof body.tipoArte !== 'string')
    ) {
        return responder({
            error: 'Los datos enviados no son válidos.'
        }, 400);
    }

    const idea = body.idea.trim();

    // Validar longitud de la idea
    if (idea.length < 5) {
        return responder({
            error: 'Escriba al menos una frase corta con su idea (mínimo 5 caracteres).'
        }, 400);
    }

    if (idea.length > 500) {
        return responder({
            error: 'La idea no puede superar los 500 caracteres.'
        }, 400);
    }

    // Recuperar clave privada de Gemini
    const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim();

    if (!apiKey) {
        return responder({
            error: 'El asistente no está configurado en el servidor.'
        }, 500);
    }

    // Preparar contexto del proyecto
    const contextoTitulo = body.titulo?.trim()
        ? `Título tentativo: "${body.titulo.trim()}". `
        : '';

    const contextoTipo = body.tipoArte?.trim()
        ? `Disciplina artística: ${body.tipoArte.trim()}. `
        : '';

    // Instrucciones para Gemini
    const prompt = `
Eres un curador y editor de textos para "Virtual Art",
una plataforma de artistas visuales y creativos.

Redacta una descripción clara, atractiva y profesional
en español para presentar un proyecto artístico.

Escribe únicamente 2 oraciones completas,
con un máximo de 300 caracteres.

${contextoTitulo}
${contextoTipo}

Idea base del artista: "${idea}"

Devuelve únicamente la descripción sugerida,
sin comillas, saludos ni listas.
`;

    try {

        // Establecer tiempo máximo de espera
        const signal = AbortSignal.timeout(TIEMPO_MAXIMO);

        // Consultar Gemini
        const resGemini = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`,
            {
                method: 'POST',

                signal,

                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey
                },

                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt
                                }
                            ]
                        }
                    ],

                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 1000
                    }
                })
            }
        );

        const datos = await resGemini.json();

        // Comprobar respuesta de Gemini
        if (!resGemini.ok) {

            console.error(
                'Error de Gemini. Código:',
                resGemini.status
            );

            return responder({
                error: 'El asistente no pudo generar una sugerencia. Intente nuevamente.'
            }, 502);
        }

        // Recuperar candidato generado
        const candidato = datos?.candidates?.[0];

        // Evitar sugerencias truncadas
        if (candidato?.finishReason === 'MAX_TOKENS') {

            return responder({
                error: 'La sugerencia quedó incompleta. Intente nuevamente con una idea más breve.'
            }, 502);
        }

        // Recuperar descripción generada
        const sugerencia = candidato?.content?.parts
            ?.filter((parte: { thought?: boolean; text?: string }) =>
                !parte.thought && typeof parte.text === 'string'
            )
            .map((parte: { text: string }) => parte.text)
            .join(' ')
            .trim();

        // Validar contenido generado
        if (!sugerencia) {

            return responder({
                error: 'No se pudo generar una sugerencia con esa idea.'
            }, 502);
        }

        // Validar límite del formulario
        if (sugerencia.length > 500) {

            return responder({
                error: 'La descripción generada es demasiado extensa. Intente nuevamente.'
            }, 502);
        }

        // Enviar sugerencia al formulario
        return responder({
            sugerencia
        });

    } catch (e) {

        // Controlar tiempo de espera agotado
        if (
            e instanceof Error &&
            (
                e.name === 'TimeoutError' ||
                e.name === 'AbortError'
            )
        ) {

            return responder({
                error: 'El asistente está tardando demasiado. Intente nuevamente o redacte su descripción manualmente.'
            }, 504);
        }

        console.error(
            'Error al consultar Gemini:',
            e instanceof Error ? e.name : 'Error desconocido'
        );

        return responder({
            error: 'No se pudo conectar con el asistente.'
        }, 502);
    }
});
