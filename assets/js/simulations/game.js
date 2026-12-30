(() => {
  const css = `#game { position: relative; width: 280px; height: 240px; border: 2px solid #333; overflow: hidden; }\n#player { position: absolute; bottom: 0; left: 120px; width: 40px; height: 20px; background: #5b35b5; }`;
  SIMULATIONS.game = [
    Workspace({
      keys: true,
      scenario: "The player in a prototype cannot be controlled.", objective: "Move the player with the arrow keys.",
      instructions: "ArrowRight and ArrowLeft must move #player at least 10px. It must stay inside #game. Click the preview before pressing keys.",
      learn: "Learn input handling and boundaries.", hints: ["document.addEventListener('keydown', (e) => e.key)", "Math.min and Math.max keep x between 0 and 240."],
      starter: { html: `<div id="game"><div id="player"></div></div>`, css, js: `const player = document.querySelector("#player");\nlet x = 120;\n\n// Listen for the arrow keys` },
      checks: [{ key: "right", label: "Moves right", max: 30, why: "Input must change position." }, { key: "left", label: "Moves left", max: 30, why: "Both directions need handling." }, { key: "bounds", label: "Stays inside the game", max: 40, why: "Boundaries stop the player disappearing." }],
      tests(t) {
        const p = t.$("#player"), area = t.$("#game");
        const press = (key, n) => { for (let i = 0; i < n; i++) document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })); };
        const at = () => p.getBoundingClientRect().left - area.getBoundingClientRect().left;
        let start = at(); press("ArrowRight", 1); const right = at() - start >= 10;
        start = at(); press("ArrowLeft", 1); const left = start - at() >= 10;
        press("ArrowRight", 60); const max = at(); press("ArrowLeft", 60); const min = at();
        return { right, left, bounds: right && left && max <= 243 && min >= 0 };
      }
    }),
    Workspace({
      scenario: "Coins never get collected.", objective: "Write the collision and score rules.",
      instructions: "Complete isColliding(a, b) for boxes with x, y, w and h. Complete collect(), which adds 10 points and shows the total in #score.",
      learn: "Study rectangle collision and game state.", hints: ["Boxes overlap only if they overlap on both x and y.", "a.x < b.x + b.w && a.x + a.w > b.x"],
      starter: { html: `<p>Score: <span id="score">0</span></p>`, css: ``, js: `let score = 0;\nfunction isColliding(a, b) {\n  return false;\n}\nfunction collect() {\n}` },
      checks: [{ key: "hit", label: "Detects overlapping boxes", max: 30, why: "Overlap on both axes is a hit." }, { key: "miss", label: "Ignores separate boxes", max: 35, why: "False hits make a game feel unfair." }, { key: "score", label: "Updates the score", max: 35, why: "The player must see progress." }],
      tests(t) {
        const box = (x, y) => ({ x, y, w: 10, h: 10 });
        const hit = isColliding(box(0, 0), box(5, 5)) === true && isColliding(box(5, 5), box(0, 0)) === true;
        const miss = hit && [[20, 0], [0, 20], [30, 30]].every(([x, y]) => isColliding(box(0, 0), box(x, y)) === false);
        collect(); collect();
        return { hit, miss, score: t.$("#score").textContent.trim() === "20" };
      }
    }),
    Workspace({
      scenario: "The falling ball freezes or leaves the screen.", objective: "Repair the game loop.",
      instructions: "step() is one frame. The ball (#ball) must fall by 5px per step and return to the top (0) after passing 200px. The loop must call step repeatedly.",
      learn: "Study game loops and frame updates.", hints: ["Change y before drawing it.", "if (y > 200) y = 0;", "setInterval(step, 50) repeats a function."],
      starter: { html: `<div id="game"><div id="ball"></div></div>`, css: `#game { position: relative; height: 240px; border: 2px solid #333; }\n#ball { position: absolute; top: 0; left: 100px; width: 20px; height: 20px; background: #5b35b5; border-radius: 50%; }`, js: `const ball = document.querySelector("#ball");\nlet y = 0;\nfunction step() {\n  ball.style.top = y + "px";\n}\nstep();` },
      checks: [{ key: "falls", label: "Ball falls each step", max: 35, why: "A frame updates state, then draws it." }, { key: "resets", label: "Returns to the top", max: 30, why: "Objects must be recycled." }, { key: "loop", label: "Loop runs by itself", max: 35, why: "A game loop keeps the world moving." }],
      tests(t) {
        const top = () => parseFloat(t.$("#ball").style.top) || 0;
        const loop = top() >= 5;
        const before = top(); step(); const falls = top() - before === 5 || (before > 195 && top() === 0);
        let seen = false, inside = true;
        for (let i = 0; i < 100; i++) { step(); if (top() === 0) seen = true; if (top() > 205) inside = false; }
        return { falls, resets: falls && seen && inside, loop };
      }
    }),
    Workspace({
      keys: true,
      scenario: "Capstone: finish a catching game.", objective: "Movement, scoring, winning, losing and a game loop.",
      instructions: "Arrow keys move #player. step() moves #item down. catchItem() adds 1 to #score and missItem() takes 1 from #lives (starts at 3). At 5 points #status says \"You win\"; at 0 lives it says \"Game over\". Button #restart resets everything. Call catchItem or missItem from step() so it is playable.",
      learn: "Next, add difficulty levels, sound and playtesting.", hints: ["Keep score, lives and finished in variables.", "When the game has ended, step() should do nothing.", "Choose a random left position when the item resets."],
      starter: { html: `<p>Score: <span id="score">0</span> Lives: <span id="lives">3</span></p>\n<div id="game"><div id="item"></div><div id="player"></div></div>\n<p id="status"></p>\n<button id="restart">Restart</button>`, css: css + `\n#item { position: absolute; top: 0; left: 130px; width: 16px; height: 16px; background: #d97706; }`, js: `function step() {\n}\nfunction catchItem() {\n}\nfunction missItem() {\n}\n\nsetInterval(step, 50);` },
      checks: [{ key: "move", label: "Player movement", max: 25, why: "The player needs control." }, { key: "score", label: "Scoring", max: 25, why: "Catching should be rewarded." }, { key: "end", label: "Win, loss and restart", max: 30, why: "A game needs clear outcomes and a new try." }, { key: "loop", label: "Item falls in the loop", max: 20, why: "The loop creates the challenge." }],
      tests(t) {
        const read = (s) => t.$(s).textContent.trim();
        const left = () => t.$("#player").getBoundingClientRect().left, top = () => t.$("#item").getBoundingClientRect().top;
        const press = (key) => document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
        const restart = () => t.$("#restart").click();
        restart(); let y = top(); step(); const loop = top() > y;
        const x = left(); press("ArrowRight"); const moved = left() > x; press("ArrowLeft");
        const move = moved && Math.abs(left() - x) < 2;
        restart(); catchItem(); const score = read("#score") === "1";
        for (let i = 0; i < 4; i++) catchItem();
        const won = /you win/i.test(read("#status"));
        restart(); const clean = read("#score") === "0" && read("#lives") === "3" && !read("#status");
        missItem(); missItem(); missItem();
        return { move, score, loop, end: won && clean && /game over/i.test(read("#status")) };
      }
    })
  ];
})();
