import {
  ArenaQuestion,
  CampaignChallenge,
  WorldId,
  WorldTheme,
} from '../types/game';

import world1Img from '../assets/images/world1_mario_arcade_1796766577747.jpg';
import world2Img from '../assets/images/world2_kong_arcade_1796766578740.jpg';
import world3Img from '../assets/images/world3_pacman_arcade_1796766577538.jpg';
import world4Img from '../assets/images/world4_invaders_arcade_1796766578748.jpg';

export const WORLD_THEMES: Record<WorldId, WorldTheme> = {
  1: {
    id: 1,
    title: 'Mundo 1: Reino Glitch & Archivo HOSTS',
    subtitle: 'Resolución plana vs. jerárquica y orden de consulta en Windows 11',
    arcadeStyle: 'Super Mario Bros',
    marqueeTag: 'WORLD 1-1 · SUPER MARIO BROS',
    gameFlavor: 'Tuberías de paquetes UDP/53 y monedas del árbol invertido DNS',
    imagePath: world1Img,
    company: 'Empresa Glitch',
    subnet: '192.168.1.0/24 (glitch.local)',
    bgHex: '#0F172A',
    surfaceHex: '#1E293B',
    borderHex: '#38BDF8',
    primaryAccent: '#38BDF8',
    secondaryAccent: '#EF4444',
    highlightAccent: '#FACC15',
    badgeTitle: 'Fontanero del Resolutor',
  },
  2: {
    id: 2,
    title: 'Mundo 2: Torres de Zonas & Registros RR',
    subtitle: 'Zonas directa/inversa, SOA, NS, A, CNAME, PTR y MX en dnsmgmt.msc',
    arcadeStyle: 'Donkey Kong',
    marqueeTag: 'STAGE 25M · DONKEY KONG',
    gameFlavor: 'Vigas de acero y barriles de registros SOA, NS, A, CNAME, PTR y MX',
    imagePath: world2Img,
    company: 'Glitch & Pixel Core',
    subnet: '1.168.192.in-addr.arpa / 10.30.172.in-addr.arpa',
    bgHex: '#18181B',
    surfaceHex: '#27272A',
    borderHex: '#F59E0B',
    primaryAccent: '#DC2626',
    secondaryAccent: '#F59E0B',
    highlightAccent: '#22D3EE',
    badgeTitle: 'Maestro de Zonas RR',
  },
  3: {
    id: 3,
    title: 'Mundo 3: Laberinto IIS & Caché CMD',
    subtitle: 'Encabezados de Host en inetmgr.exe, TTL, NXDOMAIN y diagnóstico',
    arcadeStyle: 'Pac-Man',
    marqueeTag: 'NEON MAZE · PAC-MAN',
    gameFlavor: 'Laberinto HTTP :80 TCP, fantasmas NXDOMAIN y purga de caché TTL',
    imagePath: world3Img,
    company: 'Empresa Pixel',
    subnet: '172.30.10.0/24 (pixel.local)',
    bgHex: '#090D16',
    surfaceHex: '#111827',
    borderHex: '#3B82F6',
    primaryAccent: '#3B82F6',
    secondaryAccent: '#FDE047',
    highlightAccent: '#F472B6',
    badgeTitle: 'Cazador de Encabezados',
  },
  4: {
    id: 4,
    title: 'Mundo 4: Fortaleza Failover & Seguridad',
    subtitle: 'AXFR TCP/53, Secundario, Reenviadores y DDNS Kerberos',
    arcadeStyle: 'Space Invaders',
    marqueeTag: 'WAVE 4 · SPACE INVADERS',
    gameFlavor: 'Escudos láser de alta disponibilidad, AXFR y defensa contra DNS Spoofing',
    imagePath: world4Img,
    company: 'Pixel Alta Disponibilidad',
    subnet: '172.30.10.10 <-> 172.30.10.20',
    bgHex: '#1E1B4B',
    surfaceHex: '#312E81',
    borderHex: '#4ADE80',
    primaryAccent: '#4ADE80',
    secondaryAccent: '#A855F7',
    highlightAccent: '#EC4899',
    badgeTitle: 'Comandante Failover',
  },
};

