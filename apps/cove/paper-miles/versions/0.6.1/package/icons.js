const shapes = {
  map:"M2 5 9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22",
  passport:"M5 2H18Q21 2 21 5V19Q21 22 18 22H5Q3 22 3 20V4Q3 2 5 2ZM8 18H16M8 10A4 4 0 0 1 16 10A4 4 0 0 1 8 10M8 10H16M12 6Q9 10 12 14Q15 10 12 6",
  heart:"M12 21 3.6 12.3C-2 5.9 6 0 12 6.4 18 0 26 5.9 20.4 12.3Z",
  book:"M12 6Q7 3 2 4V19Q7 18 12 21Q17 18 22 19V4Q17 3 12 6V21",
  tiles:"M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  pen:"M15.5 5.5 18 3Q19 2 20 3L21 4Q22 5 21 6L7 20 2 21 3 16 15.5 5.5 19 9M13 21H22",
  down:"M5 9 12 16 19 9",up:"M5 15 12 8 19 15",expand:"M3 9V3H9M21 15V21H15M4 4 20 20",
  share:"M8 6 12 2 16 6M12 2V15M7 10H4V21H20V10H17",
  save:"M8 10 12 14 16 10M12 2V14M3 14V21H21V14",
  chat:"M21 11Q21 19 12 19L4 22 5 17Q2 15 2 11Q2 3 12 3T21 11ZM7 9H16M7 13H13",
  mountains:"M1 18 8 8 15 18M12 14 16 9 22 18H1M1 21H22M12 5A2 2 0 1 0 16 5A2 2 0 1 0 12 5",
  plus:"M5 12H19M12 5V19", add:"M2 12A10 10 0 1 1 22 12A10 10 0 1 1 2 12M7 12H17M12 7V17",
  next:"M2 12H21M14 5 21 12 14 19",back:"M22 12H3M10 5 3 12 10 19",
  close:"M5 5 19 19M19 5 5 19",check:"M3 12 9 18 21 5",camera:"M2 7H7L9 4H15L17 7H22V20H2ZM8 13A4 4 0 1 1 16 13A4 4 0 1 1 8 13",
  photo:"M3 3H21V21H3ZM3 17 9 11 15 17 18 14 21 17M14 8A1.5 1.5 0 1 0 17 8A1.5 1.5 0 1 0 14 8",
  trash:"M3 6H21M9 6V3H15V6M6 6 7 21H17L18 6M10 10V17M14 10V17"
}
export function icon(name) {
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg")
  svg.setAttribute("viewBox","0 0 24 24")
  svg.setAttribute("aria-hidden","true")
  const path=document.createElementNS(svg.namespaceURI,"path")
  path.setAttribute("d",shapes[name])
  svg.append(path)
  svg.classList.add("icon")
  return svg
}
