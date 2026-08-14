// Base de conocimiento de anatomía músculo-esquelética traumatológica.
// Referencia educativa por región: anatomía ósea, vascular y nerviosa,
// con las asociaciones lesionales clásicas de la traumatología.
// No reemplaza el juicio clínico ni la bibliografía formal.

const REGIONES = [
  {
    id: 'hombro',
    nombre: 'Hombro y cintura escapular',
    claves: ['hombro', 'clavicula', 'clavícula', 'escapula', 'escápula', 'glenohumeral', 'humero proximal', 'húmero proximal', 'acromioclavicular'],
    osea: [
      'Clavícula: primer hueso en osificar; se fractura con más frecuencia en su tercio medio (75-80%). El fragmento medial asciende por tracción del esternocleidomastoideo.',
      'Escápula: cuerpo, espina, acromion, coracoides y glenoides. La coracoides da inserción a bíceps (porción corta), coracobraquial y pectoral menor.',
      'Húmero proximal: cabeza, cuello anatómico, cuello quirúrgico, troquíter (supraespinoso, infraespinoso, redondo menor) y troquín (subescapular). Clasificación de Neer según los 4 fragmentos.',
      'Ángulo cervicodiafisario humeral ~130-135°, retroversión de la cabeza ~20-30°.'
    ],
    vascular: [
      'Arteria axilar (continuación de la subclavia desde el borde externo de la 1.ª costilla): 3 porciones respecto del pectoral menor.',
      'Arterias circunflejas humerales anterior y posterior (de la 3.ª porción axilar). La rama ascendente de la circunfleja anterior (arcuata) y sobre todo la circunfleja posterior irrigan la cabeza humeral.',
      'Fracturas del cuello anatómico y fracturas-luxaciones en 4 fragmentos: alto riesgo de necrosis avascular de la cabeza humeral.',
      'La fractura de clavícula puede lesionar los vasos subclavios subyacentes (raro pero grave).'
    ],
    nerviosa: [
      'Plexo braquial (C5-T1) pasa entre clavícula y 1.ª costilla: en riesgo en fracturas de clavícula y traumatismos de alta energía (parálisis).',
      'Nervio axilar (circunflejo, C5-C6): rodea el cuello quirúrgico del húmero por el espacio cuadrilátero con la circunfleja posterior. Es el nervio más lesionado en la luxación glenohumeral anterior y en fracturas del cuello quirúrgico.',
      'Exploración del axilar: sensibilidad en la cara lateral del hombro ("parche del sargento") y abducción contra resistencia (deltoides).',
      'Nervio supraescapular: pasa por la escotadura supraescapular (bajo el ligamento transverso); en riesgo en fracturas de escápula y abordajes posteriores.',
      'Nervio musculocutáneo: perfora el coracobraquial ~5-8 cm distal a la coracoides; en riesgo en abordaje deltopectoral con retracción medial enérgica.'
    ],
    lesiones: [
      'Luxación glenohumeral anterior → nervio axilar (explorar SIEMPRE antes y después de reducir).',
      'Fractura de cuello quirúrgico del húmero → nervio axilar y circunfleja posterior.',
      'Fractura en 4 fragmentos / cuello anatómico → necrosis avascular de la cabeza.',
      'Fractura de tercio medio de clavícula desplazada → vasos subclavios y plexo braquial.',
      'Luxación esternoclavicular posterior → estructuras mediastínicas (tráquea, grandes vasos): urgencia.'
    ]
  },
  {
    id: 'brazo',
    nombre: 'Brazo (diáfisis humeral)',
    claves: ['brazo', 'humero', 'húmero', 'diafisis humeral', 'diáfisis humeral', 'holstein'],
    osea: [
      'Diáfisis humeral: cilíndrica proximal, triangular distal. Canal de torsión (surco radial) en la cara posterior del tercio medio.',
      'Inserciones que desplazan los fragmentos: pectoral mayor/deltoides proximal, coracobraquial; el desplazamiento depende del nivel de fractura respecto de estas inserciones.'
    ],
    vascular: [
      'Arteria braquial: medial al húmero, acompañada por el nervio mediano; da la arteria braquial profunda (humeral profunda) que acompaña al nervio radial en el canal de torsión.',
      'Lesión de la braquial: menos frecuente que en codo, pero posible en fracturas expuestas o de alta energía.'
    ],
    nerviosa: [
      'Nervio radial (C5-T1): desciende por el canal de torsión en contacto directo con el hueso; perfora el tabique intermuscular lateral ~10 cm proximal al epicóndilo lateral.',
      'Lesión del radial: mano caída (déficit de extensión de muñeca y dedos), hipoestesia en el dorso de la 1.ª comisura. La mayoría son neurapraxias que recuperan en 3-6 meses.',
      'Nervios mediano y cubital: mediales, lesionados con menor frecuencia en fracturas diafisarias.'
    ],
    lesiones: [
      'Fractura de diáfisis humeral (tercio medio) → nervio radial (hasta 18% de parálisis asociada).',
      'Fractura de Holstein-Lewis (espiroidea del tercio distal) → atrapamiento del radial al perforar el tabique intermuscular lateral.',
      'Parálisis radial secundaria (aparece tras la reducción o el yeso) → sospechar atrapamiento del nervio en el foco.'
    ]
  },
  {
    id: 'codo',
    nombre: 'Codo',
    claves: ['codo', 'supracondilea', 'supracondílea', 'paleta humeral', 'olecranon', 'olécranon', 'cabeza radial', 'cupula radial', 'cúpula radial', 'epitroclea', 'epitróclea', 'epicondilo', 'epicóndilo'],
    osea: [
      'Paleta humeral: cóndilo (capitellum) lateral articula con la cúpula radial; tróclea medial articula con el cúbito. Epicóndilo lateral (extensores-supinadores) y epitróclea medial (flexores-pronadores).',
      'Olécranon y coronoides del cúbito forman la escotadura troclear; la coronoides es clave en la estabilidad (tríada terrible: luxación + cúpula radial + coronoides).',
      'Cúpula radial: estabilizador secundario al valgo; transmite carga axial al capitellum.',
      'Referencias: los 3 puntos (epicóndilo, epitróclea, punta del olécranon) forman un triángulo con el codo en flexión y una línea recta en extensión (triángulo de Hueter) — se conserva en fracturas supracondíleas y se pierde en luxaciones.'
    ],
    vascular: [
      'Arteria braquial cruza la fosa antecubital medial al tendón del bíceps; se bifurca en radial y cubital a la altura del cuello del radio.',
      'Fractura supracondílea de húmero en extensión (niños): el fragmento proximal desplazado hacia anterior puede lesionar o comprimir la braquial.',
      'Red anastomótica periarticular del codo: permite viabilidad distal aun con lesión de la braquial ("mano rosada sin pulso"), pero no descarta isquemia.',
      'Isquemia no tratada → contractura isquémica de Volkmann (fibrosis de los flexores del antebrazo).'
    ],
    nerviosa: [
      'Nervio mediano y su rama interósea anterior: anteriores, los más lesionados en la supracondílea en extensión con desplazamiento posterolateral (interóseo anterior: déficit de la pinza índice-pulgar, signo de "OK" imposible, sin déficit sensitivo).',
      'Nervio radial: en riesgo en supracondílea con desplazamiento posteromedial.',
      'Nervio cubital: retroepitroclear (túnel cubital); es el que se lesiona en la supracondílea en flexión y el más lesionado iatrogénicamente por la aguja medial en la osteosíntesis percutánea.',
      'Nervio interóseo posterior: rodea el cuello del radio dentro del supinador (arcada de Frohse); en riesgo en fracturas de cúpula/cuello radial, luxación de Monteggia y abordajes laterales (pronar el antebrazo lo aleja del campo).'
    ],
    lesiones: [
      'Supracondílea en extensión, desplazamiento posterolateral → n. interóseo anterior / mediano y a. braquial.',
      'Supracondílea en extensión, desplazamiento posteromedial → n. radial.',
      'Supracondílea en flexión → n. cubital.',
      'Aguja percutánea medial → n. cubital iatrogénico.',
      'Monteggia (fractura de cúbito + luxación de cúpula radial) → n. interóseo posterior.',
      'Luxación de codo → mediano y cubital; evaluar tríada terrible.'
    ]
  },
  {
    id: 'antebrazo',
    nombre: 'Antebrazo',
    claves: ['antebrazo', 'radio', 'cubito', 'cúbito', 'ulna', 'monteggia', 'galeazzi', 'membrana interosea', 'membrana interósea', 'compartimental antebrazo'],
    osea: [
      'Radio y cúbito unidos por la membrana interósea: funcionan como un anillo; una fractura desplazada de un solo hueso obliga a buscar lesión del otro o de una articulación radiocubital.',
      'Monteggia: fractura de cúbito proximal + luxación de la cúpula radial (clasificación de Bado).',
      'Galeazzi: fractura de radio distal + luxación radiocubital distal ("fracture of necessity": quirúrgica en el adulto).',
      'El radio tiene un arco pronador que debe restituirse en la osteosíntesis para conservar la pronosupinación.'
    ],
    vascular: [
      'Arteria radial: lateral, entre braquiorradial y flexor radial del carpo. Arteria cubital: bajo el flexor cubital del carpo, junto al nervio cubital.',
      'Arteria interósea común (de la cubital) se divide en interósea anterior y posterior a lo largo de la membrana interósea.',
      'El antebrazo es sitio frecuente de síndrome compartimental (compartimentos volar, dorsal y del "mobile wad"): dolor desproporcionado y dolor a la extensión pasiva de los dedos son los signos más precoces.'
    ],
    nerviosa: [
      'Nervio mediano: desciende entre los dos vientres del pronador redondo y bajo el flexor superficial; su rama interósea anterior corre sobre la membrana interósea con la arteria homónima.',
      'Nervio cubital: entre flexor cubital del carpo y flexor profundo.',
      'Nervio interóseo posterior: emerge del supinador al compartimento dorsal; motor puro (extensores de dedos y pulgar).'
    ],
    lesiones: [
      'Fractura de ambos huesos del antebrazo → síndrome compartimental (vigilancia estrecha, fasciotomía precoz).',
      'Monteggia → n. interóseo posterior.',
      'Contractura de Volkmann: secuela de isquemia/compartimental no tratado (garra por fibrosis del flexor profundo y flexor largo del pulgar).'
    ]
  },
  {
    id: 'muneca-mano',
    nombre: 'Muñeca y mano',
    claves: ['muneca', 'muñeca', 'mano', 'carpo', 'escafoides', 'semilunar', 'colles', 'radio distal', 'tunel carpiano', 'túnel carpiano', 'kienbock', 'kienböck', 'metacarpiano', 'falange', 'boxeador'],
    osea: [
      'Radio distal: inclinación radial ~22°, inclinación volar ~11°, varianza cubital neutra — parámetros a restituir en la reducción.',
      'Carpo: fila proximal (escafoides, semilunar, piramidal, pisiforme) y distal (trapecio, trapezoide, grande, ganchoso). El escafoides es el hueso del carpo que más se fractura.',
      'Escafoides: irrigación retrógrada (rama dorsal de la arteria radial entra por el polo distal) → las fracturas del polo proximal y del cuello tienen riesgo de pseudoartrosis y necrosis avascular del fragmento proximal.',
      'Semilunar: necrosis avascular idiopática = enfermedad de Kienböck (asociada a varianza cubital negativa).',
      'Luxación perilunar / luxación del semilunar: lesión grave frecuentemente inadvertida; en la Rx lateral el semilunar "vuelca" (signo de la taza volcada).'
    ],
    vascular: [
      'Arcos palmares superficial (predominio cubital) y profundo (predominio radial): la doble irrigación de la mano permite el test de Allen.',
      'Rama dorsal de la arteria radial en la tabaquera anatómica: referencia y fuente del escafoides.'
    ],
    nerviosa: [
      'Nervio mediano en el túnel carpiano (bajo el retináculo flexor, con 9 tendones flexores): síndrome del túnel carpiano agudo tras fractura de radio distal = urgencia descompresiva.',
      'Rama motora tenar (recurrente) del mediano: oposición del pulgar.',
      'Nervio cubital en el canal de Guyon (motor de interóseos, aductor del pulgar, hipotenar): en riesgo en fractura del gancho del ganchoso.',
      'Rama sensitiva dorsal del radial: dorso radial de la mano.'
    ],
    lesiones: [
      'Fractura de radio distal (Colles) → síndrome del túnel carpiano agudo; también rotura tardía del extensor largo del pulgar (tubérculo de Lister).',
      'Fractura de escafoides con Rx inicial normal → inmovilizar y repetir imagen (o RM) ante dolor en tabaquera anatómica.',
      'Fractura del gancho del ganchoso → nervio cubital en Guyon.',
      'Fractura del 5.º metacarpiano ("boxeador"): frecuente; descartar herida por mordedura ("fight bite") sobre la articulación MCF.'
    ]
  },
  {
    id: 'pelvis',
    nombre: 'Pelvis y acetábulo',
    claves: ['pelvis', 'anillo pelvico', 'anillo pélvico', 'acetabulo', 'acetábulo', 'sacro', 'iliaco', 'ilíaco', 'pubis', 'isquion', 'corona mortis', 'open book'],
    osea: [
      'Anillo pélvico: dos huesos coxales (ilion, isquion, pubis) y sacro, unidos por la sínfisis y las articulaciones sacroilíacas. La estabilidad depende de los ligamentos sacroilíacos posteriores (los más fuertes del cuerpo), sacroespinoso y sacrotuberoso.',
      'Clasificación de Young-Burgess por mecanismo: compresión lateral (LC), compresión anteroposterior (APC, "libro abierto") y cizallamiento vertical (VS).',
      'Acetábulo: columnas anterior y posterior (Judet-Letournel); la pared posterior es la fractura acetabular más frecuente (luxación posterior de cadera).',
      'Una fractura desplazada del anillo implica al menos dos puntos de lesión del anillo.'
    ],
    vascular: [
      'La hemorragia de las fracturas pélvicas es venosa en ~80-85% (plexo venoso presacro) y de hueso esponjoso; arterial en 10-15%.',
      'Arteria glútea superior (rama de la ilíaca interna) en la escotadura ciática mayor: la lesión arterial más frecuente en fracturas del anillo posterior y en fracturas acetabulares.',
      'Arteria pudenda interna y obturatriz: en riesgo en fracturas de ramas pubianas.',
      'Corona mortis: anastomosis retropúbica entre vasos obturadores e ilíacos externos/epigástricos inferiores (presente hasta en 30-80%); riesgo en el abordaje anterior (Stoppa) y en la colocación de tornillos en rama superior.',
      'Fractura pélvica inestable + shock: faja pélvica/cierre del anillo, protocolo de transfusión masiva, angioembolización o packing preperitoneal según protocolo.'
    ],
    nerviosa: [
      'Plexo lumbosacro sobre el ala sacra: la raíz L5 cruza el ala del sacro (en riesgo en fracturas sacras y en tornillos iliosacros mal posicionados).',
      'Fracturas sacras (clasificación de Denis): zona II (transforaminal) y III (central) con riesgo neurológico creciente; zona III se asocia a disfunción vesical/intestinal y síndrome de cola de caballo.',
      'Nervio ciático: sale por la escotadura ciática mayor bajo el piriforme; en riesgo en fracturas de pared posterior del acetábulo y luxación posterior de cadera (explorar el peroneo común, su componente más vulnerable).',
      'Nervio femoral y cutáneo femoral lateral: en riesgo en abordajes anteriores (ilioinguinal).',
      'Nervio obturador: junto al agujero obturador, riesgo en fracturas de ramas.'
    ],
    lesiones: [
      'APC / libro abierto → plexo venoso presacro, inestabilidad hemodinámica.',
      'Fractura del anillo posterior → a. glútea superior, raíz L5.',
      'Pared posterior de acetábulo / luxación posterior de cadera → n. ciático (hasta 10-15%).',
      'Fractura sacra transforaminal → raíces sacras; central → cola de caballo.',
      'Fractura pélvica + hematuria/uretrorragia → lesión urológica asociada (uretra membranosa en el varón).'
    ]
  },
  {
    id: 'cadera-femur-proximal',
    nombre: 'Cadera y fémur proximal',
    claves: ['cadera', 'femur proximal', 'fémur proximal', 'cuello femoral', 'cabeza femoral', 'pertrocanterica', 'pertrocantérica', 'intertrocanterica', 'intertrocantérica', 'subtrocanterica', 'subtrocantérica', 'garden', 'luxacion de cadera', 'luxación de cadera', 'necrosis avascular cadera'],
    osea: [
      'Fémur proximal: cabeza, cuello, trocánter mayor (glúteos medio y menor, piriforme, obturadores-géminos) y menor (psoas ilíaco).',
      'Ángulo cervicodiafisario ~125-135°, anteversión femoral ~10-15°.',
      'Fracturas intracapsulares (subcapital, transcervical) vs extracapsulares (pertrocantérica, subtrocantérica): la distinción define el riesgo vascular y el implante.',
      'Garden I-IV para fracturas de cuello (desplazamiento); calcar femoral: lámina ósea densa posteromedial que transmite carga.',
      'Subtrocantéricas: deformidad típica en flexión-abducción-rotación externa del fragmento proximal (psoas, glúteos, rotadores).'
    ],
    vascular: [
      'Irrigación de la cabeza femoral en el adulto: predominio de la arteria circunfleja femoral medial (rama profunda) → arterias retinaculares posterosuperiores que ascienden por el cuello bajo la sinovial; aporte menor de la circunfleja lateral y mínimo de la arteria del ligamento redondo.',
      'Las fracturas intracapsulares desplazadas interrumpen las retinaculares → necrosis avascular (10-45%) y pseudoartrosis; por eso en el paciente mayor desplazado se prefiere artroplastia y en el joven la reducción anatómica urgente.',
      'La luxación de cadera es una urgencia: reducir antes de 6 horas reduce el riesgo de necrosis avascular.',
      'Las extracapsulares (pertrocantéricas) asientan en hueso esponjoso bien irrigado: consolidan casi siempre, sin riesgo relevante de necrosis.'
    ],
    nerviosa: [
      'Nervio ciático: emerge bajo el piriforme, desciende posterior a la articulación; en riesgo en luxación posterior y en el abordaje posterior (Kocher-Langenbeck).',
      'Nervio femoral, con la arteria y vena femorales, anterior a la articulación (VAN de lateral a medial: nervio-arteria-vena): en riesgo en luxación anterior y abordajes anteriores.',
      'Nervio glúteo superior: entre glúteos medio y menor, ~5 cm proximal al trocánter mayor — limita la extensión proximal del abordaje lateral (Hardinge); su lesión da marcha de Trendelenburg.',
      'Nervio cutáneo femoral lateral: en riesgo en el abordaje anterior directo (Hueter).'
    ],
    lesiones: [
      'Fractura intracapsular desplazada / luxación de cadera → necrosis avascular de la cabeza femoral.',
      'Luxación posterior de cadera (rodilla contra tablero) → n. ciático; buscar fractura de pared posterior del acetábulo.',
      'Abordaje posterior → n. ciático; abordaje lateral → n. glúteo superior; abordaje anterior → n. cutáneo femoral lateral.',
      'Fractura de cadera en el anciano: movilización y cirugía precoz (<48 h) reducen mortalidad y complicaciones.'
    ]
  },
  {
    id: 'muslo',
    nombre: 'Muslo (diáfisis femoral)',
    claves: ['muslo', 'femur', 'fémur', 'diafisis femoral', 'diáfisis femoral', 'hiato aductor', 'canal de hunter'],
    osea: [
      'Diáfisis femoral: curvatura anterior (antecurvatum) y línea áspera posterior (inserción de aductores y tabiques intermusculares) — referencia de reducción rotacional.',
      'Fractura de diáfisis femoral = alta energía en el joven; en el anciano o con fractura atípica pensar en hueso patológico o bifosfonatos.',
      'Siempre incluir cadera y rodilla en las radiografías: hasta 1-9% asocia fractura de cuello femoral ipsilateral.'
    ],
    vascular: [
      'Arteria femoral superficial: desciende por el canal de los aductores (Hunter) y atraviesa el hiato del aductor mayor hacia el hueco poplíteo — punto de relativa fijación donde puede lesionarse en fracturas del tercio distal.',
      'Arteria femoral profunda y sus perforantes: irrigan los compartimentos del muslo, sangrado importante en fracturas diafisarias.',
      'Una fractura de fémur puede secuestrar 1-1,5 L de sangre: contribuye al shock en el politraumatizado.',
      'Embolia grasa: fracturas diafisarias de fémur son la causa clásica (hipoxemia + deterioro neurológico + petequias).'
    ],
    nerviosa: [
      'Nervio ciático: desciende por el compartimento posterior entre los isquiotibiales; rara vez se lesiona en fracturas cerradas de diáfisis.',
      'Nervio femoral y safeno: compartimento anterior/canal aductor.',
      'Nervio pudendo: riesgo de neurapraxia por tracción contra el poste perineal en la mesa ortopédica (limitar tiempo de tracción).'
    ],
    lesiones: [
      'Fractura de tercio distal de fémur → a. femoral en el hiato aductor / a. poplítea.',
      'Fractura diafisaria bilateral o en politrauma → shock hipovolémico, embolia grasa, SDRA: fijación precoz según estado fisiológico (damage control vs fijación definitiva).',
      'Tracción prolongada en mesa ortopédica → n. pudendo.'
    ]
  },
  {
    id: 'rodilla',
    nombre: 'Rodilla',
    claves: ['rodilla', 'rotula', 'rótula', 'patela', 'platillo tibial', 'platillos tibiales', 'luxacion de rodilla', 'luxación de rodilla', 'popliteo', 'poplíteo', 'schatzker'],
    osea: [
      'Fémur distal (cóndilos), platillos tibiales (Schatzker I-VI; el lateral se fractura más) y rótula (mayor sesamoideo del cuerpo; el retináculo extensor puede preservar la extensión activa en fracturas no desplazadas).',
      'Estabilizadores: LCA, LCP, colaterales medial y lateral, esquina posterolateral, meniscos.',
      'Luxación de rodilla = rotura de al menos 3 de los 4 estabilizadores principales; puede reducirse espontáneamente antes de llegar — sospecharla ante inestabilidad multiligamentaria.'
    ],
    vascular: [
      'Arteria poplítea: fija proximalmente en el hiato aductor y distalmente en el arco del sóleo → no puede desplazarse y se lesiona en la luxación de rodilla (hasta 20-40% en series clásicas) y en fracturas desplazadas de fémur distal/platillos.',
      'Ante luxación de rodilla: examen vascular seriado + índice tobillo-brazo (ITB); ITB < 0,9 → angiografía/angioTC. Isquemia > 6-8 h → tasa de amputación muy alta.',
      'Geniculadas (red anastomótica): insuficientes para suplir una poplítea ocluida.',
      'Fractura de platillos tibiales Schatzker IV-VI: alta energía, vigilar lesión vascular y síndrome compartimental.'
    ],
    nerviosa: [
      'Nervio peroneo común: rodea el cuello del peroné, subcutáneo → el nervio más lesionado de la extremidad inferior (luxación de rodilla ~25%, fracturas del cuello del peroné, lesión por varo forzado, yesos ajustados).',
      'Lesión del peroneo común: pie caído (déficit de dorsiflexión y eversión) e hipoestesia del dorso del pie.',
      'Nervio tibial: profundo en el hueco poplíteo con los vasos; se lesiona menos.',
      'Exploración obligada del peroneo en toda luxación de rodilla, fractura de platillo lateral y lesión de esquina posterolateral.'
    ],
    lesiones: [
      'Luxación de rodilla → a. poplítea (ITB a todos) y n. peroneo común.',
      'Fractura-luxación de platillos tibiales (Schatzker IV) → a. poplítea.',
      'Varo forzado / esquina posterolateral → n. peroneo común.',
      'Platillos de alta energía → síndrome compartimental de pierna.'
    ]
  },
  {
    id: 'pierna',
    nombre: 'Pierna (tibia y peroné)',
    claves: ['pierna', 'tibia', 'perone', 'peroné', 'compartimental', 'sindrome compartimental', 'síndrome compartimental', 'fasciotomia', 'fasciotomía'],
    osea: [
      'Tibia: borde anteromedial subcutáneo (fracturas expuestas frecuentes; clasificación de Gustilo-Anderson). Es la fractura diafisaria de hueso largo más frecuente.',
      'Peroné: soporta ~10-15% de la carga; su cabeza/cuello es referencia del peroneo común.',
      'La irrigación endóstica de la tibia (a. nutricia de la tibial posterior) se lesiona en fracturas desplazadas: tercio distal con consolidación lenta.'
    ],
    vascular: [
      'Trifurcación: la poplítea da la tibial anterior (perfora la membrana interósea al compartimento anterior) y el tronco tibioperoneo (tibial posterior y peronea).',
      'Fracturas de tibia proximal/alta energía: riesgo de lesión de la trifurcación.',
      'La pierna es EL sitio clásico del síndrome compartimental: 4 compartimentos — anterior (tibial anterior, extensores, n. peroneo profundo, a. tibial anterior), lateral (peroneos, n. peroneo superficial), posterior superficial (gastrocnemio-sóleo, n. sural) y posterior profundo (tibial posterior, flexores, n. tibial, vasos tibiales posteriores y peroneos).',
      'Diagnóstico compartimental: dolor desproporcionado + dolor al estiramiento pasivo (signos precoces); presión delta (diastólica - compartimental) < 30 mmHg. El pulso conservado NO lo descarta. Tratamiento: fasciotomía urgente de los 4 compartimentos (doble incisión).'
    ],
    nerviosa: [
      'Nervio peroneo profundo (compartimento anterior): 1.ª comisura dorsal — primer territorio sensitivo afectado en el compartimental anterior.',
      'Nervio peroneo superficial (compartimento lateral): dorso del pie.',
      'Nervio tibial (posterior profundo): planta del pie.',
      'Nervio sural: posterolateral, entre las cabezas del gastrocnemio; riesgo en abordajes posterolaterales y cirugía del Aquiles.'
    ],
    lesiones: [
      'Fractura de tibia (incluso cerrada o de baja energía) → síndrome compartimental: la causa más frecuente.',
      'Compartimental anterior → hipoestesia de la 1.ª comisura + déficit de dorsiflexión.',
      'Fractura expuesta de tibia: antibiótico precoz (<1-3 h), profilaxis antitetánica, lavado y cobertura según Gustilo.'
    ]
  },
  {
    id: 'tobillo-pie',
    nombre: 'Tobillo y pie',
    claves: ['tobillo', 'pie', 'maleolo', 'maléolo', 'sindesmosis', 'astragalo', 'astrágalo', 'talus', 'calcaneo', 'calcáneo', 'lisfranc', 'chopart', 'jones', 'hawkins', 'weber', 'maisonneuve'],
    osea: [
      'Mortaja del tobillo: maléolo medial (tibial), maléolo lateral (peroneo) y pilón tibial; estabilizada por la sindesmosis (ligamentos tibioperoneos y membrana interósea), deltoideo medial y complejo lateral (PAA, PC, PAP).',
      'Weber A/B/C según altura de la fractura del peroné respecto de la sindesmosis; Maisonneuve: fractura del peroné proximal + lesión de sindesmosis y medial (palpar SIEMPRE el peroné proximal).',
      'Astrágalo: sin inserciones musculares, 60% cubierto de cartílago; irrigación retrógrada (a. del canal del tarso de la tibial posterior, a. del seno del tarso, rama deltoidea) → fracturas del cuello: necrosis avascular del cuerpo (clasificación de Hawkins; el signo de Hawkins en la Rx indica vascularización conservada).',
      'Calcáneo: fractura por caída de altura (ángulo de Böhler 20-40°, disminuye en fracturas); asociar fracturas de meseta tibial, pilón y columna lumbar (hasta 10%).',
      'Lisfranc (tarsometatarsiana): la base del 2.º metatarsiano es la clave; diastasis 1.º-2.º en Rx con carga. Fractura de la base del 5.º MTT: avulsión (peroneo corto) vs Jones (unión metafisodiafisaria, riesgo de pseudoartrosis).'
    ],
    vascular: [
      'Arteria tibial posterior: retromaleolar medial (tobillo posteromedial: Tibial posterior, flexor de los Dedos, arteria-vena-nervio tibial, flexor del Hallux).',
      'Arteria dorsal del pie (pedia): continuación de la tibial anterior, lateral al extensor largo del hallux.',
      'Arteria peronea: rama perforante cerca de la sindesmosis.',
      'Fractura-luxación de tobillo: reducir de inmediato para proteger piel y ejes vasculares; la piel del tobillo tiene poca cobertura y sufre necrosis con luxaciones no reducidas.',
      'Lisfranc: la arteria dorsal del pie da la rama plantar profunda entre 1.º y 2.º MTT — puede lesionarse con hematoma plantar (signo sugestivo de Lisfranc).'
    ],
    nerviosa: [
      'Nervio tibial en el túnel del tarso (retináculo flexor retromaleolar medial): planta del pie.',
      'Nervio peroneo superficial: cruza el campo de los abordajes anterolaterales de tobillo (riesgo iatrogénico frecuente).',
      'Nervio peroneo profundo con la pedia: 1.ª comisura dorsal.',
      'Nervio sural: retromaleolar lateral — riesgo en abordaje lateral extendido de calcáneo y cirugía del Aquiles.',
      'Nervio safeno (rama del femoral): maléolo medial.'
    ],
    lesiones: [
      'Fractura de cuello de astrágalo (Hawkins II-IV) → necrosis avascular del cuerpo.',
      'Fractura-luxación de tobillo no reducida → sufrimiento cutáneo y compromiso vascular.',
      'Caída de altura con fractura de calcáneo → buscar lesión de columna lumbar y meseta tibial.',
      'Abordaje lateral extendido de calcáneo → n. sural y necrosis del colgajo (esperar arruga cutánea).',
      'Dolor en mediopié + equimosis plantar → Lisfranc hasta demostrar lo contrario.'
    ]
  },
  {
    id: 'columna',
    nombre: 'Columna vertebral',
    claves: ['columna', 'vertebra', 'vértebra', 'cervical', 'toracica', 'torácica', 'lumbar', 'medula', 'médula', 'cola de caballo', 'odontoides', 'atlas', 'axis', 'jefferson', 'hangman', 'chance', 'burst', 'estallido', 'adamkiewicz'],
    osea: [
      'C1 (atlas) sin cuerpo: fractura de Jefferson (estallido por carga axial). C2 (axis): odontoides (Anderson-D\'Alonzo I-III; el tipo II tiene riesgo de pseudoartrosis) y espondilolistesis traumática del arco (fractura del "ahorcado", hiperextensión).',
      'Modelo de las tres columnas de Denis (anterior, media, posterior): la lesión de dos o más columnas define inestabilidad; hoy se usan TLICS/SLIC para decidir tratamiento.',
      'Fractura por estallido (burst): falla de columna anterior y media con retropulsión de muro posterior al canal.',
      'Fractura de Chance (flexión-distracción, cinturón de seguridad): transversal por las tres columnas; hasta 50% asocia lesión intraabdominal.',
      'La transición toracolumbar (T10-L2) concentra las fracturas por su cambio de rigidez.'
    ],
    vascular: [
      'Arterias vertebrales: por los forámenes transversos C6-C1 — en riesgo en fracturas cervicales que comprometen el foramen transverso y en luxaciones facetarias (disección vertebral: considerar angioTC).',
      'Arteria de Adamkiewicz (radicular magna, habitualmente T9-L2 izquierda): principal aporte de la médula toracolumbar; su compromiso (trauma, cirugía, aorta) causa síndrome medular anterior.',
      'Síndrome medular anterior: pérdida motora y termoalgésica con cordones posteriores (propiocepción/vibración) conservados — el de peor pronóstico de los síndromes incompletos.',
      'Shock neurogénico (lesión cervical/torácica alta): hipotensión CON bradicardia por pérdida simpática — distinguirlo del shock hipovolémico (hipotensión con taquicardia) en el politraumatizado.'
    ],
    nerviosa: [
      'La médula termina en el cono medular (L1-L2 en el adulto); por debajo, cola de caballo (raíces = lesión de motoneurona inferior, mejor pronóstico relativo, pero el síndrome de cola de caballo es urgencia quirúrgica: anestesia en silla de montar, retención urinaria, arreflexia).',
      'Síndrome centromedular (mayores, hiperextensión con canal estrecho): debilidad de miembros superiores > inferiores, el síndrome incompleto más frecuente.',
      'Brown-Séquard (hemisección): parálisis y propiocepción ipsilateral, termoalgesia contralateral — el de mejor pronóstico.',
      'Shock medular: arreflexia transitoria infralesional; su fin lo marca el retorno del reflejo bulbocavernoso — hasta entonces no puede clasificarse la lesión como completa (ASIA).',
      'Niveles clave: C4 diafragma; C5 deltoides/bíceps; C6 extensión de muñeca; C7 tríceps; C8 flexores de dedos; T1 interóseos; L2 psoas; L3-L4 cuádriceps; L4 tibial anterior; L5 extensor del hallux; S1 flexión plantar.'
    ],
    lesiones: [
      'Fractura cervical con compromiso del foramen transverso o luxación facetaria → arteria vertebral (angioTC).',
      'Estallido toracolumbar con retropulsión → cono medular / cola de caballo según nivel.',
      'Chance / cinturón de seguridad → lesión visceral abdominal asociada.',
      'Hiperextensión en canal estrecho → síndrome centromedular.',
      'Fractura de calcáneo o caída de altura → cribar columna toracolumbar.'
    ]
  }
];

