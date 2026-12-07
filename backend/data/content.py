"""
Default seed content for ronald-delacruz.pe, derived from the project brief.
seed.py prefers uploaded WordPress exports in /app/backend/data/ (pages.json,
posts.json, media.json) and falls back to this curated dataset.
"""

SITE = {
    "name": "Ronald De la Cruz",
    "title": "Executive Media & AI Leader | C-Level Marketing Digital",
    "tagline": "Consultoría Estratégica, Planificación de Medios & IA",
    "email": "HOLA@RONALD-DELACRUZ.PE",
    "phone": "+51 985 195 999",
    "phone_raw": "51985195999",
    "portrait": "https://ronald-delacruz.pe/wp-content/uploads/2024/09/ronald-de-lla-cruz-bio-912x1024.webp",
    "company": "Grupo P Latam",
    "company_url": "https://grupo-p.com/",
    "role": "COO & VP de Medios en Grupo P Latam",
    "video_intro": "https://www.youtube.com/embed/1MTkZPys7mU",
    "stats": {"certifications": "+150", "students": "+400", "modules": "8"},
    "ebooks": [
        {"title": "Ebook Google Ads para Principiantes", "file": "https://ronald-delacruz.pe/wp-content/uploads/2025/05/RDC-Ebook-Google-Ads-para-principiantes-2.pdf", "cover_color": "#339966"},
        {"title": "Ebook Meta Ads para Principiantes", "file": "https://ronald-delacruz.pe/wp-content/uploads/2025/05/RDC-Ebook-Meta-Ads-para-principiantes-2.pdf", "cover_color": "#1A1A1A"},
    ],
    "bio_short": "Líder ejecutivo en medios, analítica e inteligencia artificial. +15 años liderando entornos digitales. Actualmente COO & VP de Medios en Grupo P Latam.",
}

PILLARS = [
    {"id": "emprendedor-ejecutivo", "title": "Emprendedor & Ejecutivo", "icon": "Briefcase", "badge": "Liderazgo B2B",
     "description": "+15 años liderando entornos digitales. COO & VP de Medios en Grupo P Latam. Socio en Performance (central de medios digitales, Lima y Guayaquil), Index (central de medios offline) y sPider (Data Science y Hub Programático)."},
    {"id": "academico", "title": "Académico", "icon": "GraduationCap", "badge": "USMP · Cambridge",
     "description": "Magíster (c) en Publicidad por la USMP, Licenciado en Publicidad y Especialización en Business Analytics por la University of Cambridge. Participante de mesas técnicas del perfil profesional de Marketing Digital."},
    {"id": "catedratico", "title": "Catedrático", "icon": "BookOpen", "badge": "ESAN · U. de Lima",
     "description": "Docente de Pregrado y Posgrado en ESAN Graduate School of Business y en la Universidad de Lima, formando a más de 400 profesionales en marketing digital y analítica."},
    {"id": "speaker", "title": "Speaker", "icon": "Mic", "badge": "Internacional",
     "description": "Conferencista nacional e internacional en Marketing Digital, Publicidad Online, Analítica Web e IA. Cobertura del Meta Performance Marketing Summit (San José, California) y Affiliate World Europe (Barcelona)."},
]

SPECIALIZATIONS = [
    {"id": "marketing-digital-growth", "title": "Marketing Digital & Growth", "icon": "TrendingUp",
     "description": "Estrategias de adquisición, retención y monetización con experimentos científicos de growth.", "metrics": "CRO continuo"},
    {"id": "planificacion-medios", "title": "Planificación de Medios Online", "icon": "LayoutDashboard",
     "description": "Modelos de inversión multicanal orientados a pipeline de ventas y ROI cuantificable.", "metrics": "Eficiencia CPL/CPA"},
    {"id": "google-ads-performance", "title": "Google Ads & Performance", "icon": "Target",
     "description": "Smart Bidding, Performance Max, búsqueda avanzada y atribución potenciada con IA.", "metrics": "+150% ROAS prom."},
    {"id": "meta-facebook-ads", "title": "Meta / Facebook Ads", "icon": "Share2",
     "description": "Campañas Advantage+, creatividades dinámicas y escalamiento de audiencias en Meta.", "metrics": "Escala rentable"},
    {"id": "analitica-web-ga4-bi", "title": "Analítica Web (GA4 & BI)", "icon": "BarChart3",
     "description": "Medición basada en eventos, modelado de conversiones, BigQuery export y dashboards BI.", "metrics": "100% cookieless"},
    {"id": "programatica-ia", "title": "Compra Programática & IA", "icon": "Cpu",
     "description": "Hub programático, DSPs y automatización de medios con modelos de IA predictiva.", "metrics": "Automatización"},
]

BONUSES = {
    "estudiante": "Checklist de Empleabilidad Digital & LinkedIn + Ebooks de Google y Meta Ads para principiantes",
    "especialista": "Plantillas Pro de Auditoría GA4 y Calculadora de ROAS",
    "gerente_cmo": "Executive Playbook de Auditoría de Agencias e IA + Sesión de Diagnóstico Estratégico de 15 min con Ronald De la Cruz",
}

