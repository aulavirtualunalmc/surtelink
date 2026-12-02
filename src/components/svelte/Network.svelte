<script lang="ts">
  import { ArrowDown01Icon, ArrowRight01Icon, Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { beats, createScene, LOGOS, TALKS, type Message, type Person } from "./story-scene";

  let { domain }: { domain: string } = $props();

  const chapters = [
    {
      step: "Una pregunta",
      title: "Todo empieza con una pregunta",
      text: "Ana pide el catálogo. Luis no puede abrir el archivo. Sofía quiere el precio.",
      at: 0.05,
    },
    {
      step: "Todas a la vez",
      title: "Y luego llegan todas a la vez",
      text: "Cada persona espera que respondas tú, una por una.",
      at: 0.44,
    },
    {
      step: "Un solo enlace",
      title: "Respondes con un solo enlace",
      text: "Catálogo, precios, fotos y ubicación quedan en tu página.",
      at: 0.63,
    },
    {
      step: "Pedidos listos",
      title: "Te escriben sabiendo qué quieren",
      text: "El cliente mira primero y el pedido te llega armado.",
      at: 0.97,
    },
  ];

  // Cómo cambia la misma conversación. Corresponde, en orden, a las primeras frases de TALKS.
  const orders = [
    "1 × Vestido Brisa, talla M · $38",
    "1 × Hamburguesa + café frío · $13",
    "Corte y diseño, hoy 4:00 · $14",
    "Voy en camino, vi el mapa",
    "2 × Camiseta básica · $28",
    "1 × Bolso Carmín · $27",
    "Recojo hoy: 1 × Reloj Claro · $45",
    "2 × Botas Ruta, talla 38 · $104",
    "1 × Guía de contenido · $15",
    "1 × Caja de cupcakes · $7",
  ];

  let section: HTMLElement;
  let pin: HTMLDivElement;
  let panel: HTMLDivElement;
  let head: HTMLDivElement;
  let canvas: HTMLCanvasElement;
  let progress = $state(0);
  let feed = $state<Message[]>([]);
  let person = $state<Person | null>(null);
  let calm = $state(false);
  let go: (index: number) => void = () => {};
  let closePerson: () => void = () => {};

  const beat = $derived(beats(progress));
  const inbox = $derived(beat.wave < 0.55);
  const shown = $derived(feed.filter((message) => message.mood === (inbox ? 0 : 1)).slice(-3));
  const fill = (index: number) => {
    const from = [0, 0.17, 0.5, 0.74][index]!;
    const to = [0.17, 0.5, 0.74, 0.97][index]!;
    return Math.max(0, Math.min(1, (progress - from) / (to - from)));
  };

  $effect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    calm = still;
    let frame = 0;
    let visible = false;
    let time = 0;
    let last = 0;
    let target = still ? chapters[3]!.at : 0;
    let current = target;

    const logos = LOGOS.map((name) => {
      const image = new Image();
      image.onload = () => still && draw();
      image.src = `/logos/${name}.svg`;
      return image;
    });
    const scene = createScene(canvas, logos, still, domain, (message) => {
      feed = [...feed.filter((item) => item.id !== message.id).slice(-8), message];
    });
    const draw = () => scene.draw(time, current);

    const measure = () => {
      if (still) return;
      const box = section.getBoundingClientRect();
      const room = box.height - pin.offsetHeight;
      target = room > 0 ? Math.min(1, Math.max(0, -box.top / room)) : 0;
    };
    const step = (stamp: number) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min(0.05, last ? (stamp - last) / 1000 : 0.016);
      last = stamp;
      time += dt;
      // El avance persigue al scroll con suavidad.
      current += (target - current) * Math.min(1, dt * 7);
      if (Math.abs(target - current) < 0.0004) current = target;
      progress = current;
      draw();
    };
    const play = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (!still && visible && !document.hidden) frame = requestAnimationFrame(step);
    };
    const resize = () => {
      const bounds = pin.getBoundingClientRect();
      scene.resize({
        width: bounds.width,
        height: bounds.height,
        ratio: Math.min(2, window.devicePixelRatio || 1),
        top: head.offsetTop + head.offsetHeight,
        panel: { width: panel.offsetLeft + panel.offsetWidth, height: panel.offsetHeight + 24 },
      });
      measure();
      if (still) {
        progress = current;
      }
      draw();
    };

    go = (index) => {
      const at = chapters[index]!.at;
      if (still) {
        current = target = progress = at;
        draw();
        return;
      }
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + at * (section.offsetHeight - pin.offsetHeight), behavior: "smooth" });
    };
    closePerson = () => {
      person = null;
      scene.select(-1);
      if (still) draw();
    };

    const sized = new ResizeObserver(resize);
    sized.observe(pin);
    sized.observe(head);
    sized.observe(panel);
    const seen = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      measure();
      play();
    });
    seen.observe(pin);
    window.addEventListener("scroll", measure, { passive: true });
    document.addEventListener("visibilitychange", play);

    const under = (event: MouseEvent) => {
      const bounds = canvas.getBoundingClientRect();
      return scene.hit(event.clientX - bounds.left, event.clientY - bounds.top, time);
    };
    const hover = (event: PointerEvent) => (canvas.style.cursor = under(event) ? "pointer" : "");
    const click = (event: MouseEvent) => {
      const found = under(event);
      person = found ?? null;
      scene.select(found?.node ?? -1);
      if (still) draw();
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && closePerson();
    canvas.addEventListener("pointermove", hover);
    canvas.addEventListener("click", click);
    document.addEventListener("keydown", escape);

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      window.removeEventListener("scroll", measure);
      document.removeEventListener("visibilitychange", play);
      document.removeEventListener("keydown", escape);
      canvas.removeEventListener("pointermove", hover);
      canvas.removeEventListener("click", click);
    };
  });
