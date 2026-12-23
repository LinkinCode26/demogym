---
title: "LinkinGym — Manual de funcionamiento y venta"
subtitle: "Sistema de gestión para gimnasios · Stack MERN · LinkinCode"
author: "LinkinCode"
date: "Diciembre 2026"
lang: es
---

# 1. ¿Qué es LinkinGym?

Es una plataforma web completa para gimnasios que reúne en un solo sistema:

- **Landing pública** — presentación del gimnasio, horarios, ubicación y planes.
- **Portal del socio** — cada cliente entra con su DNI y ve su rutina, sus puntos y la comunidad.
- **Panel del dueño/a** — clientes, carga de puntos, empleados, ranking, comunidad y ganancias.

El valor que vendés no es "una página web": es **fidelización (puntos), orden operativo (recepción) e información en tiempo real (dashboard)**. Ese es el argumento de venta central.

# 2. Cómo funciona día a día

## El rol clave: recepción

Todo el sistema depende de **una sola persona: la de recepción**. Su trabajo es cargar, al momento, dos cosas:

1. **Los pagos** — cuando un socio paga la cuota, recepción ingresa el DNI y el monto. Con eso:
   - El socio queda automáticamente "al día".
   - Se suman los puntos de fidelización.
   - El dashboard de ganancias se actualiza en tiempo real (día, semana, mes).
2. **Los puntos extra** — si el socio dejó 5 estrellas en Google, subió una historia, compró algo o completó un desafío, recepción lo busca por DNI y carga los puntos. El socio los ve **en el acto** desde su celular.

> Si recepción no carga, el sistema "no funciona". Por eso, al instalar el sistema, la primera capacitación es siempre con recepción. Es la persona que hace que todo funcione.

## El dueño/a (admin)

- Ve **ganancias diarias, semanales y mensuales** sin hacer cálculos.
- Ve la lista de **socios al día vs. morosos** (inventario de cuotas).
- Da de alta nuevos socios (DNI + contraseña inicial) y **carga el equipo**: recepción, mantenimiento y entrenadores (por ejemplo: Florencia en recepción, Luisa en mantenimiento, Martín entrenador; y puede crear más perfiles cuando quiera).
- Publica en la comunidad **a nombre del gimnasio** (avisos, desafíos, promociones).

## El entrenador

- Le carga la rutina semanal a cada socio (días y ejercicios).
- El socio marca los ejercicios que completa y ve su progreso.

## El socio

- Entra con su DNI, ve su rutina, sus puntos, el ranking y la comunidad.
- Los puntos se canjean por premios (fase futura: catálogo de canjes).

# 3. Preguntas que va a hacer el dueño del gimnasio (y respuestas)

**"¿Quién carga los datos? ¿Yo tengo que hacer algo?"**
Solo tenés que usar el panel para ver ganancias y socios. La carga la hace recepción, que tarda menos de un minuto por cliente.

**"¿Qué pasa si recepción se olvida de cargar un pago?"**
El socio figurará como moroso hasta que se cargue. Es el mismo criterio que una planilla, pero todo queda registrado con fecha, monto y quién lo cargó — nada se pierde ni se discute.

**"¿Los puntos los ve el cliente al toque?"**
Sí. Recepción carga por DNI y el cliente ve el puntaje actualizado en su celular en el momento. Eso es lo que genera engagement.

**"¿Puedo sacar el sistema de puntos si no me gusta?"**
Sí. Está aislado en archivos específicos (ver README, sección 5). Se puede quitar de la interfaz en minutos sin romper lo demás.

**"¿Puedo sacar la comunidad?"**
Sí, igual que los puntos (README, sección 6).

**"¿Qué pasa si un entrenador se va? ¿Se queda con las rutinas?"**
No. Las rutinas viven en la plataforma del gimnasio, no en el teléfono del entrenador. El próximo entrenador continúa donde quedó.

**"¿Necesito pagar algo todos los meses?"**
Sí, solo una cosa: el servidor del backend (~USD 6/mes en DigitalOcean, o gratis con límites en Render). Lo demás tiene plan gratuito que alcanza por bastante tiempo (ver sección 5).

**"¿Y si el sistema se cae?"**
El backend es un servidor estándar con salud monitoreable (`/api/health`). El mantenimiento mensual que les ofrecés incluye exactamente eso.

**"¿Pueden entrar varios empleados a la vez?"**
Sí, es una web: recepción carga desde la PC de entrada, el dueño mira desde su celular, los socios desde los suyos.

