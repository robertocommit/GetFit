<script lang="ts">
  import { onMount } from 'svelte';
  import { enhance } from '$app/forms';
  import { ChevronLeft, Volume2, VolumeX, Play, Pause, SkipForward, SkipBack, Check } from '@lucide/svelte';
  import { blocks, steps, total, clock, tests, exercises, sequence, afterExercise, durationLabel } from '$lib/stretch';
  import StretchPlan from './StretchPlan.svelte';
  import StretchPose from './StretchPose.svelte';

  let { date, saved, invalid }: { date:string; saved?:{seconds:number;ratings:number[];skipped_steps:number}; invalid:boolean } = $props();
  const key = $derived('stretch-v1-' + date);
  const future = $derived(date > new Date().toLocaleDateString('sv-SE', {timeZone:'Europe/Berlin'}));
  const labels = ['Rigidità', 'Fastidio cervicale', 'Stress', 'Fatica'];
  let ratings = $state<number[]>(Array(7).fill(0));
  let measures = $state<(number|undefined)[]>(tests.map(() => undefined));
  let elapsed = $state(0);
  let index = $state(0);
  let offset = $state(0);
  let skipped = $state(0);
  let running = $state(false);
  let started = $state(false);
  let sound = $state(true);
  let saving = $state(false);
  let failed = $state(false);
  let audio: AudioContext | undefined;
  let wake: WakeLockSentinel | undefined;
  let last = 0;
  let step = $derived(steps[index]);
  let next = $derived(steps[index+1]);
  let position = $derived(exercises.findIndex(e => e.name === step?.name));
  let exercise = $derived(exercises[position]);
  function preview() {
    enableAudio();
    sound = !!audio;
    bell([440,660]);
  }
  function skipExercise() {
    const end = afterExercise(index);
    skipped += end-index;
    index = end;
    offset = 0;
    signal();
  }
  let remaining = $derived(step ? Math.ceil(step.duration - offset) : 0);

  function store() {
    try { localStorage.setItem(key, JSON.stringify({index, offset, elapsed, skipped, ratings, measures, sound})); } catch {}
  }
  function bell(notes: number[]) {
    if (!sound || !audio) return;
    for (const [i, hz] of notes.entries()) {
      const t = audio.currentTime + 0.32 * i;
      const tone = audio.createOscillator(), gain = audio.createGain();
      tone.frequency.value = hz;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.12,t+.035);
      gain.gain.exponentialRampToValueAtTime(.0001,t+1.4);
      tone.connect(gain).connect(audio.destination);
      tone.start(t);
      tone.stop(t+1.5);
    }
  }
  function enableAudio() {
    try {
      audio ??= new AudioContext();
      void audio.resume().catch(() => sound = false);
    } catch { sound = false; }
  }
  async function keepAwake() {
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (running) wake = lock;
      else await lock.release();
    } catch { /* Optional on older phones. */ }
  }
  function pause() {
    running = false;
    void wake?.release();
    if (started) store();
  }
  function play() {
    if (sound) enableAudio();
    started = running = true;
    last = performance.now();
    void keepAwake();
    bell([528]);
    store();
    window.scrollTo(0,0);
  }
  function signal() {
    if (!step) {
      pause();
      bell([392,523,659]);
      window.scrollTo(0,0);
    } else if (running) {
      if (!step.preparing) bell([528]);
      else if (steps[index-1]?.block !== step.block) bell([330]);
      else if (step.side && step.set > 1) bell([440,660]);
      else bell([440,440]);
    }
    store();
  }
  function adjust(seconds: number) {
    offset = Math.max(-30, Math.min(step.duration - 1, offset - seconds));
    store();
  }
  function jump(direction: number) {
    if (direction > 0) skipped++;
    index = Math.max(0, index + direction);
    offset = 0;
    last = performance.now();
    signal();
  }
  function tick() {
    if (!running) return;
    const now = performance.now();
    const delta = (now-last)/1000;
    last = now;
    const previous = Math.floor(elapsed);
    elapsed += Math.min(delta, total - step.start - offset);
    offset += delta;
    const old = index;
    while (step && offset >= step.duration) {
      offset -= step.duration;
      index++;
    }
    if (index !== old) signal();
    else if (previous !== Math.floor(elapsed)) store();
  }
  onMount(() => {
    try {
      if (saved) localStorage.removeItem(key);
      const draft = JSON.parse(localStorage.getItem(key) || 'null');
      if (draft && !future && draft.index <= steps.length && draft.ratings?.length === 7) {
        ({index,offset,elapsed,skipped,ratings,measures,sound} = draft);
        started = true;
      }
    } catch {}
    const timer = setInterval(tick, 150);
    function background() { if (document.hidden && running) pause(); }
    document.addEventListener('visibilitychange',background);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange',background);
      pause();
      void audio?.close();
    };
  });