</script>

<div bind:this={section} class="story" class:calm data-chapter={beat.chapter}>
  <div bind:this={pin} class="story-pin">
    <canvas bind:this={canvas} class="story-canvas" aria-hidden="true"></canvas>

    <div bind:this={head} class="story-head">
      <ol class="story-steps">
        {#each chapters as chapter, index}
          <li>
            <button type="button" aria-current={beat.chapter === index ? "step" : undefined} onclick={() => go(index)}>
              <span><b>{index + 1}</b> <em>{chapter.step}</em></span>
              <i style:--fill={calm ? Number(beat.chapter >= index) : fill(index)}></i>
            </button>
          </li>
        {/each}
      </ol>
      <div class="story-titles">
        {#each chapters as chapter, index}
          <div class="story-title" data-active={beat.chapter === index} aria-hidden={beat.chapter !== index}>
            <h3>{chapter.title}</h3>
            <p>{chapter.text}</p>
          </div>
        {/each}
      </div>
    </div>

    <div bind:this={panel} class="inbox" data-calm={!inbox}>
      <p class="inbox-label">{inbox ? "Tu chat hoy" : "Tu chat con tu página"} <span>Simulación</span></p>
      <p class="inbox-count">
        <strong>{inbox || beat.chapter < 3 ? beat.unread : beat.ready}</strong>
        {inbox || beat.chapter < 3 ? "mensajes sin responder" : "pedidos listos para confirmar"}
      </p>
      <ul class="inbox-feed">
        {#each shown as message (message.id)}
          <li>
            <img src="/logos/{message.logo}.svg" alt="" width="16" height="16" />
            <span><b>{message.name}</b> {message.text}</span>
            {#if message.mood === 1}
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
            {:else}
              <i aria-hidden="true"></i>
            {/if}
          </li>
        {/each}
      </ul>
    </div>

    {#if person}
      <aside class="person" aria-label="Conversación de {person.name}">
        <header>
          <span class="person-avatar" style:background={person.color} style:color={person.ink}>
            {person.name.slice(0, 1)}
            <img src="/logos/{person.logo}.svg" alt={person.logo.replace("-", " ")} width="14" height="14" />
          </span>
          <strong>{person.name}</strong>
          <button type="button" aria-label="Cerrar" onclick={() => closePerson()}>
            <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.8} />
          </button>
        </header>
        <p class="person-label">Como hoy</p>
        <div class="person-chat">
          <p class="in">{TALKS[0][person.story]![0]}<small>9:12</small></p>
          <p class="out">{TALKS[0][person.story]![1]}<small>10:48</small></p>
          <p class="in">¿Sigues ahí?<small>13:05</small></p>
        </div>
        <p class="person-label blue">Con tu página</p>
        <div class="person-chat">
          <p class="in order">Hola, vi tu página.<br /><b>{orders[person.story]}</b><small>9:12</small></p>
          <p class="out">{TALKS[1][person.story]![1]}<small>9:14</small></p>
        </div>
        <p class="person-note">Ejemplo ilustrativo.</p>
      </aside>
    {/if}

    <p class="story-hint" data-visible={beat.chapter === 0 && !person}>
      Desliza para ver qué pasa
      <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
    </p>
    <a class="btn btn-primary btn-lg story-cta" href="#contacto" data-visible={beat.chapter === 3 && !person} tabindex={beat.chapter === 3 && !person ? 0 : -1}>
      Quiero mi página
      <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} aria-hidden="true" />
    </a>
  </div>
</div>

<!-- El mismo contenido en texto, para lectores de pantalla. -->
<div class="sr-only">
  {#each [0, 1] as const as mood}
    <ul aria-label={mood ? "Mensajes con tu página" : "Mensajes que recibes hoy"}>
      {#each TALKS[mood] as [ask, reply]}
        <li>{ask} Respuesta: {reply}</li>
      {/each}
    </ul>
  {/each}
</div>
