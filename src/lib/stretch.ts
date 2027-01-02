export const blocks = ['Riscaldamento', 'In piedi', 'A quattro zampe', 'In ginocchio', 'Da seduto', 'Da sdraiato', 'Rilassamento'];

// Active sets have a minute each. Static stretches alternate sides every 45 seconds.
function move(name: string, cue: string, pose: string, sets: number, bilateral = false, hold = false) {
  return { name, cue, pose, sets, bilateral, hold };
}
export const routine = [
  [
    move('Camminata veloce', 'Sul tapis roulant o sul posto. Aumenta il passo gradualmente, lasciando oscillare le braccia.', 'walk', 1),
    move('Passi laterali', 'Apri un piede e avvicina l’altro. Alterna la direzione e accompagna il passo con le braccia.', 'wide', 2)
  ], [
    move('Elevazioni con bastone', 'Presa larga, gomiti morbidi. Solleva e abbassa il bastone senza inarcare la schiena. Espira salendo.', 'reach', 2),
    move('Aperture con elastico', 'Banda leggera davanti al petto. Allarga lentamente le mani e controlla il ritorno. Spalle basse.', 'wide', 2),
    move('Squat controllato', 'Porta indietro il bacino, piega le ginocchia seguendo le punte e risali espirando. Talloni a terra.', 'squat', 2),
    move('Polpaccio alla parete', 'Porta indietro la gamba indicata. Tieni il tallone a terra e avanza col bacino. Rilascia e ripeti.', 'wall', 2, true)
  ], [
    move('Gatto e mucca', 'Mani sotto le spalle. Espira arrotondando il dorso, inspira tornando verso la posizione neutra. Collo rilassato.', 'cat', 2),
    move('Rotazioni toraciche', 'Mano del lato indicato sulla spalla. Apri il gomito verso il soffitto, poi riportalo sotto il petto. Bacino fermo.', 'open', 2, true),
    move('Dondolio degli adduttori', 'Distendi di lato la gamba indicata, piede a terra. Sposta lentamente il bacino verso il tallone opposto e ritorna.', 'rock', 2, true),
    move('Allungamento del dorso', 'Mani avanti, sposta i glutei verso i talloni espirando. Torna a quattro zampe e ripeti.', 'child', 2)
  ], [
    move('Mobilità della caviglia', 'Piede indicato avanti. Porta il ginocchio verso le dita e torna indietro senza alzare il tallone.', 'lunge', 2, true),
    move('Flessori dell’anca', 'Ginocchio indicato sul tappetino. Contrai appena il gluteo di quel lato e sposta il bacino avanti, busto alto.', 'lunge', 4, true, true),
    move('Mezza spaccata', 'Gamba indicata avanti, tallone a terra. Arretra col bacino e inclina il busto dalle anche, ginocchio morbido.', 'half', 4, true, true),
    move('Affondo e ritorno', 'Piede indicato davanti. Alterna lentamente affondo corto e bacino indietro. Usa un appoggio se serve.', 'lunge', 2, true)
  ], [
    move('Passaggi 90/90', 'Piedi a terra, ginocchia piegate. Accompagna entrambe le ginocchia da un lato all’altro. Mani in appoggio dietro.', 'sit', 2),
    move('Farfalla', 'Unisci le piante dei piedi. Allunga la schiena, inclina appena il busto e risali. Lascia libere le ginocchia.', 'fly', 2),
    move('Inclinazione laterale', 'Gambe comode. Solleva il braccio indicato e inclinati dal lato opposto. Mantieni entrambi i glutei a terra.', 'bend', 4, true, true),
    move('Spalla al petto', 'Avvicina il braccio indicato al petto sostenendolo sopra il gomito. Tieni la spalla lontana dall’orecchio.', 'cross', 4, true, true)
  ], [
    move('Ponte dei glutei', 'Piedi a terra. Espira sollevando il bacino, scendi piano. Peso sulle spalle, testa ferma e collo libero.', 'bridge', 2),
    move('Gluteo a figura quattro', 'Caviglia indicata sulla coscia opposta. Avvicina la coscia al busto senza premere sul ginocchio. Testa appoggiata.', 'four', 4, true, true),
    move('Femorali con elastico', 'Banda intorno alla pianta del piede indicato. Solleva la gamba, ginocchio morbido. Tieni la banda ben salda.', 'leg', 4, true, true),
    move('Ginocchia a pendolo', 'Ginocchia piegate e piedi a terra. Oscilla lentamente da un lato all’altro, spalle appoggiate.', 'rest', 2),
    move('Angeli a terra', 'Gomiti piegati, palmi in alto. Fai scorrere le braccia verso la testa e ritorna, senza forzare il contatto.', 'angel', 2)
  ], [
    move('Respiro diaframmatico', 'Una mano sul ventre. Lascia espandere le costole e rilassa le spalle a ogni espirazione. Respira senza trattenere.', 'rest', 1),
    move('Rilascio globale', 'Lascia andare mandibola, spalle, mani e gambe. Respira liberamente. Alla fine girati su un fianco e rialzati con calma.', 'relax', 1)
  ]
];