export const CAMPAIGN_CHALLENGES: CampaignChallenge[] = [
  // ================= MUNDO 1 (4 retos) =================
  {
    id: 'w1_c1',
    worldId: 1,
    type: 'tactical',
    title: 'Misión 1.1: El cuello de botella en Glitch',
    scenario:
      'En la empresa Glitch (red 192.168.1.0/24), el técnico intenta guardar una entrada nueva para intranet.glitch.local en C:\\Windows\\System32\\drivers\\etc\\hosts, pero Windows le niega el permiso de escritura.',
    diagramMode: 'glitch_hosts',
    terminalLines: [
      'C:\\> notepad C:\\Windows\\System32\\drivers\\etc\\hosts',
      '[ERROR] Acceso denegado al guardar el archivo.',
      '# Red actual: 192.168.1.0/24 - 45 equipos sin servidor DNS',
    ],
    question:
      '¿Qué procedimiento es obligatorio para editar ese archivo y por qué este sistema plano no escala al crecer la empresa?',
    options: [
      'Ejecutar el Bloc de notas como Administrador; no escala porque requiere copiar manualmente el archivo hosts en cada uno de los equipos.',
      'Cambiar la extensión a hosts.txt en el Escritorio; no escala porque solo soporta direcciones IPv6.',
      'Reiniciar Windows en Modo Seguro; no escala porque el archivo hosts caduca cada 60 segundos por su TTL.',
      'Ejecutar ipconfig /flushdns antes de editar; no escala porque bloquea el puerto TCP/80 de IIS.',
    ],
    correctIndex: 0,
    hint: 'La carpeta System32 está protegida por UAC de Windows y el archivo hosts solo existe en el disco local de cada equipo.',
    explanation:
      'Correcto: la ruta C:\\Windows\\System32\\drivers\\etc\\hosts exige permisos elevados (Bloc de notas como Administrador). La resolución plana no escala porque cualquier cambio de IP obliga a actualizar uno a uno todos los hosts de la red.',
  },
  {
    id: 'w1_c2',
    worldId: 1,
    type: 'concept_builder',
    title: 'Misión 1.2: Constructor del Árbol Invertido DNS',
    scenario:
      'Para sustituir el archivo hosts plano en glitch.local, diseñamos un espacio de nombres jerárquico. Completa la definición técnica pulsando los conceptos clave.',
    diagramMode: 'dns_tree_order',
    terminalLines: [
      'FQDN objetivo: srv-web.glitch.local.',
      'Estructura jerárquica: [Nodo Raíz] -> [TLD] -> [SLD] -> [Host]',
    ],
    instruction:
      'Rellena los 4 huecos de la definición usando el Banco de Conceptos Clave:',
    segments: [
      { text: 'El sistema DNS organiza los nombres en un ' },
      { blankId: 'b1' },
      { text: ' encabezado por el ' },
      { blankId: 'b2' },
      { text: ' representado por un punto (.). Debajo cuelgan el dominio de nivel superior (' },
      { blankId: 'b3' },
      { text: '), el dominio de segundo nivel (SLD) y el nombre completo inequívoco llamado ' },
      { blankId: 'b4' },
      { text: '.' },
    ],
    answers: {
      b1: 'árbol invertido',
      b2: 'nodo raíz',
      b3: 'TLD',
      b4: 'FQDN',
    },
    wordBank: [
      'árbol invertido',
      'nodo raíz',
      'TLD',
      'FQDN',
      'archivo hosts',
      'AXFR',
      'NXDOMAIN',
    ],
    hint: 'El DNS parte desde arriba hacia abajo como un árbol al revés; el nombre completo terminado en punto identifica de forma única a un equipo.',
    explanation:
      '¡Exacto! El espacio de nombres DNS es un árbol invertido desde el nodo raíz (.), seguido del TLD (ej. .local o .es), el SLD (glitch) hasta formar el FQDN completo (ej. srv-web.glitch.local.).',
  },
  {
    id: 'w1_c3',
    worldId: 1,
    type: 'concept_builder',
    title: 'Misión 1.3: Orden estricto de resolución en Windows 11',
    scenario:
      'Un alumno escribe "ping srv1.glitch.local" en CLI-WIN11, pero la IP devuelta sigue siendo la antigua aunque ya la cambió en el servidor DNS.',
    diagramMode: 'dns_tree_order',
    terminalLines: [
      'C:\\> ping srv1.glitch.local',
      'Haciendo ping a srv1.glitch.local [192.168.1.99] (IP antigua!)',
      'Nota: En el servidor DNS ya apunta a 192.168.1.50.',
    ],
    instruction:
      'Ordena la secuencia exacta que sigue el resolutor cliente de Windows 11 antes de salir a la red:',
    segments: [
      { text: 'Paso 1: Consulta primero el ' },
      { blankId: 'b1' },
      { text: '. Paso 2: Si no está, busca en la ' },
      { blankId: 'b2' },
      { text: '. Paso 3: Si tampoco aparece, lanza una consulta recursiva al Servidor DNS usando el puerto ' },
      { blankId: 'b3' },
      { text: '.' },
    ],
    answers: {
      b1: 'archivo HOSTS',
      b2: 'caché DNS local',
      b3: 'UDP/53',
    },
    wordBank: [
      'archivo HOSTS',
      'caché DNS local',
      'UDP/53',
      'TCP/80',
      'zona inversa',
      'registro MX',
    ],
    hint: 'Windows siempre comprueba lo que tiene en su propio disco y en su RAM antes de preguntar por red al puerto estándar de consultas DNS.',
    explanation:
      'Correcto: el orden estricto en Windows 11 es 1. Archivo HOSTS -> 2. Memoria Caché DNS local -> 3. Consulta recursiva al Servidor DNS por UDP/53.',
  },
  {
    id: 'w1_c4',
    worldId: 1,
    type: 'tactical',
    title: 'Misión 1.4: Diagnóstico de conflicto local',
    scenario:
      'Tras verificar la red 192.168.1.0/24 en glitch.local, todos los PCs resuelven bien "web.glitch.local" excepto el PC-04, que sigue yendo a 192.168.1.250 incluso tras ejecutar ipconfig /flushdns.',
    diagramMode: 'glitch_hosts',
    terminalLines: [
      'PC-04> ipconfig /flushdns -> Se vació correctamente la caché.',
      'PC-04> ping web.glitch.local -> Responde 192.168.1.250 (errónea)',
      'SRV-DNS> Registro A web.glitch.local = 192.168.1.10',
    ],
    question:
      'Si la caché ya se vació y el servidor DNS tiene el registro A correcto, ¿qué elemento tiene prioridad absoluta sobre la caché y sobre el servidor DNS?',
    options: [
      'Una línea residual olvidada en el archivo C:\\Windows\\System32\\drivers\\etc\\hosts de PC-04.',
      'El número de serie del registro SOA del servidor secundario.',
      'La prioridad del registro MX en la zona de búsqueda inversa.',
      'El encabezado de host configurado en el servidor IIS.',
    ],
    correctIndex: 0,
    hint: 'Recuerda el Paso 1 del orden de resolución: se consulta antes incluso que la memoria caché y nunca se borra con /flushdns.',
    explanation:
      'Bien visto: el archivo HOSTS es el primer paso en Windows. Si contiene una entrada antigua, bloqueará la resolución aunque vacíes la caché o corrijas el servidor DNS.',
  },

  // ================= MUNDO 2 (4 retos) =================
  {
    id: 'w2_c1',
    worldId: 2,
    type: 'tactical',
    title: 'Misión 2.1: Nombre oficial de Zona Inversa',
    scenario:
      'En la consola dnsmgmt.msc de SRV-PADRE (pixel.local, red 172.30.10.0/24) necesitamos que el comando nslookup 172.30.10.10 devuelva el FQDN del servidor en lugar de "Non-existent domain".',
    diagramMode: 'reverse_ptr_mx',
    terminalLines: [
      'C:\\> nslookup 172.30.10.10',
      '*** srv-padre.pixel.local no encuentra 172.30.10.10: Non-existent domain',
      '[ACCIÓN] Crear Zona de Búsqueda Inversa en dnsmgmt.msc',
    ],
    question:
      '¿Qué nombre exacto debe tener la Zona de Búsqueda Inversa para la red 172.30.10.0/24 (y cómo sería para Glitch 192.168.1.0/24)?',
    options: [
      '10.30.172.in-addr.arpa (y 1.168.192.in-addr.arpa para Glitch)',
      '172.30.10.in-addr.arpa (y 192.168.1.in-addr.arpa para Glitch)',
      'pixel.local.in-addr.arpa (y glitch.local.in-addr.arpa para Glitch)',
      '0.10.30.172.ptr.local (y 0.1.168.192.ptr.local para Glitch)',
    ],
    correctIndex: 0,
    hint: 'En las zonas inversas IPv4 los octetos de red se escriben en orden invertido seguidos del sufijo especial .in-addr.arpa.',
    explanation:
      'Exacto: se invierten los octetos de la porción de red: 172.30.10 -> 10.30.172.in-addr.arpa, y 192.168.1 -> 1.168.192.in-addr.arpa.',
  },
  {
    id: 'w2_c2',
    worldId: 2,
    type: 'concept_builder',
    title: 'Misión 2.2: Registros Maestros SOA y NS',
    scenario:
      'Al crear la zona directa pixel.local en dnsmgmt.msc aparecen dos registros automáticos al principio de la lista que no puedes borrar sin romper la zona.',
    diagramMode: 'zones_soa_rr',
    terminalLines: [
      'pixel.local [Zona Principal]',
      '(igual que la carpeta principal) | SOA | [24], srv-padre.pixel.local.',
      '(igual que la carpeta principal) | NS  | srv-padre.pixel.local.',
    ],
    instruction:
      'Construye la explicación técnica sobre SOA y NS eligiendo los conceptos del banco:',
    segments: [
      { text: 'El registro ' },
      { blankId: 'b1' },
      { text: ' identifica la autoridad de inicio de la zona, indica el servidor principal y contiene el ' },
      { blankId: 'b2' },
      { text: ' que se incrementa para controlar la sincronización. Por su parte, el registro ' },
      { blankId: 'b3' },
      { text: ' enumera los servidores de nombres autoritativos de la zona.' },
    ],
    answers: {
      b1: 'SOA',
      b2: 'Número de Serie',
      b3: 'NS',
    },
    wordBank: [
      'SOA',
      'Número de Serie',
      'NS',
      'CNAME',
      'PTR',
      'Encabezado de Host',
    ],
    hint: 'Start Of Authority controla la versión de la zona mediante un contador entero; Name Server lista qué servidores responden por la zona.',
    explanation:
      'Perfecto: el SOA (Start of Authority) guarda el servidor primario y el Número de Serie (Serial Number) que dispara las replicaciones cuando aumenta; los registros NS listan los servidores DNS autoritativos.',
  },
  {
    id: 'w2_c3',
    worldId: 2,
    type: 'concept_builder',
    title: 'Misión 2.3: Mapa de Registros de Recursos (RR)',
    scenario:
      'Debes dar de alta los servicios de Pixel: la web principal (172.30.10.10), un alias "www" hacia el nombre del servidor, la resolución inversa y el correo corporativo.',
    diagramMode: 'zones_soa_rr',
    terminalLines: [
      'srv-padre.pixel.local   -> 172.30.10.10',
      'www.pixel.local         -> srv-padre.pixel.local',
      '172.30.10.10            -> srv-padre.pixel.local',
    ],
    instruction:
      'Asocia cada función con su tipo de registro DNS exacto:',
    segments: [
      { text: 'Un registro ' },
      { blankId: 'b1' },
      { text: ' traduce un FQDN a una dirección IPv4. Un registro ' },
      { blankId: 'b2' },
      { text: ' crea un alias hacia un nombre canónico. En la zona inversa usamos registros ' },
      { blankId: 'b3' },
      { text: ' para ir de IP a FQDN, y para servidores de correo empleamos registros ' },
      { blankId: 'b4' },
      { text: '.' },
    ],
    answers: {
      b1: 'A',
      b2: 'CNAME',
      b3: 'PTR',
      b4: 'MX',
    },
    wordBank: ['A', 'CNAME', 'PTR', 'MX', 'SOA', 'AXFR'],
    hint: 'Address (IPv4), Canonical Name (alias), Pointer (inversa) y Mail Exchanger (correo).',
    explanation:
      'Dominado: A resuelve nombre a IPv4, CNAME crea un alias hacia otro nombre canónico, PTR resuelve IP a nombre en la zona inversa y MX designa servidores de correo.',
  },
  {
    id: 'w2_c4',
    worldId: 2,
    type: 'tactical',
    title: 'Misión 2.4: Prioridad en registros de correo MX',
    scenario:
      'Pixel tiene dos servidores de correo: mail1.pixel.local (preferencia 10) y mail2.pixel.local (preferencia 30). Un alumno duda a cuál se entregará primero el correo.',
    diagramMode: 'reverse_ptr_mx',
    terminalLines: [
      'pixel.local.  IN  MX  10  mail1.pixel.local.',
      'pixel.local.  IN  MX  30  mail2.pixel.local.',
    ],
    question:
      'En los registros MX, ¿cómo se interpreta la prioridad numérica y cuál recibe antes los mensajes?',
    options: [
      'El valor numérico más bajo indica mayor preferencia: primero intentará con mail1 (10) y solo usará mail2 (30) si falla.',
      'El valor numérico más alto tiene mayor preferencia: enviará siempre primero a mail2 (30).',
      'Los números solo sirven como puerto TCP alternativo para SMTP.',
      'Se reparte la carga al 50% ignorando los valores 10 y 30.',
    ],
    correctIndex: 0,
    hint: 'Piensa en un podio deportivo: el puesto 1 (número más bajo) siempre tiene más prioridad que el puesto 10 o el 30.',
    explanation:
      'Correcto: en los registros MX, cuanto menor es el valor numérico de prioridad/preferencia, mayor prioridad tiene ese servidor de correo.',
  },

  // ================= MUNDO 3 (4 retos) =================
  {
    id: 'w3_c1',
    worldId: 3,
    type: 'tactical',
    title: 'Misión 3.1: Multi-sitio IIS en una sola IP',
    scenario:
      'En SRV-PADRE (172.30.10.10) abrimos IIS (inetmgr.exe) para publicar dos webs distintas: intranet.pixel.local y tienda.pixel.local usando exactamente la misma IP y el puerto 80 TCP.',
    diagramMode: 'iis_host_headers',
    terminalLines: [
      'IIS (inetmgr.exe) -> IP: 172.30.10.10 | Puerto: 80 TCP',
      'Sitio 1: intranet.pixel.local (Estado: Detenido por conflicto)',
      'Sitio 2: tienda.pixel.local   (Estado: Detenido por conflicto)',
      'Default Web Site: En ejecución en *:80',
    ],
    question:
      '¿Qué dos acciones son necesarias en IIS para que ambos sitios funcionen a la vez en 172.30.10.10:80?',
    options: [
      'Detener "Default Web Site" y configurar el Encabezado de Host (Host Header) distinto en el enlace de cada sitio.',
      'Cambiar los registros A a tipo MX y abrir el puerto UDP/53 en el firewall de Windows.',
      'Asignar el puerto 80 TCP a Default Web Site y crear dos archivos hosts distintos en el servidor.',
      'Desactivar los registros PTR de la zona inversa para evitar bucles HTTP.',
    ],
    correctIndex: 0,
    hint: 'Dos sitios no pueden escuchar a la vez en el puerto 80 sin diferenciarse por el nombre de dominio que envía el navegador en la cabecera HTTP Host.',
    explanation:
      'Exacto: primero se detiene Default Web Site (que acapara *:80 sin filtro) y en cada sitio se especifica su Nombre de Host (Host Header): intranet.pixel.local y tienda.pixel.local.',
  },
  {
    id: 'w3_c2',
    worldId: 3,
    type: 'tactical',
    title: 'Misión 3.2: La trampa del Bloc de notas en IIS',
    scenario:
      'Tras configurar bien los registros A y los Host Headers en IIS para tienda.pixel.local, el navegador muestra "HTTP Error 403.14 - Forbidden" o lista vacía porque no detecta el archivo index.html creado con el Bloc de notas.',
    diagramMode: 'iis_host_headers',
    terminalLines: [
      'C:\\inetpub\\tienda> dir',
      '12/08/2026  10:15  248  index.html.txt',
      '[ALERTA] IIS busca Default.htm, index.htm o index.html',
    ],
    question:
      '¿Qué error clásico de Windows ha ocurrido al guardar la página y cómo se soluciona?',
    options: [
      'El Bloc de notas guardó el archivo con doble extensión (.html.txt) al tener ocultas las extensiones conocidas; hay que habilitar "Extensiones de nombre de archivo" o guardar con Tipo "Todos los archivos".',
      'IIS solo admite páginas escritas en formato .docx o .pdf.',
      'El puerto TCP/80 bloquea archivos de menos de 1 KB por defecto.',
      'Falta incrementar el Número de Serie del registro SOA en el servidor DNS.',
    ],
    correctIndex: 0,
    hint: 'Fíjate en el listado del comando dir en C:\\inetpub\\tienda: el nombre real termina en .txt.',
    explanation:
      'Muy común en taller: el Explorador oculta las extensiones conocidas y el Bloc de notas añade .txt detrás, creando index.html.txt. Activando ver extensiones y renombrándolo a index.html se resuelve al instante.',
  },
  {
    id: 'w3_c3',
    worldId: 3,
    type: 'concept_builder',
    title: 'Misión 3.3: Caché Positiva (TTL) vs. Negativa (NXDOMAIN)',
    scenario:
      'Un cliente pregunta por un dominio que aún no existe y recibe error; 20 segundos después el administrador crea el registro en el DNS, pero el cliente sigue recibiendo el error durante unos minutos.',
    diagramMode: 'cache_cmd',
    terminalLines: [
      'C:\\> ipconfig /displaydns',
      'app.pixel.local -> No existe el registro (Caché negativa)',
      'intranet.pixel.local -> TTL restante: 3540 segundos -> 172.30.10.10',
    ],
    instruction:
      'Completa el diagnóstico sobre cómo funciona la memoria caché del cliente DNS:',
    segments: [
      { text: 'Cuando una resolución tiene éxito, el cliente guarda una caché positiva gobernada por el parámetro ' },
      { blankId: 'b1' },
      { text: '. Cuando un dominio no existe, guarda temporalmente una caché negativa con el código ' },
      { blankId: 'b2' },
      { text: '. Para ver ambas tablas en cmd.exe ejecutamos ' },
      { blankId: 'b3' },
      { text: '.' },
    ],
    answers: {
      b1: 'TTL',
      b2: 'NXDOMAIN',
      b3: 'ipconfig /displaydns',
    },
    wordBank: [
      'TTL',
      'NXDOMAIN',
      'ipconfig /displaydns',
      'ipconfig /flushdns',
      'Kerberos',
      'AXFR',
    ],
    hint: 'Time To Live mide cuánto vive la respuesta en caché; Non-Existent Domain indica que no existe; displaydns muestra el contenido actual.',
    explanation:
      'Correcto: la caché positiva dura según el TTL (Time To Live) del registro y la negativa almacena errores NXDOMAIN para evitar saturar el servidor DNS con consultas repetidas de nombres inexistentes.',
  },
  {
    id: 'w3_c4',
    worldId: 3,
    type: 'command',
    title: 'Misión 3.4: Purga inmediata de caché en cmd.exe',
    scenario:
      'Acabas de corregir en SRV-PADRE la IP de intranet.pixel.local (de 172.30.10.99 a 172.30.10.10) y quieres forzar a CLI-WIN11 a olvidar inmediatamente tanto las entradas positivas con TTL largo como las negativas NXDOMAIN.',
    diagramMode: 'cache_cmd',
    terminalLines: [
      'C:\\Users\\Alumno> ping intranet.pixel.local',
      'Haciendo ping a intranet.pixel.local [172.30.10.99]... Tiempo de espera agotado.',
      'Objetivo: Vaciar la caché del resolutor DNS de Windows ahora mismo.',
    ],
    question:
      'Escribe el comando exacto de cmd.exe para vaciar la caché DNS local:',
    promptPrefix: 'C:\\Users\\Alumno>',
    acceptedCommands: ['ipconfig /flushdns', 'ipconfig/flushdns'],
    quickAssists: ['ipconfig', '/flushdns', '/displaydns', 'nslookup'],
    hint: 'Usa la utilidad ipconfig seguida del modificador que limpia/vacía (flush) el DNS.',
    explanation:
      '¡Comando perfecto! ipconfig /flushdns limpia al instante la memoria caché DNS local (positiva y negativa) obligando a consultar de nuevo al servidor DNS.',
  },

  // ================= MUNDO 4 (4 retos) =================
  {
    id: 'w4_c1',
    worldId: 4,
    type: 'tactical',
    title: 'Misión 4.1: Zona Secundaria y Transferencia AXFR',
    scenario:
      'En el Taller 2 de Pixel desplegamos SRV-SECUNDARIO (172.30.10.20) con una zona secundaria de solo lectura de pixel.local para tolerancia a fallos.',
    diagramMode: 'axfr_failover',
    terminalLines: [
      'SRV-PADRE (172.30.10.10) [Zona Principal Lectura/Escritura]',
      '   === Transferencia AXFR ===> ',
      'SRV-SECUNDARIO (172.30.10.20) [Zona Secundaria Solo Lectura]',
    ],
    question:
      '¿Qué protocolo y puerto utiliza la Transferencia de Zona completa (AXFR) y qué medida de seguridad debes configurar en la pestaña "Transferencias de zona" de SRV-PADRE?',
    options: [
      'Puerto TCP/53; permitir transferencias únicamente a la IP autorizada del secundario (172.30.10.20) o servidores en la pestaña NS.',
      'Puerto UDP/53; permitir transferencias a "Cualquier servidor" para acelerar la replicación.',
      'Puerto TCP/80; habilitar Encabezados de Host en el servidor IIS.',
      'Puerto UDP/67; activar actualizaciones dinámicas no seguras.',
    ],
    correctIndex: 0,
    hint: 'Las consultas normales usan UDP/53, pero copiar toda una base de datos de zona completa requiere conexión fiable TCP. Además, nadie externo debería poder descargar tu mapa interno.',
    explanation:
      'Correcto: la transferencia de zona (AXFR) usa TCP/53 por fiabilidad y tamaño. Por seguridad, en SRV-PADRE se restringe la transferencia solo a la IP de SRV-SECUNDARIO (172.30.10.20) para evitar fuga de información de red.',
  },
  {
    id: 'w4_c2',
    worldId: 4,
    type: 'tactical',
    title: 'Misión 4.2: Interpretando Failover en nslookup',
    scenario:
      'Desconectamos la tarjeta de red de SRV-PADRE (172.30.10.10) para probar la tolerancia a fallos en CLI-WIN11 (172.30.10.30), que tiene Preferido 172.30.10.10 y Alternativo 172.30.10.20.',
    diagramMode: 'axfr_failover',
    terminalLines: [
      'C:\\> nslookup intranet.pixel.local',
      'DNS request timed out.',
      '    timeout was 2 seconds.',
      'Servidor:  srv-secundario.pixel.local',
      'Address:   172.30.10.20',
      'Nombre:    intranet.pixel.local',
      'Address:   172.30.10.10',
    ],
    question:
      '¿Qué demuestra exactamente esa salida de nslookup en CLI-WIN11?',
    options: [
      'El cliente intentó primero con el DNS Preferido (timeout tras 2s) y conmutó con éxito por failover al DNS Alternativo (172.30.10.20), que resolvió el nombre.',
      'El comando nslookup falló por completo y la red ha quedado sin servicio DNS.',
      'SRV-SECUNDARIO tomó el rol de servidor de escritura principal automáticamente.',
      'CLI-WIN11 resolvió el nombre usando su archivo hosts local sin red.',
    ],
    correctIndex: 0,
    hint: 'Observa las dos partes de la salida: primero aparece un timeout de 2 segundos y justo debajo responde Address: 172.30.10.20.',
    explanation:
      '¡Diagnóstico impecable! El "DNS request timed out" muestra el fallo esperado de SRV-PADRE (172.30.10.10), tras lo cual CLI-WIN11 conmuta al DNS Alternativo (172.30.10.20) garantizando la continuidad del servicio.',
  },
  {
    id: 'w4_c3',
    worldId: 4,
    type: 'concept_builder',
    title: 'Misión 4.3: Recursivas vs. Iterativas y Reenviadores',
    scenario:
      'Pixel tiene acceso a Internet (8.8.8.8) y además una VPN privada hacia una sede remota llamada sucursal.local (IP del DNS remoto: 10.50.0.10) sin querer replicar su zona.',
    diagramMode: 'forwarders_ddns',
    terminalLines: [
      'CLI-WIN11 --(Recursiva)--> SRV-PADRE',
      'SRV-PADRE --(Reenviador Condicional sucursal.local)--> 10.50.0.10 (VPN)',
      'SRV-PADRE --(Reenviador Global resto)--> 8.8.8.8',
    ],
    instruction:
      'Completa las diferencias entre tipos de consulta y tipos de reenviadores:',
    segments: [
      { text: 'Entre el cliente y su servidor DNS se produce una consulta ' },
      { blankId: 'b1' },
      { text: ' (exige respuesta final), mientras que entre servidores DNS suele usarse la consulta ' },
      { blankId: 'b2' },
      { text: '. Para enviar todo el tráfico externo al ISP/8.8.8.8 usamos un ' },
      { blankId: 'b3' },
      { text: ', y para dirigir solo "sucursal.local" por VPN sin replicar su zona configuramos un ' },
      { blankId: 'b4' },
      { text: '.' },
    ],
    answers: {
      b1: 'recursiva',
      b2: 'iterativa',
      b3: 'reenviador global',
      b4: 'reenviador condicional',
    },
    wordBank: [
      'recursiva',
      'iterativa',
      'reenviador global',
      'reenviador condicional',
      'archivo HOSTS',
      'AXFR',
    ],
    hint: 'El cliente delega todo el trabajo (recursiva); los servidores se pasan referencias paso a paso (iterativa); un reenviador por dominio específico lleva una condición.',
    explanation:
      'Exacto: cliente->servidor es recursiva y servidor->servidor es iterativa. El reenviador global envía todo lo desconocido a Internet (ej. 8.8.8.8), mientras que el reenviador condicional enruta dominios concretos (sucursal.local) hacia un DNS específico.',
  },
  {
    id: 'w4_c4',
    worldId: 4,
    type: 'concept_builder',
    title: 'Misión 4.4: Seguridad en DNS Dinámico (DDNS)',
    scenario:
      'Al revisar las propiedades de la zona pixel.local, el selector "Actualizaciones dinámicas" ofrece tres opciones: Ninguna, No seguras y seguras, y Solo seguras.',
    diagramMode: 'forwarders_ddns',
    terminalLines: [
      'Propiedades de pixel.local -> Actualizaciones dinámicas:',
      '[ ] Ninguna',
      '[!] No seguras y seguras (Riesgo crítico detectado)',
      '[✓] Solo seguras (Requiere Active Directory)',
    ],
    instruction:
      'Completa la regla de seguridad sobre DDNS usando el banco de conceptos:',
    segments: [
      { text: 'Las actualizaciones dinámicas "Solo seguras" exigen autenticación mediante ' },
      { blankId: 'b1' },
      { text: ' dentro de ' },
      { blankId: 'b2' },
      { text: '. Permitir actualizaciones "No seguras" expone la zona a ataques de suplantación conocidos como ' },
      { blankId: 'b3' },
      { text: '.' },
    ],
    answers: {
      b1: 'Kerberos',
      b2: 'Active Directory',
      b3: 'DNS Spoofing',
    },
    wordBank: [
      'Kerberos',
      'Active Directory',
      'DNS Spoofing',
      'NXDOMAIN',
      'Doble extensión',
      'Host Header',
    ],
    hint: 'El protocolo de tickets de dominio en Windows Server protege quién puede registrar o modificar una IP, evitando que un atacante suplante nombres.',
    explanation:
      'Correcto: en entornos de dominio, las actualizaciones dinámicas Solo Seguras validan los cambios mediante Kerberos en Active Directory, evitando que equipos no autorizados sobrescriban registros (DNS Spoofing).',
  },
];

