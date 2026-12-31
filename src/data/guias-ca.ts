import type { Dato } from './guias'
import type { Guia } from './guias-textos'

export const guiasCa: Record<Dato, Guia> = {
  dni: {
    titulo: 'Què faig si s’ha filtrat el meu DNI, NIE o passaport',
    descripcion:
      'Com saber si algú ha demanat un préstec o ha obert un compte amb el teu DNI. Informe CIRBE, fitxers de morosos, Phishing Alert i què fer si ja ha passat.',
    entrada: [
      'Amb el teu nom i número de DNI, algú pot intentar demanar un préstec, contractar una línia o donar-se d’alta en un servei en lloc teu. Si també s’ha filtrat la foto del document, ho té més fàcil.',
      'El número no canvia quan renoves el DNI. Per això el més útil és vigilar si algú el fa servir.',
    ],
    ahora: [
      [
        'Desa l’avís de l’empresa',
        'Mira si parla només del número o també d’una còpia del document. Conserva el correu o la carta. Et servirà per demostrar d’on van sortir les dades.',
      ],
      [
        'Demana el teu informe CIRBE',
        'Mostra els préstecs i avals que bancs i financeres tenen a nom teu. És gratuït i el pots demanar al Banc d’Espanya [per internet](https://sedeelectronica.bde.es/sede/es/tramites/solicitud-informes-riesgos-cirbe-p58.html), amb certificat electrònic o Cl@ve avançada. També el pots demanar en persona o per correu. S’actualitza un cop al mes, així que repeteix la consulta al cap d’uns mesos.',
      ],
      [
        'Consulta els fitxers de morosos',
        'Un préstec ràpid pot no aparèixer a la CIRBE perquè no totes les empreses que presten diners hi declaren les operacions. Si algú en va demanar un en nom teu i no el va pagar, pot ser que t’hagin inscrit com a morós. Consultar-ho és gratuït a [ASNEF](https://www2.equifax.es/consumidores/eDerechos) i a [Badexcug](https://portaldelconsumidor.experian.es/portal-web-arco).',
      ],
      [
        'Activa Phishing Alert',
        'T’avisa si algú obre un compte de joc en línia amb les teves dades. És un [servei de l’Estat](https://www.ordenacionjuego.es/participantes-juego/juego-autorizado/alerta-suplantacion-identidad) per a majors d’edat amb DNI o NIE que viuen a Espanya, encara que no juguin. T’hi pots donar d’alta per internet amb certificat electrònic o amb un formulari en paper que pots lliurar a Correus. Només avisa, no bloqueja el compte.',
      ],
      [
        'No enviïs cap altra còpia del DNI',
        'Desconfia de qui te la demani per «comprovar si t’ha afectat». Si algun dia n’has d’enviar una, tapa el que no calgui i escriu-hi al damunt per a què és i la data.',
      ],
    ],
    usado: {
      titulo: 'Si ja han fet servir la teva identitat',
      pasos: [
        [
          'Denuncia-ho',
          'Ves a una comissaria o puesto de la Guàrdia Civil, de la Polícia Nacional, de l’Ertzaintza o dels Mossos d’Esquadra. La suplantació d’identitat no es pot denunciar per internet. Porta l’avís de la bretxa i tot el que demostri que no vas ser tu.',
        ],
        [
          'Escriu a l’empresa que et reclama el deute',
          'Envia-li la denúncia i demana que anul·li el contracte i esborri les teves dades. Si t’han inscrit en un fitxer de morosos, demana també que te’n treguin. L’AEPD [explica els passos](https://www.aepd.es/preguntas-frecuentes/7-solvencia-patrimonial/FAQ-0708-una-empresa-de-recobros-me-esta-reclamando-una-deuda-que-no-es-mia).',
        ],
        [
          'Reclama a l’AEPD',
          'Pots fer-ho si l’empresa o el fitxer no et fan cas. Abans els has d’haver escrit.',
        ],
      ],
    },
    innecesario: [
      'Renovar el DNI no canvia el número. Només cal renovar-lo si has perdut el document, te l’han robat o està a punt de caducar.',
      'No paguis a una empresa perquè consulti els fitxers de morosos per tu. És gratuït.',
    ],
    fuentes: [
      [
        'Banc d’Espanya · Informe de riscos de la CIRBE',
        'https://sedeelectronica.bde.es/sede/es/tramites/solicitud-informes-riesgos-cirbe-p58.html',
      ],
      [
        'Banc d’Espanya · Preguntes freqüents sobre la CIRBE (PDF)',
        'https://clientebancario.bde.es/f/webcb/RCL/ProductosServiciosBancarios/CIRBE/Preguntas_frecuentes_CIR.pdf',
      ],
      [
        'Ordenació del Joc · Phishing Alert',
        'https://www.ordenacionjuego.es/participantes-juego/juego-autorizado/alerta-suplantacion-identidad',
      ],
      [
        'AEPD · Em reclamen un deute que no és meu',
        'https://www.aepd.es/preguntas-frecuentes/7-solvencia-patrimonial/FAQ-0708-una-empresa-de-recobros-me-esta-reclamando-una-deuda-que-no-es-mia',
      ],
      ['Equifax · Consulta del fitxer ASNEF', 'https://www2.equifax.es/consumidores/eDerechos'],
    ],
  },
  iban: {
    titulo: 'Què faig si s’ha filtrat el meu IBAN',
    descripcion:
      'Què poden fer amb el teu número de compte, com retornar un rebut que no reconeixes i com demanar al banc que només accepti els de les empreses que triïs.',
    entrada: [
      'Amb l’IBAN ningú no pot entrar al teu compte ni fer una transferència. Es fa servir cada dia per cobrar una nòmina o pagar un rebut.',
      'Hi ha dos riscos. Que algú et carregui al compte rebuts que no són teus i que et truquin fent-se passar pel teu banc.',
    ],
    ahora: [
      [
        'Activa els avisos de càrrec',
        'El banc et pot enviar una notificació amb cada rebut. És la manera més ràpida d’assabentar-te’n.',
      ],
      [
        'Revisa els rebuts dels pròxims mesos',
        'Mira també els petits. Un càrrec de pocs euros amb un nom que no et sona pot ser una prova.',
      ],
      [
        'Retorna els que no reconeguis',
        'Se sol poder fer des de l’aplicació del banc. Si no vas autoritzar el rebut, tens [fins a 13 mesos](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16036), però demana-ho tan bon punt el vegis. Si el vas autoritzar, el pots retornar durant 8 setmanes sense donar explicacions.',
      ],
      [
        'Demana al banc que filtri els rebuts',
        'És un dret poc conegut. Pots ordenar-li que bloquegi els d’una empresa, que només accepti els de les empreses que li diguis o que hi posi un límit d’import. Ho recull l’[article 5 del reglament europeu](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32012R0260) de transferències i rebuts.',
      ],
      [
        'Penja si et truca «el teu banc»',
        'Que sàpiguen el teu nom i el teu compte no demostra res. Truca directament al número que apareix a la targeta o a l’aplicació. El banc mai no et demanarà una clau, un codi ni que moguis els diners a un «compte segur».',
      ],
    ],
    usado: {
      titulo: 'Si ja t’han cobrat alguna cosa',
      pasos: [
        [
          'Demana la devolució al banc',
          'T’ha de tornar els diners d’un càrrec que no vas autoritzar [com a màxim el dia hàbil següent](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16036), tret que sospiti que hi ha hagut frau i ho comuniqui al Banc d’Espanya.',
        ],
        [
          'Reclama si s’hi nega',
          'Escriu primer al seu servei d’atenció al client. Si no ho resol, [reclama al Banc d’Espanya](https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/consultasreclama/comorealizarrecl/).',
        ],
        [
          'Denuncia-ho',
          'Si no saps com es van fer els càrrecs, pots denunciar-ho per internet amb l’extracte del banc. A la [Policia Nacional](https://denuncias.policia.es/OVD/), si no signes la denúncia amb certificat o Cl@ve, tens 72 hores per signar-la a comissaria. A la [Guàrdia Civil](https://guardiacivil.sede.gob.es/procedimiento/portada?idProc=132687) entra amb certificat digital, DNI electrònic o Cl@ve; a l’[Ertzaintza](https://www.euskadi.eus/denuncia_policial/web01-tramite/es/) només amb certificat digital o DNI electrònic. Si no, ves a una comissaria o puesto. Guarda’n una còpia.',
        ],
      ],
    },
    innecesario: [
      'No cal canviar de compte. Planteja-t’ho només si continuen arribant rebuts que no són teus i el banc no els atura.',
    ],
    fuentes: [
      [
        'BOE · Llei de serveis de pagament (articles 43 a 49)',
        'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16036',
      ],
      [
        'EUR-Lex · Reglament (UE) 260/2012, article 5',
        'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32012R0260',
      ],
      [
        'Banc d’Espanya · Rebuts domiciliats',
        'https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/serviciospago/Adeudos_domiciliados.html',
      ],
    ],
  },
  tarjeta: {
    titulo: 'Què faig si s’ha filtrat la meva targeta bancària',
    descripcion:
      'Quan cal anul·lar la targeta, com vigilar els càrrecs i quin termini té el banc per tornar-te els diners d’una compra que no has fet.',
    entrada: [
      'Depèn de què s’hagi filtrat. Amb el número complet, la data de caducitat i el codi de seguretat, algú pot intentar comprar per internet.',
      'Amb les quatre darreres xifres no es pot pagar, però sí que es pot fer més creïble una trucada falsa del banc.',
    ],
    ahora: [
      [
        'Anul·la la targeta si s’ha filtrat el número complet',
        'Demana’n una altra des de l’aplicació del banc o per telèfon. Si ara no pots fer-ho, bloqueja-la. Gairebé totes les aplicacions permeten desactivar-la i tornar-la a activar.',
      ],
      [
        'Activa els avisos de cada compra',
        'Així veuràs de seguida si hi ha un pagament que no has fet.',
      ],
      [
        'Revisa els moviments',
        'Fixa’t també en els imports petits. De vegades es fan servir per comprovar si la targeta funciona abans de fer una compra gran.',
      ],
      [
        'No aprovis compres que no reconeguis',
        'Si l’aplicació del banc et demana confirmar un pagament que no has fet, rebutja’l i truca directament al banc. Ningú del banc et demanarà que aprovis una operació per anul·lar-la.',
      ],
      [
        'Canvia la targeta de les subscripcions',
        'Quan tinguis la nova, actualitza els serveis que pagues cada mes perquè no es tallin. Fes-ho entrant directament a cada web.',
      ],
    ],
    usado: {
      titulo: 'Si ja t’han fet un càrrec',
      pasos: [
        [
          'Avisa el banc com més aviat millor',
          'T’ha de tornar els diners d’una compra que no vas autoritzar [com a màxim el dia hàbil següent](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16036), tret que sospiti que hi ha hagut frau i ho comuniqui al Banc d’Espanya. El termini màxim per avisar és de 13 mesos.',
        ],
        [
          'Tingues clar què et toca pagar',
          'Si només han fet servir les dades de la targeta per internet i avises de seguida, no has d’assumir cap cost, tret que hi hagi hagut negligència greu per part teva.',
        ],
        [
          'Denuncia-ho',
          'Si no saps com es van fer els càrrecs, pots denunciar-ho per internet amb l’extracte del banc. A la [Policia Nacional](https://denuncias.policia.es/OVD/), si no signes la denúncia amb certificat o Cl@ve, tens 72 hores per signar-la a comissaria. A la [Guàrdia Civil](https://guardiacivil.sede.gob.es/procedimiento/portada?idProc=132687) entra amb certificat digital, DNI electrònic o Cl@ve; a l’[Ertzaintza](https://www.euskadi.eus/denuncia_policial/web01-tramite/es/) només amb certificat digital o DNI electrònic. El banc et pot demanar una còpia.',
        ],
        [
          'Reclama si el banc s’hi nega',
          'Escriu al seu servei d’atenció al client i, si no ho resol, [al Banc d’Espanya](https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/consultasreclama/comorealizarrecl/).',
        ],
      ],
    },
    innecesario: [
      'Si s’ha filtrat una targeta de punts o de client, no cal anul·lar res al banc.',
      'No cal canviar de compte. La targeta nova tindrà un altre número.',
    ],
    fuentes: [
      [
        'BOE · Llei de serveis de pagament (articles 43 a 46)',
        'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16036',
      ],
      [
        'Banc d’Espanya · Com reclamar',
        'https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/consultasreclama/comorealizarrecl/',
      ],
    ],
  },
  contrasena: {
    titulo: 'Què faig si s’ha filtrat la meva contrasenya',
    descripcion:
      'On cal canviar-la primer, per què no n’hi ha prou d’afegir un número i com protegir els altres comptes amb un gestor, doble factor i claus d’accés.',
    entrada: [
      'El risc no es limita a aquell web. Qui aconsegueix el teu correu i la teva contrasenya els prova en molts altres llocs, com el correu, les xarxes i les botigues.',
      'Que l’empresa digui que estava xifrada ajuda, però no resol el problema. Si era curta o habitual, es pot esbrinar.',
    ],
    ahora: [
      [
        'Canvia-la al web afectat',
        'Escriu directament l’adreça. No facis servir l’enllaç d’un missatge, encara que sembli l’avís de l’empresa.',
      ],
      [
        'Canvia-la allà on l’hagis repetida',
        'Comença pel correu electrònic. Qui hi entra pot demanar una contrasenya nova a gairebé tots els altres comptes.',
      ],
      [
        'Tria’n una de ben diferent',
        'No n’hi ha prou d’afegir un 0 al final, canviar una lletra o posar-hi l’any. Qui té l’anterior també prova aquestes variacions. Fes servir almenys 12 caràcters o diverses paraules soltes.',
      ],
      [
        'Fes servir un gestor de contrasenyes',
        'Crea i recorda una contrasenya diferent per a cada web i tu només n’has de memoritzar una. El mòbil o el navegador ja en porten un. Apple, Google, Microsoft i Firefox inclouen el seu. També hi ha aplicacions independents, com Bitwarden, KeePassXC, 1Password o Proton Pass. Qualsevol d’aquests gestors és millor que repetir la contrasenya.',
      ],
      [
        'Activa la verificació en dos passos',
        'Encara que algú tingui la teva contrasenya, li faltarà el segon pas. És millor fer-ho amb una aplicació o una clau física que amb un SMS, però un SMS ja és molt millor que res.',
      ],
      [
        'Prova les claus d’accés',
        'En anglès es diuen «passkeys». Hi entres amb l’empremta, la cara o el PIN del mòbil i [no hi ha cap contrasenya per robar](https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura). Cada vegada més webs les ofereixen a la configuració de seguretat.',
      ],
    ],
    usado: {
      titulo: 'Si ja han entrat en un compte',
      pasos: [
        [
          'Fes-los fora',
          'Canvia la contrasenya i tanca totes les sessions obertes. Aquesta opció sol ser a la configuració de seguretat.',
        ],
        [
          'Revisa què hi poden haver deixat',
          'Comprova el telèfon i el correu de recuperació. Al correu, mira també si hi ha reenviaments o filtres que no has creat.',
        ],
        ['Avisa els teus contactes', 'És habitual que escriguin en nom teu per demanar diners o codis.'],
        [
          'Si no hi pots entrar',
          'Fes servir el formulari de recuperació del servei i truca al [017](tel:017), la línia gratuïta de l’INCIBE.',
        ],
      ],
    },
    innecesario: [
      'No escriguis la contrasenya en un web que prometi dir-te si s’ha filtrat. Per saber en quines filtracions conegudes apareix el teu correu, fes servir [Have I Been Pwned](https://haveibeenpwned.com/), que és gratuït i està en anglès.',
    ],
    fuentes: [
      [
        'INCIBE · Claus d’accés',
        'https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura',
      ],
      [
        'INCIBE · Política de contrasenyes (PDF)',
        'https://www.incibe.es/sites/default/files/contenidos/politicas/documentos/2024/Contrase%C3%B1as_Pol%C3%ADtica%20de%20seguridad_2024.pdf',
      ],
    ],
  },
  contacto: {
    titulo: 'Què faig si s’ha filtrat el meu telèfon, correu o adreça',
    descripcion:
      'Com reconèixer les trucades, els SMS i els correus falsos després d’una filtració i què fer si et quedes sense cobertura o ja has donat les dades.',
    entrada: [
      'És el que es filtra més sovint i el que més es fa servir per enganyar. El missatge fals pot incloure el teu nom, l’adreça o la darrera comanda i semblar autèntic.',
    ],
    ahora: [
      [
        'Desconfia encara que l’encertin',
        'Que sàpiguen el teu nom, l’adreça o què vas comprar no demostra res. Ho poden haver tret de la filtració.',
      ],
      [
        'No premis l’enllaç',
        'Obre directament l’aplicació o escriu l’adreça del web. Si l’avís és cert, ho veuràs allà.',
      ],
      [
        'Penja i truca tu',
        'El número que apareix a la pantalla es pot falsificar. Busca el telèfon al web oficial, en un contracte o a la targeta. No donis mai un codi que t’arribi per SMS.',
      ],
      [
        'Si et quedes sense cobertura sense motiu, actua de pressa',
        'Algú pot haver aconseguit un duplicat de la teva SIM per rebre els teus SMS. Truca a l’operadora des d’un altre telèfon i després al banc.',
      ],
      [
        'Treu els SMS dels comptes importants',
        'Si el correu o el banc et permeten verificar l’accés amb una aplicació o una clau d’accés, fes-la servir en lloc de l’SMS.',
      ],
      [
        'No acceptis paquets que no esperes',
        'Sobretot si s’ha de pagar en rebre’ls. Desconfia també de les cartes amb un codi QR que et demanin un pagament o les claus.',
      ],
    ],
    usado: {
      titulo: 'Si ja has premut l’enllaç o has donat dades',
      pasos: [
        ['Dades del banc', 'Truca al banc, bloqueja la targeta i revisa els moviments.'],
        [
          'Una contrasenya',
          'Canvia-la ara mateix en aquell web i als altres on l’hagis repetida. Tens els passos a [la guia de contrasenyes](/guias/contrasena/).',
        ],
        [
          'Desa les proves',
          'Fes captures del missatge, del número i del web. Si has perdut diners, denuncia-ho a una comissaria o puesto de la Guàrdia Civil, de la Polícia Nacional, de l’Ertzaintza o dels Mossos d’Esquadra. Si t’han fet un càrrec sense que hagis pagat, també pots denunciar-ho per internet a la [Policia Nacional](https://denuncias.policia.es/OVD/), a la [Guàrdia Civil](https://guardiacivil.sede.gob.es/procedimiento/portada?idProc=132687) o a l’[Ertzaintza](https://www.euskadi.eus/denuncia_policial/web01-tramite/es/).',
        ],
        [
          'Demana ajuda',
          'El [017](tel:017) de l’INCIBE és gratuït. També atén per WhatsApp al 900 116 117.',
        ],
      ],
    },
    innecesario: [
      'No cal canviar de número ni de correu, tret que rebis tants missatges que ja no els puguis fer servir.',
      'La Llista Robinson redueix la publicitat, però no atura qui et vol estafar.',
    ],
    fuentes: [
      ['INCIBE · Línia d’ajuda 017', 'https://www.incibe.es/linea-de-ayuda-en-ciberseguridad'],
      [
        'INCIBE · Duplicat de la targeta SIM',
        'https://www.incibe.es/ciudadania/blog/por-que-un-ciberdelincuente-le-interesa-duplicar-tu-tarjeta-sim',
      ],
    ],
  },
  salud: {
    titulo: 'Què faig si s’han filtrat les meves dades de salut',
    descripcion:
      'Què preguntar al centre o a l’asseguradora, què fer si t’amenacen de publicar el teu historial i com reclamar si la filtració t’ha causat un dany.',
    entrada: [
      'Un diagnòstic no es pot canviar com una contrasenya. Algú el pot fer servir per fer-te xantatge, oferir-te un tractament fals o fer-se passar pel teu centre mèdic.',
      'La llei protegeix aquestes dades més que d’altres. Si la bretxa suposa un risc alt per a tu, l’entitat t’ha d’avisar.',
    ],
    ahora: [
      [
        'Pregunta què s’ha filtrat exactament',
        'Una cita no és el mateix que un informe o una imatge. Pots fer servir el text de [Pregunta a l’empresa](/guias/#preguntar) i demanar que et diguin quins documents teus estan afectats.',
      ],
      [
        'No paguis si t’amenacen',
        'Pagar no garanteix que esborrin res. Desa el missatge, no responguis i denuncia-ho a una comissaria o puesto de la Guàrdia Civil, de la Polícia Nacional, de l’Ertzaintza o dels Mossos d’Esquadra. Les amenaces no es poden denunciar per internet.',
      ],
      [
        'Comprova les cites, els cobraments i els resultats',
        'Si reps una trucada o un missatge que no esperaves, penja i truca directament al centre pel telèfon habitual.',
      ],
      [
        'No busquis els fitxers filtrats',
        'Poden contenir virus i dades d’altres persones. Si necessites saber si hi apareixes, pregunta-ho a l’entitat.',
      ],
    ],
    usado: {
      titulo: 'Si les teves dades estan publicades o t’han perjudicat',
      pasos: [
        [
          'Demana que les retirin',
          'Desa l’adreça i una captura. Escriu al web i al cercador perquè les esborrin. Si no et fan cas, [reclama a l’AEPD](https://sedeaepd.gob.es/).',
        ],
        [
          'Pots demanar una indemnització',
          'L’[article 82 del RGPD](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679) t’hi dona dret si la filtració t’ha causat un dany. L’AEPD pot multar, però no t’indemnitza. Cal demanar la indemnització a l’entitat o als tribunals.',
        ],
      ],
    },
    innecesario: [
      'No has de canviar de metge ni d’assegurança per la filtració. Tens els mateixos drets tant si et quedes com si te’n vas.',
    ],
    fuentes: [
      [
        'EUR-Lex · Reglament general de protecció de dades (articles 9, 34 i 82)',
        'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679',
      ],
      ['AEPD · Seu electrònica', 'https://sedeaepd.gob.es/'],
    ],
  },
}