PROFILES = [
    {"value": "estudiante", "label": "Estudiante / Universitario"},
    {"value": "especialista", "label": "Especialista / Analista / Media Buyer"},
    {"value": "gerente_cmo", "label": "Gerente de Marketing / CMO / Dueño de Empresa"},
]


def _q(q, opts, correct):
    return {"question": q, "options": opts, "correct_index": correct}


CERTIFICATIONS = [
    {
        "slug": "certificacion-en-publicidad-de-busqueda-de-google-ads",
        "title": "Certificación en Publicidad de Búsqueda de Google Ads",
        "category": "Search", "icon": "Search",
        "tldr": "Domina Google Search Ads: Smart Bidding, concordancias de palabras clave, Quality Score y estructura de campañas para captar demanda de alta intención.",
        "questions": [
            _q("¿Qué métrica refleja mejor la intención de compra en campañas de búsqueda?", ["Impresiones", "CTR de display", "Palabras clave de alta intención con conversión", "Alcance único"], 2),
            _q("¿Cuál es la mejor estrategia de puja para maximizar conversiones con un CPA objetivo?", ["CPC manual", "CPA objetivo (tCPA)", "CPM visible", "Maximizar clics sin límite"], 1),
            _q("¿Qué tipo de concordancia ofrece mayor alcance manteniendo relevancia con señales de IA?", ["Exacta", "De frase", "Amplia con Smart Bidding", "Negativa"], 2),
            _q("El Nivel de Calidad (Quality Score) se compone principalmente de:", ["Presupuesto diario", "CTR esperado, relevancia del anuncio y experiencia de la página de destino", "Número de palabras clave", "Antigüedad de la cuenta"], 1),
            _q("¿Qué extensión de anuncio aumenta el CTR mostrando enlaces adicionales?", ["Sitelinks", "CPM", "Audiencias afines", "Remarketing dinámico"], 0),
            _q("Para proteger el presupuesto de términos irrelevantes se usan:", ["Palabras clave negativas", "Pujas manuales altas", "Solo concordancia amplia", "Anuncios responsivos de display"], 0),
            _q("¿Qué reporta la métrica 'Cuota de impresiones de búsqueda' (Search IS)?", ["Clics totales", "Porcentaje de impresiones obtenidas frente a las elegibles", "Conversiones asistidas", "Costo por mil"], 1),
            _q("Los anuncios de búsqueda responsivos (RSA) optimizan automáticamente:", ["El presupuesto mensual", "Las combinaciones de títulos y descripciones con machine learning", "La ubicación geográfica", "El tipo de dispositivo únicamente"], 1),
        ],
    },
    {
        "slug": "certificacion-en-display-de-google-ads",
        "title": "Certificación en Display de Google Ads",
        "category": "Display", "icon": "Image",
        "tldr": "Aprende a construir demanda y awareness en la Red de Display con segmentaciones de audiencia, anuncios responsivos y optimización de ubicaciones.",
        "questions": [
            _q("El principal objetivo de las campañas de Display suele ser:", ["Captar demanda existente", "Generar awareness y demanda nueva", "Solo retargeting", "Reportar ventas offline"], 1),
            _q("¿Qué audiencia permite impactar a usuarios que visitaron tu sitio?", ["Afines", "En el mercado", "Remarketing", "Demográficas"], 2),
            _q("Los anuncios responsivos de display se adaptan a:", ["Un solo tamaño fijo", "Múltiples tamaños y espacios automáticamente", "Solo video", "Solo Gmail"], 1),
            _q("Las audiencias 'in-market' (en el mercado) identifican usuarios que:", ["Nunca compraron online", "Muestran intención activa de compra en una categoría", "Solo ven YouTube", "Son clientes actuales"], 1),
            _q("Para excluir contenido no apto se usan:", ["Exclusiones de contenido y ubicaciones", "Pujas tCPA", "Solo palabras clave", "Sitelinks"], 0),
            _q("Una métrica clave de eficiencia en Display para branding es:", ["CPA", "CPM viewable (vCPM)", "Quality Score", "Search IS"], 1),
            _q("El remarketing dinámico muestra:", ["Anuncios genéricos", "Productos específicos que el usuario vio", "Solo texto", "Anuncios de competidores"], 1),
            _q("Las audiencias similares (lookalike) se generan a partir de:", ["Listas semilla de clientes/visitantes", "Palabras clave negativas", "Presupuesto diario", "Ubicaciones geográficas"], 0),
        ],
    },
    {
        "slug": "certificacion-en-video-de-google-ads",
        "title": "Certificación en Video de Google Ads",
        "category": "Video", "icon": "PlayCircle",
        "tldr": "Estrategias de video en YouTube: formatos skippable y bumper, métricas de view-through y embudos de video para awareness, consideración y acción.",
        "questions": [
            _q("¿Qué formato de 6 segundos no se puede omitir y es ideal para awareness?", ["TrueView in-stream", "Bumper ads", "Discovery ads", "Masthead"], 1),
            _q("La métrica 'view rate' en video mide:", ["Clics/impresiones", "Vistas/impresiones", "Conversiones/clics", "CPM"], 1),
            _q("TrueView in-stream se cobra cuando el usuario:", ["Ve la miniatura", "Ve 30s o el video completo (o interactúa)", "Hace scroll", "Cierra el anuncio"], 1),
            _q("Para campañas de acción en video se recomienda:", ["Bumper sin CTA", "Video action campaigns con tCPA/tROAS", "Solo masthead", "CPM fijo"], 1),
            _q("Una secuencia de anuncios de video permite:", ["Mostrar un orden narrativo de anuncios al mismo usuario", "Solo repetir el mismo anuncio", "Excluir YouTube", "Pujar por palabras clave"], 0),
            _q("El 'view-through conversion' atribuye conversiones a:", ["Usuarios que hicieron clic", "Usuarios que vieron el anuncio y convirtieron luego sin clic", "Impresiones de display", "Búsquedas de marca"], 1),
            _q("Para awareness masivo con alcance garantizado conviene:", ["CPV", "CPM objetivo / alcance", "tCPA", "Manual CPC"], 1),
            _q("Los anuncios Discovery/Demand Gen aparecen en:", ["Solo Search", "Feeds de YouTube, Gmail y Discover", "Solo Display estándar", "Shopping"], 1),
        ],
    },
    {
        "slug": "certificacion-en-anuncios-de-shopping-de-google-ads",
        "title": "Certificación en Anuncios de Shopping de Google Ads",
        "category": "Shopping", "icon": "ShoppingBag",
        "tldr": "Configura Merchant Center, optimiza el feed de productos y escala ecommerce con Performance Max y Shopping estándar orientado a ROAS.",
        "questions": [
            _q("Los anuncios de Shopping se alimentan principalmente de:", ["Palabras clave", "El feed de productos en Merchant Center", "Audiencias de display", "Videos de YouTube"], 1),
            _q("¿Qué atributo del feed es crítico para la relevancia y el matching?", ["Color del logo", "Título y tipo de producto bien optimizados", "Presupuesto", "Número de campañas"], 1),
            _q("Performance Max para ecommerce optimiza hacia:", ["Impresiones", "ROAS objetivo con señales de audiencia", "CPM", "Quality Score"], 1),
            _q("El 'GTIN' en el feed sirve para:", ["Identificar unívocamente el producto", "Fijar el presupuesto", "Elegir idioma", "Definir ubicación"], 0),
            _q("Una causa común de desaprobación de productos es:", ["Datos de feed incompletos o políticas incumplidas", "Tener ROAS alto", "Usar tCPA", "Muchas conversiones"], 0),
            _q("Para priorizar productos top se puede usar:", ["Prioridad de campaña y etiquetas personalizadas", "Solo pujas manuales", "Exclusión total de feed", "CPM"], 0),
            _q("El ROAS objetivo (tROAS) ajusta pujas según:", ["Valor de conversión esperado", "Número de clics", "Impresiones", "Antigüedad del feed"], 0),
            _q("Las etiquetas personalizadas (custom labels) permiten:", ["Segmentar productos por margen, estacionalidad o precio", "Cambiar el dominio", "Fijar el idioma del anuncio", "Eliminar conversiones"], 0),
        ],
    },
    {
        "slug": "certificacion-en-apps-de-google-ads",
        "title": "Certificación en Apps de Google Ads",
        "category": "Apps", "icon": "Smartphone",
        "tldr": "Impulsa instalaciones y acciones in-app con App campaigns (UAC), optimización por eventos y creatividades multiformato automatizadas.",
        "questions": [
            _q("Las App campaigns (UAC) automatizan principalmente:", ["La creatividad manual", "Pujas, segmentación y ubicaciones con machine learning", "Solo el feed", "Las palabras clave negativas"], 1),
            _q("Para optimizar hacia acciones in-app valiosas se configura:", ["tCPA/tROAS por evento in-app", "CPM", "Solo instalaciones", "CPV"], 0),
            _q("Los recursos creativos de App campaigns incluyen:", ["Solo texto", "Texto, imagen, video y HTML5", "Solo video", "Solo imágenes"], 1),
            _q("La medición de eventos in-app suele apoyarse en:", ["Firebase/SDK de medición", "Cookies de tercero", "Solo GA Universal", "Merchant Center"], 0),
            _q("Para escalar instalaciones conviene optimizar por:", ["CPI objetivo (target CPI/tCPA de instalación)", "CPM visible", "Quality Score", "Search IS"], 0),
            _q("El aprendizaje automático necesita suficientes:", ["Conversiones/eventos para salir del periodo de aprendizaje", "Palabras clave exactas", "Exclusiones manuales", "Sitelinks"], 0),
            _q("Un buen set de creatividades debe ser:", ["Homogéneo", "Diverso en formatos para que el sistema combine mejor", "Solo un video", "Solo un título"], 1),
            _q("Las campañas de interacción con la app buscan:", ["Nuevas instalaciones", "Reactivar usuarios existentes para que realicen acciones", "Solo awareness", "Shopping"], 1),
        ],
    },
    {
        "slug": "certificacion-en-medicion-de-google-ads",
        "title": "Certificación en Medición de Google Ads",
        "category": "Medición", "icon": "Ruler",
        "tldr": "Fundamentos de medición: conversiones, atribución data-driven, Enhanced Conversions y Consent Mode para un tracking preciso y durable.",
        "questions": [
            _q("El modelo de atribución recomendado por Google hoy es:", ["Último clic", "Data-driven (basado en datos)", "Primer clic", "Lineal manual"], 1),
            _q("Enhanced Conversions mejora la medición mediante:", ["Datos propios hasheados (first-party)", "Más impresiones", "Cookies de tercero", "CPM"], 0),
            _q("Consent Mode permite:", ["Ignorar el consentimiento", "Ajustar el comportamiento de tags según el consentimiento del usuario", "Eliminar conversiones", "Subir el presupuesto"], 1),
            _q("Una conversión 'primaria' se diferencia de la 'secundaria' en que:", ["La primaria se usa para pujar/optimizar", "No hay diferencia", "La secundaria infla el ROAS", "La primaria no se reporta"], 0),
            _q("El seguimiento de conversiones offline (OCT) importa:", ["Ventas cerradas fuera de línea vinculadas por GCLID", "Solo clics", "Impresiones de display", "Feeds de Shopping"], 0),
            _q("La 'ventana de conversión' define:", ["El periodo tras la interacción en que se cuenta una conversión", "El presupuesto diario", "El Quality Score", "El CPM"], 0),
            _q("El modelado de conversiones cubre:", ["Conversiones no observables directamente por privacidad", "Solo clics directos", "Impresiones", "Palabras clave negativas"], 0),
            _q("Para evitar doble conteo conviene:", ["Definir correctamente categorías y recuento (único vs todas)", "Duplicar etiquetas", "Usar solo último clic", "Desactivar el tag"], 0),
        ],
    },
    {
        "slug": "certificacion-en-creatividades-de-google-ads",
        "title": "Certificación en Creatividades de Google Ads",
        "category": "Creatividades", "icon": "Palette",
        "tldr": "Buenas prácticas creativas para performance: diversidad de assets, ABCD de YouTube, mensajes claros y testing para mejorar el rendimiento.",
        "questions": [
            _q("El framework ABCD de creatividades efectivas significa:", ["Attention, Branding, Connection, Direction", "Audience, Budget, Click, Data", "Ads, Bid, Cost, Device", "Awareness, Buy, Convert, Deliver"], 0),
            _q("Para que el sistema optimice mejor, los assets deben ser:", ["Pocos y homogéneos", "Variados y en múltiples formatos", "Solo imágenes", "Solo texto"], 1),
            _q("La marca debe aparecer en el video idealmente:", ["Solo al final", "Temprano y de forma recurrente", "Nunca", "Solo en el audio"], 1),
            _q("Un buen título responsivo debe:", ["Ser genérico", "Comunicar beneficio/propuesta de valor clara", "Repetir la keyword 10 veces", "Omitir CTA"], 1),
            _q("El testing creativo recomienda:", ["No cambiar nunca los anuncios", "Rotar y evaluar variantes con datos", "Usar un solo anuncio por grupo", "Pausar todo tras 1 día"], 1),
            _q("Los formatos verticales en video son clave para:", ["Desktop", "Consumo móvil y Shorts", "Email", "Shopping"], 1),
            _q("La 'fatiga creativa' se mitiga:", ["Refrescando creatividades periódicamente", "Subiendo el CPM", "Eliminando audiencias", "Ignorando el CTR"], 0),
            _q("Una CTA efectiva debe ser:", ["Ambigua", "Clara y orientada a la acción deseada", "Invisible", "Solo en la landing"], 1),
        ],
    },
    {
        "slug": "certificacion-en-ga4",
        "title": "Certificación en GA4 (Google Analytics 4)",
        "category": "GA4", "icon": "LineChart",
        "tldr": "Modelo basado en eventos de GA4: parámetros, conversiones, audiencias, exploraciones y export a BigQuery para una analítica cookieless y predictiva.",
        "questions": [
            _q("GA4 se basa en un modelo de medición de tipo:", ["Sesiones y pageviews (Universal)", "Eventos y parámetros", "Solo ecommerce", "Solo pantallas"], 1),
            _q("Una conversión en GA4 se define marcando:", ["Una dimensión personalizada", "Un evento clave (key event) como conversión", "Una audiencia", "Un informe"], 1),
            _q("Las Exploraciones (Explore) de GA4 permiten:", ["Solo ver tiempo real", "Análisis ad-hoc: embudos, rutas, segmentos", "Editar campañas de Ads", "Configurar el feed"], 1),
            _q("El export nativo a BigQuery en GA4 habilita:", ["Análisis SQL a nivel de evento sin muestreo", "Más presupuesto", "Cookies de tercero", "Shopping"], 0),
            _q("Un 'parámetro de evento' sirve para:", ["Añadir contexto a cada evento (ej. valor, método)", "Definir el presupuesto", "Crear anuncios", "Excluir IPs"], 0),
            _q("Las audiencias de GA4 pueden:", ["Compartirse con Google Ads para remarketing", "Cambiar el modelo de atribución de Ads", "Editar el feed de Merchant", "Fijar el CPM"], 0),
            _q("Las métricas predictivas de GA4 incluyen:", ["Probabilidad de compra y churn", "Quality Score", "Search IS", "vCPM"], 0),
            _q("El 'measurement ID' (G-XXXX) identifica:", ["Un flujo de datos (data stream)", "Una campaña", "Un grupo de anuncios", "Un producto del feed"], 0),
        ],
    },
]

