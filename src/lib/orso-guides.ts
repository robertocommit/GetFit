import { exerciseGuides } from './program.ts';
import type { ExerciseGuide } from './types';

export const orsoGuides: Record<string, ExerciseGuide> = {
  suitcase: {
    ...exerciseGuides.carry, image: '/guides/suitcase.svg', imageAlt: 'Camminata con un solo peso, prima a destra poi a sinistra',
    equipment: 'Un manubrio e un corridoio libero.',
    benefit: 'Alleni la presa e la capacità di mantenere il busto verticale con un peso su un solo lato.',
    longTermBenefit: 'Ti prepari a trasportare oggetti come un secchio senza inclinarti di lato.',
    setup: 'Prendi un solo manubrio leggero. Tieni il braccio lungo il fianco e le spalle alla stessa altezza.',
    steps: ['Cammina a passi regolari con lo sguardo avanti.', 'Fermati, appoggia il peso e cambia mano.', 'Percorri la stessa distanza sul lato opposto. Segna un giro.'],
    feel: 'Presa e addome laterale attivi, collo rilassato.',
    mistakes: ['Inclinarti verso il peso', 'Sollevare la spalla', 'Cambiare mano in movimento'],
    alternative: 'Prova la posizione da fermo con un peso più leggero.'
  },
  'pallof-press': {
    ...exerciseGuides['pallof-hold'], image: '/guides/pallof-press.svg',
    imageAlt: 'Cavo di lato, mani davanti al petto e poi braccia distese in avanti',
    setup: 'Mettiti di fianco al cavo regolato all’altezza dello sterno. Afferra la maniglia con entrambe le mani al petto.',
    steps: ['Distendi lentamente le braccia davanti a te.', 'Resisti alla trazione laterale mantenendo fermo il bacino.', 'Riporta le mani al petto. Dopo 10 ripetizioni cambia lato.'],
    breathing: 'Espira mentre distendi le braccia e inspira al ritorno.'
  },
  hammer: {
    ...exerciseGuides.curl, image: '/guides/hammer.svg', imageAlt: 'Curl con pollici verso l’alto e gomiti vicini ai fianchi',
    benefit: 'Alleni i flessori del gomito e gli avambracci con presa neutra.',
    setup: 'Manubri ai lati, palmi verso le cosce e gomiti vicino al busto.',
    steps: ['Piega i gomiti tenendo i pollici in alto.', 'Mantieni i polsi dritti e le spalle ferme.', 'Ridiscendi lentamente senza ruotare i palmi.'],
    mistakes: ['Dondolare con il busto', 'Portare avanti i gomiti', 'Piegare i polsi']
  },
  'step-up': {
    image: '/guides/step-up.svg', benefit: 'Alleni quadricipiti, glutei e stabilità su una gamba.',
    longTermBenefit: 'Migliori il controllo dell’appoggio in salita e in discesa.',
    equipment: 'Gradino basso, stabile e antiscivolo vicino a un appoggio.',
    setup: 'Parti a corpo libero. Appoggia tutto il piede sul gradino, ginocchio in linea con il piede.',
    steps: ['Spingi sul piede in alto e sali.', 'Raggiungi una posizione stabile senza slancio.', 'Ridiscendi lentamente e ripeti con l’altra gamba.'],
    breathing: 'Espira in salita e inspira in discesa.', feel: 'Spinta della gamba sul gradino con bacino stabile.',
    mistakes: ['Spingere con il piede a terra', 'Far cadere il ginocchio verso l’interno', 'Saltare giù'],
    alternative: 'Usa un gradino più basso con un sostegno per la mano.',
    safety: 'Interrompi se perdi stabilità o avverti dolore.'
  }
};
