(() => {
  const esc = Kit.esc, contrast = Kit.contrast;
  const fonts = [["sans-serif", "Sans serif"], ["serif", "Serif"], ["monospace", "Monospace"], ["cursive", "Script"]];
  const T = (scenario, objective, instructions, learn, parts) => Kit.task({ scenario, objective, instructions, learn, parts });
  SIMULATIONS.graphic = [
    T("A library sign is hard to read.", "Choose a readable color pair.", "Change the colors until both the heading and the small text are clear.", "Study color contrast and accessibility.",
      [Kit.design("c", [["bg", "Background", "color", "#bbbbbb"], ["fg", "Text color", "color", "#999999"], ["accent", "Accent color", "color", "#bbbbbb"]],
        (v) => `<div style="background:${v.bg};color:${v.fg};padding:24px"><h3 style="color:${v.accent}">Quiet Zone</h3><p>Please silence your phone.</p></div>`,
        [{ label: "Body text contrast 4.5:1", max: 60, why: "Small text needs strong contrast.", test: (v) => contrast(v.fg, v.bg) >= 4.5 }, { label: "Heading contrast 3:1", max: 40, why: "Large text still needs to stand out.", test: (v) => contrast(v.accent, v.bg) >= 3 }])]),
    T("An event announcement has no visual order.", "Create a type hierarchy.", "Set three text sizes (in pixels) so readers see the title first.", "Study type scale and readability.",
      [Kit.design("t", [["title", "Title size", "number", 16], ["date", "Date size", "number", 16], ["body", "Body size", "number", 12]],
        (v) => `<div style="background:#fff;color:#111;padding:24px"><p style="font-size:${Math.min(v.title, 72)}px">Science Fair</p><p style="font-size:${Math.min(v.date, 72)}px">12 March</p><p style="font-size:${Math.min(v.body, 72)}px">Bring your project to the main hall.</p></div>`,
        [{ label: "Title clearly largest", max: 40, why: "A title needs a strong size step.", test: (v) => v.title >= v.date * 1.4 && v.title <= 72 }, { label: "Date second in order", max: 30, why: "Key details come after the title.", test: (v) => v.date >= v.body * 1.2 && v.date < v.title }, { label: "Readable body size", max: 30, why: "Body text of 16 to 22px reads comfortably.", test: (v) => v.body >= 16 && v.body <= 22 }])]),
    T("A bake sale poster needs a layout.", "Guide the eye from message to action.", "Place each element.", "Study composition and white space.",
      [Kit.assign("l", "Poster layout", { head: "Headline", image: "Main image", info: "Time and place", logo: "Small school logo", extra: "Six different clip arts" }, [["top", "Top"], ["middle", "Middle"], ["bottom", "Bottom"], ["out", "Leave out"]], { head: ["top"], image: ["middle"], info: ["bottom", "middle"], logo: ["bottom", "top"], extra: ["out"] }, 100, "Readers need a headline, a focal point, then the details. Clutter weakens all of them.")]),
    T("Capstone: create an identity for Sprout, a fictional student gardening club.", "Design a logo and a poster that belong together.", "Set the logo, the poster and the shared colors, then explain your idea.", "Study brand guidelines and consistency.",
      [Kit.design("b", [["name", "Logo text", "text", ""], ["shape", "Logo shape", "select", "", [["circle", "Circle"], ["square", "Square"], ["leaf", "Leaf"]]], ["font", "Logo typeface", "select", "", fonts], ["posterFont", "Poster typeface", "select", "", fonts], ["bg", "Background", "color", "#777777"], ["fg", "Text color", "color", "#777777"], ["brand", "Brand color", "color", "#777777"], ["head", "Headline", "text", ""], ["headSize", "Headline size", "number", 14], ["bodySize", "Detail size", "number", 14]],
        (v) => {
          const radius = v.shape === "circle" ? "50%" : v.shape === "leaf" ? "50% 0" : "4px";
          const logo = `<p style="font-family:${v.font}"><span style="display:inline-block;width:36px;height:36px;background:${v.brand};border-radius:${radius};vertical-align:middle"></span> ${esc(v.name)}</p>`;
          return `<div style="background:${v.bg};color:${v.fg};padding:24px;overflow-wrap:anywhere">${logo}<div style="font-family:${v.posterFont};border-top:6px solid ${v.brand}"><p style="font-size:${Math.min(v.headSize, 56)}px">${esc(v.head)}</p><p style="font-size:${Math.min(v.bodySize, 56)}px">Saturday, 10 am, school garden</p></div></div>`;
        },
        [{ label: "Readable contrast", max: 30, why: "Text needs 4.5:1 and the brand mark 3:1.", test: (v) => contrast(v.fg, v.bg) >= 4.5 && contrast(v.brand, v.bg) >= 3 },
         { label: "Consistent identity", max: 30, why: "A logo shape and a matching typeface tie materials together.", test: (v) => !!v.shape && !!v.font && v.font === v.posterFont && v.name.trim().length > 1 },
         { label: "Poster hierarchy", max: 25, why: "The headline must lead.", test: (v) => v.head.trim().length > 2 && v.headSize >= v.bodySize * 1.5 && v.bodySize >= 14 }]),
       Kit.text("idea", "Explain how the design suits the club", 20, 15, "A designer links choices to the brief.")])
  ];
})();
