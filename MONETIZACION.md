# Preparación de monetización — Cześć Amigo

Estado: preparación, sin cobros activos.
Decisiones: edad mínima de 16 años; Google AdSense descartado; no introducir publicidad invasiva ni conversaciones con IA.

## Alojamiento recomendado

- Mantener GitHub Pages para la aplicación estática mientras el producto crece. Ya está conectado al repositorio y evita migraciones innecesarias.
- Mantener Supabase para autenticación y sincronización de progreso. La clave publishable/anon es pública por diseño; nunca introducir una clave service_role en el frontend.
- Comprar y conectar un dominio propio cuando el titular pueda completar la compra y configurar DNS. No se debe inventar ni registrar un dominio sin autorización.
- No añadir Cloudflare como requisito de alojamiento ni introducir un backend nuevo solo para monetizar.

## Modelo de ingresos recomendado

### Etapa 1 — Apoyo voluntario
Una aportación única y voluntaria para quienes quieran apoyar el proyecto. El acceso educativo principal continúa siendo gratuito. No activar pagos hasta que exista una cuenta de cobro verificada y se publiquen las condiciones de pago y reembolso.

### Etapa 2 — Plan Plus opcional
Cuando haya contenido y valor suficientes, evaluar una suscripción opcional con extras claramente definidos: rutas de aprendizaje ampliadas, herramientas de repaso avanzadas, paquetes descargables o estadísticas adicionales. No bloquear el itinerario esencial A0–B2 ni el progreso ya conseguido.

### Etapa 3 — Colaboraciones
Valorar acuerdos transparentes con escuelas de idiomas, editoriales o recursos educativos. Toda colaboración comercial debe identificarse claramente y no condicionar las respuestas pedagógicas.

## Requisitos antes de cobrar

- Confirmar la identidad legal del titular y su situación fiscal y empresarial en el país desde el que opere.
- Elegir proveedor de pagos y verificar sus comisiones, disponibilidad, facturación, impuestos, reembolsos y gestión de suscripciones.
- Publicar información de precios, renovación, cancelación, desistimiento cuando corresponda y contacto del vendedor.
- Revisar obligaciones de IVA/OSS para servicios digitales en la UE y las reglas de protección al consumidor.
- Diseñar el flujo de compra sin almacenar datos de tarjetas en Cześć Amigo.
- Probar pagos, cancelaciones, reembolsos y recuperación de acceso antes de lanzar.
- Mantener separados los datos de aprendizaje y los datos estrictamente necesarios para pagos.

## Límites actuales

- No se ha conectado una pasarela de pago.
- No hay precios, suscripciones ni cobros activos.
- No se ha integrado AdSense ni otro sistema publicitario.
- No se debe publicar una oferta comercial hasta completar la identidad del vendedor, las condiciones legales y la configuración fiscal.
- La política de privacidad y los términos actuales son borradores técnicos: falta completar la identidad legal y dirección del responsable, confirmar las condiciones de Supabase y revisar las obligaciones aplicables antes del lanzamiento comercial.

## Próximos hitos

1. Completar datos legales del responsable y revisar los textos de privacidad y consumo.
2. Decidir si se empieza por aportaciones voluntarias o por un plan Plus.
3. Elegir y configurar el proveedor de pagos.
4. Implementar una pantalla de compra accesible, con precios y condiciones completos.
5. Probar el ciclo de pago y cancelación en entorno de pruebas.
6. Activar cobros solo tras una autorización expresa del titular.
