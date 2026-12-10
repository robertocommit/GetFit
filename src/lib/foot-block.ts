import type { Exercise, ExerciseGuide, WorkoutType } from './types';

export const footBlockVersion = 'foot-block-2026-12';

const sessions = {
  A: { title: 'Appoggio e spinta', focus: 'Tripode · leg press · polpacci' },
  B: { title: 'Controllo su una gamba', focus: 'Equilibrio · split squat · soleo' },
  C: { title: 'Appoggio sotto fatica', focus: 'Leg press · polpacci · caviglie' }
};

export function footBlockWeek(date: string): 1 | 2 | null {
  if (date >= '2026-12-01' && date <= '2026-12-05') return 1;
  if (date >= '2026-12-08' && date <= '2026-12-12') return 2;
  return null;
}

export function footBlockSession(type: WorkoutType) {
  return { ...sessions[type], cardio: 'Conta anche la camminata o la cyclette del riscaldamento.' };
}

function reps(id: string, name: string, sets: number, min: number, max: number, note: string, options: { perLeg?: boolean; bodyweight?: boolean } = {}): Exercise {
  return {
    id: `feet-${id}`, name, sets, reps: `${min === max ? min : `${min}–${max}`}${options.perLeg ? ' per lato' : ''}`,
    minReps: min, maxReps: max, startWeight: null, unit: 'kg', increment: null,
    ...(options.bodyweight ? { resistanceType: 'bodyweight' as const } : {}),
    note: options.perLeg ? `${note} Una serie comprende entrambi i lati. Registra le ripetizioni del lato più debole.` : note
  };
}

const shortFoot = reps('short', 'Tripode e arco attivo', 2, 5, 6, 'Pausa di 4–5 sec per ripetizione. Recupera 30–45 sec.', { perLeg: true, bodyweight: true });
const kneeWall = reps('wall', 'Ginocchio al muro', 2, 6, 8, 'Recupera 30–45 sec. Cerca una distanza che ti permetta di tenere giù il tallone.', { perLeg: true, bodyweight: true });
const balance: Exercise = {
  id: 'feet-balance', name: 'Equilibrio su un piede con appoggio', sets: 2, reps: '20–30 sec per lato',
  minReps: 20, startWeight: null, unit: 'sec', increment: null, tracking: 'timed',
  note: 'Una tenuta comprende entrambi i lati. Registra i secondi del lato più debole. Recupera 30–45 sec.'
};
const stepDown = reps('step-down', 'Step-down assistito', 2, 6, 6, 'Scendi in 3 secondi. Parti dal lato meno stabile. Recupera 45–60 sec dopo entrambi i lati.', { perLeg: true, bodyweight: true });
export const footBlockStepDownId = stepDown.id;

const press = reps('press', 'Leg press · appoggio stabile', 4, 10, 15, 'Recupera 2 min. Prima fai due serie di avvicinamento leggere. Usa il carico di oggi e guarda se piedi e bacino restano stabili.');
const straight = reps('straight', 'Calf raise in piedi assistito', 3, 10, 15, 'Recupera 90 sec. Inizia a corpo libero. Passa a una gamba con appoggio solo se il bilaterale è facile e stabile. In quel caso fai entrambi i lati per serie e registra il lato più debole.', { bodyweight: true });
const seated = reps('seated', 'Calf raise da seduto', 3, 12, 18, 'Recupera 75–90 sec. Inizia con la macchina scarica o al minimo e fai una prova breve prima delle serie.');
const tib = reps('tib', 'Sollevamento punte al muro', 2, 12, 20, 'Recupera 60 sec. Allontana i piedi dal muro solo se controlli la discesa.', { bodyweight: true });
const split = reps('split', 'Split squat assistito', 3, 8, 12, 'A corpo libero. Recupera 90 sec dopo entrambi i lati. Parti dal lato meno stabile.', { perLeg: true, bodyweight: true });
const curl = reps('curl', 'Leg curl da seduto', 3, 10, 15, 'Recupera 90–120 sec. Parti con una serie leggera per regolare seduta e carico.');
const extension = reps('extension', 'Leg extension', 3, 12, 18, 'Recupera 90 sec. Parti con una serie leggera e tieni il bacino appoggiato.');
const chest = reps('chest', 'Chest press con schienale', 3, 10, 15, 'Facoltativa. Fai una serie leggera di prova. Recupera 90–120 sec. Tieni circa 4 ripetizioni in riserva in entrambe le settimane.');
const row = reps('row', 'Rematore con supporto toracico', 3, 10, 15, 'Facoltativo. Fai una serie leggera di prova. Recupera 90–120 sec. Tieni circa 4 ripetizioni in riserva in entrambe le settimane.');

