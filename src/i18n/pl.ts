import type { Translations } from './en';
import names from './exercise-names.pl.json';

type Unit = 'reps' | 'seconds';

const exerciseNames: Record<string, string> = names;

const count = (value: number, one: string, few: string, many: string) => {
  if (value === 1) return one;
  const units = value % 10;
  const tens = value % 100;
  return units >= 2 && units <= 4 && (tens < 12 || tens > 14) ? few : many;
};

const decimal = (value: number) => String(value).replace('.', ',');

const sets = (value: number) => count(value, 'seria', 'serie', 'serii');
const exercises = (value: number) => count(value, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń');
const workouts = (value: number) => count(value, 'trening', 'treningi', 'treningów');
const minutes = (value: number) => count(value, 'minuta', 'minuty', 'minut');

const amount = (value: number, unit: Unit) =>
  `${value} ${
    unit === 'seconds'
      ? count(value, 'sekunda', 'sekundy', 'sekund')
      : count(value, 'powtórzenie', 'powtórzenia', 'powtórzeń')
  }`;

const amountGenitive = (value: number, unit: Unit) =>
  `${value} ${
    unit === 'seconds'
      ? value === 1
        ? 'sekundy'
        : 'sekund'
      : value === 1
        ? 'powtórzenia'
        : 'powtórzeń'
  }`;

const kilograms = (kg: number) =>
  `${decimal(kg)} ${Number.isInteger(kg) ? count(kg, 'kilogram', 'kilogramy', 'kilogramów') : 'kilograma'}`;

const kilogramsGenitive = (kg: number) =>
  `${decimal(kg)} ${kg === 1 || !Number.isInteger(kg) ? 'kilograma' : 'kilogramów'}`;

const title = (unit: Unit) => (unit === 'seconds' ? 'Sekundy' : 'Powtórzenia');

export const pl: Translations = {
  appName: 'rusz.',
  locale: 'pl-PL',
  languageLabel: 'Język',
  exerciseName: (exercise) => exerciseNames[exercise.id] ?? exercise.name,
  decimal,
  kg: (value) => `${decimal(value)} kg`,
  group: {
    chest: 'Klatka',
    back: 'Plecy',
    shoulders: 'Barki',
    arms: 'Ręce',
    core: 'Brzuch',
    glutes: 'Pośladki',
    legs: 'Nogi',
  },
  fullBody: 'Całe ciało',
  equipmentOption: {
    bodyweight: 'Ciężar ciała',
    barbell: 'Sztanga',
    dumbbell: 'Hantle',
    kettlebell: 'Kettlebell',
    cable: 'Wyciągi',
    machine: 'Maszyny',
  },
  equipment: {
    barbell: 'Sztanga',
    dumbbell: 'Hantle',
    kettlebell: 'Kettlebell',
    cable: 'Wyciąg',
    machine: 'Maszyna',
    bodyweight: 'Ciężar ciała',
  },
  effort: ['Bardzo lekko', 'Lekko', 'Średnio', 'Ciężko', 'Bardzo ciężko'],
  today: 'Dzisiaj',
  yesterday: 'Wczoraj',
  done: 'Gotowe',
  of: (part, total) => `${part} z ${total}`,
  ofTotal: (total) => `z ${total}`,
  setsOf: (done, total) => `${done} z ${total} serii`,
  setsDone: (done, total) => `Wykonano ${done} z ${total} serii`,
  exercises,
  minutes,
  sets,
  amount,
  load: (value, unit) => (unit === 'seconds' ? `${value} s` : `${value} powt.`),
  repsShort: 'powt.',
  body: (side) => `Ciało, ${side === 'front' ? 'przód' : 'tył'}`,
  settings: {
    title: 'Ustawienia',
    open: 'Otwórz ustawienia',
    figure: 'Sylwetka',
    female: 'Kobieta',
    male: 'Mężczyzna',
    colour: 'Kolor',
    privacy: 'Polityka prywatności',
    support: 'Pomoc i kontakt',
    disclaimer: 'rusz. służy do treningu ogólnorozwojowego. Nie jest wyrobem medycznym, nie diagnozuje ani nie leczy chorób i im nie zapobiega. W sprawach zdrowia, diagnozy i leczenia skonsultuj się z lekarzem.',
    localOnly: 'Treningi są zapisywane na tym urządzeniu.',
    version: (value) => `Wersja ${value}`,
    colours: {
      pink: 'Różowy',
      coral: 'Koralowy',
      yellow: 'Żółty',
      green: 'Zielony',
      turquoise: 'Turkusowy',
      blue: 'Niebieski',
      purple: 'Fioletowy',
      silver: 'Srebrny',
    },
  },
  home: {
    build: 'Ułóż trening',
    buildHint: 'Wybierz partie ciała i sprzęt',
    history: 'Historia',
    openHistory: 'Otwórz historię',
  },
  week: {
    title: 'Ten tydzień',
    workouts,
    min: 'min',
    summary: (value, total) =>
      `Ten tydzień: ${value} ${workouts(value)}, ${total} ${minutes(total)}.`,
    openDay: (weekday) => `Trening, ${weekday}. Otwórz.`,
  },
  resume: {
    inProgress: 'Trening w toku',
    resume: 'Wznów',
    resumeWorkout: (name) => `Wznów trening: ${name}`,
    discard: 'Porzuć',
    discardWorkout: (name) => `Porzuć trening: ${name}`,
    discardTitle: 'Porzucić trening?',
    discardMessage: (done) => `Wykonane serie (${done}) nie zostaną zapisane.`,
    keep: 'Zostaw',
  },
  build: {
    location: 'Gdzie ćwiczysz?',
    home: 'W domu',
    gym: 'Na siłowni',
    fullBodyHint: 'Całe ciało. Dotknij partii, aby zmienić.',
    limitHint: 'Trzy partie. Usuń jedną, aby zmienić.',
    pickHint: 'Wybierz do trzech partii ciała.',
    equipment: 'Sprzęt',
    all: 'Wszystko',
    selectOnly: 'Wybierz tylko tę opcję',
    selectEquipment: 'Wybierz sprzęt',
    unavailable: (groups) =>
      `Brak ćwiczeń dla wybranych partii (${groups}). Dodaj sprzęt lub ciężar ciała.`,
    length: 'Długość',
    byExercises: 'Ćwiczenia',
    byTime: 'Czas',
    oneFewer: (value) => `O jedno mniej, ${value}`,
    oneMore: (value) => `O jedno więcej, ${value}`,
    selectArea: 'Wybierz partię ciała',
    generate: 'Generuj trening',
  },
  history: {
    failed: 'Nie udało się uzyskać dostępu do historii treningów. Spróbuj ponownie.',
    empty: 'Brak treningów.',
    swipeHint: 'Przesuń trening w lewo, aby go usunąć.',
    deleteWorkout: (name) => `Usuń trening: ${name}`,
    rowHint: 'Otwiera podsumowanie treningu. Przesuń w lewo, aby usunąć.',
  },
  summary: {
    missing: 'Ten trening nie jest już zapisany.',
    finished: 'Trening ukończony',
    setsDoneLabel: 'wykonanych serii',
    skipped: 'Pominięto',
    effortQuestion: 'Jak ciężko było?',
    tapToRate: 'Dotknij, aby ocenić',
  },
  tracking: {
    pause: 'Pauza',
    paused: 'Trening wstrzymany',
    pausedHint: 'Czas treningu i odliczanie zostały zatrzymane.',
    last: 'Ostatnio',
    edit: (n: number) => `Edytuj serię ${n}`,
    save: 'Zapisz zmiany',
    remove: 'Usuń serię',
    plan: (n) => `Zaplanuj serię ${n}`,
    currentExercise: 'Bieżące ćwiczenie',
    currentSet: (n) => `Bieżąca seria ${n}`,
    overview: 'Plan treningu',
    close: 'Zamknij',
    upNext: 'Następne ćwiczenie',
    cancelHold: 'Anuluj odliczanie',
    elapsed: 'Czas minął',
    replace: 'Zastąpić trening?',
    replaceHint:
      'Rozpoczęcie tego planu spowoduje porzucenie poprzedniego treningu i utratę wykonanych serii.',
    deleted: 'Usunięto trening',
    retry: 'Spróbuj ponownie',
    failed: 'Nie udało się zapisać treningu. Twoje serie są nadal dostępne.',
    swapHint: 'Przesuń kartę lub dotknij strzałek, aby zmienić ćwiczenie.',
    included: 'Partie w tym planie',
    equipment: 'Potrzebny sprzęt',
    noSwap: 'Brak innego ćwiczenia dla tej partii i sprzętu.',
    savedTime: 'Czas aktywności',
  },
  workout: {
    start: 'Rozpocznij trening',
    cancel: 'Anuluj',
    skipRest: 'Pomiń przerwę',
    finish: 'Zakończ trening',
    backToNext: 'Wróć do następnego ćwiczenia',
    doneSet: (set) => `Zakończ serię ${set}`,
    startHold: (set, seconds) => `Start · seria ${set} · ${seconds} s`,
    about: (value, minutes) => `${value} ${exercises(value)} · około ${minutes} min`,
    shortNotice: (value) =>
      `Tylko ${value} ${count(value, 'pasujące ćwiczenie', 'pasujące ćwiczenia', 'pasujących ćwiczeń')} dla tego sprzętu. Dodaj więcej sprzętu lub kolejną partię ciała, aby uzyskać pełny trening.`,
    shuffle: 'Wylosuj ponownie',
    finishEarly: 'Zakończ wcześniej',
    finishEarlyTitle: 'Zakończyć wcześniej?',
    finishEarlyMessage: (done, total) => `Masz za sobą ${done} z ${total} serii.`,
    keepGoing: 'Ćwicz dalej',
    swap: 'Zamień',
    swapExercise: (name) => `Zamień ${name} na inne ćwiczenie`,
    swappedFor: (name) => `Zamieniono na: ${name}`,
    undo: 'Cofnij',
    undoSwap: 'Cofnij zamianę',
    setsOfReps: (value, reps, unit) => `${value} ${sets(value)} po ${amount(reps, unit)}`,
    rest: 'Przerwa',
    time: 'Czas treningu',
    openRow: (name, isComplete, summary) =>
      `${name}, ${isComplete ? 'gotowe, ' : ''}${summary}. Otwórz.`,
  },
  active: {
    getReady: 'Przyjmij pozycję',
    set: (set) => `Seria ${set}`,
    setOf: (set, total) => `Seria ${set} z ${total}`,
    nextExercise: (name) => `Następne: ${name}`,
    nextSet: (set, load) => `Następna: seria ${set} · ${load}`,
    readyUnit: 'Przygotowanie',
    holdUnit: 'Utrzymanie',
    restUnit: 'Przerwa',
  },
  exercise: {
    missing: 'To ćwiczenie nie jest już dostępne.',
    targetLabel: (unit) => (unit === 'seconds' ? 'utrzymanie' : 'powtórzeń'),
    rest: 'przerwa',
    mainMuscles: 'Główne mięśnie',
    helpingMuscles: 'Mięśnie pomocnicze',
    howTo: 'Jak wykonać',
    howToLabel: (name) => `${name}. Jak wykonać.`,
    illustration: {
      start: 'Początek',
      end: 'Koniec',
      credit: 'Ilustracje: Everkinetic, CC BY-SA 4.0',
    },
    instructionsNote: 'Instrukcje są na razie dostępne tylko po angielsku.',
  },
  reps: {
    label: (unit) => (unit === 'seconds' ? 'Sekundy' : 'Powt.'),
    recordedLabel: (set, unit) => `Seria ${set} ${unit === 'seconds' ? 's' : 'powt.'}`,
    doneIn: (unit, set, name) => `${title(unit)} wykonane w serii ${set}, ${name}`,
    perSet: (unit, name) => `${title(unit)} na serię, ${name}`,
    lowerTo: (value, unit) => `Zmniejsz do ${amountGenitive(value, unit)}`,
    raiseTo: (value, unit) => `Zwiększ do ${amountGenitive(value, unit)}`,
    aim: (target, unit) => `Celuj w ${target}${unit === 'seconds' ? '' : ' powtórzeń'}.`,
  },
  weight: {
    unit: 'kg',
    edit: 'Zmień ciężar',
    range: 'Wpisz od 0,5 do 300 kg, maksymalnie dwa miejsca po przecinku.',
    label: 'Ciężar',
    forExercise: (name) => `Ciężar, ${name}`,
    value: kilograms,
    lowerTo: (kg) => `Zmniejsz ciężar do ${kilogramsGenitive(kg)}`,
    raiseTo: (kg) => `Zwiększ ciężar do ${kilogramsGenitive(kg)}`,
    suggested: 'Sugerowany ciężar na początek. Dopasuj go do siebie.',
    saved: 'Zapisano na następny raz.',
    perDumbbell: 'Na jeden hantel.',
  },
  stretch: {
    start: (value) => `Rozciąganie · około ${value} min`,
    skipToDone: 'Pomiń rozciąganie',
    position: (step, total) => `Ćwiczenie ${step} z ${total}`,
    sides: ['Pierwsza strona', 'Druga strona'],
    next: 'Następne ćwiczenie',
    end: 'Zakończ rozciąganie',
    finished: 'Rozciąganie zakończone',
    finishedHint: 'Dobra robota. Trening jest zapisany.',
    names: {
      butterfly: 'Motylek',
      cobra: 'Kobra',
      'kneeling-hip-flexor': 'Rozciąganie zginaczy biodra w klęku',
      'cross-body-shoulder': 'Rozciąganie barku w poprzek klatki',
      'overhead-triceps': 'Rozciąganie tricepsa za głową',
      'standing-quad': 'Rozciąganie przodu uda w staniu',
      'seated-figure-four': 'Rozciąganie pośladka w siadzie',
      'childs-pose': 'Pozycja dziecka',
      'seated-hamstring': 'Rozciąganie tyłu uda w siadzie',
      'standing-calf': 'Rozciąganie łydki przy ścianie',
      'standing-chest': 'Rozciąganie klatki w staniu',
      'standing-side-bend': 'Skłon boczny w staniu',
      'wrist-flexor': 'Rozciąganie zginaczy nadgarstka',
      'seated-spinal-twist': 'Skręt tułowia w siadzie',
      'knee-to-chest': 'Przyciąganie kolana do klatki',
      'neck-side': 'Rozciąganie boku szyi',
      'overhead-reach': 'Wyciągnięcie rąk nad głowę',
      'wrist-extensor': 'Rozciąganie prostowników nadgarstka',
      'double-knee-to-chest': 'Przyciąganie obu kolan do klatki',
    },
    cues: {
      butterfly: 'Usiądź prosto, złącz podeszwy stóp i pozwól kolanom opaść na boki.',
      cobra: 'Połóż się na brzuchu, odepchnij się dłońmi i unieś klatkę, nie odrywając bioder od podłogi.',
      'kneeling-hip-flexor': 'Uklęknij na jednym kolanie i przesuń biodra do przodu, trzymając tułów prosto.',
      'cross-body-shoulder': 'Przełóż rękę w poprzek klatki i dociśnij ją drugą dłonią.',
      'overhead-triceps': 'Sięgnij dłonią między łopatki i delikatnie dociśnij łokieć drugą dłonią.',
      'standing-quad': 'Stań prosto, chwyć kostkę i przyciągnij piętę do pośladka, trzymając kolana razem.',
      'seated-figure-four': 'Usiądź, połóż kostkę na przeciwnym udzie i unieś klatkę w stronę goleni.',
      'childs-pose': 'Uklęknij, usiądź na piętach i wyciągnij obie ręce przed siebie po podłodze.',
      'seated-hamstring': 'Usiądź z jedną nogą prostą, a drugą stopę oprzyj o udo, potem sięgnij do palców stopy.',
      'standing-calf': 'Oprzyj się o ścianę, cofnij jedną nogę, wyprostuj kolano i dociśnij piętę do podłogi.',
      'standing-chest': 'Spleć dłonie za plecami, wyprostuj ręce i unieś klatkę.',
      'standing-side-bend': 'Unieś rękę nad głowę i pochyl się w przeciwną stronę, nie pochylając się do przodu.',
      'wrist-flexor': 'Wyciągnij rękę przed siebie dłonią od siebie i delikatnie odciągnij palce.',
      'seated-spinal-twist': 'Usiądź z uniesionym kolanem, oprzyj o nie przeciwny łokieć i obróć klatkę w tę stronę.',
      'knee-to-chest': 'Połóż się na plecach i przyciągnij kolano do klatki, drugą nogę trzymaj prosto.',
      'neck-side': 'Przechyl głowę do barku i połóż na niej dłoń, nie unosząc barków.',
      'overhead-reach': 'Spleć dłonie i sięgnij prosto w górę, nie wypychając żeber.',
      'wrist-extensor': 'Wyciągnij rękę przed siebie palcami w dół i delikatnie dociśnij grzbiet dłoni.',
      'double-knee-to-chest': 'Połóż się na plecach i przyciągnij oba kolana do klatki.',
    },
  },
  alert: {
    timing:
      'Android może opóźniać powiadomienia na zablokowanym telefonie. Zezwól na alarmy i przypomnienia, aby otrzymywać je na czas.',
    blocked: 'Powiadomienia o końcu przerwy są wyłączone',
    enable: 'Aby zobaczyć, kiedy kończy się przerwa, włącz powiadomienia na ekranie blokady.',
    channel: 'Czas przerwy',
    title: 'Koniec przerwy',
    nextExercise: 'Czas na następne ćwiczenie.',
    nextSet: (set, name) => `Seria ${set}: ${name}.`,
  },
};
