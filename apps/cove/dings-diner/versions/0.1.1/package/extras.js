// The enamel servers balance the matching ticket illustration on their brim.
globalThis.DinerExtras = ({ group, style, P, D, line, O, mask, curl, INK, E, IV, choyFace }) => {
  const colors = {
    dumplings: ["#6f9e92", "#295349"],
    fish: ["#82b5bc", "#30556b"],
    friedRice: ["#edb23d", "#98361c"],
    tofu: ["#ed8054", "#9d2417"],
    curry: ["#f3b23e", "#843726"],
    soup: ["#99a952", "#395c37"],
    chicken: ["#d67443", "#802925"],
    dessert: ["#ea9e8d", "#a93948"],
    pizza: ["#e55432", "#8b261e"],
    burger: ["#78aa87", "#1b5648"],
    braisedPork: ["#e09248", "#994529"],
    kungpao: ["#9db15b", "#405131"],
    ribs: ["#b47b68", "#71291f"],
    shrimp: ["#ed8567", "#953c21"],
    beef: ["#c68044", "#693629"],
    salmon: ["#e97352", "#9e3140"],
    wings: ["#e9ae4a", "#883c26"],
    eggplant: ["#af88a8", "#5c3859"],
    potato: ["#fec956", "#984229"],
    broccoli: ["#a8b343", "#335f38"],
    mushrooms: ["#bd8b68", "#664028"],
    cucumber: ["#79ab7e", "#155e52"],
    custard: ["#f3bb5a", "#a3462a"],
    bao: ["#c69b69", "#823721"],
    wonton: ["#9fbbbd", "#3e526a"],
    congee: ["#a8b1c2", "#3d4a6c"],
    hotpot: ["#dc5740", "#8e2a1f"],
    katsu: ["#df9a4f", "#873729"],
    bibimbap: ["#82939a", "#344247"],
    pho: ["#77aaa2", "#2d5760"],
    tomyum: ["#e5794d", "#993d28"],
    risotto: ["#e3b465", "#8b5c38"],
    sandwich: ["#87ac7e", "#33532c"],
    taco: ["#eb9650", "#852b1c"],
    pancakes: ["#de9261", "#75331f"],
  };

  // Only compile the shapes and uniform transforms emitted by plates.js.
  // No dish name, imported markup or user input reaches the SVG parser.
  function compile(key) {
    const svg = new DOMParser().parseFromString(DinerPlates[key], "image/svg+xml");
    const commands = [];
    function collect(parent, matrix) {
      for (const node of parent.children) {
        if (node.localName === "g") {
          collect(node, matrix.multiply(node.transform.baseVal.consolidate().matrix));
          continue;
        }
        const attr = (name) => node.getAttribute(name);
        let shape;
        if (node.localName === "path") shape = new Path2D(attr("d"));
        else if (node.localName === "ellipse") {
          shape = new Path2D();
          shape.ellipse(+attr("cx"), +attr("cy"), +attr("rx"), +attr("ry"), 0, 0, Math.PI * 2);
        } else continue;
        const path = new Path2D();
        path.addPath(shape, matrix);
        const width = +attr("stroke-width") * Math.hypot(matrix.a, matrix.b);
        commands.push([path, attr("fill") === "none" ? null : attr("fill"), attr("stroke"), width]);
      }
    }
    collect(svg.documentElement, new DOMMatrix());
    return commands;
  }

  function server(key, [glaze, trim]) {
    let plate;
    return (q) => {
      plate ??= compile(key);
      const tilt = Math.max(-22, Math.min(22, q.leaf || 0));
      const body =
        "M-114 -95 C-106 -3 -110 66 -59 97 C-32 113 31 119 61 95 C106 59 107 -6 115 -96 Q5 -51 -114 -95Z";
      // The enamel foot and two loop handles catch the kitchen lights.
      D("M-61 80 L-67 109 Q-66 129 0 126 Q72 128 66 105 L60 81Z", trim, 5);
      curl(-59, 108, -23, 122, 42, 114, 4.5, IV);
      for (const side of [-1, 1]) {
        group(side * 92, -49, 0, side, 1, () => {
          const handle = "M0 6 Q58 -35 35 8 Q23 29 5 29";
          line(handle, 17);
          line(handle, 9, trim);
          curl(20, -5, 48, -19, 40, -5, 4, E);
        });
      }
      D(body, glaze, 5);
      mask(body, () => {
        P("M-116 -85 Q0 -30 65 -60 C110 18 23 116 -76 70 Q-45 124 55 117 L132 51 L131 -133Z", trim);
        P("M-119 -83 Q3 -39 118 -84 L118 -63 Q26 -24 -119 -65Z", IV);
        P("M-106 30 Q-17 125 106 31 L100 47 Q-19 138 -101 47Z", E);
        curl(-93, -52, -99, -30, -88, 4, 6.6, E);
        curl(-83, 10, -80, 17, -73, 20, 4.4, IV);
        curl(-69, 76, -32, 112, 16, 99, 5.4, IV);
        P("M64 -40 Q67 -25 79 -23 Q67 -20 62 -4 Q59 -19 48 -22 Q60 -26 64 -40Z", E);
        O(79, -4, 3.4, 3.4, IV);
      });
      line(body, 5);
      group(23, 31, 2, 1, 0.78, () => choyFace(q));

      O(0, -94, 121, 28, trim, INK, 5);
      curl(-100, -83, -64, -71, -10, -71, 4.2, E);
      group(0, -82, 0.28 * tilt, 1.79, 1.34 - tilt * 0.002, () => {
        group(-70, -113, 0, 1, 1, () => {
          for (const command of plate) style(...command);
        });
      });
    };
  }

  return Object.fromEntries(Object.entries(colors).map(([key, palette]) => [key, server(key, palette)]));
};