// Quick 10-min mode selects 2 representative challenges per world (8 total, keeping Tactical + DUA + CMD variety)
export const QUICK_MODE_IDS = new Set([
  'w1_c1',
  'w1_c2',
  'w2_c1',
  'w2_c3',
  'w3_c1',
  'w3_c4',
  'w4_c1',
  'w4_c2',
]);

export function getChallengesForWorld(
  worldId: WorldId,
  quickMode: boolean
): CampaignChallenge[] {
  return CAMPAIGN_CHALLENGES.filter(
    (c) => c.worldId === worldId && (!quickMode || QUICK_MODE_IDS.has(c.id))
  );
}

// Arena Final Question Bank (20 rapid-fire questions across all 4 worlds)
export const ARENA_QUESTIONS: ArenaQuestion[] = [
  {
    id: 'aq_1',
    worldRef: 1,
    category: 'Archivo HOSTS',
    question: '¿En qué ruta exacta de Windows se guarda el archivo local hosts?',
    options: [
      'C:\\Windows\\System32\\drivers\\etc\\hosts',
      'C:\\Windows\\System32\\dns\\hosts.txt',
      'C:\\ProgramData\\Microsoft\\hosts',
      'C:\\inetpub\\wwwroot\\etc\\hosts',
    ],
    correctIndex: 0,
    explanation: 'La ruta fija en Windows es C:\\Windows\\System32\\drivers\\etc\\hosts y exige permisos de Administrador para editarse.',
  },
  {
    id: 'aq_2',
    worldRef: 1,
    category: 'Resolutor Windows 11',
    question: '¿Cuál es el orden correcto de resolución en Windows 11 antes de consultar al DNS?',
    options: [
      '1. Archivo HOSTS -> 2. Caché DNS local -> 3. Servidor DNS (UDP/53)',
      '1. Caché DNS local -> 2. Archivo HOSTS -> 3. Servidor DNS (TCP/80)',
      '1. Servidor DNS -> 2. Archivo HOSTS -> 3. Caché DNS local',
      '1. Zona Inversa -> 2. Caché ARP -> 3. Archivo HOSTS',
    ],
    correctIndex: 0,
    explanation: 'Windows revisa primero el archivo HOSTS, luego su caché local en RAM y por último consulta al servidor DNS por UDP/53.',
  },
  {
    id: 'aq_3',
    worldRef: 1,
    category: 'Jerarquía DNS',
    question: '¿Cómo se denomina el nombre completo e inequívoco terminado en punto (ej. srv1.pixel.local.)?',
    options: ['FQDN', 'TLD', 'SLD', 'SOA'],
    correctIndex: 0,
    explanation: 'FQDN (Fully Qualified Domain Name) identifica de forma única la posición exacta de un host en el árbol invertido DNS.',
  },
  {
    id: 'aq_4',
    worldRef: 2,
    category: 'Zona Inversa',
    question: '¿Cómo se nombra la zona inversa de la subred 172.30.10.0/24 en dnsmgmt.msc?',
    options: [
      '10.30.172.in-addr.arpa',
      '172.30.10.in-addr.arpa',
      '0.10.30.172.arpa',
      'pixel.local.reverse',
    ],
    correctIndex: 0,
    explanation: 'En zonas inversas IPv4 los octetos de red van invertidos seguidos de .in-addr.arpa: 10.30.172.in-addr.arpa.',
  },
  {
    id: 'aq_5',
    worldRef: 2,
    category: 'Zona Inversa Glitch',
    question: '¿Qué nombre tiene la zona inversa para la red 192.168.1.0/24 de Glitch?',
    options: [
      '1.168.192.in-addr.arpa',
      '192.168.1.in-addr.arpa',
      '1.168.192.ip6.arpa',
      'glitch.192.168.1.arpa',
    ],
    correctIndex: 0,
    explanation: 'Al invertir los tres octetos de red 192.168.1 obtenemos 1.168.192.in-addr.arpa.',
  },
  {
    id: 'aq_6',
    worldRef: 2,
    category: 'Registro SOA',
    question: '¿Qué campo dentro del registro SOA avisa a los secundarios de que la zona ha cambiado?',
    options: [
      'El Número de Serie (Serial Number)',
      'El puerto TCP/80',
      'La prioridad del registro MX',
      'El nombre canónico CNAME',
    ],
    correctIndex: 0,
    explanation: 'Cuando el Número de Serie (Serial Number) del SOA sube, el servidor secundario sabe que debe solicitar actualización de zona.',
  },
  {
    id: 'aq_7',
    worldRef: 2,
    category: 'Registros RR',
    question: '¿Qué registro DNS crea un alias de nombre (por ejemplo www) apuntando a un nombre canónico?',
    options: ['CNAME', 'PTR', 'A', 'NS'],
    correctIndex: 0,
    explanation: 'CNAME (Canonical Name) permite crear alias que apuntan a otro nombre de host (que a su vez tiene su registro A).',
  },
  {
    id: 'aq_8',
    worldRef: 2,
    category: 'Registros RR',
    question: '¿Qué registro se crea dentro de una Zona de Búsqueda Inversa para traducir IP a FQDN?',
    options: ['PTR', 'A', 'MX', 'CNAME'],
    correctIndex: 0,
    explanation: 'Los registros PTR (Pointer) asocian una dirección IP con un nombre FQDN dentro de las zonas .in-addr.arpa.',
  },
  {
    id: 'aq_9',
    worldRef: 2,
    category: 'Registros MX',
    question: 'Si tienes dos registros MX con preferencias 5 y 20, ¿cuál tiene mayor prioridad de entrega?',
    options: [
      'El de preferencia 5 (número más bajo = mayor prioridad)',
      'El de preferencia 20 (número más alto = mayor prioridad)',
      'Ambos tienen exactamente la misma prioridad',
      'Ninguno hasta que se reinicie el servicio IIS',
    ],
    correctIndex: 0,
    explanation: 'En los registros MX la prioridad funciona a la inversa del valor: menor número significa mayor preferencia.',
  },
  {
    id: 'aq_10',
    worldRef: 3,
    category: 'Caché DNS',
    question: '¿Qué código de respuesta se almacena en la caché negativa cuando un dominio no existe?',
    options: ['NXDOMAIN', 'TTL-ZERO', 'HTTP 404', 'AXFR-DENIED'],
    correctIndex: 0,
    explanation: 'NXDOMAIN (Non-Existent Domain) se guarda temporalmente en caché negativa para no repetir consultas fallidas.',
  },
  {
    id: 'aq_11',
    worldRef: 3,
    category: 'Comandos CMD',
    question: '¿Qué comando muestra todas las entradas guardadas actualmente en la caché DNS de Windows?',
    options: [
      'ipconfig /displaydns',
      'ipconfig /flushdns',
      'nslookup /cache',
      'netstat -dns',
    ],
    correctIndex: 0,
    explanation: 'ipconfig /displaydns lista las entradas positivas (con su TTL restante) y las negativas almacenadas en caché.',
  },
  {
    id: 'aq_12',
    worldRef: 3,
    category: 'Comandos CMD',
    question: '¿Qué comando borra de inmediato la memoria caché DNS del cliente Windows?',
    options: [
      'ipconfig /flushdns',
      'ipconfig /release',
      'ipconfig /displaydns',
      'dnscmd /clear',
    ],
    correctIndex: 0,
    explanation: 'ipconfig /flushdns purga la caché DNS local para forzar una nueva consulta al servidor DNS.',
  },
  {
    id: 'aq_13',
    worldRef: 3,
    category: 'IIS Host Headers',
    question: 'Para publicar intranet.pixel.local y tienda.pixel.local en 172.30.10.10:80 en IIS (inetmgr.exe), ¿qué usamos?',
    options: [
      'Detener Default Web Site y configurar Encabezados de Host (Host Headers) en cada sitio',
      'Crear dos registros PTR en la zona directa',
      'Cambiar el puerto de tienda.pixel.local a UDP/53',
      'Activar el protocolo AXFR en cada página HTML',
    ],
    correctIndex: 0,
    explanation: 'Los Encabezados de Host permiten a IIS distinguir qué sitio web servir según el dominio solicitado aunque compartan IP y puerto 80 TCP.',
  },
  {
    id: 'aq_14',
    worldRef: 3,
    category: 'Errores de Taller',
    question: 'Al crear index.html con el Bloc de notas sin mostrar extensiones, ¿qué fallo impide que IIS lo sirva?',
    options: [
      'Se guarda con doble extensión index.html.txt',
      'Se cifra automáticamente con Kerberos',
      'Se borra al ejecutar ipconfig /flushdns',
      'Se convierte en un registro SOA',
    ],
    correctIndex: 0,
    explanation: 'Windows añade .txt si no se selecciona "Todos los archivos" o no se muestran extensiones, creando index.html.txt.',
  },
  {
    id: 'aq_15',
    worldRef: 4,
    category: 'Transferencia AXFR',
    question: '¿Qué puerto y protocolo usa la Transferencia de Zona (AXFR) hacia SRV-SECUNDARIO?',
    options: ['TCP/53', 'UDP/53', 'TCP/80', 'UDP/68'],
    correctIndex: 0,
    explanation: 'La transferencia de zona AXFR utiliza TCP/53 para garantizar la entrega íntegra y ordenada de todos los registros.',
  },
  {
    id: 'aq_16',
    worldRef: 4,
    category: 'Seguridad AXFR',
    question: '¿Cómo aseguramos las transferencias de zona en SRV-PADRE (172.30.10.10)?',
    options: [
      'Restringiéndolas únicamente a la IP autorizada de SRV-SECUNDARIO (172.30.10.20)',
      'Permitiendo transferencias a cualquier servidor de Internet',
      'Desactivando los registros NS de la zona',
      'Cambiando el puerto a TCP/443 en el archivo hosts',
    ],
    correctIndex: 0,
    explanation: 'Restringir la transferencia de zona solo a los servidores secundarios autorizados evita que terceros descarguen toda la topología de la empresa.',
  },
  {
    id: 'aq_17',
    worldRef: 4,
    category: 'Failover nslookup',
    question: 'Si nslookup muestra "DNS request timed out" y luego responde 172.30.10.20, ¿qué ha ocurrido?',
    options: [
      'El DNS Preferido (172.30.10.10) no respondió y el cliente usó el DNS Alternativo (172.30.10.20)',
      'El servidor secundario está apagado',
      'El cliente no tiene tarjeta de red configurada',
      'La caché negativa NXDOMAIN ha bloqueado el puerto 80',
    ],
    correctIndex: 0,
    explanation: 'Es la prueba real de tolerancia a fallos (Failover): tras el timeout del primario, el DNS Alternativo responde correctamente.',
  },
  {
    id: 'aq_18',
    worldRef: 4,
    category: 'Consultas DNS',
    question: '¿Qué tipo de consulta envía un cliente Windows a su servidor DNS para que este busque la respuesta final?',
    options: [
      'Consulta Recursiva',
      'Consulta Iterativa',
      'Transferencia AXFR',
      'Actualización PTR',
    ],
    correctIndex: 0,
    explanation: 'El cliente hace una consulta recursiva exigiendo la respuesta final (o error); entre servidores DNS se usan consultas iterativas.',
  },
  {
    id: 'aq_19',
    worldRef: 4,
    category: 'Reenviadores',
    question: 'Para resolver sucursal.local por VPN sin replicar su zona, ¿qué configuramos en SRV-PADRE?',
    options: [
      'Un Reenviador Condicional apuntando al DNS de sucursal.local',
      'Un Reenviador Global hacia 8.8.8.8',
      'Un registro MX con prioridad 0',
      'Una zona inversa 172.30.10.in-addr.arpa',
    ],
    correctIndex: 0,
    explanation: 'El Reenviador Condicional reenvía consultas solo de un dominio concreto (sucursal.local) hacia una IP DNS específica.',
  },
  {
    id: 'aq_20',
    worldRef: 4,
    category: 'DDNS y Seguridad',
    question: '¿Qué mecanismo protege las actualizaciones dinámicas "Solo seguras" frente al DNS Spoofing?',
    options: [
      'Autenticación Kerberos en Active Directory',
      'Encabezados de Host en IIS',
      'Edición manual del archivo hosts',
      'Transferencia anónima UDP/53',
    ],
    correctIndex: 0,
    explanation: 'Las actualizaciones dinámicas seguras validan la identidad de los equipos mediante tickets Kerberos de Active Directory.',
  },
];
