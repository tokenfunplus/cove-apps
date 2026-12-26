"use strict";
const STEPS=[[{"sql":"CREATE TABLE entries (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, body TEXT NOT NULL)","params":[]}],[{"sql":"CREATE TABLE app_preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)","params":[]}]], ICONS={"Columns2":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 3v18\"/>","ChevronDown":"<path d=\"m6 9 6 6 6-6\"/>","ChevronsLeftRight":"<path d=\"m9 7-5 5 5 5\"/><path d=\"m15 7 5 5-5 5\"/>","PanelLeft":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/>","PanelRight":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/>","CircleDashed":"<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\"/><path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\"/><path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\"/><path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\"/><path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\"/><path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\"/><path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\"/><path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\"/>","CircleCheck":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","Circle":"<circle cx=\"12\" cy=\"12\" r=\"10\"/>","Crosshair":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"22\" x2=\"18\" y1=\"12\" y2=\"12\"/><line x1=\"6\" x2=\"2\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"6\" y2=\"2\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"18\"/>","Focus":"<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>","Scan":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>","ListChecks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","ClipboardList":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M12 11h4\"/><path d=\"M12 16h4\"/><path d=\"M8 11h.01\"/><path d=\"M8 16h.01\"/>","Images":"<path d=\"m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16\"/><path d=\"M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2\"/><circle cx=\"13\" cy=\"7\" r=\"1\" fill=\"currentColor\"/><rect x=\"8\" y=\"2\" width=\"14\" height=\"14\" rx=\"2\"/>","House":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","DoorOpen":"<path d=\"M11 20H2\"/><path d=\"M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z\"/><path d=\"M11 4H8a2 2 0 0 0-2 2v14\"/><path d=\"M14 12h.01\"/><path d=\"M22 20h-3\"/>","Bath":"<path d=\"M10 4 8 6\"/><path d=\"M17 19v2\"/><path d=\"M2 12h20\"/><path d=\"M7 19v2\"/><path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\"/>","CookingPot":"<path d=\"M2 12h20\"/><path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"m4 8 16-4\"/><path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\"/>","Armchair":"<path d=\"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3\"/><path d=\"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","FileDown":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M12 18v-6\"/><path d=\"m9 15 3 3 3-3\"/>","FolderArchive":"<circle cx=\"15\" cy=\"19\" r=\"2\"/><path d=\"M20.9 19.8A2 2 0 0 0 22 18V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5.1\"/><path d=\"M15 11v-1\"/><path d=\"M15 17v-2\"/>","Expand":"<path d=\"m15 15 6 6\"/><path d=\"m15 9 6-6\"/><path d=\"M21 16v5h-5\"/><path d=\"M21 8V3h-5\"/><path d=\"M3 16v5h5\"/><path d=\"m3 21 6-6\"/><path d=\"M3 8V3h5\"/><path d=\"M9 9 3 3\"/>","Shrink":"<path d=\"m15 15 6 6m-6-6v4.8m0-4.8h4.8\"/><path d=\"M9 19.8V15m0 0H4.2M9 15l-6 6\"/><path d=\"M15 4.2V9m0 0h4.8M15 9l6-6\"/><path d=\"M9 4.2V9m0 0H4.2M9 9 3 3\"/>","Minimize2":"<path d=\"m14 10 7-7\"/><path d=\"M20 10h-6V4\"/><path d=\"m3 21 7-7\"/><path d=\"M4 14h6v6\"/>","RotateCcw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>","ZoomOut":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>","MoveHorizontal":"<path d=\"m18 8 4 4-4 4\"/><path d=\"M2 12h20\"/><path d=\"m6 8-4 4 4 4\"/>","CircleAlert":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","Eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","EyeOff":"<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"/><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"/><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"/><path d=\"m2 2 20 20\"/>","MoreHorizontal":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>","ArrowDown":"<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>","CircleDot":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","Clock3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>","Aperture":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m14.31 8 5.74 9.94\"/><path d=\"M9.69 8h11.48\"/><path d=\"m7.38 12 5.74-9.94\"/><path d=\"M9.69 16 3.95 6.06\"/><path d=\"M14.31 16H2.83\"/><path d=\"m16.62 12-5.74 9.94\"/>","GripVertical":"<circle cx=\"9\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"5\" r=\"1\"/><circle cx=\"9\" cy=\"19\" r=\"1\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><circle cx=\"15\" cy=\"19\" r=\"1\"/>","CameraOff":"<path d=\"M14.564 14.558a3 3 0 1 1-4.122-4.121\"/><path d=\"m2 2 20 20\"/><path d=\"M20 20H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 .819-.175\"/><path d=\"M9.695 4.024A2 2 0 0 1 10.004 4h3.993a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v7.344\"/>","X":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","Check":"<path d=\"M20 6 9 17l-5-5\"/>","CalendarDays":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>","Plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","ChevronLeft":"<path d=\"m15 18-6-6 6-6\"/>","ChevronRight":"<path d=\"m9 18 6-6-6-6\"/>","RefreshCw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","Send":"<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\"/><path d=\"m21.854 2.147-10.94 10.939\"/>","Trash2":"<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>","Pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","ArrowRight":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","ArrowLeft":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","Info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","Download":"<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>","Camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","Sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","Image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>","FolderOpen":"<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"/>","Search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","CheckCheck":"<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>","CircleHelp":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","TriangleAlert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","FileText":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","Copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","BookOpen":"<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>","ScanLine":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M7 12h10\"/>","MapPin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","Share2":"<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"/><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"/>","Save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>","ArrowUpRight":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","Maximize2":"<path d=\"M15 3h6v6\"/><path d=\"m21 3-7 7\"/><path d=\"m3 21 7-7\"/><path d=\"M9 21H3v-6\"/>","ZoomIn":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>","Minus":"<path d=\"M5 12h14\"/>","SlidersHorizontal":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","CornerDownLeft":"<path d=\"M20 4v7a4 4 0 0 1-4 4H4\"/><path d=\"m9 10-5 5 5 5\"/>","ArrowLeftRight":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","Undo2":"<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>","ChartColumn":"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>","LayoutList":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/><path d=\"M14 4h7\"/><path d=\"M14 9h7\"/><path d=\"M14 15h7\"/><path d=\"M14 20h7\"/>","Globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","GalleryVerticalEnd":"<path d=\"M7 2h10\"/><path d=\"M5 6h14\"/><rect width=\"18\" height=\"12\" x=\"3\" y=\"10\" rx=\"2\"/>","PanelsTopLeft":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M9 21V9\"/>","BookOpenText":"<path d=\"M12 7v14\"/><path d=\"M16 12h2\"/><path d=\"M16 8h2\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/><path d=\"M6 12h2\"/><path d=\"M6 8h2\"/>","WifiOff":"<path d=\"M12 20h.01\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/><path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\"/><path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\"/><path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\"/><path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\"/><path d=\"m2 2 20 20\"/>","CloudCheck":"<path d=\"m17 15-5.5 5.5L9 18\"/><path d=\"M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327\"/>","CheckCircle2":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","ArrowDownRight":"<path d=\"m7 7 10 10\"/><path d=\"M17 7v10H7\"/>"};

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const icon=(k,n=17)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||''}</svg>`
const act=(a,t,style='',attrs='')=>`<fw-action tabindex="0" role="button" data-a="${esc(a)}" class="${style}" ${attrs}>${t}</fw-action>`
const tool=(a,k,t,style='')=>act(a,icon(k),style+' square','aria-label="'+esc(t)+'" title="'+esc(t)+'"')
const seg=(a,choices,chosen)=>`<div class="seg">${choices.map(([v,label])=>act(a+':'+v,label,v===chosen?'on':'','aria-pressed="'+(v===chosen)+'"')).join('')}</div>`
const field=(id,label,value='',hint='',mode='text',cls='')=>`<div class="field ${cls}"><span class="label" id="l-${id}">${esc(label)}</span><fw-edit role="textbox" contenteditable="plaintext-only" tabindex="0" aria-labelledby="l-${id}" id="${id}" spellcheck="false" inputmode="${mode}" data-hint="${esc(hint)}">${esc(value)}</fw-edit></div>`
const val=id=>$('#'+id)?.innerText.trim()||''
const ctx=()=>cove.ui.getContext(),can=method=>!!cove.supports?.(method)
let reconciling=false
const writable=()=>!reconciling&&!ctx().readOnly&&(!ctx().phone||!!(ctx().phoneCanEdit&&ctx().connected))
const idNew=()=>Date.now().toString(36)+Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(36)).join('')
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
const today=()=>iso(new Date()),day=s=>Date.parse(s+'T00:00:00Z')/86400000
function goodDate(s){return /^(19|20|21)\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(day(s))&&new Date(day(s)*86400000).toISOString().startsWith(s)}
const plus=(s,n)=>new Date((day(s)+n)*86400000).toISOString().slice(0,10)
const fmt=(s,yr=true)=>new Date(day(s)*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:yr?'numeric':undefined,timeZone:'UTC'})
function dateField(id,label,d){
 if(touchMode())return `<div class="dateWrap tapDate"><span class="label">${esc(label)}</span>${act('cal:'+id,icon('CalendarDays',16)+'<span id="'+id+'">'+esc(d)+'</span>','dateButton','aria-label="Pick '+esc(label)+'"')}<div id="calendar-${id}" class="calendar" hidden></div></div>`
 return `<div class="dateWrap">${field(id,label,d,'YYYY-MM-DD') }${tool('cal:'+id,'CalendarDays','Pick '+label,'quiet')}<div id="calendar-${id}" class="calendar" hidden></div></div>`
}
function showCalendar(id,m){
 if(touchMode())return touchCalendar(id,m)
 const e=$('#calendar-'+id),d=goodDate(val(id))?val(id):today(),month=m||d.slice(0,7),first=month+'-01'
 const dt=new Date(day(first)*86400000),start=dt.getUTCDay(),n=new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,0)).getUTCDate()
 $$('.calendar').forEach(c=>c.hidden=true)
 e.hidden=false
 e.innerHTML=`<div class="line">${tool('month:'+id+':'+plus(first,-1).slice(0,7),'ChevronLeft','Previous month','quiet')}<strong>${dt.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})}</strong>${tool('month:'+id+':'+plus(first,32).slice(0,7),'ChevronRight','Next month','quiet')}</div>
 <div class="days">${[...'SMTWTFS'].map(l=>'<small>'+l+'</small>').join('')}${'<span></span>'.repeat(start)}${Array.from({length:n},(_,i)=>act('date:'+id+':'+plus(first,i),i+1,plus(first,i)===d?'primary':'quiet')).join('')}</div>${act('date:'+id+':'+today(),'Today','quiet')}`
 e.scrollIntoView({block:'nearest'})
}
let rows=[],actions={},timer,previousFocus,pending=false,version
function toast(msg){let t=$('#toast');clearTimeout(timer);t.textContent=msg;t.hidden=false;toastFeedback(t,msg);timer=setTimeout(()=>fadeToast(t),msg.length>55?4700:2450)}
let dirty=null
function protectForm(extra=()=>null){
 const state=()=>JSON.stringify([$$('#sheet fw-edit,#sheet .dateButton span').map(f=>f.innerText.trim()),extra()])
 const original=state()
 dirty=()=>state()!==original
}
function dismiss(){
 if(endExit||$('.ask')||pending)return
 if(!dirty?.())return closeSheet()
 confirmDrop('Discard changes?','Your edits have not been saved. You can keep working or close without saving.',closeSheet,'Discard','Keep editing')
}
function sheet(title,html,footer=''){
 endExit?.()
 dirty=null
 $('#toast').hidden=true
 if($('#shade').hidden) previousFocus=document.activeElement
 $('#app').inert=true;$('#shade').hidden=false
 $('#sheet').innerHTML=`<div class="line shead"><h2 id="sheetName">${esc(title)}</h2>${tool('close','X','Close','quiet')}</div><div class="sbody">${html}<div id="problem" role="alert"></div></div>${footer?'<div class="sfoot">'+footer+'</div>':''}`
 prepareSheet();$('#sheet').scrollTop=0;$('#sheet').focus({preventScroll:true});updateConnectionUI()
}
function closeSheet(){
 if(endExit||$('#shade').hidden)return
 closeDatePanel();dirty=null;actions.closed?.();exitSheet()
}
function problem(s){if($('#problem')&&!endExit){$('#problem').textContent=s;$('#problem').scrollIntoView({block:'nearest'})}else toast(s)}
function must(ok,msg){if(!ok)throw Object.assign(Error(msg),{friendly:true})}
function confirmDrop(title,text,run,yes='Delete',no='Cancel'){
 const parent=$('#problem')||$('#app')
 let box=document.createElement('div');box.className='ask';box.setAttribute('role','alertdialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','confirmHeading')
 box.innerHTML=`<div>${ctx().phone?'<span class="askMark">'+icon(yes==='Discard'?'Undo2':'Trash2',20)+'</span>':''}<h3 id="confirmHeading">${esc(title)}</h3><p>${esc(text)}</p><div class="row end">${act('backAsk',no)}${act('yesAsk',yes,'danger')}</div></div>`
 if(yes==='Discard')box.querySelector('[data-a="yesAsk"]').dataset.discard='true'
 const from=document.activeElement;document.body.append(box)
 const owner=parent.id==='app'?parent:$('#sheet');owner.inert=true
 actions.backAsk=()=>{box.remove();owner.inert=false;from?.focus({preventScroll:true})}
 actions.yesAsk=async()=>{actions.backAsk();await run()}
 box.querySelector('fw-action').focus()
}
async function reloadRows(){
 const result=[];let last=''
 for(;;){
 const page=await cove.sql.query('SELECT id,rev,body FROM entries WHERE id>? ORDER BY id LIMIT 14',[last])
 for(const r of page)result.push({...JSON.parse(r.body),id:r.id,rev:r.rev})
 if(page.length<14)break
 last=page.at(-1).id
 }
 rows=result;version=can('sql.dataVersion')?await cove.sql.dataVersion():null
}
async function saveRow(row){
 must(writable(),'Saving needs an active connection and edit access on this Mac.')
 const {id=idNew(),rev=0,...record}=row,body=JSON.stringify(record)
 must(new TextEncoder().encode(body).length<=14500,'Shorten this record before saving.')
 const result=rev?await cove.sql.execute('UPDATE entries SET body=?,rev=rev+1 WHERE id=? AND rev=?',[body,id,rev]):await cove.sql.execute('INSERT INTO entries (id,rev,body) VALUES (?,1,?)',[id,body])
 must(result?.changes!==0,'This entry changed elsewhere. Close and refresh before editing.')
 await reloadRows();return id
}
async function deleteRow(r){
 const res=await cove.sql.execute('DELETE FROM entries WHERE id=? AND rev=?',[r.id,r.rev])
 must(res?.changes!==0,'Record changed. Refresh first.')
 await reloadRows()
}
async function saveText(name,text){
 must(can('files.save'),'Open this copy on Mac to export text.')
 const result=await cove.files.save({name,text})
 toast(result?.downloaded?'Download started. Check the destination.':'Export cancelled.')
}
function share(text){
 sheet('Review for Chat',`<p>Only this text will enter the editable draft. Sending it may share it with the selected provider.</p><div class="excerpt">${esc(text)}</div>`,act('sendDraft',icon('Send')+'Add to draft','primary'))
 actions.sendDraft=async()=>{let r=await cove.chat.addToDraft(text);must(r?.ok,'Open this App beside a chat and try again.');closeSheet();toast('Added to the draft. Nothing was sent.')}
}
function dockGlyph(key,fallback,selected){
 if(!ctx().phone)return icon(fallback,21)
 const path=typeof dockArt!=='undefined'&&dockArt[key]
 const svg=path?`<svg aria-hidden="true" viewBox="0 0 26 26" stroke-width="1.7" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`:icon(fallback,23)
 return `<span class="dockGlyph">${selected?'<i class="tabLight"></i>':''}${svg}</span>`
}
function nav(name,tabs,selected,cta){
 const marks={compare:name==='Wattline'?'ChartColumn':'Columns2',book:'BookOpen',atlas:'Globe',timeline:'ChartColumn',archive:'GalleryVerticalEnd',journal:'BookOpenText',sheet:'ClipboardList',guide:'CircleHelp'}
 const labels={book:'Bills',atlas:'US atlas',journal:'Journal',sheet:'Room',guide:'Guide'}
 const read=ctx().phone?(ctx().connected?'Read only · Enable record editing on your Mac to save.':'Disconnected · Your saved records are still here.'):'Read only · Connect and enable editing on your Mac to save changes.'
 return `<header><div class="brand"><span class="appIcon" role="presentation"></span>${name}</div><div class="fwDock"><nav aria-label="Main views">${tabs.map(([id,label])=>act('nav:'+id,dockGlyph(id,marks[id],id===selected)+'<span class="fullTab">'+label+'</span><span class="shortTab">'+(labels[id]||label)+'</span>',selected===id?'active':'','aria-pressed="'+(selected===id)+'"'+(selected===id?' aria-current="page"':''))).join('')}</nav><div class="row right">${!ctx().phone&&typeof languageTool==='function'?languageTool():''}${tool('refresh','RefreshCw','Refresh saved records','quiet refresh')+(writable()?cta:'')}</div></div></header>${!writable()?'<div class="read connection">'+read+'</div>':''}`
}
async function run(target){
 if(pending||target.getAttribute('aria-disabled')==='true')return
 const [key,...args]=target.dataset.a.split(':')
 if(ctx().phone&&(!ctx().connected||reconciling)&&writes.has(key)&&!(key==='yesAsk'&&target.dataset.discard==='true'))return problem('Reconnect to your Mac before saving. Your draft is still here.')
 if(key==='cal'||key==='month'){const e=$('#calendar-'+args[0]);if(key==='cal'&&!e.hidden)e.hidden=true;else showCalendar(...args);return}
 if(key==='date'){const e=$('#'+args[0]);e.textContent=args[1];$('#calendar-'+args[0]).hidden=true;e.dispatchEvent(new Event('input',{bubbles:true}));syncDateLabel(e);if($('#datePanel'))closeDatePanel();else e.focus();return}
 if(key==='close')return dismiss()
 if(key==='nav'&&target.classList.contains('active')&&ctx().phone){
  const glyph=target.querySelector('.dockGlyph svg')
  if(window.scrollY>4){markChoice(glyph);window.scrollTo({top:0,behavior:motionOn()?'smooth':'instant'});return}
  if(!ctx().connected)return toast('Reconnect to your Mac to refresh.')
  try{
   pending=true;target.setAttribute('aria-busy','true')
   if(motionOn())glyph?.animate([{translate:'0 0'},{translate:'0 -4px'},{translate:'0 0'}],{duration:250,easing:glide})
   await actions.refresh()
   markChoice($('.fwDock .active .dockGlyph svg'))
  }catch{toast('Could not refresh. Check the Mac connection.')}finally{pending=false;target.removeAttribute('aria-busy')}
  return
 }
 if($('#problem'))$('#problem').textContent=''
 clearIssue()
 let task,delay
 const hadFocus=target===document.activeElement
 const origin=motionOrigin(target,key)
 try{
 task=actions[key]?.(...args,target)
 finishMotion(origin)
 if(task?.then){pending=true;delay=setTimeout(()=>{document.body.classList.add('pending');target.setAttribute('aria-busy','true')},160);await task}
 }catch(e){problem(e?.friendly?e.message:'Could not finish. Check access, connection and storage in Cove. Review your records before retrying.')}
 finally{pending=false;clearTimeout(delay);document.body.classList.remove('pending');target.removeAttribute('aria-busy');if(hadFocus&&!target.isConnected&&document.activeElement===document.body){const next=$$('fw-action').find(a=>a.dataset.a===target.dataset.a&&a.getClientRects().length);next?.focus({preventScroll:true})}}
}
document.addEventListener('click',e=>{
 if(!e.target.closest('.dateWrap,#datePanel'))$$('.calendar').forEach(c=>c.hidden=true)
 const a=e.target.closest('fw-action')
 if(a)run(a)
})
document.addEventListener('keydown',e=>{
 if(endExit)return
 if(e.key==='Escape'&&!pending){if($('#datePanel'))return closeDatePanel();if($('.ask'))return actions.backAsk()
 const open=$('.calendar:not([hidden])');if(open)open.hidden=true;else if(!$('#shade').hidden)dismiss();return}
 if(e.isComposing)return
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&dirty&&!$('.ask')&&!pending){e.preventDefault();$('.sfoot .primary')?.click();return}
 if(e.target.matches('fw-action')&&['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)e.target.click()}
 if(e.target.matches('fw-edit')&&e.key==='Enter'&&!e.target.closest('.multiline'))e.preventDefault()
 if(e.key==='Tab'&&($('.ask')||!$('#shade').hidden)){
 const list=Array.from(($('#datePanel')||$('.ask')||$('#sheet')).querySelectorAll('[tabindex="0"]')).filter(x=>x.getClientRects().length)
 if((!e.shiftKey&&document.activeElement===list.at(-1))||(e.shiftKey&&[list[0],$('#sheet'),$('#datePanel')].includes(document.activeElement))){e.preventDefault();(e.shiftKey?list.at(-1):list[0])?.focus()}
 }
})
async function start(render,items){
 try{
 await cove.ready
 document.documentElement.classList.toggle('paired',!!ctx().phone)
 if(!ctx().phone)await cove.sql.migrate(STEPS)
 if(typeof readLanguage==='function')await readLanguage()
 await reloadRows()
 cove.actions.register('records.review',async()=>({items:items().slice(0,12)}))
 actions.refresh=async()=>{await reloadRows();reconciling=false;render();updateConnectionUI();toast('Records refreshed.')}
 render()
 monitorConnection(render)
 window.addEventListener('focus',async()=>{try{if(version!=null&&version!==await cove.sql.dataVersion())toast('Records changed. Refresh to see the latest copy.')}catch{}})
 }catch{$('#app').innerHTML='<div class="opening">Could not open your records. Reopen this copy on Mac and check access.</div>'}
}


"use strict"
const touchMode=()=>!!ctx().phone||matchMedia('(pointer:coarse) and (max-width:950px)').matches
const writes=new Set(['save','create','saveSpot','saveVisit','saveReview','keepPin','yesAsk'])
const canChat=()=>can('chat.addToDraft')&&(!ctx().phone||!!ctx().connected)
function updateConnectionUI(){
 if(!ctx().phone)return
 const blocked=!ctx().connected||reconciling
 const footer=$('#sheet .sfoot')
 const save=footer?.querySelector('.primary')
 if(save&&writes.has(save.dataset.a)){
 save.setAttribute('aria-disabled',String(blocked||!ctx().phoneCanEdit))
 footer.querySelector('.pauseNotice')?.remove()
 if(blocked||!ctx().phoneCanEdit){
 const pause=document.createElement('div');pause.className='pauseNotice';pause.setAttribute('role','status')
 pause.innerHTML=!ctx().connected?'Offline · Draft kept here until you close.':reconciling?'Checking changes on your Mac…':'Editing paused by the Mac.'
 footer.prepend(pause)
 }
 }
}
function monitorConnection(render){
 let signature='',cycle=0
 const status=()=>[!!ctx().phone,!!ctx().connected,!!ctx().phoneCanEdit,!!ctx().readOnly].join('/')
 signature=status()
 cove.ui.onContextChange(async()=>{
 if(signature===status())return
 signature=status()
 const id=++cycle
 reconciling=!!ctx().phone&&!!ctx().connected
 updateConnectionUI()
 if(!ctx().phone||!ctx().connected){
 if($('#shade').hidden||endExit)render()
 if(ctx().phone)toast('Connection lost. Reconnect to your Mac.')
 return
 }
 try{
 await reloadRows()
 if(id!==cycle)return
 reconciling=false
 if($('#shade').hidden||endExit)render()
 else{
 const repaint=actions.closed
 actions.closed=()=>{actions.closed=repaint;repaint?.();queueMicrotask(()=>{if($('#shade').hidden||endExit)render()})}
 }
 updateConnectionUI()
 toast('Reconnected. Saved records checked.')
 }catch{
 if(id!==cycle)return
 if($('#shade').hidden||endExit)render()
 else{
 const p=$('.pauseNotice')
 if(p)p.innerHTML='Could not check records. '+act('retrySync','Retry','link')
 }
 toast('Refresh to check saved records before editing.')
 }
 })
 actions.retrySync=async()=>{await reloadRows();reconciling=false;updateConnectionUI();toast('Saved records checked.')}
}
let dateBack=null
function closeDatePanel(){
 const panel=$('#datePanel')
 if(!panel)return
 const cal=panel.querySelector('.calendar')
 if(cal&&dateBack?.isConnected){cal.hidden=true;cal.replaceChildren();delete cal.dataset.month;dateBack.append(cal)}
 panel.remove()
 $('#sheet').inert=false
 const selected=dateBack?.querySelector('fw-action')
 selected?.focus({preventScroll:true});rise(selected,0,3,150)
 dateBack=null
}
actions.exitDate=closeDatePanel
function touchCalendar(id,m,months=false){
 const entry=$('#'+id),cal=$('#calendar-'+id),chosen=goodDate(val(id))?val(id):'',fallback=id==='through'&&goodDate(val('from'))?val('from'):today()
 const month=m||(chosen||fallback).slice(0,7),year=+month.slice(0,4),first=month+'-01'
 if(year<1900||year>2199)return
 let panel=$('#datePanel')
 if(!panel){
 document.activeElement?.blur?.()
 dateBack=entry.closest('.dateWrap')
 panel=document.createElement('div');panel.id='datePanel';panel.tabIndex=-1
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true')
 panel.setAttribute('aria-label',dateBack.querySelector('.label').textContent)
 panel.innerHTML=`<div class="datePage"><div class="line"><h3>${esc(dateBack.querySelector('.label').textContent)}</h3>${tool('exitDate','X','Close calendar','quiet')}</div></div>`
 $('#sheet').inert=true;panel.firstChild.append(cal);$('#shade').append(panel)
 panel.addEventListener('click',e=>{if(e.target===panel)closeDatePanel()})
 }
 cal.hidden=false
 const direction=cal.dataset.month===month?0:cal.dataset.month<month?1:-1
 const changed=!!cal.dataset.month
 cal.dataset.month=month
 const dt=new Date(day(first)*86400000),start=dt.getUTCDay(),n=new Date(Date.UTC(year,dt.getUTCMonth()+1,0)).getUTCDate()
 const civil=()=>dt.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})
 const choose=(date,caption,cls)=>act('date:'+id+':'+date,caption,cls,'aria-label="'+fmt(date)+'" aria-pressed="'+(date===chosen)+'"')
 if(months){
 cal.innerHTML=`<div class="line">${tool('yearPage:'+id+':'+(year-1)+month.slice(4),'ChevronLeft','Previous year','quiet')}<b>${year}</b>${tool('yearPage:'+id+':'+(year+1)+month.slice(4),'ChevronRight','Next year','quiet')}</div>
 <div class="monthGrid">${Array.from({length:12},(_,i)=>{
 const next=year+'-'+String(i+1).padStart(2,'0')
 return act('month:'+id+':'+next,new Date(Date.UTC(year,i,1)).toLocaleString('en-US',{month:'short',timeZone:'UTC'}),next===month?'primary':'')
 }).join('')}</div>`
 }else{
 cal.innerHTML=`<div class="line monthCap">${tool('month:'+id+':'+plus(first,-1).slice(0,7),'ChevronLeft','Previous month','quiet')}
 ${act('yearPage:'+id+':'+month,civil()+icon('ChevronDown',14),'quiet chooseMonth')}
 ${tool('month:'+id+':'+plus(first,32).slice(0,7),'ChevronRight','Next month','quiet')}</div>
 <div class="days">${[...'SMTWTFS'].map(l=>'<small>'+l+'</small>').join('')}${'<span></span>'.repeat(start)}${Array.from({length:n},(_,i)=>{
 const d=plus(first,i)
 return choose(d,i+1,d===chosen?'primary':d===today()?'todayCell':'quiet')
 }).join('')}</div>`
 }
 cal.insertAdjacentHTML('beforeend',`<div class="quickDates">${choose(plus(today(),-1),'Yesterday','quiet')}${choose(today(),'Today','quickNow')}</div>`)
 if(ctx().phone&&typeof dressCalendar==='function')dressCalendar(cal,month)
 if(changed)rise(cal.querySelector('.days,.monthGrid'),direction*18,0)
 panel.focus({preventScroll:true})
}
actions.yearPage=(id,m)=>touchCalendar(id,m,true)
document.addEventListener('focusin',e=>{
 if(!e.target.matches('fw-edit'))return
 const node=e.target
 if(!touchMode())return
 setTimeout(()=>{if(node===document.activeElement)node.scrollIntoView({block:'nearest',inline:'nearest'})},240)
})
document.addEventListener('keydown',event=>{
 if(event.key!=='Enter'||event.isComposing||event.ctrlKey||event.metaKey||!event.target.matches('fw-edit')||event.target.closest('.multiline')||!touchMode())return
 const inputs=$$('#sheet fw-edit').filter(n=>n.getClientRects().length)
 const i=inputs.indexOf(event.target)
 if(i!==-1&&inputs[i+1])inputs[i+1].focus()
 else event.target.blur()
})
let swipeSheet
document.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||!e.target.closest('.shead')||e.target.closest('fw-action')||pending||endExit)return
 swipeSheet={y:e.clientY,key:e.pointerId,at:e.timeStamp}
 $('#sheet').setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(swipeSheet?.key!==e.pointerId)return
 const shift=Math.max(0,e.clientY-swipeSheet.y)
 $('#sheet').style.translate='0 '+(shift>150?150+Math.sqrt(shift-150)*3:shift)+'px'
})
function dropSheet(e){
 if(swipeSheet?.key!==e.pointerId)return
 const el=$('#sheet'),change=e.clientY-swipeSheet.y,velocity=change/Math.max(1,e.timeStamp-swipeSheet.at)
 const drag=el.style.translate
 swipeSheet=null
 if(e.type==='pointerup'&&(change>84||change>44&&velocity>.7)&&!pending)dismiss()
 if(!endExit){
  el.style.removeProperty('translate')
  if(drag&&motionOn())el.animate([{translate:drag},{translate:'0 -2px',offset:.77},{translate:'0 0'}],{duration:238,easing:'cubic-bezier(.18,.8,.3,1)'})
 }
}
document.addEventListener('pointerup',dropSheet)
document.addEventListener('pointercancel',dropSheet)
document.addEventListener('lostpointercapture',dropSheet)

window.addEventListener('scroll',()=>document.documentElement.classList.toggle('awayFromTop',scrollY>2),{passive:true})

// Short transitions only for user-initiated changes in a connected phone view.
const motionOn=()=>document.documentElement.classList.contains('paired')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const glide='cubic-bezier(.18,.8,.23,1)'
function rise(el,x=0,y=9,ms=218){
 if(!el||!motionOn())return
 return el.animate([{opacity:.1,transform:`translate3d(${x}px,${y}px,0)`},{opacity:1,transform:'none'}],{duration:ms,easing:glide})
}
function markChoice(el){
 if(!el||!motionOn())return
 el.animate([{scale:'.9'},{scale:'1.035',offset:.67},{scale:'1'}],{duration:210,easing:glide})
}
function motionOrigin(el,key){
 if(!motionOn())return
 if(key==='nav'){
 const tabs=$$('.fwDock nav fw-action'),to=tabs.findIndex(t=>t.dataset.a===el.dataset.a)
 const from=tabs.findIndex(t=>t.classList.contains('active'))
 return {tab:true,dir:Math.sign(to-from),left:$('.fwDock .tabLight')?.getBoundingClientRect().left}
 }
 if(el.closest('.seg')&&!el.classList.contains('on')){
 const current=el.closest('.seg').querySelector('.on')
 if(current)return {left:current.getBoundingClientRect().left,choice:el.dataset.a}
 }
}
function finishMotion(change){
 if(!change||!motionOn())return
 if(change.tab){
 const marker=$('.fwDock .tabLight')
 if(marker&&change.left!=null){
 const travel=change.left-marker.getBoundingClientRect().left
 marker.animate([{transform:`translateX(${travel}px)`},{transform:'translateX(0)'}],{duration:255,easing:glide})
 }
 const glyph=$('.fwDock .active .dockGlyph svg')
 if(glyph)glyph.animate([{transform:'translateY(2px) scale(.84)'},{transform:'translateY(-1px) scale(1.07)',offset:.65},{transform:'none'}],{duration:255,easing:glide})
 const surfaces=$$('#app>header~:not(.read)')
 for(const part of surfaces){
 if(!part.offsetWidth||getComputedStyle(part).position==='fixed')continue
 part.animate([{opacity:.67,translate:change.dir*10+'px 0'},{opacity:1,translate:'0 0'}],{duration:207,easing:glide})
 }
 return
 }
 const next=$$('.seg .on').find(el=>el.dataset.a===change.choice&&el.offsetWidth)
 if(!next)return
 const offset=change.left-next.getBoundingClientRect().left
 next.animate([{opacity:.55,translate:Math.sign(offset)*Math.min(Math.abs(offset),12)+'px 0'},{opacity:1,translate:'0 0'}],{duration:170,easing:glide})
}
function toastFeedback(el,text){
 if(!ctx().phone)return
 el.getAnimations().forEach(a=>a.cancel())
 if(/saved|updated|applied|reconnected|refreshed/i.test(text)&&!/not |could|cannot|check your|lost|fail/i.test(text))el.insertAdjacentHTML('afterbegin',icon('CircleCheck',17))
 if(motionOn())el.animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:200,easing:glide})
}
function fadeToast(el){
 if(el.hidden||!motionOn()){el.hidden=true;return}
 const a=el.animate([{opacity:1},{opacity:0,translate:'0 3px'}],{duration:145,easing:'ease-in'})
 a.onfinish=()=>{el.hidden=true}
}
function syncDateLabel(el){
 const trigger=el?.closest('.dateButton')
 if(!trigger)return
 const isoDate=el.textContent.trim()
 const shown=goodDate(isoDate)?fmt(isoDate):'Pick date'
 trigger.dataset.display=shown
 trigger.setAttribute('aria-label',trigger.parentElement.querySelector('.label').textContent+', '+shown)
}
let endExit
function prepareSheet(){
 const panel=$('#sheet')
 if(!ctx().phone)return
 $$('#sheet .dateButton span').forEach(syncDateLabel)
 const inputs=$$('#sheet fw-edit').filter(el=>el.getClientRects().length)
 inputs.forEach((el,i)=>el.setAttribute('enterkeyhint',el.closest('.multiline')?'enter':i===inputs.length-1?'done':'next'))
 const scroll=panel.querySelector('.sbody')
 scroll.onscroll=()=>panel.classList.toggle('scrolled',scroll.scrollTop>3)
 panel.classList.remove('scrolled')
 if(typeof dressSheet==='function')dressSheet(panel)
}
function exitSheet(){
 const shade=$('#shade'),panel=$('#sheet')
 function clear(){
  shade.hidden=true;shade.inert=false;panel.style.removeProperty('translate');shade.classList.remove('leaving')
  panel.replaceChildren();$('#app').inert=false
  previousFocus?.focus?.({preventScroll:true});previousFocus=null
  endExit=null
 }
 if(!motionOn()||document.hidden){clear();return}
 shade.inert=true;shade.classList.add('leaving')
 const slide=panel.animate([{transform:'translateY(0)'},{transform:'translateY(100%)'}],{duration:184,easing:'cubic-bezier(.45,0,.85,.36)'})
 const fade=shade.animate([{opacity:1},{opacity:0}],{duration:184,easing:'ease-in'})
 endExit=()=>{slide.onfinish=null;fade.cancel();slide.cancel();clear()}
 slide.onfinish=endExit
}
let backdropStart=false
document.addEventListener('pointerdown',e=>{backdropStart=e.target===$('#shade')},true)
document.addEventListener('click',e=>{
 if(ctx().phone&&backdropStart&&e.target===$('#shade')&&!$('#datePanel'))dismiss()
 backdropStart=false
})
function clearIssue(){
 const p=$('#inlineIssue')
 if(!p)return
 const bad=$('#sheet [aria-invalid=true]')
 bad?.removeAttribute('aria-invalid');bad?.removeAttribute('aria-describedby')
 p.remove()
}
function validField(ok,id,text){
 if(ok)return true
 if(!ctx().phone)must(false,text)
 const el=$('#'+id)
 if(!el)must(false,text)
 clearIssue()
 const target=el.closest('.dateButton')||el,container=target.closest('.field,.dateWrap')||target.parentElement
 const warning=document.createElement('div')
 warning.id='inlineIssue';warning.setAttribute('role','alert');warning.textContent=text
 container.append(warning)
 target.setAttribute('aria-invalid','true');target.setAttribute('aria-describedby','inlineIssue')
 target.focus({preventScroll:true});container.scrollIntoView({block:'nearest'})
 rise(warning,0,-3)
 return false
}
document.addEventListener('input',e=>{if(e.target.closest('[aria-invalid=true]'))clearIssue()})