</script>

<svelte:head><title>Stretching globale · GetFit</title></svelte:head>
<main class="mx-auto max-w-lg px-5 pb-10 pt-4">
  <header class="mb-4 flex items-center justify-between">
    <a href="/" class="icon-button" aria-label="Torna a GetFit"><ChevronLeft/></a>
    <strong>{new Date(date).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}</strong>
    <button class="icon-button" aria-label="Suoni" aria-pressed={sound} onclick={() => {
      sound = !sound;
      if (sound) { enableAudio(); bell([528]); }
    }}>{#if sound}<Volume2/>{:else}<VolumeX/>{/if}</button>
  </header>
  {#if saved}
    <Check size={42} class="text-moss"/>
    <h1>Stretching completato</h1>
    <p>{clock(saved.seconds)} · {saved.skipped_steps} intervalli saltati</p>
    <div class="card mt-6 p-5">
      <p class="mb-4 text-right text-sm">Prima → Dopo</p>
      {#each labels as label,i}
        <p class="flex justify-between py-2">{label}<strong>{i < 3 ? (saved.ratings[i] || '–') + ' → ' : ''}{saved.ratings[i+3] || '–'}</strong></p>
      {/each}
    </div>
  {:else if !started}
    <h1>Stretching globale</h1>
    <p class="mt-2 font-semibold text-moss">{durationLabel(total)}, pause incluse · {sequence.length} fasi</p>
    <div class="my-4 flex items-center rounded-3xl bg-lime/30 px-4 py-3">
      <div class="w-1/2">
        <p class="text-sm font-semibold text-moss">Per iniziare</p>
        <p class="mt-1 text-3xl font-extrabold tracking-tight">{durationLabel(exercises[0].work)}</p>
        <p class="font-bold leading-tight">{exercises[0].name}</p>
      </div>
      <div class="h-32 w-1/2"><StretchPose pose="walk"/></div>
    </div>
    <p class="mb-2 font-semibold">Tappetino, bastone ed elastico leggero.</p>
    <p class="text-sm leading-5">Cerca una tensione comoda. Respira senza molleggiare e tieni il collo rilassato. Se senti dolore, fermati. In pausa puoi saltare tutto l’esercizio.</p>
    {#if !future}
      <details class="my-4"><summary>Come stai prima? · Facoltativo</summary>{@render scores(0)}</details>
      <button class="primary" onclick={play}><Play size={19}/> Inizia la seduta</button>
      <p class="mt-2 text-center text-xs text-muted">Lascia aperta la schermata. In background il timer va in pausa.</p>
    {:else}
      <p class="my-4 font-bold">Anteprima · Potrai iniziare il giorno della seduta.</p>
    {/if}
    <StretchPlan {preview} {future}/>
  {:else if step}
    <div class="flex justify-between gap-2 text-sm font-bold"><span>{position+1}/{exercises.length} · {blocks[step.block]}</span><span class="tabular-nums">{clock(Math.ceil(total-step.start-offset))} rimasti</span></div>
    <div class="my-2 flex h-2 gap-1" aria-hidden="true">
      {#each sequence as phase}
        <div class="overflow-hidden rounded-full bg-black/10" style:flex-grow={phase.seconds}>
          <div class="h-full bg-moss" style:width={Math.min(100, Math.max(0, (step.start+Math.max(0,offset)-phase.start)/phase.seconds*100))+'%'}></div>
        </div>
      {/each}
    </div>
    <section class="text-center">
      <div class="my-2 h-[21svh] max-h-60 rounded-3xl p-3 {step.preparing ? 'bg-[#ffedcf]' : 'bg-lime/30'}"><StretchPose pose={step.pose}/></div>
      <div class="mt-4 font-bold text-moss" aria-live="polite">
        {!running ? 'In pausa' : step.preparing ? (step.side && step.set > 1 ? 'Cambia lato' : 'Preparati') : step.block === 6 ? 'Respira' : step.hold ? 'Mantieni' : 'In movimento'}
        {step.side ? ' · Lato ' + step.side.toLowerCase() : ''}{#if step.sets > 1} · {step.set}/{step.sets}{/if}
      </div>
      <h2 class="mt-1 text-2xl font-extrabold tracking-tight">{step.name}</h2>
      <p class="my-2 text-[clamp(3rem,10svh,5rem)] font-extrabold leading-none tracking-tight tabular-nums">{clock(remaining)}</p>
      <p class="mb-2 text-sm font-bold text-moss">{step.preparing ? 'Poi ' + durationLabel(exercise.work) + ' di lavoro' : exercise.dose + ' · ' + durationLabel(exercise.seconds) + ' totali'}</p>
      <p class="mx-auto min-h-16 max-w-sm text-[15px] leading-5">{step.cue}</p>
      <div class="my-4 flex items-center justify-evenly">
        <button class="icon-button text-sm" disabled={remaining <= 5} onclick={() => adjust(-5)}>−5 s</button>
        <button class="icon-button" disabled={!index} aria-label="Intervallo precedente" onclick={() => jump(-1)}><SkipBack/></button>
        <button class="grid h-16 w-16 place-items-center rounded-full bg-ink text-lime" aria-label={running ? 'Pausa' : 'Riprendi'} onclick={running ? pause : play}>{#if running}<Pause/>{:else}<Play/>{/if}</button>
        <button class="icon-button" aria-label="Salta intervallo" onclick={() => jump(1)}><SkipForward/></button>
        <button class="icon-button text-sm" disabled={offset < -25} onclick={() => adjust(5)}>+5 s</button>
      </div>
      <div class="rounded-2xl bg-white px-4 py-3 text-left">
        <p class="flex justify-between gap-2 text-xs font-semibold text-moss"><span>{next ? (next.preparing ? 'Cambio · 15 s' : 'Tra poco') : 'Ultimo intervallo'}</span><span>{clock(elapsed)} trascorsi</span></p>
        {#if next}
          <p class="mt-1 text-sm font-bold">{next.name}{next.side ? ' · ' + next.side.toLowerCase() : ''} · {durationLabel(next.preparing ? steps[index+2].duration : next.duration)}</p>
        {/if}
      </div>
      {#if !running}
        <button class="mt-3 w-full rounded-2xl border border-moss py-3 font-bold text-moss" onclick={skipExercise}>Salta tutto l’esercizio</button>
        <button class="mt-6 underline" onclick={() => {
          if (confirm('Eliminare questa bozza e ricominciare?')) {
            localStorage.removeItem(key);
            index = elapsed = offset = skipped = 0;
            started = false;
          }
        }}>Ricomincia</button>
      {/if}
    </section>
  {:else}
    <h1>Come ti senti?</h1>
    <p class="mt-2">{clock(elapsed)} trascorsi · {skipped} intervalli saltati</p>
    <form method="POST" use:enhance={() => {
      saving = true;
      failed = false;
      store();
      return async ({result,update}) => {
        saving = false;
        if (result.type === 'redirect') {
          started = false;
          localStorage.removeItem(key);
          await update();
        } else failed = true;
      };
    }}>
      {@render scores(3)}
      <details class="my-5">
        <summary>Misure settimanali · Facoltative</summary>
        <p class="my-2 text-sm">Una volta a settimana, nelle stesse condizioni e senza forzare. Inserisci solo le misure che conosci.</p>
        {#each tests as label,i}
          <label class="my-3 flex items-center justify-between gap-3 text-sm">{label}
            <input name="measure" type="number" step="any" min="0" max="300" inputmode="decimal" placeholder="cm" class="w-20 rounded-xl border p-2" bind:value={measures[i]} onchange={store}/>
          </label>
        {/each}
      </details>
      {#each ratings as value}<input type="hidden" name="rating" {value}/>{/each}
      <input type="hidden" name="seconds" value={Math.round(elapsed)}/>
      <input type="hidden" name="skipped" value={skipped}/>
      {#if failed || invalid}<p role="alert">Salvataggio non riuscito. Riprova.</p>{/if}
      <button class="primary" disabled={saving || elapsed < 1}>{saving ? 'Salvataggio…' : 'Salva la seduta'}</button>
      <button type="button" class="mt-5 underline" disabled={saving} onclick={() => jump(-1)}>Torna all’ultimo intervallo</button>
    </form>
  {/if}
</main>
{#snippet scores(start:number)}
  <p class="my-3 text-sm text-muted">Facoltativo · 1 minimo, 10 massimo. Lascia a zero per saltare.</p>
  {#each labels.slice(0,start ? 4 : 3) as label,i}
    <label class="my-4 block font-semibold">{label} <span class="float-right">{ratings[start+i] || '–'}</span>
      <input class="mt-2 block h-7 w-full accent-moss" type="range" min="0" max="10" bind:value={ratings[start+i]} onchange={() => {if(started) store();}}/>
    </label>
  {/each}
{/snippet}
<style lang="postcss">
  @media (max-height: 720px) { section > div:first-child { height: 15svh; } }
  h1 { @apply text-4xl font-extrabold tracking-tight; }
  summary { @apply cursor-pointer py-1 font-bold; }
  .primary { @apply flex w-full items-center justify-center gap-3 rounded-2xl bg-ink p-4 font-bold text-lime; }
  button:disabled { opacity: .4; }
</style>