VIDEO_CATEGORIES = ["Analítica Web", "Email Marketing", "GOOGLE ANALYTICS", "Inteligencia Artificial", "Publicidad Digital", "SEO", "Social Media Analytics"]

VIDEOS = [
    {"slug": "metricas-clave-analitica-web", "title": "Las métricas clave de la Analítica Web", "category": "Analítica Web", "youtube_id": "1MTkZPys7mU", "description": "Qué medir realmente para tomar decisiones de negocio y no ahogarse en vanity metrics."},
    {"slug": "email-marketing-automatizado", "title": "Email Marketing automatizado que convierte", "category": "Email Marketing", "youtube_id": "1MTkZPys7mU", "description": "Flujos de automatización, segmentación y nurturing para escalar conversiones."},
    {"slug": "dominando-google-analytics-4", "title": "Dominando Google Analytics 4", "category": "GOOGLE ANALYTICS", "youtube_id": "1MTkZPys7mU", "description": "De Universal Analytics a GA4: eventos, conversiones y exploraciones."},
    {"slug": "ia-aplicada-al-marketing", "title": "IA aplicada al Marketing y los Medios", "category": "Inteligencia Artificial", "youtube_id": "1MTkZPys7mU", "description": "Casos reales de automatización con IA en pauta, creatividades y analítica."},
    {"slug": "estrategias-publicidad-digital", "title": "Estrategias de Publicidad Digital de alto impacto", "category": "Publicidad Digital", "youtube_id": "1MTkZPys7mU", "description": "Cómo estructurar campañas multicanal orientadas a ROI."},
    {"slug": "seo-tecnico-para-crecer", "title": "SEO técnico para crecer en orgánico", "category": "SEO", "youtube_id": "1MTkZPys7mU", "description": "Fundamentos de SEO técnico, AEO y GEO para la era de la IA generativa."},
    {"slug": "social-media-analytics", "title": "Social Media Analytics con sentido de negocio", "category": "Social Media Analytics", "youtube_id": "1MTkZPys7mU", "description": "Midiendo el impacto real del social media en el pipeline comercial."},
]

