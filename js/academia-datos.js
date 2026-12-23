/* ==========================================================
   SER — Academia: contenido del Módulo 1
   Cada lección: bloques (texto, ejemplo, ciencia, clave), quiz de
   3 preguntas y fuentes. Revisado por Sebastián Roldán Espinosa,
   Profesional en Deporte.
   ========================================================== */
const ACADEMIA = [
  {
    id: 'm1', titulo: 'Módulo 1 · Las bases', descripcion: 'Lo que necesitas entender para comer y entrenar con sentido.',
    lecciones: [
      {
        id: 'caloria', titulo: '¿Qué es una caloría?', icono: '🔥', minutos: 3,
        bloques: [
          { tipo: 'texto', titulo: 'La energía de la comida', texto: 'Una caloría es una unidad de energía. Cuando una etiqueta dice «250 kcal», habla de cuánta energía le da ese alimento a tu cuerpo. En el día a día decimos «calorías» para referirnos a kilocalorías (kcal).' },
          { tipo: 'lista', titulo: 'Cuánta energía da cada gramo', items: ['Proteína: 4 kcal por gramo', 'Carbohidratos: 4 kcal por gramo', 'Grasa: 9 kcal por gramo', 'Alcohol: 7 kcal por gramo'] },
          { tipo: 'texto', titulo: 'En qué gastas esa energía', texto: 'Tu cuerpo gasta calorías todo el día: para mantenerte vivo (metabolismo basal, la mayor parte), para digerir la comida, para entrenar y para moverte en tu vida diaria (caminar, trabajar, subir escaleras). Ese último punto, los pasos del día, puede cambiar mucho de una persona a otra.' },
          { tipo: 'ejemplo', texto: 'Una arepa mediana tiene unas 160 kcal: 32 g de carbohidratos (128 kcal), 3 g de proteína (12 kcal) y 2 g de grasa (18 kcal). Si sumas, da 158: así se calculan las calorías de cualquier comida.' },
          { tipo: 'clave', texto: 'Las calorías deciden si subes, bajas o mantienes tu peso. Los macronutrientes (proteína, carbohidratos y grasa) deciden de qué está hecho ese peso.' },
        ],
        quiz: [
          { p: '¿Cuántas calorías tiene 1 gramo de grasa?', o: ['4 kcal', '7 kcal', '9 kcal'], c: 2, e: 'La grasa tiene 9 kcal por gramo, más del doble que la proteína y los carbohidratos.' },
          { p: 'Un alimento tiene 10 g de proteína y 10 g de carbohidratos. ¿Cuántas calorías aporta?', o: ['40 kcal', '80 kcal', '130 kcal'], c: 1, e: '10 × 4 + 10 × 4 = 80 kcal.' },
          { p: '¿Qué parte del gasto diario es la más grande en casi todas las personas?', o: ['El entrenamiento', 'El metabolismo basal', 'La digestión'], c: 1, e: 'Mantenerte vivo (respirar, el corazón, el cerebro…) es la mayor parte del gasto del día.' },
        ],
        fuentes: [],
      },
      {
        id: 'deficit', titulo: 'Déficit calórico', icono: '📉', minutos: 4,
        bloques: [
          { tipo: 'texto', titulo: 'Qué es', texto: 'Estás en déficit calórico cuando comes menos energía de la que gastas. Tu cuerpo saca la diferencia de sus reservas, sobre todo de la grasa. Es la única forma de perder grasa: no hay alimento ni suplemento que la reemplace.' },
          { tipo: 'texto', titulo: 'A qué ritmo', texto: 'Más rápido no es mejor. Si bajas muy rápido, una parte de lo que pierdes es músculo. Para personas que entrenan, la recomendación es perder entre 0,5 % y 1 % del peso por semana.' },
          { tipo: 'ciencia', texto: 'Una revisión sobre la preparación de culturistas recomienda perder entre 0,5 y 1 % del peso por semana para conservar el máximo de músculo.', fuente: 0 },
          { tipo: 'ejemplo', texto: 'Si pesas 80 kg, tu meta es bajar entre 0,4 y 0,8 kg por semana. Si gastas 2.600 kcal al día, empezar con unas 2.100 kcal (500 menos) es un buen punto de partida.' },
          { tipo: 'lista', titulo: 'Cómo cuidar el músculo en déficit', items: ['Comer suficiente proteína (lo ves en la lección de proteínas).', 'Seguir entrenando con pesas y tratando de mantener tus cargas.', 'Pesarte varios días y mirar el promedio de la semana, no un solo día.'] },
          { tipo: 'clave', texto: 'Déficit moderado, proteína alta y pesas: esa es la fórmula para que lo que baje sea grasa y no músculo.' },
        ],
        quiz: [
          { p: '¿Qué significa estar en déficit calórico?', o: ['Comer menos de lo que gastas', 'No comer carbohidratos', 'Comer solo una vez al día'], c: 0, e: 'Déficit es una diferencia de energía: comes menos de lo que gastas, sin importar cuándo ni qué.' },
          { p: 'Pesas 90 kg. ¿Cuál ritmo de pérdida es el recomendado?', o: ['0,45 a 0,9 kg por semana', '2 kg por semana', '3 kg por semana'], c: 0, e: 'Entre 0,5 y 1 % de 90 kg es entre 0,45 y 0,9 kg por semana.' },
          { p: '¿Por qué no conviene bajar de peso muy rápido?', o: ['Porque da hambre', 'Porque se pierde más músculo', 'Porque el agua no se va'], c: 1, e: 'Con déficits muy grandes, una parte mayor de lo que pierdes es músculo.' },
        ],
        fuentes: [{ texto: 'Helms y col. 2014 · Recomendaciones para la preparación de culturistas', url: 'https://jissn.biomedcentral.com/articles/10.1186/1550-2783-11-20' }],
      },
      {
        id: 'superavit', titulo: 'Superávit calórico', icono: '📈', minutos: 4,
        bloques: [
          { tipo: 'texto', titulo: 'Qué es', texto: 'Estás en superávit calórico cuando comes más energía de la que gastas. Ese extra, junto con el entrenamiento, le da a tu cuerpo material para construir músculo. Es la fase que en el gimnasio llaman «volumen».' },
          { tipo: 'texto', titulo: 'No es comer todo lo que quieras', texto: 'El músculo crece despacio. Si comes mucho más de lo necesario, el exceso se guarda como grasa. Un superávit pequeño es suficiente.' },
          { tipo: 'ciencia', texto: 'Una revisión para culturistas naturales recomienda comer entre 10 y 20 % más de tu mantenimiento y buscar subir entre 0,25 y 0,5 % del peso por semana; los más avanzados, en la parte baja.', fuente: 0 },
          { tipo: 'ejemplo', texto: 'Si pesas 70 kg y mantienes con 2.500 kcal, come entre 2.750 y 3.000 kcal y apunta a subir entre 175 y 350 g por semana.' },
          { tipo: 'clave', texto: 'Entre más años llevas entrenando, más lento creces: tu superávit debe ser más pequeño.' },
        ],
        quiz: [
          { p: '¿Qué es un superávit calórico?', o: ['Comer más de lo que gastas', 'Comer más proteína', 'Entrenar más días'], c: 0, e: 'Es una diferencia de energía a favor: entra más de lo que sale.' },
          { p: 'Si mantienes con 2.500 kcal, ¿cuál es un superávit razonable?', o: ['2.750 a 3.000 kcal', '4.000 kcal', '5.000 kcal'], c: 0, e: 'Entre 10 y 20 % por encima del mantenimiento: de 2.750 a 3.000 kcal.' },
          { p: '¿Qué pasa si el superávit es demasiado grande?', o: ['Creces el doble de rápido', 'Ganas más grasa', 'No pasa nada'], c: 1, e: 'El músculo tiene un límite de velocidad; lo que sobra se guarda como grasa.' },
        ],
        fuentes: [{ texto: 'Iraki y col. 2019 · Nutrición para culturistas fuera de temporada', url: 'https://pubmed.ncbi.nlm.nih.gov/31247944/' }],
      },
      {
        id: 'proteinas', titulo: 'Proteínas', icono: '🍗', minutos: 4,
        bloques: [
          { tipo: 'texto', titulo: 'Para qué sirven', texto: 'Las proteínas son los ladrillos del músculo. Cuando entrenas, generas el estímulo; la proteína pone el material para reparar y construir. También ayudan a sentirte lleno.' },
          { tipo: 'texto', titulo: 'Cuánta necesitas', texto: 'Para ganar músculo, unos 1,6 g por kilo de peso al día cubren a la mayoría. En déficit conviene subir un poco, porque ayuda a no perder músculo.' },
          { tipo: 'ciencia', texto: 'Un metaanálisis de 49 estudios encontró que, por encima de unos 1,6 g por kilo al día, la proteína ya no sumaba más masa muscular.', fuente: 0 },
          { tipo: 'ciencia', texto: 'Una revisión en atletas entrenados que hacen dieta recomienda entre 2,3 y 3,1 g por kilo de masa magra.', fuente: 1 },
          { tipo: 'lista', titulo: 'Buenas fuentes', items: ['Pollo, pescado, carne magra y huevos', 'Atún, yogur griego y quesos frescos', 'Fríjoles y lentejas (traen carbohidratos también)', 'Proteína en polvo, si no llegas con la comida'] },
          { tipo: 'ejemplo', texto: 'Si pesas 75 kg: 75 × 1,6 = 120 g de proteína al día. Equivale a unos 400 g de pechuga de pollo, o a la suma de pollo, huevos y yogur repartidos en el día.' },
          { tipo: 'clave', texto: 'Empieza por llegar a 1,6 g por kilo todos los días. En definición, apunta un poco más alto.' },
        ],
        quiz: [
          { p: '¿Cuánta proteína al día cubre a la mayoría para ganar músculo?', o: ['0,8 g por kilo', '1,6 g por kilo', '4 g por kilo'], c: 1, e: 'Por encima de 1,6 g/kg el beneficio extra fue muy pequeño en el metaanálisis.' },
          { p: 'Pesas 80 kg. ¿Cuánta proteína necesitas como mínimo?', o: ['80 g', '128 g', '250 g'], c: 1, e: '80 × 1,6 = 128 g al día.' },
          { p: '¿Por qué subir la proteína en déficit?', o: ['Porque engorda menos', 'Porque ayuda a conservar el músculo', 'Porque quema grasa sola'], c: 1, e: 'En déficit, más proteína ayuda a que lo que pierdas sea grasa y no músculo.' },
        ],
        fuentes: [
          { texto: 'Morton y col. 2018 · Proteína y ganancia muscular (metaanálisis)', url: 'https://pubmed.ncbi.nlm.nih.gov/28698222/' },
          { texto: 'Helms y col. 2014 · Proteína en déficit en atletas entrenados', url: 'https://pubmed.ncbi.nlm.nih.gov/24092765/' },
        ],
      },
      {
        id: 'carbohidratos', titulo: 'Carbohidratos', icono: '🍚', minutos: 3,
        bloques: [
          { tipo: 'texto', titulo: 'Tu combustible', texto: 'Los carbohidratos son la energía preferida de tus músculos cuando entrenas fuerte. Se guardan en el músculo y el hígado como glucógeno, y se gastan en cada serie pesada.' },
          { tipo: 'texto', titulo: 'No engordan por sí solos', texto: 'Ningún alimento engorda solo: lo que hace subir de peso es comer más calorías de las que gastas. Los carbohidratos se pueden ajustar según tu objetivo, pero quitarlos del todo suele bajar tu rendimiento en el gimnasio.' },
          { tipo: 'lista', titulo: 'Buenas fuentes', items: ['Arroz, papa, yuca y plátano', 'Arepa, avena y pasta', 'Frutas', 'Fríjoles y lentejas'] },
          { tipo: 'ejemplo', texto: 'Antes de un entreno de pierna, un plato con arroz o papa te da energía para mover más peso. Después del entreno, ayudan a recuperar el glucógeno.' },
          { tipo: 'clave', texto: 'Pon la mayor parte de tus carbohidratos cerca del entrenamiento: rindes más y recuperas mejor.' },
        ],
        quiz: [
          { p: '¿Dónde guarda el cuerpo los carbohidratos para entrenar?', o: ['En la grasa', 'En el músculo y el hígado', 'En los huesos'], c: 1, e: 'Se guardan como glucógeno en el músculo y el hígado.' },
          { p: '¿Los carbohidratos engordan por sí solos?', o: ['Sí, siempre', 'No: depende de las calorías totales', 'Solo de noche'], c: 1, e: 'Subes de peso cuando comes más calorías de las que gastas, vengan de donde vengan.' },
          { p: '¿Cuál es un buen momento para comer la mayor parte de tus carbohidratos?', o: ['Cerca del entrenamiento', 'Al despertar, siempre', 'Nunca'], c: 0, e: 'Cerca del entreno se usan para rendir y para recuperar.' },
        ],
        fuentes: [],
      },
      {
        id: 'grasas', titulo: 'Grasas', icono: '🥑', minutos: 3,
        bloques: [
          { tipo: 'texto', titulo: 'Necesarias, no enemigas', texto: 'Las grasas participan en la producción de hormonas, ayudan a absorber vitaminas (A, D, E y K) y forman parte de cada célula. No hay que eliminarlas.' },
          { tipo: 'texto', titulo: 'Pero son densas', texto: 'Con 9 kcal por gramo, un poco de grasa suma muchas calorías. Una cucharada de aceite tiene unas 120 kcal. Por eso conviene medirlas, sobre todo en definición.' },
          { tipo: 'lista', titulo: 'Buenas fuentes', items: ['Aguacate y aceite de oliva', 'Maní, almendras y nueces', 'Pescados grasos como el salmón', 'Huevos enteros'] },
          { tipo: 'ejemplo', texto: 'Una ensalada con 3 cucharadas de aceite suma unas 360 kcal de grasa sin que lo notes. Con una sola cucharada tienes el sabor y ahorras 240 kcal.' },
          { tipo: 'clave', texto: 'Incluye grasas buenas todos los días, pero mídelas: son el macronutriente donde más fácil se cuelan calorías.' },
        ],
        quiz: [
          { p: '¿Para qué sirven las grasas?', o: ['Solo para dar sabor', 'Para hormonas y absorber vitaminas', 'No sirven para nada'], c: 1, e: 'Participan en la producción de hormonas y en la absorción de vitaminas A, D, E y K.' },
          { p: '¿Cuántas kcal tiene una cucharada de aceite, más o menos?', o: ['20 kcal', '120 kcal', '400 kcal'], c: 1, e: 'Unos 14 g de grasa × 9 kcal ≈ 120 kcal.' },
          { p: '¿Cuál de estas es una buena fuente de grasa?', o: ['Aguacate', 'Gaseosa', 'Pan blanco'], c: 0, e: 'El aguacate aporta grasas buenas y fibra.' },
        ],
        fuentes: [],
      },
    ],
  },
  {
    id: 'm2', titulo: 'Módulo 2 · Entrenar con ciencia', descripcion: 'Cómo crecer y hacerte más fuerte sin adivinar.',
    lecciones: [
      {
        id: 'fuerza-hipertrofia', titulo: 'Fuerza máxima o hipertrofia', icono: '🏋️', minutos: 4,
        bloques: [
          { tipo: 'texto', titulo: 'Dos objetivos distintos', texto: 'La fuerza máxima es el mayor peso que puedes levantar una vez (1RM). La hipertrofia es el crecimiento del músculo. Se parecen, pero no se entrenan igual.' },
          { tipo: 'ciencia', texto: 'Un metaanálisis encontró que la fuerza máxima mejora más con cargas pesadas, mientras que el músculo crece de forma parecida con cargas pesadas o livianas, si se trabaja cerca del fallo.', fuente: 0 },
          { tipo: 'lista', titulo: 'En la práctica', items: ['Para fuerza máxima: series de 1 a 5 repeticiones con mucho peso y descansos largos (3–5 min).', 'Para hipertrofia: de 6 a 15 repeticiones, cerca del fallo (1–2 repeticiones en reserva).', 'Para ambas: base de ejercicios pesados y luego trabajo de repeticiones medias.'] },
          { tipo: 'ejemplo', texto: 'Un powerlifter hace sentadilla 5 × 3 con el 85 % de su máximo. Un culturista hace sentadilla hack 4 × 8–10 llegando cerca del fallo en cada serie.' },
          { tipo: 'clave', texto: 'Para crecer importa más el esfuerzo (llegar cerca del fallo) que el número de repeticiones exacto.' },
        ],
        quiz: [
          { p: '¿Qué es la fuerza máxima?', o: ['El mayor peso que levantas una vez', 'Hacer muchas repeticiones', 'Entrenar todos los días'], c: 0, e: 'Se mide con el 1RM: el peso máximo para una repetición.' },
          { p: 'Para hipertrofia, ¿qué importa más?', o: ['Usar siempre 1–3 repeticiones', 'Llegar cerca del fallo', 'Entrenar en ayunas'], c: 1, e: 'El músculo crece con cargas pesadas o livianas si llegas cerca del fallo.' },
          { p: '¿Con qué mejora más la fuerza máxima?', o: ['Cargas pesadas', 'Cargas muy livianas', 'Solo cardio'], c: 0, e: 'Las cargas pesadas dieron más fuerza máxima en el metaanálisis.' },
        ],
        fuentes: [{ texto: 'Schoenfeld y col. 2017 · Cargas pesadas vs. livianas (metaanálisis)', url: 'https://pubmed.ncbi.nlm.nih.gov/28834797/' }],
      },
      {
        id: 'progresion', titulo: 'Progresión de cargas', icono: '📊', minutos: 3,
        bloques: [
          { tipo: 'texto', titulo: 'La regla más importante', texto: 'Tu cuerpo se adapta a lo que le pides. Si haces siempre lo mismo, deja de cambiar. Progresar es pedirle un poco más con el tiempo: más peso o más repeticiones con buena técnica.' },
          { tipo: 'ciencia', texto: 'En personas entrenadas, subir repeticiones o subir peso dio un crecimiento muscular parecido durante 8 semanas.', fuente: 0 },
          { tipo: 'lista', titulo: 'Doble progresión, paso a paso', items: ['Elige un rango, por ejemplo 8 a 12 repeticiones.', 'Cada sesión intenta sumar 1 repetición en alguna serie.', 'Cuando todas las series llegan a 12, sube el peso y vuelve a empezar en 8.', 'Anota todo: sin registro no hay progresión.'] },
          { tipo: 'ejemplo', texto: 'Semana 1: press de banca 80 kg 3 × 8. Semana 2: 3 × 9. Semana 3: 3 × 10… Al llegar a 3 × 12, pasas a 82,5 kg 3 × 8.' },
          { tipo: 'clave', texto: 'Progresar no siempre es subir peso: una repetición más también cuenta.' },
        ],
        quiz: [
          { p: '¿Qué pasa si entrenas siempre igual?', o: ['Sigues creciendo igual', 'Tu cuerpo deja de cambiar', 'Te lesionas'], c: 1, e: 'El cuerpo se adapta y, sin un estímulo nuevo, deja de progresar.' },
          { p: 'En doble progresión, ¿cuándo subes el peso?', o: ['Cada sesión', 'Cuando todas las series llegan al tope del rango', 'Nunca'], c: 1, e: 'Primero sumas repeticiones; al tope del rango, subes el peso.' },
          { p: '¿Subir repeticiones también es progresar?', o: ['Sí', 'No, solo cuenta el peso'], c: 0, e: 'En entrenados, progresar con repeticiones dio un crecimiento parecido a progresar con peso.' },
        ],
        fuentes: [{ texto: 'Plotkin y col. 2022 · Progresar carga o repeticiones', url: 'https://peerj.com/articles/14142' }],
      },
      {
        id: 'volumen', titulo: 'Volumen: cuántas series hacer', icono: '🔢', minutos: 3,
        bloques: [
          { tipo: 'texto', titulo: 'Series efectivas', texto: 'Una serie efectiva es la que haces cerca del fallo: te quedan 0 a 3 repeticiones en reserva. Las series de calentamiento o muy fáciles casi no cuentan para crecer.' },
          { tipo: 'ciencia', texto: 'Una revisión en hombres entrenados concluyó que entre 12 y 20 series semanales por grupo muscular es una buena recomendación para la hipertrofia.', fuente: 0 },
          { tipo: 'lista', titulo: 'Cómo aplicarlo', items: ['Empieza con unas 10 a 12 series por músculo a la semana.', 'Divídelas en 2 sesiones por semana para ese músculo.', 'Sube 1 o 2 series solo si recuperas bien y dejaste de progresar.', 'En déficit, mantener 10 a 14 series suele ser suficiente.'] },
          { tipo: 'ejemplo', texto: 'Pecho: lunes press de banca 3 series + inclinado 2; jueves inclinado 3 + fondos 3 + aperturas 3. Total: 14 series efectivas a la semana.' },
          { tipo: 'clave', texto: 'Más series no siempre es mejor: lo que cuenta son las series que de verdad te exigen.' },
        ],
        quiz: [
          { p: '¿Qué es una serie efectiva?', o: ['Cualquier serie', 'Una serie cerca del fallo', 'Una serie de calentamiento'], c: 1, e: 'Cuenta la serie que haces con 0 a 3 repeticiones en reserva.' },
          { p: '¿Cuántas series por semana recomienda la revisión para hipertrofia en entrenados?', o: ['3 a 5', '12 a 20', '40 o más'], c: 1, e: 'Entre 12 y 20 series semanales por grupo muscular.' },
          { p: '¿Cómo conviene repartir las series de un músculo?', o: ['Todas en un solo día', 'En unas 2 sesiones por semana', 'Una por día'], c: 1, e: 'Dividirlas en 2 sesiones permite hacer cada serie con más calidad.' },
        ],
        fuentes: [{ texto: 'Baz-Valle y col. 2022 · Volumen semanal para hipertrofia en entrenados', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877' }],
      },
      {
        id: 'mejores-ejercicios', titulo: 'Los mejores ejercicios por músculo', icono: '🎯', minutos: 4,
        bloques: [
          { tipo: 'texto', titulo: 'El músculo estirado crece más', texto: 'Uno de los hallazgos más fuertes de los últimos años: los ejercicios que cargan el músculo en su posición más estirada suelen dar más crecimiento.' },
          { tipo: 'ciencia', texto: 'La extensión de tríceps sobre la cabeza dio bastante más crecimiento del tríceps que la extensión en polea hacia abajo, incluso con menos peso.', fuente: 0 },
          { tipo: 'ciencia', texto: 'El curl femoral sentado aumentó el volumen de los isquiotibiales un 14 %, contra 9 % del curl acostado.', fuente: 1 },
          { tipo: 'ciencia', texto: 'La elevación de talones de pie (rodilla estirada) hizo crecer mucho más la pantorrilla que la elevación sentado.', fuente: 2 },
          { tipo: 'lista', titulo: 'Cómo elegir tus ejercicios', items: ['Que carguen el músculo estirado.', 'Que sean estables, para subir peso con seguridad (máquinas y poleas ayudan).', 'Que puedas hacer con recorrido completo y buena técnica.'] },
          { tipo: 'enlace', texto: 'Mira cómo se hace cada uno en la biblioteca de ejercicios', url: 'ejercicios.html' },
          { tipo: 'clave', texto: 'No hay un ejercicio mágico: elige los que estiran el músculo, que puedas progresar y que hagas bien.' },
        ],
        quiz: [
          { p: '¿En qué posición conviene cargar el músculo para crecer más?', o: ['Estirado', 'Acortado', 'Da igual'], c: 0, e: 'Varios estudios muestran más crecimiento al cargar el músculo estirado.' },
          { p: '¿Qué curl femoral creció más en el estudio?', o: ['Acostado', 'Sentado', 'De pie'], c: 1, e: 'Sentado: +14 % contra +9 % del acostado.' },
          { p: 'Para la pantorrilla, ¿qué funcionó mejor?', o: ['Elevación sentado', 'Elevación de pie', 'Caminar'], c: 1, e: 'De pie, con la rodilla estirada, la pantorrilla trabaja más estirada.' },
        ],
        fuentes: [
          { texto: 'Maeo y col. 2023 · Tríceps sobre la cabeza vs. pushdown', url: 'https://pubmed.ncbi.nlm.nih.gov/35819335/' },
          { texto: 'Maeo y col. 2021 · Curl femoral sentado vs. acostado', url: 'https://pubmed.ncbi.nlm.nih.gov/33009197/' },
          { texto: 'Kinoshita y col. 2023 · Pantorrilla de pie vs. sentado', url: 'https://www.frontiersin.org/articles/10.3389/fphys.2023.1272106/full' },
        ],
      },
    ],
  },
];