export function timeline() {
  const steps = [];
  let start = 0;
  for (const [block, moves] of routine.entries()) {
    for (const exercise of moves) {
      for (let set = 1; set <= exercise.sets; set++) {
        const side = exercise.bilateral ? (set % 2 ? 'Destro' : 'Sinistro') : '';
        const slot = exercise.pose === 'walk' ? 300 : block === 6 ? 150 : exercise.hold ? 45 : 60;
        const prep = block === 0 && exercise.pose === 'walk' ? 0 : 15;
        for (const preparing of [true, false]) {
          const duration = preparing ? prep : slot - prep;
          if (!duration) continue;
          steps.push({ ...exercise, block, side, set, preparing, start, duration });
          start += duration;
        }
      }
    }
  }
  return steps;
}
export const steps = timeline();
export const total = steps.at(-1)!.start + steps.at(-1)!.duration;
export const stretchDay = (date: string) => /^2027-01-(0[1-9]|[12]\d|3[01])$/.test(date) &&
  [2,4,6].includes(new Date(date).getUTCDay());
export function clock(seconds: number) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)].map(n => String(n).padStart(2,'0')).join(':');
}

export const tests = ['Dita – pavimento', 'Distanza tra le mani sul bastone', 'Farfalla · ginocchio destro – pavimento', 'Farfalla · ginocchio sinistro – pavimento', 'Caviglia destra · punta – muro', 'Caviglia sinistra · punta – muro'];

// The preview and the player share the same intervals, including preparation.
export function durationLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return [minutes && minutes + ' min', seconds % 60 && seconds % 60 + ' s'].filter(Boolean).join(' ');
}

export const sequence = routine.map((moves, block) => {
  const intervals = steps.filter(s => s.block === block);
  const items = moves.map(move => {
    const parts = intervals.filter(s => s.name === move.name);
    const work = parts.find(s => !s.preparing)!.duration;
    const prep = parts.find(s => s.preparing)?.duration ?? 0;
    const repeats = move.bilateral ? move.sets / 2 : move.sets;
    const dose = (repeats > 1 ? repeats + ' × ' : '') + durationLabel(work) + (move.bilateral ? ' per lato' : '');
    return { ...move, dose, parts, work, prep, start: parts[0].start, seconds: (work + prep) * move.sets };
  });
  return { title: blocks[block], items, start: intervals[0].start, seconds: intervals.reduce((n,s) => n+s.duration,0) };
});
export const exercises = sequence.flatMap(group => group.items);
export const preparationTime = steps.reduce((n,s) => n+(s.preparing ? s.duration : 0),0);

export function afterExercise(index: number) {
  const end = steps.findIndex((s,i) => i > index && s.name !== steps[index].name);
  return end < 0 ? steps.length : end;
}