_EEAT = ("<hr/><p><strong>Sobre el autor:</strong> Ronald De la Cruz es COO & VP de Medios en Grupo P Latam, "
         "Magíster (c) en Publicidad (USMP) con especialización en Business Analytics (University of Cambridge) "
         "y catedrático en ESAN y la Universidad de Lima.</p>")

ARTICLES = [
    {
        "slug": "especialista-publicidad-online-principales-aplicaciones-ia",
        "title": "Especialista en Publicidad Online: principales aplicaciones de la IA",
        "category": "Inteligencia Artificial",
        "excerpt": "Cómo la inteligencia artificial está redefiniendo el rol del especialista en publicidad online y qué aplicaciones dominan hoy el mercado.",
        "tldr": "La IA ya opera en pujas (Smart Bidding/Advantage+), creatividades generativas, segmentación predictiva y analítica GA4. El especialista evoluciona de operador a estratega que audita, prueba y gobierna los sistemas automáticos.",
        "hero_image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "date": "2025-03-12", "read_time": "7 min", "tags": ["IA", "Publicidad Digital", "Performance"],
        "content_html": "<p>La inteligencia artificial dejó de ser una promesa para convertirse en la capa operativa de la publicidad online. Desde las pujas automáticas de Google (Smart Bidding) hasta Advantage+ de Meta, los sistemas aprenden del dato y optimizan en tiempo real.</p><h2>1. Pujas y optimización automática</h2><p>Target CPA, Target ROAS y Performance Max delegan la decisión de puja a modelos que procesan miles de señales por subasta. El especialista define objetivos de negocio y gobierna los límites.</p><h2>2. Creatividades generativas</h2><p>La IA generativa produce variantes de copy e imagen a escala, habilitando testing continuo y combate a la fatiga creativa.</p><h2>3. Segmentación y analítica predictiva</h2><p>GA4 incorpora métricas predictivas (probabilidad de compra y churn) que alimentan audiencias accionables.</p><p>El nuevo perfil profesional audita los sistemas, interpreta resultados y conecta la inversión con el pipeline comercial.</p>" + _EEAT,
    },
    {
        "slug": "conoce-metricas-mas-importantes-analitica-web",
        "title": "Conoce las métricas más importantes de la analítica web",
        "category": "Analítica Web",
        "excerpt": "Una guía ejecutiva de las métricas que realmente importan para decidir con datos en GA4.",
        "tldr": "Más allá de las sesiones, las métricas decisivas son la tasa de conversión, el valor por usuario, el engagement rate de GA4, el CAC y el LTV. Medir con foco en negocio evita decisiones basadas en vanity metrics.",
        "hero_image": "https://images.pexels.com/photos/97080/pexels-photo-97080.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=1200",
        "date": "2025-02-20", "read_time": "6 min", "tags": ["Analítica Web", "GA4", "KPIs"],
        "content_html": "<p>No todas las métricas merecen tu atención. En un entorno GA4 y cookieless, el foco debe estar en los indicadores que conectan con el negocio.</p><h2>Engagement rate</h2><p>GA4 reemplaza el bounce rate por el engagement rate, una señal más fiel de la calidad del tráfico.</p><h2>Tasa de conversión y valor por usuario</h2><p>La conversión y el valor monetario por usuario permiten priorizar canales y campañas.</p><h2>CAC y LTV</h2><p>El costo de adquisición frente al valor de vida del cliente define la sostenibilidad del crecimiento.</p>" + _EEAT,
    },
    {
        "slug": "meta-performance-marketing-summit-2025-san-jose-california",
        "title": "Meta Performance Marketing Summit 2025 — San José, California",
        "category": "Publicidad Digital",
        "excerpt": "Cobertura internacional del Meta Performance Marketing Summit y las tendencias que marcarán el performance marketing.",
        "tldr": "El summit confirmó el giro hacia la automatización total con Advantage+, la medición incremental y la IA creativa. La ventaja competitiva ya no está en operar botones, sino en estrategia de datos y gobierno de los sistemas.",
        "hero_image": "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "date": "2025-05-08", "read_time": "8 min", "tags": ["Meta Ads", "Eventos", "Performance"],
        "content_html": "<p>Desde San José, California, el Meta Performance Marketing Summit reunió a líderes globales de performance marketing. Estas fueron las conclusiones clave.</p><h2>Advantage+ como estándar</h2><p>Meta empuja la automatización completa de campañas, reduciendo la configuración manual.</p><h2>Medición incremental</h2><p>Los lift studies y la medición incremental ganan protagonismo frente a la atribución de último clic.</p><h2>IA creativa</h2><p>La generación y personalización de creatividades a escala es ya un diferenciador competitivo.</p>" + _EEAT,
    },
    {
        "slug": "affiliate-world-europe-barcelona-tendencias",
        "title": "Affiliate World Europe (Barcelona): tendencias en medios y performance",
        "category": "Publicidad Digital",
        "excerpt": "Las principales tendencias de adquisición y performance presentadas en Affiliate World Europe, Barcelona.",
        "tldr": "Barcelona mostró el auge del tracking first-party, la compra programática asistida por IA y la diversificación de canales más allá de los walled gardens. La resiliencia del dato propio es el gran activo.",
        "hero_image": "https://images.unsplash.com/photo-1544531586-fde5298cdd40?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "date": "2025-04-02", "read_time": "6 min", "tags": ["Eventos", "Programática", "Performance"],
        "content_html": "<p>Affiliate World Europe en Barcelona dejó señales claras sobre hacia dónde va la adquisición digital.</p><h2>First-party data</h2><p>La recolección y activación de datos propios es la base de la resiliencia post-cookies.</p><h2>Programática con IA</h2><p>Los DSPs incorporan optimización predictiva y creatividades dinámicas.</p>" + _EEAT,
    },
    {
        "slug": "guia-migracion-google-analytics-4",
        "title": "Guía práctica de migración a Google Analytics 4",
        "category": "GA4",
        "excerpt": "Pasos esenciales para migrar correctamente a GA4 sin perder continuidad analítica.",
        "tldr": "Migrar a GA4 requiere mapear eventos clave, configurar conversiones, habilitar el export a BigQuery y validar la medición con Consent Mode. Una migración ordenada protege la toma de decisiones.",
        "hero_image": "https://images.pexels.com/photos/10020092/pexels-photo-10020092.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=1200",
        "date": "2025-01-15", "read_time": "9 min", "tags": ["GA4", "Analítica Web", "Medición"],
        "content_html": "<p>La migración a GA4 es una oportunidad para rediseñar tu arquitectura de medición.</p><h2>1. Mapeo de eventos</h2><p>Define los eventos clave alineados a objetivos de negocio.</p><h2>2. Conversiones y audiencias</h2><p>Marca los key events como conversiones y crea audiencias accionables.</p><h2>3. BigQuery y Consent Mode</h2><p>Habilita el export a BigQuery para análisis sin muestreo y configura Consent Mode.</p>" + _EEAT,
    },
    {
        "slug": "compra-programatica-ia-futuro-de-los-medios",
        "title": "Compra programática e IA: el futuro de los medios",
        "category": "Inteligencia Artificial",
        "excerpt": "Cómo la programática potenciada por IA redefine la planificación y compra de medios.",
        "tldr": "La programática con IA automatiza la compra en tiempo real, optimiza audiencias y creatividades y conecta con hubs de datos. El rol humano se centra en estrategia, gobierno y medición incremental.",
        "hero_image": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
        "date": "2024-12-10", "read_time": "7 min", "tags": ["Programática", "IA", "Medios"],
        "content_html": "<p>La compra programática combinada con IA es el nuevo estándar de la planificación de medios.</p><h2>RTB y optimización en tiempo real</h2><p>Las subastas en tiempo real deciden cada impresión con modelos predictivos.</p><h2>Hub de datos</h2><p>Centralizar el dato (como sPider en Grupo P Latam) habilita activación programática avanzada.</p>" + _EEAT,
    },
]