export function footBlockExercises(date: string, type: WorkoutType): Exercise[] {
  if (date === '2026-12-03' && type === 'B') {
    return [
      shortFoot,
      stepDown,
      { ...seated, sets: 4, minReps: 10, maxReps: 15, reps: '10–15', note: 'Recupera 90 sec. Fai una serie leggera di prova. Salita completa, breve pausa in alto e discesa controllata. Nell’ultima serie puoi lasciare 2 ripetizioni in riserva se il collo resta comodo.' },
      split,
      { ...extension, minReps: 10, maxReps: 15, reps: '10–15' },
      { ...curl, note: 'Recupera 90–120 sec. Dopo la serie di prova usa come riferimento l’ultimo carico registrato. Se è ben tollerato, prova 11–12 ripetizioni prima di aumentarlo.' },
      row
    ];
  }

  if (date === '2026-12-10' && type === 'B') {
    return [
      shortFoot,
      balance,
      { ...press, sets: 4, startWeight: 105, minReps: 10, maxReps: 12, reps: '10–12',
        note: 'Primo esercizio con carico. Fai due serie di avvicinamento e recupera 2 min tra le serie allenanti. Prova 105 kg sulla stessa macchina se il riscaldamento è ben tollerato. Usa 100 kg se lo scatto non è disponibile o se perdi l’appoggio di piede e bacino. Lascia 2–3 ripetizioni in riserva.' },
      { ...split, note: 'A corpo libero. Parti dal lato meno stabile, scendi in 2–3 secondi e recupera 90 sec dopo entrambi i lati. Aggiungi ripetizioni finché tutto il piede davanti resta in appoggio. Una serie comprende entrambi i lati. Registra le ripetizioni del lato più debole.' },
      { ...extension, sets: 4, startWeight: 32.5, minReps: 10, maxReps: 15, reps: '10–15',
        note: 'Recupera 90 sec. Prova 32,5 kg dopo il riscaldamento. Usa 30 kg se lo scatto non è disponibile o se non riesci a lasciare 2–3 ripetizioni in riserva.' },
      { ...curl, sets: 4, startWeight: 32.5, note: 'Recupera 90–120 sec. Prova 32,5 kg dopo il riscaldamento. Usa 30 kg se lo scatto non è disponibile o se non riesci a lasciare 2–3 ripetizioni in riserva.' },
      { ...seated, sets: 4, minReps: 10, maxReps: 15, reps: '10–15',
        note: 'Recupera 90 sec. Fai una serie leggera di prova. Usa lo scatto minimo sopra il riferimento solo se mantieni salita completa, pausa breve in alto e discesa controllata. Lascia circa 2 ripetizioni in riserva nell’ultima serie.' }
    ];
  }

  return {
    A: [shortFoot, kneeWall, press, straight, curl, tib, chest],
    B: [shortFoot, balance, split, seated, extension, curl, row],
    C: [kneeWall, balance, press, straight, { ...seated, sets: 2 }, extension, tib]
  }[type];
}

type GuideContent = Omit<ExerciseGuide, 'image' | 'breathing'>;

function guide(id: string, content: GuideContent): ExerciseGuide {
  return { ...content, image: `/guides/feet-${id}.webp`, breathing: 'Respira durante tutta la serie. Espira nella fase di sforzo.' };
}

