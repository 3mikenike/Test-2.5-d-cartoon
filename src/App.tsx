import stills from "./stills.json";

const base = "./deliverables";

const close = [
  "Dark outlines, flat colour with soft shading, adult proportions and clear costumes.",
  "Painted village backgrounds, cross-legged seating on the cot, fire in a metal pan, wide shots and close-ups.",
];
const gaps = [
  "Faces are simpler than the reference and barely turn. The three women share one face shape and differ mainly by hair and costume.",
  "Arms are thin and stiff, hands are basic, and walking has no knee bend. Nobody bends, cooks or holds objects.",
  "Backgrounds were generated at 768×448 and upscaled, so they are soft in close-ups. They have small AI oddities and their style varies between locations.",
  "Characters look crisper than the backgrounds. The knocking hand is the weakest drawing, and the cot-room framings repeat.",
];

export default function App() {
  return (
    <main className="min-h-screen bg-stone-950 text-stone-100">
      <div className="mx-auto max-w-5xl space-y-10 px-5 py-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-amber-300">घर कहानी · 2.5D cartoon</h1>
          <p className="text-stone-400">
            5-second preview, a still from every shot, and the project that renders the full story (about 5 min 15 s, 1280×720, 24 fps).
          </p>
        </header>

        <section className="space-y-3">
          <video className="w-full rounded-xl border border-stone-800" src={`${base}/preview_5s.mp4`} controls playsInline />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <a key={i} href={`${base}/preview_still_${i}.png`} target="_blank" rel="noreferrer">
                <img className="rounded-lg" src={`${base}/preview_still_${i}.png`} alt={`Preview still ${i}`} />
              </a>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-xl bg-stone-900 p-5">
          <div className="flex flex-wrap gap-3">
            <a className="rounded-lg bg-amber-400 px-4 py-2 font-semibold text-stone-950" href={`${base}/ghar_kahani_project.zip`} download>
              Download project ZIP (about 54 MB)
            </a>
            <a className="rounded-lg border border-stone-700 px-4 py-2" href={`${base}/preview_5s.mp4`} download>
              Download preview MP4
            </a>
            {["README.md", "STYLE.md", "CHANGES.md"].map((f) => (
              <a key={f} className="rounded-lg border border-stone-700 px-4 py-2" href={`${base}/${f}`} download>
                {f}
              </a>
            ))}
          </div>
          <p className="text-sm text-stone-400">
            To render the full video: unzip, open the <code>ghar-kahani</code> folder and run <code className="text-amber-200">npm run full</code>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-amber-200">How close is it to the reference frames?</h2>
          <p className="text-stone-300">The same family of style, but not the same quality. Wide shots come closest; close-ups are clearly behind.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {[["Close", close], ["Behind", gaps]].map(([title, items]) => (
              <div key={title as string} className="rounded-xl bg-stone-900 p-4">
                <h3 className="mb-2 font-semibold">{title as string}</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-stone-300">
                  {(items as string[]).map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-sm text-stone-400">
            The source preview video is silent, so most of the dialogue is newly written (see CHANGES.md). The audio was checked for levels only, not by ear.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-amber-200">All {stills.length} shots</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {(stills as string[]).map((s) => (
              <a key={s} href={`${base}/stills/${s}`} target="_blank" rel="noreferrer">
                <img loading="lazy" className="aspect-video w-full rounded-lg" src={`${base}/stills/${s}`} alt={s} />
                <span className="text-xs text-stone-500">{s.replace(".jpg", "").replace(/_/g, " ")}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
