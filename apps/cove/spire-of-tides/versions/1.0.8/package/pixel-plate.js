// Rasterize the keeper plates once. Opaque runs paint the canvas, while the
// original pixel grid gives the map an exact silhouette for pointer selection.
export function pixelPlate(width,height,paint){
  const dots = Array.from({length: height}, () => Array(width).fill(null));
  function dot(x, y, color) {
    if (x >= 0 && x < width && y >= 0 && y < height) dots[y][x] = color;
  }
  function stroke(color, ...points) {
    for (let j = 2; j < points.length; j += 2) {
      const x = points[j - 2], y = points[j - 1];
      const dx = points[j] - x, dy = points[j + 1] - y;
      const n = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let i = 0; i <= n; i++) dot(Math.round(x + dx * i / n), Math.round(y + dy * i / n), color);
    }
  }
  function shape(color, ...points) {
    for (let y = 0; y < height; y++) {
      const edges = [];
      for (let j = 0, k = points.length - 2; j < points.length; k = j, j += 2) {
        const ax = points[k], ay = points[k + 1], bx = points[j], by = points[j + 1];
        if ((ay > y) !== (by > y)) edges.push(ax + (bx - ax) * (y - ay) / (by - ay));
      }
      edges.sort((a, b) => a - b);
      for (let j = 0; j < edges.length; j += 2) {
        for (let x = Math.ceil(edges[j]); x < edges[j + 1]; x++) dot(x, y, color);
      }
    }
    stroke(color, ...points, points[0], points[1]);
  }
  paint({dot,stroke,shape});
  const runs=[];
  dots.forEach((row,y) => {
    for(let start=0;start<width;) {
      const color=row[start]; let end=start+1;
      while(end<width && row[end]===color)end++;
      if(color)runs.push([start,y,end-start,color]);
      start=end;
    }
  });
  return {width,height,dots,runs};
}
