(() => {
  const names = ["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
  const letters = ["C","D","E","F","G","A","B"];
  const naturals = [0,2,4,5,7,9,11];
  const patterns = {major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10], harmonic:[0,2,3,5,7,8,11], melodic:[0,2,3,5,7,9,11]};
  let context;
  function play(n) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    context ||= new C();
    context.resume().catch(() => {});
    const t = context.currentTime, o = context.createOscillator(), g = context.createGain();
    o.frequency.value = 440 * Math.pow(2,(60+n-69)/12);
    o.type = "sine";
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(0.12,t+0.02);
    g.gain.exponentialRampToValueAtTime(0.001,t+0.65);
    o.connect(g).connect(context.destination); o.start(t); o.stop(t+0.7);
  }
  for (const lab of document.querySelectorAll(".scale-lab")) {
    const root = lab.querySelector(".root"), mode = lab.querySelector(".mode"), kb = lab.querySelector(".keyboard");
    names.forEach((n,i) => root.add(new Option(n,i)));
    const refresh = () => {
      const base = Number(root.value), pitches = patterns[mode.value].map(n => (base+n)%12);
      const spelled = pitches.map((p,i) => {
        const j=(letters.indexOf(names[base][0])+i)%7;
        const delta=(p-naturals[j]+18)%12-6;
        return letters[j]+(delta>0?"♯".repeat(delta):"♭".repeat(-delta));
      });
      lab.querySelector(".notes").textContent=spelled.join(" · ")+" · "+spelled[0];
      kb.replaceChildren();
      const make=(n,position,width,kind) => {
        const b=document.createElement("button"); b.type="button"; b.className=kind;
        b.style.left=position+"%"; b.style.width=width+"%";
        b.textContent=spelled[pitches.indexOf(n)]||names[n];
        b.setAttribute("aria-label",b.textContent+" の音");
        if(pitches.includes(n)) b.classList.add("active");
        if(n===base) b.classList.add("tonic");
        b.addEventListener("click",()=>play(n)); kb.append(b);
      };
      naturals.forEach((n,i)=>make(n,i*100/7,100/7,"white"));
      [[1,1],[3,2],[6,4],[8,5],[10,6]].forEach(([n,i])=>make(n,i*100/7-4.2,8.4,"black"));
    };
    root.addEventListener("change",refresh); mode.addEventListener("change",refresh); refresh();
  }
})();