export const footGuides: Record<string, ExerciseGuide> = {
  [shortFoot.id]: guide('short', {
    benefit: 'Alleni i muscoli intrinseci del piede e impari a sentire i tre riferimenti dell’appoggio.',
    longTermBenefit: 'Puoi richiamare lo stesso appoggio nello split squat e nella leg press quando senti che il piede si sposta.',
    equipment: 'Panca e pavimento stabile. Prova con la scarpa slacciata o senza scarpe se il regolamento lo consente.',
    setup: 'Siediti e appoggia tallone, base dell’alluce e base del mignolo. Allunga le dita sul pavimento.',
    steps: ['Mantieni a terra i tre punti senza imporre la stessa pressione a ciascuno.', 'Accorcia appena il piede avvicinando idealmente l’avampiede al tallone. Tieni le dita lunghe.', 'Mantieni 4–5 secondi, rilassa e ripeti. Prova in piedi con entrambe le mani in appoggio quando riesci a farlo da seduto con naturalezza.'],
    feel: 'Un lavoro lieve sotto l’arco. Se le dita si contraggono, riduci lo sforzo.',
    mistakes: ['Arricciare le dita', 'Rotolare sul bordo esterno', 'Sollevare l’alluce o irrigidire l’arco al massimo'],
    alternative: 'Tieni i tre punti in contatto da seduto e ritrovali dopo ogni rilascio.'
  }),
  [kneeWall.id]: guide('wall', {
    benefit: 'Alleni il movimento della caviglia con il tallone a terra.',
    longTermBenefit: 'Puoi confrontare i due lati e trovare una profondità che riesci a controllare sotto carico.',
    equipment: 'Parete. Un metro è facoltativo per annotare la distanza.',
    setup: 'Metti il piede a pochi centimetri dal muro. Usa le mani per sostenerti e guarda avanti.',
    steps: ['Guida il ginocchio verso il muro nella direzione del secondo o terzo dito.', 'Vai fin dove il tallone resta appoggiato e il movimento è confortevole.', 'Torna indietro lentamente. Se vuoi confrontare i lati, annota la distanza delle punte dal muro usando le stesse scarpe o a piedi nudi nelle due settimane.'],
    feel: 'Una lieve tensione al polpaccio o il movimento della caviglia. Riduci la distanza se senti un pizzicore davanti alla caviglia.',
    mistakes: ['Alzare il tallone', 'Ruotare tutto il piede verso l’esterno', 'Spingere contro un blocco doloroso'],
    alternative: 'Piccole oscillazioni avanti e indietro in appoggio sfalsato con le mani a una parete.'
  }),
  [balance.id]: guide('balance', {
    benefit: 'Alleni le piccole correzioni di piede e caviglia quando il peso è su una gamba.',
    longTermBenefit: 'Impari a ritrovare il contatto quando il corpo si sposta, come negli appoggi sfalsati.',
    equipment: 'Pavimento piano e un supporto fisso.',
    setup: 'Una mano vicina al supporto, ginocchio leggermente piegato e sguardo avanti.',
    steps: ['Trasferisci il peso sul piede di lavoro e ritrova i tre punti di appoggio.', 'Solleva appena il piede libero. Usa le dita della mano per quanto ti serve.', 'Appoggia il piede libero e cambia lato. Nella seconda settimana riduci gradualmente il sostegno della mano se l’appoggio resta stabile.'],
    feel: 'Piccole correzioni alla caviglia e sotto il piede. Il respiro resta tranquillo.',
    mistakes: ['Stringere le dita del piede', 'Fissare il pavimento', 'Scegliere una superficie instabile'],
    alternative: 'Appoggia leggermente le dita del piede libero a terra.'
  }),
  [stepDown.id]: guide('step-down', {
    benefit: 'Alleni piede, caviglia, quadricipite e gluteo a mantenere un appoggio stabile durante la discesa su una gamba.',
    longTermBenefit: 'Impari a conservare l’appoggio mentre caviglia e ginocchio si piegano, come quando scendi un gradino o controlli la discesa nello split squat.',
    imageAlt: 'A sinistra un piede è interamente sul gradino e l’altro è sospeso. A destra il ginocchio della gamba di appoggio si piega e il tallone libero sfiora il pavimento. Una mano tocca il sostegno in entrambe le posizioni.',
    equipment: 'Gradino basso e stabile, circa 10 cm per iniziare, accanto a un corrimano o altro supporto fisso.',
    setup: 'Metti un piede completamente sul gradino vicino al bordo. Lascia l’altro libero di scendere accanto al gradino. Appoggia una mano al supporto e guarda avanti.',
    steps: ['Ritrova il contatto di tallone, base dell’alluce e base del mignolo sul gradino.', 'Piega il ginocchio d’appoggio nella direzione delle dita e scendi in tre secondi. Sfiora terra con il tallone libero, senza trasferirci peso.', 'Risali spingendo sul gradino. Fai sei ripetizioni pulite per lato. Riduci la profondità appena il tallone d’appoggio si solleva o il piede perde stabilità.'],
    feel: 'Coscia e gluteo della gamba sul gradino, con piccole correzioni della caviglia. La mano aiuta a mantenere l’equilibrio.',
    mistakes: ['Spingersi da terra col piede libero', 'Far cadere il bacino di lato per arrivare al pavimento', 'Sollevare il tallone sul gradino o aggrapparsi al supporto'],
    alternative: 'Fai una discesa più corta oppure passa all’equilibrio su un piede con supporto.',
    safety: 'Usa una superficie antiscivolo. Se il collo aumenta di fastidio, interrompi l’esercizio.'
  }),
  [press.id]: guide('press', {
    benefit: 'Alleni quadricipiti e glutei mentre trasferisci sulla pedana il controllo di piede e bacino.',
    longTermBenefit: 'Costruisci una spinta ripetibile e impari a riconoscere il punto in cui perdi l’appoggio.',
    equipment: 'Leg press inclinata o orizzontale con schienale, pedana e fermi.',
    setup: 'Siediti con bacino e schiena sostenuti. Parti con piedi circa alla larghezza delle anche o poco oltre e punte nell’angolo che ti viene naturale.',
    steps: ['Trova tallone, base dell’alluce e base del mignolo su entrambi i piedi prima di sbloccare.', 'Scendi lentamente. Le ginocchia seguono le punte. Fermati prima che un tallone si alzi o il bacino si stacchi.', 'Spingi con tutto il piede. Tieni la testa comoda, senza premere contro il poggiatesta. Registra posizione e profondità se vuoi ritrovarle.'],
    feel: 'Cosce e glutei, con pressione stabile sotto entrambi i piedi.',
    mistakes: ['Cercare più profondità del tuo appoggio', 'Caricare solo sui talloni o solo sulle punte', 'Forzare piedi paralleli o irrigidire il collo'],
    alternative: 'Leg extension se la leg press accentua il dolore al collo.',
    safety: 'Controlla i fermi prima di partire. Se il collo peggiora nella serie di prova, escludi la leg press.'
  }),
  [straight.id]: guide('straight', {
    benefit: 'Alleni i polpacci a ginocchio quasi esteso, con enfasi sul gastrocnemio.',
    longTermBenefit: 'Puoi aumentare lo stimolo passando a una gamba mantenendo le mani a un sostegno.',
    equipment: 'Pavimento piano e supporto fisso. Parti da terra.',
    setup: 'Piedi circa sotto le anche, mani sul sostegno e ginocchia morbide.',
    steps: ['Premi sull’avampiede e solleva i talloni in circa un secondo.', 'Fermati un istante in alto, con pressione distribuita tra base dell’alluce e base del mignolo.', 'Abbassa in 2–3 secondi. Ritrova l’appoggio prima di ripartire.'],
    feel: 'Contrazione del polpaccio, senza crampi al piede o tensione crescente al collo.',
    mistakes: ['Rimbalzare', 'Spingere solo sul bordo esterno', 'Tirarsi su con le braccia o caricare pesi sulle spalle'],
    alternative: 'Fai la versione bilaterale a terra con più sostegno delle mani.'
  }),
  [seated.id]: guide('seated', {
    benefit: 'Carichi la flessione plantare con ginocchio piegato, con un contributo importante del soleo.',
    longTermBenefit: 'Aggiungi lavoro ai polpacci con il carico sulle cosce e la possibilità di dosarlo dalla macchina.',
    equipment: 'Macchina per calf raise da seduto.',
    setup: 'Posiziona i cuscinetti sulle cosce vicino alle ginocchia e l’avampiede ben dentro il bordo utile della pedana.',
    steps: ['Controlla come si sgancia e si rimette il fermo prima di caricare.', 'Alza i talloni usando entrambi gli avampiedi e fai una breve pausa in alto.', 'Abbassa lentamente fino a un allungamento comodo e ripeti senza rimbalzo.'],
    feel: 'Lavoro nel polpaccio. La discesa deve restare comoda per il tendine d’Achille.',
    mistakes: ['Appoggiare solo le dita al bordo', 'Far rotolare il piede verso l’esterno', 'Abbassare i talloni di colpo'],
    alternative: 'Da seduto su una panca, alza entrambi i talloni da terra a corpo libero.'
  }),
  [tib.id]: guide('tib', {
    benefit: 'Alleni il tibiale anteriore e gli altri muscoli che sollevano il piede.',
    longTermBenefit: 'Alleni il lato opposto al polpaccio e il controllo con cui riporti l’avampiede a terra.',
    equipment: 'Parete e pavimento con buona aderenza.',
    setup: 'Appoggia il bacino al muro, lascialo sostenere il corpo e porta i piedi leggermente avanti. Testa comoda.',
    steps: ['Mantieni i talloni a terra.', 'Solleva insieme le punte e l’avampiede. Fermati un istante.', 'Riporta gli avampiedi a terra in due secondi.'],
    feel: 'Fatica nella parte anteriore della gamba.',
    mistakes: ['Dondolare con il busto', 'Usare solo le dita', 'Tenere i piedi troppo lontani per controllare la discesa'],
    alternative: 'Da seduto, solleva gli avampiedi tenendo i talloni a terra.'
  }),
  [split.id]: guide('split', {
    benefit: 'Alleni coscia e gluteo della gamba davanti mentre controlli un appoggio sfalsato.',
    longTermBenefit: 'Ti abitui a mantenere stabile il piede davanti quando flettono insieme caviglia, ginocchio e anca.',
    equipment: 'Supporto fisso all’altezza della mano.',
    setup: 'Un piede avanti e uno dietro, distanziati anche lateralmente. Il tallone dietro resta sollevato.',
    steps: ['Usa la mano per l’equilibrio. Ritrova il tripode del piede davanti.', 'Scendi piegando entrambe le ginocchia, con quello davanti nella direzione delle dita.', 'Risali premendo sul piede davanti. Cambia lato e poi recupera.'],
    feel: 'Coscia e gluteo davanti. Il piede dietro aiuta a stabilizzarti.',
    mistakes: ['Mettere i piedi sulla stessa linea', 'Perdere il tallone davanti', 'Caricare sulle mani o tirare su le spalle'],
    alternative: 'Riduci la profondità oppure fai leg extension se l’equilibrio limita la serie.'
  }),
  [curl.id]: guide('curl', {
    benefit: 'Alleni i femorali piegando il ginocchio.',
    longTermBenefit: 'Mantieni lavoro mirato per la parte posteriore della coscia in questo blocco.',
    equipment: 'Macchina per leg curl da seduto.',
    setup: 'Allinea il ginocchio al perno della macchina. Il rullo inferiore poggia poco sopra il tallone e il fermacosce stabilizza le gambe.',
    steps: ['Siediti con il bacino contro lo schienale.', 'Piega le ginocchia portando il rullo verso il basso e indietro.', 'Ritorna con controllo fino alla posizione di partenza.'],
    feel: 'Posteriori della coscia.',
    mistakes: ['Scivolare con il bacino', 'Inarcare la schiena per finire la ripetizione', 'Lasciare risalire il rullo di colpo'],
    alternative: 'Riduci carico o ampiezza alla stessa macchina.'
  }),
  [extension.id]: guide('extension', {
    benefit: 'Alleni direttamente i quadricipiti.',
    longTermBenefit: 'Mantieni uno stimolo per le cosce anche quando serve alleggerire la leg press.',
    equipment: 'Macchina per leg extension.',
    setup: 'Allinea il ginocchio al perno della macchina. Il rullo è appena sopra la caviglia.',
    steps: ['Siediti con bacino e schiena sostenuti.', 'Estendi le ginocchia in un arco comodo, senza slancio.', 'Abbassa in modo controllato, con le cosce appoggiate.'],
    feel: 'Parte anteriore della coscia.',
    mistakes: ['Dare un calcio al rullo', 'Sollevare il bacino', 'Serrare la presa o spingere la testa indietro'],
    alternative: 'Riduci carico o ampiezza alla stessa macchina.'
  }),
  [chest.id]: guide('chest', {
    benefit: 'Mantieni uno stimolo per pettorali e tricipiti con schiena sostenuta.',
    longTermBenefit: 'Conservi una spinta orizzontale nella settimana se la tolleri.',
    equipment: 'Chest press con schienale.',
    setup: 'Regola la seduta per avere le impugnature circa all’altezza del petto. Appoggia bene i piedi.',
    steps: ['Prova con il carico minimo e resta comodo con collo e spalle.', 'Spingi le maniglie in avanti mantenendo il busto sullo schienale.', 'Torna lentamente fin dove la posizione resta comoda.'],
    feel: 'Petto e tricipiti, con collo e mandibola rilassati.',
    mistakes: ['Spingere la testa contro lo schienale', 'Alzare le spalle', 'Forzare la discesa'],
    alternative: 'Escludi questa scheda esercizio se il collo reagisce nella prova.'
  }),
  [row.id]: guide('row', {
    benefit: 'Mantieni uno stimolo per dorsali, schiena alta e bicipiti con il petto sostenuto.',
    longTermBenefit: 'Conservi una tirata orizzontale nella settimana se la tolleri.',
    equipment: 'Rematore con supporto toracico.',
    setup: 'Regola il supporto sullo sterno. Tieni i piedi appoggiati e lo sguardo in linea col busto.',
    steps: ['Prova con il carico minimo.', 'Tira portando i gomiti indietro e mantenendo il petto a contatto.', 'Distendi le braccia lentamente, con il collo comodo.'],
    feel: 'Schiena e braccia, con le spalle lontane dalle orecchie.',
    mistakes: ['Sollevare il mento', 'Staccare il petto dal supporto', 'Tirare con uno strappo'],
    alternative: 'Escludi questa scheda esercizio se il collo reagisce nella prova.'
  })
};