# 4. Qué tiene que saber el dueño (lo importante)

1. **Capacitar primero a recepción.** Sin carga en tiempo real, ni puntos ni ganancias son reales.
2. **El DNI es la llave de todo.** Cada socio se busca por DNI: pagos, puntos, estado de cuenta.
3. **El sistema no cobra solo: fideliza.** Los puntos por reseñas e historias convierten socios en promotores del gimnasio.
4. **Todo queda registrado.** Cada peso y cada punto tiene fecha, monto y autor. Fin de las discusiones de "yo pagué".
5. **Es escalable.** El mismo sistema sirve para 50 o 500 socios, y se le pueden sumar reserva de clases, canje de premios y notificaciones.

# 5. Costos reales (la pregunta del millón)

| Servicio | Costo | ¿Hace falta pagar? |
|---|---|---|
| Frontend (Cloudflare Pages o Vercel) | **Gratis** | No |
| MongoDB Atlas (base de datos) | **Gratis** (plan M0) | No, rinde por mucho tiempo |
| Cloudinary (fotos) | **Gratis** (25 créditos/mes) | No es obligatorio; solo si suben fotos |
| Backend (Render) | Gratis con límites (se "duerme") | Posible pero no ideal para demo comercial |
| Backend (DigitalOcean) | ~USD 6/mes (~$90.000 ARS) | **Es lo único que realmente conviene pagar** |

**Conclusión:** sí, tu razonamiento es correcto. Lo único inevitable es el servidor del backend. Con Render gratis se puede arrancar, pero para presentarle a clientes (y que no se duerma la API) DigitalOcean de ~USD 6/mes es el gasto razonable. Todo lo demás entra en planes gratuitos que para un gimnasio típico sobran.

# 6. Precio de venta (todo en pesos argentinos)

El sistema ya está desarrollado (base del demo), así que **no se cobra desde cero**:

- **Precio sugerido de instalación:** **$500.000 ARS** — argumento: sistema ya armado, se clona, se personaliza (nombre, colores, logo) y se entrega en días, no meses.
- **Precio "todo incluido premium":** $800.000 a $1.000.000 ARS si incluye personalización profunda, migración de datos, capacitación presencial al equipo y 3 meses de mantenimiento bonificados.
- **Objetivo final del negocio — mantenimiento mensual:** $60.000–$120.000 ARS/mes por gimnasio (servidor + soporte + pequeñas mejoras). Con 10 gimnasios son ingresos recurrentes pasivos de $600.000–$1.200.000/mes.

# 7. Cómo venderlo (guion y objeciones)

**El pitch de 30 segundos:**
"Te vendo no una página, sino que tus socios vean su rutina y sus puntos desde el celular, que tus clientes te promocionen en Google e Instagram a cambio de puntos, y que sepas cuánto facturaste hoy sin abrir un Excel. Y tu recepción lo carga en menos de un minuto por cliente."

**Objeción: "Es caro."**
"Un socio que se queda un mes más por los puntos ya te pagó el sistema. Además no es una página que se termina: incluye soporte y mejoras."

**Objeción: "Yo ya llevo todo en un cuaderno/Excel."**
"¿Tus socios ven su progreso desde el celular con tu Excel? ¿Te dejan reseñas de 5 estrellas a cambio de puntos con tu Excel? El sistema no reemplaza tu cuaderno, te da lo que el cuaderno nunca va a dar."

**Objeción: "No soy bueno con la tecnología."**
"Perfecto: por eso el diseño es de un botón. Y la persona que más lo usa es recepción, no vos."

**Tips para vender en Argentina:**
- Llevá el demo en el celular: el login con dos botones (socio/admin) impacta más que cualquier PDF.
- Mostrá el ranking de puntos: a los dueños les encanta la idea de que los socios compitan.
- Ofrecé el **demo subido a su subdominio de prueba** durante 1 semana: que lo usen con datos reales.
- Cerrá con el mantenimiento: presentalo como "seguro mensual" del sistema, no como un gasto.
- Buscá gimnasios medianos (50–200 socios): son los que sufren el Excel pero no pueden pagar un ERP caro.

# 8. Roadmap (qué sumar después para renovar el mantenimiento)

1. Canje de puntos por premios con stock.
2. Reserva de turnos de clases.
3. Avisos automáticos por WhatsApp (cuota vencida, puntos ganados).
4. Fotos de máquinas en la rutina (Cloudinary).
5. PWA (la plataforma se instala como app en el celular).
