import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const MODELO = 'gemini-3.8-flash';

function responder(cuerpo: unknown, status = 200): Response {
    return new Response(JSON.stringify(cuerpo), {
        status,
        headers: { ...CORS, 'Content-Type': 'application/json' }
    });
}

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: CORS });
    }

    if (req.method !== 'POST') {
        return responder({ error: 'Método no permitido' }, 405);
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
        return responder({ error: 'Debe iniciar sesión para usar el asistente.' }, 401);
    }

    const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: errorAuth } = await supabase.auth.getUser();
    if (errorAuth || !user) {
        return responder({ error: 'Sesión no válida o vencida.' }, 401);
    }

    let body: { idea?: string; titulo?: string; tipoArte?: string };
    try {
        body = await req.json();
    } catch {
        return responder({ error: 'Cuerpo JSON inválido.' }, 400);
    }

    const idea = (body.idea ?? '').trim();
    if (idea.length < 5) {
        return responder({ error: 'Escriba al menos una frase corta con su idea (mínimo 5 caracteres).' }, 400);
    }
    if (idea.length > 500) {
        return responder({ error: 'La idea no puede superar los 500 caracteres.' }, 400);
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
    if (!apiKey) {
        return responder({ error: 'El asistente no está configurado en el servidor.' }, 500);
    }

    const contextoTitulo = body.titulo?.trim() ? `Título tentativo: "${body.titulo.trim()}". ` : '';
    const contextoTipo = body.tipoArte?.trim() ? `Disciplina artística: ${body.tipoArte.trim()}. ` : '';

    const prompt = `Eres un curador y editor de textos para "Virtual Art", una plataforma de artistas visuales y creativos.
Redacta una descripción clara, atractiva y profesional en español (entre 2 y 4 oraciones, máximo 450 caracteres) para presentar un proyecto artístico en la galería.
${contextoTitulo}${contextoTipo}Idea base del artista: "${idea}"
Devuelve únicamente el texto de la descripción sugerida, sin comillas, sin saludos ni listas.`;

    try {
        const resGemini = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 1000
                    }
                })
            }
        );

        const datos = await resGemini.json().catch(() => ({}));

        if (!resGemini.ok) {
            const detalle = datos?.error?.message ?? `HTTP ${resGemini.status}`;
            return responder({ error: `Error de Gemini: ${detalle}` }, 502);
        }

        const sugerencia = datos?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (!sugerencia) {
            return responder({ error: 'No se pudo generar una sugerencia con esa idea.' }, 502);
        }

        return responder({ sugerencia });
    } catch (e) {
        return responder({ error: `Error de red: ${e instanceof Error ? e.message : String(e)}` }, 502);
    }
});