function normalizar(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function buscarRegion(texto) {
  const q = normalizar(texto);
  if (!q) return null;
  return REGIONES.find(r =>
    normalizar(r.id) === q ||
    normalizar(r.nombre).includes(q) ||
    r.claves.some(c => normalizar(c) === q || q.includes(normalizar(c)))
  ) || null;
}

const SECCIONES = [
  ['osea', '🦴 Anatomía ósea'],
  ['vascular', '🩸 Anatomía vascular'],
  ['nerviosa', '⚡ Anatomía nerviosa'],
  ['lesiones', '⚠️ Asociaciones lesionales clásicas']
];

function formatearRegion(region, tema) {
  const t = normalizar(tema);
  const secciones = SECCIONES.filter(([clave]) => {
    if (!t) return true;
    if (t.startsWith('ose') || t.startsWith('hues')) return clave === 'osea';
    if (t.startsWith('vasc') || t.startsWith('arter') || t.startsWith('ven')) return clave === 'vascular';
    if (t.startsWith('nerv') || t.startsWith('neur')) return clave === 'nerviosa';
    if (t.startsWith('lesion') || t.startsWith('asocia') || t.startsWith('complic')) return clave === 'lesiones';
    return true;
  });

  const partes = [`REFERENCIA ANATÓMICA TRAUMATOLÓGICA — ${region.nombre.toUpperCase()}`];
  for (const [clave, titulo] of secciones) {
    partes.push('', titulo, ...region[clave].map(item => `• ${item}`));
  }
  partes.push('', 'ℹ️ Material de referencia educativa: no reemplaza el juicio clínico ni la evaluación del paciente.');
  return partes.join('\n');
}

function buscarTexto(consulta) {
  const q = normalizar(consulta);
  if (!q) return [];
  const hallazgos = [];
  for (const region of REGIONES) {
    for (const [clave, titulo] of SECCIONES) {
      for (const item of region[clave]) {
        if (normalizar(item).includes(q)) {
          hallazgos.push({ region: region.nombre, seccion: titulo, item });
        }
      }
    }
  }
  return hallazgos;
}

function indiceRegiones() {
  return [
    'REFERENCIA ANATÓMICA TRAUMATOLÓGICA — REGIONES DISPONIBLES',
    '',
    ...REGIONES.map(r => `• ${r.id} — ${r.nombre}`),
    '',
    'Usá el argumento `region` con alguno de estos nombres (o un alias: "escafoides", "supracondílea", "poplítea"...),',
    'el argumento `tema` para filtrar (osea | vascular | nerviosa | lesiones),',
    'o `buscar` con texto libre (ej: "nervio radial", "necrosis avascular").'
  ].join('\n');
}

function consultar({ region, tema, buscar } = {}) {
  if (buscar) {
    const hallazgos = buscarTexto(buscar);
    if (!hallazgos.length) {
      return `Sin resultados para "${buscar}".\n\n${indiceRegiones()}`;
    }
    return [
      `RESULTADOS PARA "${buscar}" (${hallazgos.length})`,
      '',
      ...hallazgos.map(h => `[${h.region} · ${h.seccion.replace(/^[^ ]+ /, '')}]\n• ${h.item}`),
      '',
      'ℹ️ Material de referencia educativa: no reemplaza el juicio clínico ni la evaluación del paciente.'
    ].join('\n\n');
  }

  if (region) {
    const encontrada = buscarRegion(region);
    if (!encontrada) {
      return `No se encontró la región "${region}".\n\n${indiceRegiones()}`;
    }
    return formatearRegion(encontrada, tema);
  }

  return indiceRegiones();
}

module.exports = { REGIONES, consultar, buscarRegion };