FAQS = [
    # Consultoría B2B & Medios
    {"category": "Consultoría B2B", "question": "¿Qué incluye una consultoría estratégica de medios B2B?", "answer": "Incluye auditoría de inversión publicitaria, diagnóstico de analítica, diseño del mix de medios, modelo de atribución y un roadmap ejecutivo orientado a pipeline y ROI."},
    {"category": "Consultoría B2B", "question": "¿Realizan auditorías de la inversión publicitaria actual?", "answer": "Sí. Auditamos cuentas de Google Ads, Meta Ads, programática y analítica GA4 para identificar fugas de presupuesto y oportunidades de eficiencia."},
    {"category": "Consultoría B2B", "question": "¿Trabajan con empresas fuera de Perú?", "answer": "Sí. Con oficinas en Lima y Guayaquil y proyectos en la región, atendemos empresas de toda Latinoamérica de forma remota y presencial."},
    {"category": "Consultoría B2B", "question": "¿Pueden auditar el trabajo de mi agencia actual?", "answer": "Sí. Ofrecemos auditorías independientes de agencias y centrales de medios, con un Executive Playbook de hallazgos y recomendaciones accionables."},
    {"category": "Consultoría B2B", "question": "¿Qué es una Sesión de Diagnóstico Estratégico?", "answer": "Es una sesión ejecutiva de 15 minutos para gerentes y CMOs donde revisamos tus prioridades y detectamos las palancas de mayor impacto en medios e IA."},
    {"category": "Consultoría B2B", "question": "¿Ofrecen implementación o solo estrategia?", "answer": "Ambas. A través de Performance, Index y sPider en Grupo P Latam podemos pasar de la estrategia a la ejecución y medición continua."},
    {"category": "Consultoría B2B", "question": "¿Cómo miden el ROI de las campañas?", "answer": "Combinamos medición basada en eventos (GA4), atribución data-driven, conversiones mejoradas y medición incremental para cuantificar el retorno real."},
    {"category": "Consultoría B2B", "question": "¿Integran IA y automatización en los proyectos?", "answer": "Sí. El sitio registra cada solicitud, avisa por correo y da seguimiento sin herramientas externas. En los proyectos integramos modelos predictivos y creatividades generativas para escalar resultados."},

    # Certificaciones & Recursos
    {"category": "Certificaciones & Recursos", "question": "¿Las guías de certificación de Google son gratuitas?", "answer": "Sí. Puedes ver las primeras preguntas de cada certificación gratis y desbloquear el banco completo y el simulador dejando tus datos."},
    {"category": "Certificaciones & Recursos", "question": "¿Qué certificaciones de Google cubren?", "answer": "Cubrimos Búsqueda, Display, Video, Shopping, Apps, Medición y Creatividades de Google Ads, además de GA4."},
    {"category": "Certificaciones & Recursos", "question": "¿Cómo funciona el Modo Simulador de Examen?", "answer": "Es un simulador cronometrado con temporizador real, puntaje final y retroalimentación por pregunta para que practiques en condiciones de examen."},
    {"category": "Certificaciones & Recursos", "question": "¿Qué bonus recibo al desbloquear una guía?", "answer": "Depende de tu perfil: los estudiantes reciben el Checklist de Empleabilidad; los especialistas, plantillas de auditoría GA4 y ROAS; los gerentes, el Executive Playbook y una sesión de diagnóstico."},
    {"category": "Certificaciones & Recursos", "question": "¿Puedo descargar los Ebooks de Google Ads y Meta Ads?", "answer": "Sí. Los Ebooks para principiantes de Google Ads y Meta Ads están disponibles de forma gratuita en el Hub de Certificaciones."},
    {"category": "Certificaciones & Recursos", "question": "¿Las respuestas están actualizadas?", "answer": "Sí. El banco de preguntas se revisa periódicamente para reflejar los cambios de las certificaciones oficiales de Google."},
    {"category": "Certificaciones & Recursos", "question": "¿Necesito experiencia previa para certificarme?", "answer": "No necesariamente. Hay rutas para estudiantes que inician y para especialistas que buscan profundizar."},
    {"category": "Certificaciones & Recursos", "question": "¿Emiten algún certificado al completar el simulador?", "answer": "El simulador entrega un puntaje y retroalimentación; la certificación oficial se obtiene en la plataforma de Google con Skillshop."},

    # Herramientas & Micro-SaaS
    {"category": "Herramientas & Micro-SaaS", "question": "¿Qué herramientas interactivas están disponibles?", "answer": "Cuatro: Calculadora de Madurez Digital, Auditor de Métricas de Medios, Simulador de Mix de Medios & ROI y Diagnóstico de Readiness de IA."},
    {"category": "Herramientas & Micro-SaaS", "question": "¿Las herramientas tienen costo?", "answer": "No. Son gratuitas. Puedes recibir el Reporte Ejecutivo completo por correo dejando tus datos."},
    {"category": "Herramientas & Micro-SaaS", "question": "¿Qué calcula el Auditor de Métricas?", "answer": "Analiza CPC, CTR, CPA, ROAS y tasa de conversión y te muestra un semáforo indicando dónde pierdes presupuesto."},
    {"category": "Herramientas & Micro-SaaS", "question": "¿El Simulador de Mix de Medios funciona en soles y dólares?", "answer": "Sí. Puedes ingresar tu presupuesto en PEN o USD y obtener la distribución recomendada por canal y proyecciones."},
    {"category": "Herramientas & Micro-SaaS", "question": "¿Qué mide el Diagnóstico de Readiness de IA?", "answer": "Evalúa tu uso de IA en creatividades, pauta, analítica GA4 y automatización, entregando un puntaje de 0 a 100 y recomendaciones."},
    {"category": "Herramientas & Micro-SaaS", "question": "¿Mis datos están seguros?", "answer": "Sí. Tus datos se usan solo para generar tu reporte y contactarte; no compartimos tu información con terceros."},

    # Speaker & Docencia
    {"category": "Speaker & Docencia", "question": "¿Puedo invitar a Ronald como speaker a mi evento?", "answer": "Sí. Ronald es conferencista nacional e internacional en marketing digital, analítica e IA. Escríbenos desde el formulario de contacto."},
    {"category": "Speaker & Docencia", "question": "¿Qué temas aborda en sus conferencias?", "answer": "Marketing digital, publicidad online, analítica web, compra programática e inteligencia artificial aplicada a medios."},
    {"category": "Speaker & Docencia", "question": "¿Dicta clases en universidades?", "answer": "Sí. Es docente de pregrado y posgrado en ESAN Graduate School of Business y en la Universidad de Lima."},
    {"category": "Speaker & Docencia", "question": "¿Ofrece capacitaciones in-company?", "answer": "Sí. Diseñamos programas de capacitación a medida para equipos de marketing y medios de empresas."},
    {"category": "Speaker & Docencia", "question": "¿En qué eventos internacionales ha participado?", "answer": "Entre otros, en el Meta Performance Marketing Summit (San José, California) y Affiliate World Europe (Barcelona)."},
    {"category": "Speaker & Docencia", "question": "¿Puede dictar talleres de IA para marketing?", "answer": "Sí. Ofrece talleres prácticos sobre adopción de IA en pauta, creatividades, analítica y automatización."},

    # General & Contacto
    {"category": "General", "question": "¿Cuál es el correo oficial de contacto?", "answer": "El correo oficial es HOLA@RONALD-DELACRUZ.PE y el teléfono/WhatsApp es +51 985 195 999."},
    {"category": "General", "question": "¿En qué empresa trabaja actualmente Ronald?", "answer": "Es COO & VP de Medios en Grupo P Latam, además de socio en Performance, Index y sPider."},
    {"category": "General", "question": "¿Qué formación académica tiene?", "answer": "Magíster (c) en Publicidad por la USMP, Licenciado en Publicidad y Especialización en Business Analytics por la University of Cambridge."},
    {"category": "General", "question": "¿Cuánto tiempo de experiencia tiene?", "answer": "Más de 15 años liderando entornos digitales, medios y analítica en Latinoamérica."},
    {"category": "General", "question": "¿Cómo puedo recibir el newsletter?", "answer": "Suscríbete con tu correo en la sección de newsletter del inicio para recibir recursos, artículos y novedades."},
    {"category": "General", "question": "¿Atienden solicitudes de prensa o colaboraciones?", "answer": "Sí. Escríbenos a HOLA@RONALD-DELACRUZ.PE y coordinaremos según disponibilidad."},
]

TOOLS_META = [
    {"id": "madurez-digital", "name": "Calculadora de Madurez Digital & Inversión", "icon": "Gauge",
     "description": "Evalúa el nivel de madurez digital de tu empresa y recibe el rango de inversión publicitaria óptima según facturación y sector."},
    {"id": "auditor-metricas", "name": "Auditor Rápido de Métricas de Medios", "icon": "Activity",
     "description": "Ingresa CPC, CTR, CPA, ROAS y conversión y recibe un diagnóstico con semáforo que revela dónde pierdes presupuesto."},
    {"id": "simulador-roi", "name": "Simulador de Mix de Medios & ROI", "icon": "PieChart",
     "description": "Según industria, objetivo y presupuesto (PEN/USD), calcula la distribución ideal por canal y proyecta impresiones, clics y conversiones."},
    {"id": "readiness-ia", "name": "Diagnóstico de Readiness de IA", "icon": "BrainCircuit",
     "description": "Test de 5 preguntas sobre IA en creatividades, pauta, GA4 y automatización que entrega un puntaje 0-100 y 3 recomendaciones."},
]
