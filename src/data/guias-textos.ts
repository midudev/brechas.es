import type { Dato } from './guias'

/** Título y texto. El texto admite enlaces como [texto](url). */
type Paso = [titulo: string, texto: string]

export interface Guia {
  titulo: string
  descripcion: string
  entrada: string[]
  ahora: Paso[]
  /** Qué hacer si alguien ya ha usado los datos. */
  usado: { titulo: string; pasos: Paso[] }
  /** Lo que no hace falta o no sirve. */
  innecesario: string[]
  fuentes: [string, string][]
}

/** Última vez que se contrastaron las guías con sus fuentes. */
export const revisionGuias = '2026-12-21'

const ley = 'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16036'
const reclamarBanco =
  'https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/consultasreclama/comorealizarrecl/'
const denunciar = 'https://denuncias.policia.es/OVD/'
const denunciarGuardiaCivil = 'https://guardiacivil.sede.gob.es/procedimiento/portada?idProc=132687'
const denunciarErtzaintza = 'https://www.euskadi.eus/denuncia_policial/web01-tramite/es/'

export const guias: Record<Dato, Guia> = {
  dni: {
    titulo: 'Qué hago si se ha filtrado mi DNI, NIE o pasaporte',
    descripcion:
      'Cómo saber si alguien ha pedido un préstamo o abierto una cuenta con tu DNI: informe CIRBE, ficheros de morosos, Phishing Alert y pasos para reclamar.',
    entrada: [
      'Con tu nombre y tu número de DNI, alguien puede intentar pedir un préstamo, contratar una línea o darse de alta en un servicio en tu lugar. Si también se ha filtrado la foto del documento, lo tiene más fácil.',
      'El número no cambia al renovar el DNI. Por eso lo más útil es vigilar si alguien lo usa.',
    ],
    ahora: [
      [
        'Guarda el aviso de la empresa',
        'Mira si habla solo del número o también de una copia del documento. Conserva el correo o la carta: te servirá para demostrar de dónde salieron tus datos.',
      ],
      [
        'Pide tu informe CIRBE',
        'Muestra los préstamos y avales que bancos y financieras tienen a tu nombre. Es gratis y lo da el Banco de España [por internet](https://sedeelectronica.bde.es/sede/es/tramites/solicitud-informes-riesgos-cirbe-p58.html), con certificado electrónico o Cl@ve avanzada. También puedes pedirlo en persona o por correo. Se actualiza una vez al mes, así que repite la consulta pasados unos meses.',
      ],
      [
        'Pregunta en los ficheros de morosos',
        'Un préstamo rápido puede no salir en la CIRBE, porque no todas las empresas que prestan dinero declaran allí. Si alguien lo pidió por ti y no lo pagó, es posible que te hayan apuntado como moroso. Consultarlo es gratis en [ASNEF](https://www2.equifax.es/consumidores/eDerechos) y en [Badexcug](https://portaldelconsumidor.experian.es/portal-web-arco).',
      ],
      [
        'Activa Phishing Alert',
        'Te avisa si alguien abre una cuenta de juego en línea con tus datos. Es un [servicio del Estado](https://www.ordenacionjuego.es/participantes-juego/juego-autorizado/alerta-suplantacion-identidad) para mayores de edad con DNI o NIE que viven en España, aunque no jueguen. El alta se hace por internet con certificado electrónico o con un formulario en papel que puedes entregar en Correos. Solo avisa: no bloquea la cuenta.',
      ],
      [
        'No envíes otra copia de tu DNI',
        'Desconfía de quien te la pida para «comprobar si estás afectado». Si algún día tienes que mandar una, tapa lo que no haga falta y escribe encima para qué es y la fecha.',
      ],
    ],
    usado: {
      titulo: 'Si ya han usado tu identidad',
      pasos: [
        [
          'Denuncia',
          'Ve a una comisaría o puesto de la Guardia Civil, de la Policía Nacional, de la Ertzaintza o de los Mossos d’Esquadra: la suplantación de identidad no se puede denunciar por internet. Lleva el aviso de la brecha y todo lo que demuestre que no fuiste tú.',
        ],
        [
          'Escribe a la empresa que te reclama',
          'Envíale la denuncia y pide que anule el contrato y borre tus datos. Si te han apuntado en un fichero de morosos, pide también que te quiten. La AEPD [explica los pasos](https://www.aepd.es/preguntas-frecuentes/7-solvencia-patrimonial/FAQ-0708-una-empresa-de-recobros-me-esta-reclamando-una-deuda-que-no-es-mia).',
        ],
        [
          'Reclama ante la AEPD',
          'Puedes hacerlo si la empresa o el fichero no te hacen caso. Antes tienes que haberles escrito.',
        ],
      ],
    },
    innecesario: [
      'Renovar el DNI no cambia el número. Solo hace falta si has perdido el documento, te lo han robado o va a caducar.',
      'No pagues a una empresa para que consulte los ficheros de morosos por ti: es gratis.',
    ],
    fuentes: [
      [
        'Banco de España · Informe de riesgos de la CIRBE',
        'https://sedeelectronica.bde.es/sede/es/tramites/solicitud-informes-riesgos-cirbe-p58.html',
      ],
      [
        'Banco de España · Preguntas frecuentes sobre la CIRBE (PDF)',
        'https://clientebancario.bde.es/f/webcb/RCL/ProductosServiciosBancarios/CIRBE/Preguntas_frecuentes_CIR.pdf',
      ],
      [
        'Ordenación del Juego · Phishing Alert',
        'https://www.ordenacionjuego.es/participantes-juego/juego-autorizado/alerta-suplantacion-identidad',
      ],
      [
        'AEPD · Me reclaman una deuda que no es mía',
        'https://www.aepd.es/preguntas-frecuentes/7-solvencia-patrimonial/FAQ-0708-una-empresa-de-recobros-me-esta-reclamando-una-deuda-que-no-es-mia',
      ],
      ['Equifax · Consulta del fichero ASNEF', 'https://www2.equifax.es/consumidores/eDerechos'],
    ],
  },
  iban: {
    titulo: 'Qué hago si se ha filtrado mi IBAN',
    descripcion:
      'Qué pueden hacer con tu número de cuenta, cómo devolver un recibo que no reconoces y cómo pedir a tu banco que solo acepte los de las empresas que elijas.',
    entrada: [
      'Con el IBAN nadie puede entrar en tu cuenta ni hacer una transferencia. Se usa a diario para cobrar una nómina o pagar un recibo.',
      'Hay dos riesgos: que alguien cargue en ella recibos que no son tuyos y que te llamen haciéndose pasar por tu banco.',
    ],
    ahora: [
      [
        'Activa los avisos de cargo',
        'Tu banco puede enviarte una notificación con cada recibo. Es la forma más rápida de enterarte.',
      ],
      [
        'Revisa los recibos de los próximos meses',
        'Mira también los pequeños. Un cargo de pocos euros con un nombre que no te suena puede ser una prueba.',
      ],
      [
        'Devuelve los que no reconozcas',
        `Suele hacerse desde la aplicación del banco. Si no autorizaste el recibo, tienes [hasta 13 meses](${ley}), pero pídelo en cuanto lo veas. Si lo autorizaste, puedes devolverlo durante 8 semanas sin dar explicaciones.`,
      ],
      [
        'Pide a tu banco que filtre los recibos',
        'Es un derecho poco conocido. Puedes ordenarle que bloquee los de una empresa, que solo acepte los de las que tú digas o que ponga un límite de importe. Está en el [artículo 5 del reglamento europeo](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32012R0260) de transferencias y recibos.',
      ],
      [
        'Cuelga si te llama «tu banco»',
        'Que sepan tu nombre y tu cuenta no prueba nada. Llama tú al número que aparece en tu tarjeta o en la aplicación. Tu banco nunca te pedirá una clave, un código ni que muevas el dinero a una «cuenta segura».',
      ],
    ],
    usado: {
      titulo: 'Si ya te han cobrado algo',
      pasos: [
        [
          'Pide la devolución al banco',
          `Debe devolverte el dinero de un cargo que no autorizaste [a más tardar el siguiente día hábil](${ley}), salvo que sospeche de un fraude y lo comunique al Banco de España.`,
        ],
        [
          'Reclama si se niega',
          `Escribe primero a su servicio de atención al cliente. Si no lo resuelve, [reclama ante el Banco de España](${reclamarBanco}).`,
        ],
        [
          'Denuncia',
          `Si no sabes cómo se hicieron los cargos, puedes hacerlo por internet con el extracto del banco. En la [Policía Nacional](${denunciar}), si no la firmas con certificado o Cl@ve, tienes 72 horas para firmarla en comisaría. En la [Guardia Civil](${denunciarGuardiaCivil}) entra con certificado digital, DNI electrónico o Cl@ve; en la [Ertzaintza](${denunciarErtzaintza}) solo con certificado digital o DNI electrónico. Si no, ve a una comisaría o puesto. Guarda una copia.`,
        ],
      ],
    },
    innecesario: [
      'No hace falta cambiar de cuenta. Plantéatelo solo si siguen llegando recibos que no son tuyos y el banco no los frena.',
    ],
    fuentes: [
      ['BOE · Ley de servicios de pago (artículos 43 a 49)', ley],
      [
        'EUR-Lex · Reglamento (UE) 260/2012, artículo 5',
        'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32012R0260',
      ],
      [
        'Banco de España · Recibos domiciliados',
        'https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/serviciospago/Adeudos_domiciliados.html',
      ],
    ],
  },
  tarjeta: {
    titulo: 'Qué hago si se ha filtrado mi tarjeta bancaria',
    descripcion:
      'Cuándo hay que anular la tarjeta, cómo vigilar los cargos y qué plazo tiene el banco para devolverte una compra que no has hecho.',
    entrada: [
      'Depende de lo que haya salido. Con el número completo, la caducidad y el código de seguridad, alguien puede intentar comprar por internet.',
      'Con los cuatro últimos números no se puede pagar, pero sí hacer más creíble una llamada falsa de tu banco.',
    ],
    ahora: [
      [
        'Anula la tarjeta si ha salido el número completo',
        'Pide otra desde la aplicación del banco o por teléfono. Si no puedes hacerlo ahora, bloquéala: casi todas las aplicaciones dejan apagarla y encenderla.',
      ],
      ['Activa los avisos de cada compra', 'Así verás al momento un pago que no has hecho.'],
      [
        'Revisa los movimientos',
        'Fíjate también en los importes pequeños: a veces se usan para comprobar si la tarjeta funciona antes de hacer una compra grande.',
      ],
      [
        'No apruebes compras que no reconozcas',
        'Si la aplicación del banco te pide confirmar un pago que no has hecho, recházalo y llama tú al banco. Nadie del banco te pedirá que apruebes una operación para anularla.',
      ],
      [
        'Cambia la tarjeta en tus suscripciones',
        'Con la nueva, actualiza los servicios que pagas cada mes para que no se corten. Hazlo entrando tú en cada web.',
      ],
    ],
    usado: {
      titulo: 'Si ya te han hecho un cargo',
      pasos: [
        [
          'Avisa al banco cuanto antes',
          `Debe devolverte el dinero de una compra que no autorizaste [a más tardar el siguiente día hábil](${ley}), salvo que sospeche de un fraude y lo comunique al Banco de España. El plazo máximo para avisar es de 13 meses.`,
        ],
        [
          'Conoce lo que te toca pagar',
          'Si solo han usado los datos de la tarjeta por internet y avisas enseguida, no tienes que asumir nada, salvo que haya habido una negligencia grave por tu parte.',
        ],
        [
          'Denuncia',
          `Si no sabes cómo se hicieron los cargos, puedes hacerlo por internet con el extracto del banco. En la [Policía Nacional](${denunciar}), si no la firmas con certificado o Cl@ve, tienes 72 horas para firmarla en comisaría. En la [Guardia Civil](${denunciarGuardiaCivil}) o en la [Ertzaintza](${denunciarErtzaintza}) hay que entrar con certificado digital o DNI electrónico. El banco puede pedirte una copia.`,
        ],
        [
          'Reclama si el banco se niega',
          `Escribe a su servicio de atención al cliente y, si no lo resuelve, [al Banco de España](${reclamarBanco}).`,
        ],
      ],
    },
    innecesario: [
      'Si lo que ha salido es una tarjeta de puntos o de cliente, no hay que anular nada en el banco.',
      'No hace falta cambiar de cuenta: la tarjeta nueva llevará otro número.',
    ],
    fuentes: [
      ['BOE · Ley de servicios de pago (artículos 43 a 46)', ley],
      ['Banco de España · Cómo reclamar', reclamarBanco],
    ],
  },
  contrasena: {
    titulo: 'Qué hago si se ha filtrado mi contraseña',
    descripcion:
      'Dónde hay que cambiarla primero, por qué no basta con añadir un número y cómo proteger tus otras cuentas con un gestor, doble factor y claves de acceso.',
    entrada: [
      'El riesgo no está solo en esa web. Quien consigue tu correo y tu contraseña los prueba en muchas otras: el correo, las redes, las tiendas.',
      'Que la empresa diga que estaba cifrada ayuda, pero no lo resuelve. Si era corta o común, se puede averiguar.',
    ],
    ahora: [
      [
        'Cámbiala en la web afectada',
        'Escribe tú la dirección. No uses el enlace de un mensaje, aunque parezca el aviso de la empresa.',
      ],
      [
        'Cámbiala donde la repitieras',
        'Empieza por tu correo electrónico. Quien entra en él puede pedir una contraseña nueva en casi todas las demás cuentas.',
      ],
      [
        'Que la nueva sea distinta de verdad',
        'Añadir un 0 al final, cambiar una letra o poner el año no basta: quien tiene la anterior también prueba esas variaciones. Usa al menos 12 caracteres, o varias palabras sueltas.',
      ],
      [
        'Usa un gestor de contraseñas',
        'Crea y recuerda una distinta para cada web, y tú solo memorizas una. Tu móvil o tu navegador ya llevan uno: Apple, Google, Microsoft y Firefox incluyen el suyo. También hay aplicaciones aparte, como Bitwarden, KeePassXC, 1Password o Proton Pass. Cualquiera de ellos es mejor que repetir contraseña.',
      ],
      [
        'Activa la verificación en dos pasos',
        'Aunque alguien tenga tu contraseña, le faltará el segundo paso. Mejor con una aplicación o una llave física que con un SMS, pero con un SMS ya es mucho mejor que sin nada.',
      ],
      [
        'Prueba las claves de acceso',
        'En inglés se llaman «passkeys». Entras con la huella, la cara o el PIN del móvil y [no hay contraseña que robar](https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura). Cada vez más webs las ofrecen en los ajustes de seguridad.',
      ],
    ],
    usado: {
      titulo: 'Si ya han entrado en una cuenta',
      pasos: [
        [
          'Échalos',
          'Cambia la contraseña y cierra todas las sesiones abiertas. Suele estar en los ajustes de seguridad.',
        ],
        [
          'Revisa lo que hayan podido dejar',
          'Comprueba el teléfono y el correo de recuperación. En el correo, mira también si hay reenvíos o filtros que no has creado.',
        ],
        ['Avisa a tus contactos', 'Es habitual que escriban en tu nombre para pedir dinero o códigos.'],
        [
          'Si no puedes entrar',
          'Usa el formulario de recuperación del servicio y llama al [017](tel:017), la línea gratuita de INCIBE.',
        ],
      ],
    },
    innecesario: [
      'No escribas tu contraseña en una web que prometa decirte si se ha filtrado. Para saber en qué filtraciones conocidas aparece tu correo, usa [Have I Been Pwned](https://haveibeenpwned.com/), que es gratis y está en inglés.',
    ],
    fuentes: [
      [
        'INCIBE · Claves de acceso',
        'https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura',
      ],
      [
        'INCIBE · Política de contraseñas (PDF)',
        'https://www.incibe.es/sites/default/files/contenidos/politicas/documentos/2024/Contrase%C3%B1as_Pol%C3%ADtica%20de%20seguridad_2024.pdf',
      ],
    ],
  },
  contacto: {
    titulo: 'Qué hago si se ha filtrado mi teléfono, correo o dirección',
    descripcion:
      'Cómo reconocer las llamadas, los SMS y los correos falsos que llegan tras una filtración, y qué hacer si te quedas sin cobertura o ya has dado tus datos.',
    entrada: [
      'Es lo que más se filtra y lo que más se usa para engañar. El mensaje falso puede llevar tu nombre, tu dirección o tu último pedido y parecer auténtico.',
    ],
    ahora: [
      [
        'Desconfía aunque acierten',
        'Que sepan tu nombre, tu dirección o lo que compraste no prueba nada: pueden haberlo sacado de la filtración.',
      ],
      [
        'No pulses el enlace',
        'Abre tú la aplicación o escribe tú la dirección de la web. Si el aviso es cierto, lo verás allí.',
      ],
      [
        'Cuelga y llama tú',
        'El número que aparece en la pantalla se puede falsificar. Busca el teléfono en la web oficial, en un contrato o en tu tarjeta. No des nunca un código que te llegue por SMS.',
      ],
      [
        'Si te quedas sin cobertura sin motivo, actúa rápido',
        'Alguien puede haber conseguido un duplicado de tu SIM para recibir tus SMS. Llama a tu operadora desde otro teléfono y después a tu banco.',
      ],
      [
        'Quita los SMS de tus cuentas importantes',
        'Si el correo o el banco te dejan verificar el acceso con una aplicación o una clave de acceso, úsala en lugar del SMS.',
      ],
      [
        'No aceptes paquetes que no esperas',
        'Sobre todo si hay que pagar al recibirlos. Desconfía también de las cartas con un código QR que piden un pago o tus claves.',
      ],
    ],
    usado: {
      titulo: 'Si ya has pulsado o has dado datos',
      pasos: [
        ['Datos del banco', 'Llama a tu banco, bloquea la tarjeta y revisa los movimientos.'],
        [
          'Una contraseña',
          'Cámbiala ahora mismo en esa web y en las que la repitieras. Tienes los pasos en [la guía de contraseñas](/guias/contrasena/).',
        ],
        [
          'Guarda las pruebas',
          `Haz capturas del mensaje, del número y de la web. Si has perdido dinero, denuncia en una comisaría o puesto de la Guardia Civil, de la Policía Nacional, de la Ertzaintza o de los Mossos d’Esquadra. Si te cobraron sin que tú pagaras, también puedes hacerlo por internet en la [Policía Nacional](${denunciar}), en la [Guardia Civil](${denunciarGuardiaCivil}) o en la [Ertzaintza](${denunciarErtzaintza}).`,
        ],
        [
          'Pide ayuda',
          'El [017](tel:017) de INCIBE es gratuito. También atiende por WhatsApp, en el 900 116 117.',
        ],
      ],
    },
    innecesario: [
      'No hace falta cambiar de número ni de correo, salvo que recibas tantos mensajes que ya no puedas usarlos.',
      'La Lista Robinson reduce la publicidad, pero no frena a quien te quiere estafar.',
    ],
    fuentes: [
      ['INCIBE · Línea de ayuda 017', 'https://www.incibe.es/linea-de-ayuda-en-ciberseguridad'],
      [
        'INCIBE · Duplicado de la tarjeta SIM',
        'https://www.incibe.es/ciudadania/blog/por-que-un-ciberdelincuente-le-interesa-duplicar-tu-tarjeta-sim',
      ],
    ],
  },
  salud: {
    titulo: 'Qué hago si se han filtrado mis datos de salud',
    descripcion:
      'Qué preguntar al centro o a la aseguradora, qué hacer si te amenazan con publicar tu historial y cómo reclamar si la filtración te ha causado un daño.',
    entrada: [
      'Un diagnóstico no se puede cambiar como una contraseña. Alguien puede usarlo para chantajearte, para ofrecerte un tratamiento falso o para hacerse pasar por tu centro médico.',
      'La ley protege estos datos más que otros. Si la brecha supone un alto riesgo para ti, la entidad tiene que avisarte.',
    ],
    ahora: [
      [
        'Pregunta qué ha salido exactamente',
        'No es lo mismo una cita que un informe o una imagen. Puedes usar el texto de [Pregunta a la empresa](/guias/#preguntar) y pedir que te digan qué documentos tuyos están afectados.',
      ],
      [
        'No pagues si te amenazan',
        'Pagar no garantiza que borren nada. Guarda el mensaje, no contestes y denuncia en una comisaría o puesto de la Guardia Civil, de la Policía Nacional, de la Ertzaintza o de los Mossos d’Esquadra: las amenazas no se pueden denunciar por internet.',
      ],
      [
        'Comprueba las citas, los cobros y los resultados',
        'Si recibes una llamada o un mensaje que no esperabas, cuelga y llama tú al centro por su teléfono habitual.',
      ],
      [
        'No busques los archivos filtrados',
        'Pueden llevar virus y contienen datos de otras personas. Si necesitas saber si estás, pregunta a la entidad.',
      ],
    ],
    usado: {
      titulo: 'Si tus datos están publicados o te han perjudicado',
      pasos: [
        [
          'Pide que los retiren',
          'Guarda la dirección y una captura. Escribe a la web y al buscador para que los borren. Si no te hacen caso, [reclama ante la AEPD](https://sedeaepd.gob.es/).',
        ],
        [
          'Puedes pedir una indemnización',
          'El [artículo 82 del RGPD](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679) te da derecho a ella si la filtración te ha causado un daño. La AEPD puede multar, pero no te indemniza: hay que pedirla a la entidad o en los tribunales.',
        ],
      ],
    },
    innecesario: [
      'No tienes que cambiar de médico ni de seguro por la filtración. Tus derechos son los mismos si te quedas o si te vas.',
    ],
    fuentes: [
      [
        'EUR-Lex · Reglamento General de Protección de Datos (artículos 9, 34 y 82)',
        'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679',
      ],
      ['AEPD · Sede electrónica', 'https://sedeaepd.gob.es/'],
    ],
  },
}
