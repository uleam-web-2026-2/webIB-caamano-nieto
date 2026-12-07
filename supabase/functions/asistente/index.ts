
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

    // Validar datos recibidos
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

    if (idea.length < 5) {
        return responder({
            error: 'Escriba una idea de al menos 5 caracteres.'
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
        ? `Título tentativo: "${body.titulo.trim().slice(0, 200)}". `
        : '';

    const contextoTipo = body.tipoArte?.trim()
        ? `Disciplina artística: ${body.tipoArte.trim().slice(0, 200)}. `
        : '';

    // Instrucciones para Gemini
    const prompt = `
Eres un curador y editor de textos para Virtual Art,
una plataforma de artistas visuales y creativos.

Genera un título atractivo de máximo 80 caracteres
y una descripción profesional de máximo 300 caracteres.

Escribe en español.
No inventes datos sobre la obra.

${contextoTitulo}
${contextoTipo}

Idea base del artista: "${idea}"

Devuelve únicamente un objeto JSON con los campos
titulo y descripcion.
`;

    try {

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
                        maxOutputTokens: 1000,

                        responseMimeType: 'application/json',

                        responseSchema: {
                            type: 'OBJECT',

                            properties: {
                                titulo: {
                                    type: 'STRING'
                                },

                                descripcion: {
                                    type: 'STRING'
                                }
                            },

                            required: [
                                'titulo',
                                'descripcion'
                            ]
                        }
                    }
                })
            }
        );

        const datos = await resGemini.json();

        if (!resGemini.ok) {

            console.error(
                'Error de Gemini. Código:',
                resGemini.status
            );

            return responder({
                error: 'El asistente no pudo generar una sugerencia. Intente nuevamente.'
            }, 502);
        }

        const candidato = datos?.candidates?.[0];

        // Evitar sugerencias truncadas
        if (candidato?.finishReason === 'MAX_TOKENS') {

            return responder({
                error: 'La sugerencia quedó incompleta. Intente nuevamente.'
            }, 502);
        }

        // Recuperar respuesta generada
        const sugerencia = candidato?.content?.parts
            ?.filter((parte: {
                thought?: boolean;
                text?: string;
            }) =>
                !parte.thought &&
                typeof parte.text === 'string'
            )
            .map((parte: { text: string }) => parte.text)
            .join('')
            .trim();

        if (!sugerencia) {

            return responder({
                error: 'No se pudo generar una sugerencia.'
            }, 502);
        }

        // Convertir respuesta JSON
        let propuesta;

        try {

            propuesta = JSON.parse(sugerencia);

        } catch {

            return responder({
                error: 'La propuesta generada no es válida.'
            }, 502);
        }

        // Validar los dos campos generados
        if (
            !propuesta ||
            typeof propuesta.titulo !== 'string' ||
            typeof propuesta.descripcion !== 'string' ||
            propuesta.titulo.trim().length < 3 ||
            propuesta.titulo.trim().length > 80 ||
            propuesta.descripcion.trim().length < 3 ||
            propuesta.descripcion.trim().length > 500
        ) {

            return responder({
                error: 'La propuesta no cumple los requisitos.'
            }, 502);
        }

        // Enviar propuesta al formulario
        return responder({
            titulo: propuesta.titulo.trim(),
            descripcion: propuesta.descripcion.trim()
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
                error: 'El asistente está tardando demasiado. Intente nuevamente o complete el formulario manualmente.'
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
