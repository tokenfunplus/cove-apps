// Hand-placed lighting plates use the same 778 × 466 space as the city tiles.
// Only the opacity changes while the dial turns, including when time reverses.
(() => {
  'use strict';
  const paper='#fff3cf', amber='#ffd56b', peach='#ff925e', pink='#ff709e';
  const mint='#7fffe5', ice='#a4e8ff', lilac='#cdadff';
  const cache=new WeakMap();

  class Plate {
    constructor(day){ this.day=day; }
    get brush(){
      if(!this.canvas){
        this.canvas=document.createElement('canvas');
        this.canvas.width=this.day.width;
        this.canvas.height=this.day.height;
      }
      return this.canvas.getContext('2d');
    }
    // Keep the artist's crosshatching and dark separations underneath the
    // spotlights. This also works with opaque-origin, offline image sheets.
    wash(path,color,boost=.36){
      const c=this.brush;
      c.save();
      c.clip(new Path2D(path));
      c.drawImage(this.day,0,0);
      c.globalCompositeOperation='multiply';
      c.fillStyle=color;
      c.fillRect(0,0,this.day.width,this.day.height);
      c.globalCompositeOperation='lighter';
      c.globalAlpha=boost;
      c.drawImage(this.day,0,0);
      c.restore();
    }
    line(color,width,path){
      const c=this.brush;
      c.strokeStyle=color;
      c.lineWidth=width;
      c.stroke(new Path2D(path));
    }
    fill(color,path){
      const c=this.brush;
      c.fillStyle=color;
      c.fill(new Path2D(path));
    }
    // Lamp spacing and slope follow the perspective of each rail or facade.
    row(color,w,h,x,y,dx=0,dy=0,count=1,slope=0){
      const c=this.brush;
      c.save();
      c.fillStyle=color;
      c.transform(1,dx?dy/dx:0,slope,1,x,y);
      for(let i=0;i<count;i++)c.fillRect(dx*i,dx?0:dy*i,w,h);
      c.restore();
    }
    star(x,y,r,color=paper){
      const c=this.brush;
      c.save();
      c.translate(x,y);
      c.scale(r,r);
      this.fill(color,'M0 -1Q.06 -.05 .77 0Q.06 .04 0 1Q-.06 .05 -.77 0Q-.06 -.05 0 -1');
      c.restore();
    }
    water(x,y,w,color){
      const c=this.brush;
      c.save();
      c.translate(x,y);
      c.scale(w/60,1);
      this.fill(color,'M-30 0H21L12 2H-23ZM-9 4H30L11 6H-14ZM-21 8H10L17 10H-10ZM-4 12H22L-10 14Z');
      c.restore();
    }
    mask(){
      if(!this.canvas)return null;
      const c=this.brush;
      c.globalCompositeOperation='destination-in';
      c.drawImage(this.day,0,0);
      return this.canvas;
    }
  }

  // Glass in the late afternoon, architectural floodlights at sunset, then
  // smaller details in deep twilight. A fourth plate can cool pre-lit glass.
  const plans={
    'new-york'(a,b,c){
      a.fill(amber,'M405 396l5 3 4 22 -5 -2ZM432 411l5 3 4 19 -5 -2ZM445 419l5 3 4 18 -5 -2ZM414 439l6 3 4 24h-6Z');
      a.row(paper,5,13,486,380,10,4,3,.21);
      a.row(peach,6,15,519,441,16,6,3,.28);
      a.row(ice,3,6,333,340,6,2,2,.12);
      a.row(amber,3,6,335,355,6,2,2,.12);
      b.wash('M294 159L318 116L325 0H359L399 122L400 148L384 145L396 193L373 186L361 136L324 131ZM276 235L328 180L346 326L326 313L286 338Z',peach,.25);
      b.line(amber,3,'M326 131L374 340M375 185L425 390M404 201L458 372M337 108L391 120');
      b.row(paper,3,10,338,190,10,2,4,.22);
      b.row(paper,3,16,352,253,11,2,3,.21);
      b.row(amber,3,12,374,309,11,2,3,.23);
      b.row(paper,3,14,397,136,9,3,3,.26);
      c.line(amber,2.3,'M531 394L673 284Q710 308 751 278M537 404L758 385');
      c.row(paper,5,4,542,398,20,-1.65,11);
      c.line(pink,3,'M688 292L702 379M751 277L767 373');
      c.star(332,55,11);
      c.star(697,300,9);
    },
    london(a,b,c){
      a.wash('M201 351L231 20L265 7L307 98L300 362Q254 345 201 351ZM567 105L604 105L629 153L653 400L596 397L589 190Z',amber,.12);
      a.row(amber,8,10,379,333,11,1.45,7);
      a.row(paper,7,8,392,361,10,1.36,7);
      a.row(paper,5,6,456,378);
      a.row(amber,6,18,246,248,15,4.5,3,-.08);
      a.row(paper,6,15,253,193,14,4.8,3,-.07);
      a.row(peach,6,13,257,127,13,4.6,3,-.07);
      a.row(amber,4,13,605,302,9,3,3,.04);
      a.row(paper,4,11,600,259,9,3,3,.04);
      b.line(mint,3.5,'M3 284Q131 230 222 137M0 330Q135 277 221 139M316 188L570 259M315 214L564 275M636 232Q680 317 778 373');
      b.line(amber,3,'M77 373L197 371M310 393L576 410');
      b.row(paper,5,4,346,385,21,1.4,11);
      c.row(ice,5,9,180,127,12,-4.4,2);
      c.row(mint,4,10,520,310,15,-5,4);
      c.row(paper,4,7,535,211,9,-3,3);
      c.star(248,30,13);c.star(566,124,9);c.star(622,388,7);
      c.water(162,447,86,mint);c.water(397,435,89,amber);
      c.water(526,449,65,paper);c.water(324,452,61,peach);
    },
    tokyo(a,b,c,d){
      const first='M244 231L301 269L295 299L238 267Z';
      const second='M172 320L266 370L246 450L146 391ZM579 466L680 416V466Z';
      d.wash(first+second,'#4c4666',0);
      a.wash(first,amber);
      a.wash(second,'#ffc457',.12);
      a.line(peach,3,'M51 279L151 235L349 370M465 445L750 290');
      b.wash('M322 363L542 88L595 0H617L550 193L578 332L448 420Z',paper,.48);
      b.line(amber,4,'M310 345L405 287M447 202L517 172L577 209M421 400L516 208M517 208L565 332');
      b.row(amber,4,7,606,331,8,-4.4,2);
      c.line(paper,2.5,'M477 156L517 147L571 180M536 188L577 219M380 365L429 353M559 90L583 101');
      c.row(paper,3,6,475,164,9,-2.1,5);
      c.star(557,105,12);c.star(470,176,8);c.star(592,27,7,pink);
      c.row(peach,4,7,652,322,10,4,3);
    },
    generic(a,b,c){
      a.fill(amber,'M419 307L430 302V329L419 334ZM451 289L464 281V316L451 324ZM486 267L500 258V302L486 311ZM518 245L530 237V278L518 287Z');
      a.row(paper,8,19,322,366,11,-3.6,4);
      a.row(amber,6,13,241,392,10,-2.1,3);
      b.line(mint,4,'M140 435L307 395L392 365L551 319L778 300');
      b.fill(paper,'M584 276L619 278V294L584 293ZM705 284L738 286L739 301L705 297Z');
      b.star(610,282,12);b.star(720,293,9);
      c.row(peach,8,14,519,131,10,-6,2);
      c.row(ice,7,11,195,243,8,7,3,-.12);
      c.row(amber,7,12,189,275,9,7,2,-.13);
      c.row(amber,6,8,556,39,10,-5,4);
    },
    guangzhou(a,b,c){
      a.row(paper,3,7,619,318,6,-2,4);
      a.row(peach,3,6,620,336,6,-1.5,4);
      a.row(amber,3,7,628,369,6,-2,3);
      a.row(paper,3,7,699,237,6,-2,3,.07);
      a.row(amber,4,4,699,266,6,-1,3,.09);
      a.row(peach,4,6,706,314,6,-1,3,.08);
      a.row(amber,3,7,715,375,6,-1,3,.08);
      b.wash('M476 106L513 0H546L578 75L566 206L592 320L627 399L547 437L515 428L482 378Q524 248 476 106Z',paper,.54);
      b.line('#ffb759',3,'M484 104Q519 62 568 83Q546 243 586 313L623 398M527 70L522 16');
      b.line(pink,3.5,'M481 104Q538 256 485 378M505 112L547 266L507 402');
      b.water(606,452,61,amber);b.water(666,451,37,pink);
      c.line(paper,3,'M46 327Q263 167 370 250Q458 318 511 442');
      c.row(amber,5,3.5,176,348,14,3.4,22);
      c.water(285,451,82,amber);c.water(363,452,69,paper);
      c.star(537,75,13);c.star(318,224,11);c.star(526,38,7,pink);
    },
    shenzhen(a,b,c){
      a.row(ice,6,12,325,372,10,3.5,3);
      a.row(mint,5,9,366,394,7,3,3);
      a.row(paper,4,8,405,411,6,1.3,7);
      a.row(amber,4,6,441,424,6,1.3,8);
      a.row(paper,5,8,366,421,8,1.8,3);
      a.row(mint,4,8,98,386,15,5,4,-.4);
      b.wash('M355 325L447 24L461 0L484 77L512 389L466 386L446 374L418 358Z',ice,.2);
      b.line(mint,4,'M396 337L451 95L458 27M477 79L499 389M356 329L441 46');
      b.line(ice,3,'M414 355L454 162M462 130L469 383');
      b.wash('M530 248L553 156L583 168L622 373L582 406Z',mint);
      b.row(paper,3,6,318,266,7,-2.2,4);
      b.row(mint,3,6,315,283,7,-2,3);
      c.line(paper,3.5,'M92 339Q233 247 368 340T551 393M141 432L285 418');
      c.line(mint,3,'M553 165Q537 256 578 424M545 252L598 247M557 333L611 324');
      c.star(461,50,11);c.star(582,257,10);c.star(262,294,9);
    },
    hangzhou(a,b,c){
      a.wash('M457 231L472 152L512 88L584 103L613 194L632 254L452 254Z',amber,.22);
      a.row(amber,8,10,475,240,17,-2,3);
      a.row(paper,8,9,528,234,19,1.8,5);
      a.row(amber,6,8,529,191,15,1,5);
      a.row(peach,7,7,532,148,13,1,5);
      b.line(amber,3,'M454 104Q512 92 535 65Q555 86 609 91M448 143L513 116L616 138M435 184L511 157L636 179M430 226L504 204L642 222');
      b.star(536,48,10);b.star(515,116,7);
      b.water(347,450,91,amber);b.water(292,453,58,mint);
      c.wash('M27 387L116 353L211 321L293 302L371 301L446 312Q550 379 697 412L697 433Q588 418 463 369Q339 312 109 431L29 420Z',peach,.4);
      for(const [x,y] of [[54,376],[122,351],[209,327],[293,309],[373,307],[446,320],[513,344],[570,375],[622,391]]){
        c.row(amber,8,9,x-4,y-4);
        c.star(x,y,12);
      }
      c.water(598,452,65,peach);
    },
    chongqing(a,b,c,d){
      const lanterns='M394 295L422 273L455 283L451 325L410 338ZM475 251L505 222L535 254L517 302L487 284ZM609 177L653 134L696 154L691 216L661 244L618 213Z';
      d.wash(lanterns,'#cd4735',0);
      a.wash(lanterns,paper,.3);
      a.star(644,168,13);a.star(499,246,9);a.star(428,297,8);
      b.wash('M54 144L444 59L442 71L60 153ZM310 71L294 245L249 255L276 77ZM126 103L72 303L30 308L99 108Z',amber);
      b.line(amber,3,'M38 305L80 154L427 68M132 298L168 141M251 251L280 118M361 204L375 93');
      b.row(paper,6,3,302,96,12,-2.9,8);
      b.row(peach,5,3,94,143,13,-3.2,16);
      c.line(amber,3.5,'M364 417L573 323L778 254');
      c.row(paper,6,13,153,363,12,-4.4,3);
      c.row(amber,7,16,228,386,13,-5.6,2);
      c.row(peach,8,13,342,248,14,-7,3);
      c.row(amber,7,11,440,168,10,-6,4);
      c.star(311,86,8);c.star(133,384,8);
    },
    shanghai(a,b,c){
      a.row(amber,8,17,248,352,17,7,2);
      a.row(peach,7,16,303,318,13,5,4);
      a.row(paper,6,10,302,386,12,4,4);
      a.fill(amber,'M18 271l5 5 -3 15 -7 -4ZM131 283l6 4 -3 29 -6 -4ZM183 308l7 4 -3 27 -7 -3Z');
      b.wash('M404 176L443 0L455 0L512 322L544 367L499 400L440 370Z',pink,.5);
      b.wash('M233 224L258 198L310 205L306 247L242 243Z',amber);
      b.star(469,169,12);
      c.wash('M654 47L691 26L721 268L665 255ZM556 157L601 144L592 307Z',ice,.23);
      c.row(mint,12,2,677,178,0,12,5);
      c.row(paper,5,4,461,218,0,18,4);
      c.water(506,451,94,pink);c.water(681,449,68,mint);
    },
    'san-francisco'(a,b,c){
      a.wash('M5 236L42 232L31 284L0 283ZM62 248L82 252L78 289L54 286ZM151 306L176 307L170 344L148 346Z',amber,.68);
      a.row(amber,17,30,154,310);a.row(peach,10,23,289,363);
      a.row(paper,11,14,65,180);a.row(paper,10,18,340,388);
      b.wash('M346 255L403 14L496 3L550 426L497 413L480 201L403 214L393 257Z',peach,.42);
      b.line(amber,3,'M117 181L501 304M543 324L713 393');
      b.row(paper,5,4,125,183,18,5.77,20);
      c.line(paper,2,'M111 165Q280 120 406 27L489 10Q557 170 605 241');
      c.star(406,31,11);c.star(472,20,10);c.star(705,268,9);
    },
    paris(a,b,c){
      a.row(amber,6,15,663,357,42,-17,3);
      a.row(paper,6,15,659,315,41,-20,3);
      a.row(peach,5,13,558,336,13,-7,3);
      a.fill(amber,'M79 105l6 5 -8 26 -5 -4ZM137 158l5 6 -6 28 -6 -5ZM178 210l5 3 -3 22 -6 -5ZM23 229l10 6 -15 48 -9 -6Z');
      b.wash('M267 363L427 32L453 0L480 238L552 366L513 389L471 340L406 315L325 388Z',amber,.44);
      b.line(amber,3.4,'M284 354Q408 246 446 34M457 35Q417 230 541 365M331 260L508 281M390 178L467 189');
      c.row(paper,5,4,342,273,12,1.27,14);
      c.row(paper,4,4,397,190,10,1.4,7);
      c.star(451,27,12);c.star(415,139,9);c.star(464,267,8);
      c.water(434,452,93,amber);c.water(647,451,69,ice);
    },
    sydney(a,b,c){
      a.row(amber,10,12,113,416,15,-1,4);
      a.row(peach,10,10,339,408,21,-2.5,5);
      a.row(paper,8,13,588,368,24,-3,6);
      a.star(183,365,9);
      b.wash('M248 286L361 286L347 365ZM334 132L480 147L513 53L596 94L612 33L778 122V342L678 342L585 254L485 298Z',paper,.2);
      b.line(amber,3.5,'M336 140Q465 203 512 285M509 62Q619 126 685 297M609 43Q710 108 778 266');
      b.water(537,449,104,amber);b.water(289,452,63,mint);
      c.line(ice,3,'M54 260Q178 145 336 189M54 302L247 309');
      c.row(paper,5,4,64,302,14,.54,13);
      c.star(357,150,8);c.star(603,138,11);
    },
    beijing(a,b,c){
      a.wash('M439 270L576 254L701 267L705 290L544 286L441 325ZM523 198L580 188L649 194V217H514Z',amber,.62);
      a.row(amber,9,25,527,383,44,-2,2);
      a.row(peach,8,24,641,374,24,-2,2);
      b.wash('M365 382L544 98H600L778 288V361L630 329L424 401ZM0 147L95 188L77 231L0 203ZM134 252L306 332V355L125 267Z',amber,.26);
      b.line(paper,3,'M404 301Q490 214 688 233M470 180Q555 141 661 163');
      b.star(561,104,12);b.star(641,230,8);
      c.wash('M261 281L291 186L365 159L440 211L430 245L363 213L305 249L289 287ZM698 95H757L745 234L717 223Z',peach,.41);
      c.row(mint,4,6,227,268,0,10,3);
    },
    'hong-kong'(a,b,c){
      a.row(mint,4,8,344,239,6,2,3);
      a.row(amber,4,8,341,271,6,2,3);
      a.row(paper,6,3,402,268,0,12,4);
      a.row(amber,12,3,406,280,0,12,3);
      a.row(ice,14,3,48,278,0,13,4);
      b.wash('M93 348L129 82L227 0L245 412ZM622 127L674 98L712 286L675 330Z',mint,.6);
      b.wash('M397 380L445 280L483 380L587 190L654 297L664 373L470 413Z',peach,.34);
      b.star(200,67,10);b.star(684,211,9);
      c.row(amber,5,4,394,418,17,4,6);
      c.row(paper,4,4,496,435,13,-1.8,15);
      c.water(128,451,117,mint);c.water(324,449,62,amber);c.water(649,452,62,peach);
    },
    singapore(a,b,c){
      a.row(amber,8,6,243,145,13,3,6,-.14);a.row(paper,9,6,238,180,13,2,4,-.15);
      a.row(amber,8,5,405,198,13,4,5);a.row(paper,9,6,399,294,15,1,5);
      a.row(peach,7,5,537,218,10,3,3);a.row(ice,7,6,530,185,10,3,3);
      b.wash('M74 47L90 18L302 63L571 146L551 165L101 76ZM0 244L74 199L116 199L147 271L176 250L225 265L256 265L304 277L295 328L201 387L50 348Z',lilac,.33);
      b.line(mint,3,'M199 252L238 81M383 347L392 131M542 350L503 156');
      b.water(277,447,94,amber);b.water(147,451,110,lilac);
      c.line(paper,3,'M573 221Q572 114 647 84Q732 57 756 161L762 262');
      c.row(paper,5,3,272,426,14,1,21);
      c.star(699,81,10);c.star(237,77,12);
    },
    seoul(a,b,c){
      a.row(amber,15,11,225,280,45,8,4);
      a.row(peach,13,11,407,321,39,7,5);
      a.row(amber,10,10,590,356,32,6,2);
      b.wash('M88 179Q188 177 240 48Q451 209 652 209L609 235L386 199L246 98L159 196ZM94 259Q166 251 240 151Q505 298 694 282L635 325L296 219L217 185Z',pink,.33);
      b.line(amber,2.4,'M94 187Q169 187 243 56M245 62Q482 239 649 220M112 265Q186 240 237 164M237 164Q511 305 672 290');
      b.star(244,63,9);b.star(235,163,8);
      c.wash('M610 103L636 0L676 95L654 177L632 168Z',pink,.64);
      c.star(641,74,11);c.star(703,119,9);
    },
    'los-angeles'(a,b,c){
      a.row(amber,7,6,88,192,10,-3,3);a.row(paper,8,5,88,226,10,-3,2);
      a.row(peach,6,9,277,210,9,2,2);a.row(amber,5,5,309,185,6,-1,3);
      a.row(amber,10,3,427,244,0,13,4);
      b.wash('M277 345Q291 281 342 281Q376 282 387 327L446 323Q484 206 558 214Q621 212 664 275Q708 220 753 315L665 325Q564 263 446 324L382 337Z',lilac,.45);
      b.row(paper,7,26,507,349,8,-1,3);b.row(amber,5,16,634,339,18,-1,4);
      c.row(peach,5,20,343,376,27,-5,3);c.star(326,134,12);c.star(562,228,11);
      c.line(amber,3,'M468 298Q543 278 641 292M303 346L388 334');
    },
    vancouver(a,b,c){
      a.row(paper,6,6,121,196,10,-3,3);a.row(amber,8,7,151,215,10,3,2);
      a.row(mint,7,6,411,172,11,2,2);a.row(peach,6,8,549,219,10,-2,2);
      a.row(ice,6,5,667,254,9,-3,2);a.row(amber,6,4,660,273,9,-3,3);
      b.wash('M73 297L118 242L136 260L237 191L251 282L315 213L334 289L380 238L389 304L435 252L445 321L486 274L501 355L234 336Z',ice,.2);
      b.line(mint,3,'M125 316L524 373');
      b.row(paper,7,9,225,355,12,1.2,5);b.row(amber,8,11,304,362,13,1.2,5);
      c.wash('M521 158Q557 108 603 152L591 180L554 187Z',mint,.29);
      c.star(580,152,11);c.star(235,197,8);c.water(204,449,102,ice);
    },
    berlin(a,b,c){
      a.row(amber,6,12,696,355,20,-7,4);
      a.wash('M92 285L149 279L102 466H14ZM372 337L430 340L445 466H368ZM486 361L512 358L556 466H496Z',amber,.28);
      b.wash('M268 166L307 99L380 60L517 178L501 254L289 199ZM106 137L272 189L294 233L596 296L611 325L103 207Z',paper,.42);
      b.line(amber,3,'M105 176L602 316M303 194L491 243');
      b.star(366,101,10);b.star(489,240,9);
      c.wash('M578 3L615 100L650 166L619 232L582 197Z',pink,.45);
      c.star(620,150,14);c.star(585,37,7,peach);
    },
    taipei(a,b,c){
      a.row(amber,7,11,673,322,8,-4,3);
      a.row(peach,6,9,725,161,10,-5,3);
      a.row(paper,5,8,606,392,8,-4,2);
      a.wash('M109 394V344L180 351L163 402ZM307 453L343 426L373 452L351 466H312Z',peach,.46);
      b.wash('M450 93L497 0L525 61L581 362L491 393Z',mint,.43);
      b.line(mint,3,'M461 161L508 138L548 154M463 224L517 202L556 215M459 303L521 278L563 293M458 349L531 321L574 337');
      b.star(506,76,13);b.star(522,278,9);
      c.wash('M63 154L98 123L146 186L344 304L424 314L395 370L103 224ZM6 225L107 284L302 361L426 460L117 327Z',pink,.36);
      c.star(125,156,9);c.star(325,231,7);
    },
    chengdu(a,b,c,d){
      const lamp='M93 102Q120 27 192 69L212 111L193 147L120 152Z';
      d.wash(lamp,peach,.02);a.wash(lamp,paper,.82);
      a.star(161,81,12);a.row(amber,8,10,159,262,24,5,4);
      a.row(peach,7,11,402,265,21,5,5);
      b.line(amber,3,'M31 364Q188 239 287 417M322 411Q450 222 582 422M604 427Q661 349 725 436');
      b.water(298,450,83,paper);b.water(593,448,72,amber);
      c.wash('M589 120L631 4L682 143L657 164L594 145Z',pink,.57);
      c.row(mint,4,6,706,243,5,-2,3);c.star(644,146,9);
    },
    xian(a,b,c){
      a.row(amber,6,10,132,155,0,34,4);
      a.wash('M10 283L31 253L79 138L119 99L169 186L198 292L181 301Z',amber,.23);
      b.wash('M302 137L462 51L565 34L694 181V207L570 115L387 151ZM225 266L587 172L729 259L462 273L254 306Z',peach,.39);
      b.row(paper,7,4,334,194,16,-3.4,12);
      c.row(amber,7,8,214,327,34,-5,11);
      c.star(551,68,11);c.star(474,62,10);c.star(294,258,8);
    },
    wuhan(a,b,c){
      a.row(amber,7,12,308,220,32,6,2);
      a.row(peach,5,10,33,402,10,-3,2);
      a.row(paper,5,4,15,242,19,6.3,16);
      b.wash('M508 286L532 80L615 14L702 93L724 277Z',amber,.57);
      b.row(amber,8,8,587,167,18,0,3);b.row(paper,8,7,578,217,19,0,4);
      b.row(peach,8,6,565,265,21,0,5);
      c.line(mint,3,'M0 62L326 258M353 276L530 385L679 435');
      c.water(126,452,69,mint);c.water(432,451,77,amber);
      c.star(611,58,12);
    },
    nanjing(a,b,c){
      a.row(amber,4,14,176,289,6,3,4);
      a.row(amber,4,11,256,321,7,3,4);
      a.row(peach,4,10,309,347,5,3,3);
      b.wash('M75 180L149 133L377 236L329 279L139 184ZM79 242L137 203L384 309L324 324Z',pink,.36);
      b.star(151,156,10);b.star(331,294,8);
      c.line(mint,3,'M605 256L647 228L662 317M628 150L641 237M666 207L681 290');
      c.row(paper,7,3,543,312,0,13,5);
      c.star(629,89,12);
    },
    dubai(a,b,c){
      a.row(ice,7,4,155,281,10,3,5);a.row(mint,8,5,132,328,12,3,4);
      a.row(paper,7,4,117,361,9,2,5);
      a.row(amber,5,5,695,191,0,12,3);
      b.wash('M370 375L514 0L648 346L493 389Z',amber,.4);
      b.line(paper,2.5,'M515 40L502 335M488 110L452 307M539 152L576 366');
      b.star(511,65,11);b.star(556,233,10);
      c.wash('M36 400L79 282L237 129L260 123L229 235L213 174L119 250L70 400Z',ice,.39);
      c.water(87,450,95,mint);c.water(392,451,94,amber);
      c.star(246,139,9);
    },
    toronto(a,b,c){
      a.row(amber,13,4,85,179,15,-2,3);a.row(ice,8,5,107,211,0,11,4);
      a.row(paper,10,3,604,277,0,13,4);a.row(mint,7,4,540,343,0,11,5);
      b.wash('M394 116L458 18L509 89L462 164L453 407L412 416L438 171L403 168Z',pink,.41);
      b.line(pink,4,'M395 114Q471 78 492 123M447 154L387 396');
      b.star(462,118,13);
      c.line(mint,4,'M77 346Q241 246 383 405M131 371Q240 266 357 395');
      c.row(paper,6,7,148,383,14,1.2,12);
      c.water(322,449,94,mint);c.water(481,452,77,pink);
    },
    mumbai(a,b,c){
      a.row(amber,9,12,535,289,20,-3,4);a.row(amber,8,16,628,326,23,-3,5);
      a.row(paper,7,15,600,282,24,-4,6);a.row(peach,7,15,534,319,19,-3,4);
      b.wash('M34 182L121 102L200 133L276 18L393 149L462 243L334 202L273 182L231 228L99 172ZM559 218L615 102L676 212L626 230Z',peach,.36);
      b.star(263,65,11);b.star(611,150,10);
      c.line(amber,3,'M298 310Q325 165 384 295M136 305Q155 198 202 274');
      c.water(648,442,115,paper);c.water(712,426,70,peach);
    },
    bangkok(a,b,c){
      a.row(amber,9,14,369,323,19,-1,4);a.row(peach,6,11,646,369,26,-1,5);
      a.row(paper,6,3,110,331,6,-2,3);
      b.wash('M418 213L516 12L624 290L573 251L492 230ZM273 262L333 116L339 154L315 261Z',amber,.35);
      b.star(517,81,13);b.star(313,189,9);
      c.line(paper,3,'M200 319L496 395M131 348L411 433');
      c.row(amber,6,4,248,340,17,4.5,13);
      c.water(541,419,66,amber);c.water(686,435,88,mint);
    },
    rome(a,b,c){
      a.row(amber,7,11,651,290,22,-2,3);a.row(peach,5,9,718,326,15,-2,2);
      a.wash('M591 301L658 175L732 308L675 282L606 305Z',peach,.43);
      b.wash('M246 125L294 6Q479 89 537 281Q448 172 246 125ZM222 207Q479 282 576 418Q460 312 212 265Z',amber,.23);
      b.star(306,77,12);b.star(243,286,8);
      c.line(amber,3,'M56 240Q149 192 226 213Q421 273 517 367M275 99Q399 136 511 246');
      c.row(paper,6,3,277,119,13,6.4,7);c.star(662,224,9);
    },
    amsterdam(a,b,c,d){
      const panes='M165 184L187 195L167 271L143 258ZM218 219L241 226L228 288L207 280ZM294 162L322 179L312 226L282 214ZM314 250L344 259L333 311L304 303ZM409 239L425 251L418 294L399 282Z';
      d.wash(panes,'#484876',.05);a.wash(panes,amber,.16);
      b.wash('M184 62L240 2L279 24L259 43L274 132ZM288 139L344 60L385 108L366 160Z',peach,.34);
      b.star(258,52,11);b.star(365,113,9);
      c.line(amber,3,'M293 403Q496 300 702 423');
      c.row(paper,6,4,359,360,28,-3,6);
      c.water(455,449,106,amber);c.water(551,452,60,peach);
    },
    barcelona(a,b,c){
      a.row(peach,6,12,92,362,10,-1,3);a.row(mint,7,9,354,406,14,-3,3);
      a.row(amber,7,10,501,430,11,4,2);
      b.wash('M295 245L377 32L425 2L458 132L539 55L623 177L676 311L446 244L350 292Z',amber,.32);
      b.row(amber,4,12,411,179,23,-1,2);b.row(paper,4,13,331,225,18,-4,2);
      c.star(381,41,12);c.star(430,31,10);c.star(527,51,11);c.star(91,44,12);
      c.wash('M73 21L133 47L100 151L130 209L56 227L39 133Z',mint,.37);
    },
    istanbul(a,b,c){
      a.row(amber,7,13,235,336,15,2,5);a.row(peach,6,16,237,365,15,1,4);
      a.row(paper,7,14,345,365,18,2,3);a.row(amber,6,8,157,300,16,3,3);
      b.wash('M190 159L248 7L207 259L166 271ZM291 190Q369 81 454 191L399 182L332 167ZM561 19L641 290L604 296Z',ice,.4);
      b.row(amber,7,11,296,172,18,-1,7);
      b.star(369,132,11);b.star(599,133,8);b.star(210,149,9);
      c.row(paper,7,14,559,358,13,2,10);c.row(amber,7,12,545,385,13,2,10);
      c.row(mint,7,11,468,351,16,-1,4);
      c.water(301,441,100,amber);c.water(90,434,89,mint);
    },
    seattle(a,b,c){
      a.row(amber,4,7,381,338,9,2,3);a.row(ice,4,6,465,314,0,11,4);
      a.row(paper,4,9,582,419,8,-2,3);a.row(peach,4,7,616,428,8,2,2);
      b.wash('M164 99L263 38L386 61L404 153L311 177L203 142Z',lilac,.54);
      b.line(mint,3,'M182 111C186 41 353 39 396 108M255 128L231 211');
      b.star(289,72,14);b.star(361,117,9);
      c.row(mint,5,5,242,86,10,-.8,8);c.row(paper,5,4,307,81,10,3,6);
      c.row(ice,9,3,406,233,0,12,7);
    },
    chicago(a,b,c){
      a.row(amber,7,7,142,193,9,6,3,.03);a.row(peach,7,6,130,229,9,6,3);
      a.row(paper,5,6,711,279,9,-3,4);a.row(ice,6,7,670,309,10,-3,3);
      b.wash('M339 135L387 0L432 17L451 223L406 211L397 154Z',ice,.28);
      b.row(amber,5,4,367,109,6,-3,5);b.row(paper,4,7,339,207,7,-3,4);
      b.row(ice,6,5,351,244,8,-2,6);b.star(395,72,12);
      c.line(amber,3,'M249 352L399 325L435 367M464 374L504 342L681 395');
      c.row(paper,5,4,266,349,14,-2.5,9);c.row(amber,6,4,526,350,15,4.4,9);
      c.water(329,448,105,peach);c.water(524,452,88,amber);
    },
    'rio-de-janeiro'(a,b,c){
      a.row(amber,4,5,463,379,7,0,4);a.row(paper,4,5,532,347,6,0,2);
      a.row(paper,4,5,532,364,6,0,2);a.row(peach,3,5,621,357,5,0,3);
      b.wash('M74 23L210 0L303 68L292 91L141 71Z M176 52L226 71L233 165L159 169Z',mint,.27);
      b.star(202,48,10);
      c.line(amber,3,'M551 408Q606 373 762 367');
      c.row(paper,4,4,583,388,12,-1.8,13);
      c.water(687,425,86,mint);c.water(726,387,65,amber);
    },
    cairo(a,b,c){
      a.row(amber,5,7,448,326,10,2,2);a.row(paper,5,7,561,366,13,-2,2);
      a.row(peach,7,6,661,337,13,2,2);a.row(amber,5,7,81,287,15,2,2);
      b.wash('M77 261L92 64L124 0L153 100L121 274ZM394 213L497 82L699 278L588 269L538 227L435 268Z',peach,.52);
      b.star(126,79,10);b.star(496,114,9);
      c.wash('M157 277Q196 147 268 141L352 146L403 269L337 237L305 235L250 293Z',amber,.26);
      c.line(amber,3,'M469 184L496 88L577 170M110 98L102 250');
    },
  };

  function prepare(tile,id){
    const group=Array.from({length:4},()=>new Plate(tile.day));
    (plans[id]||plans.generic)(...group);
    const layers=group.map(plate=>plate.mask());
    cache.set(tile,layers);
    return layers;
  }
  function fade(elevation,start,end){
    const t=Math.max(0,Math.min(1,(start-elevation)/(start-end)));
    return t*t*(3-2*t);
  }
  function draw(c,id,tile,{elevation}){
    const layers=cache.get(tile)||prepare(tile,id);
    const early=fade(elevation,7,-1);
    const opacity=[early,fade(elevation,2,-6),fade(elevation,-3,-12),1-early];
    const alpha=c.globalAlpha;
    for(let i=0;i<layers.length;i++){
      if(!layers[i]||!opacity[i])continue;
      c.globalAlpha=alpha*opacity[i];
      c.drawImage(layers[i],0,0);
    }
    c.globalAlpha=alpha;
  }
  globalThis.HourLights={draw};
})();
