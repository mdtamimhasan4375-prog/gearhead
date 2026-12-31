"use strict";
/* GearHead Garage — auto repair workshop, Tejgaon, Dhaka. All account, cart, booking and order data lives in the visitor's own browser. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const tk=n=>"৳"+Number(n).toLocaleString("en-IN");
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("gear_"+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem("gear_"+k,JSON.stringify(v))}catch(e){}}};
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}
 t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3400)}
async function hashPw(pw,salt){const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+"::"+pw));
 return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}
const uid=p=>p+"-"+Math.random().toString(36).slice(2,8).toUpperCase();
const todayPlus=d=>{const t=new Date();t.setDate(t.getDate()+d);return t.toISOString().slice(0,10)};
const fmtDate=s=>s?new Date(s+"T00:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}):"";
const qs=new URLSearchParams(location.search);
const PHONE="+880 1812-345678",PHONE_HREF="tel:+8801812345678";

const VEHICLES=[{id:"hatch",name:"Hatchback / Compact",ex:"Axio, Vitz, Fit, Swift",mult:0.9},
 {id:"sedan",name:"Sedan",ex:"Premio, Allion, Civic, Corolla",mult:1},
 {id:"suv",name:"SUV / Crossover",ex:"Harrier, RAV4, X-Trail, CR-V",mult:1.3},
 {id:"van",name:"7-Seater / Microbus",ex:"Noah, Voxy, Hiace, Innova",mult:1.45},
 {id:"pickup",name:"Pickup / 4x4",ex:"Hilux, Triton, Pajero, Land Cruiser",mult:1.55}];
const SERVICES=[
 {id:"full-service",name:"Full Periodic Service",cat:"Maintenance",price:4500,dur:180,img:"svc-maintenance.jpg",rating:4.9,jobs:8420,desc:"The complete scheduled service: engine oil and filter, air and cabin filters checked, all fluids topped, brake and suspension inspection, battery test and a 40-point health report with photos sent to your phone.",inc:["Engine oil + oil filter","Air & cabin filter check","40-point inspection report","Fluids topped up","Tyre pressure & rotation check","Service reminder reset"],sym:["Service due light on","10,000 km since last service","Planning a long highway trip"]},
 {id:"oil-change",name:"Engine Oil & Filter Change",cat:"Maintenance",price:2800,dur:60,img:"svc-oil.jpg",rating:4.9,jobs:11260,desc:"Full-synthetic 5W-30 or 0W-20 oil matched to your engine, genuine-spec filter, drain-plug washer replaced and old oil disposed of responsibly. Done while you wait, most days.",inc:["Full-synthetic engine oil","Oil filter replacement","Drain washer renewed","Leak check after refill","Next-service sticker"],sym:["Dark, gritty oil on dipstick","Engine sounds rougher than usual","5,000+ km on mineral oil"]},
 {id:"diagnostics",name:"Computer Diagnostics & Fault Scan",cat:"Diagnostics",price:1500,dur:60,img:"svc-diagnostics.jpg",rating:4.9,jobs:6930,desc:"Dealer-level scan tools read every module — engine, gearbox, ABS, airbag and hybrid systems. You get the fault codes explained in plain Bangla and English, with a written estimate before any repair begins.",inc:["Full-module fault scan","Live data road test","Plain-language report","Written repair estimate","Scan fee waived if we repair it"],sym:["Check engine light on","Warning lights after a jump start","Intermittent stalling or jerking"]},
 {id:"brake-service",name:"Brake Pads, Discs & Fluid",cat:"Brakes",price:3800,dur:150,img:"svc-brake.jpg",rating:4.9,jobs:5210,desc:"Pads and discs measured with a micrometer, caliper sliders cleaned and greased, brake fluid moisture-tested. We show you the old parts and the measurements before you approve anything.",inc:["Pad & disc thickness measured","Caliper service included","Brake fluid moisture test","Road test after fitting","Old parts returned to you"],sym:["Squealing or grinding when braking","Soft or sinking brake pedal","Car pulls to one side under braking"]},
 {id:"ac-service",name:"AC Service, Gas Refill & Leak Test",cat:"AC & Cooling",price:3500,dur:120,img:"svc-ac.jpg",rating:4.8,jobs:4780,desc:"Recovery, vacuum leak test, compressor oil, exact-weight R134a refill and cabin filter inspection. If the cooling coil or condenser is leaking, dye testing finds it instead of guessing.",inc:["Vacuum leak test","Exact-weight gas refill","Compressor oil top-up","Cabin filter inspection","Vent temperature report"],sym:["AC blows warm in traffic","Musty smell from vents","AC cuts out after 20 minutes"]},
 {id:"suspension",name:"Suspension & Shock Absorbers",cat:"Suspension",price:6500,dur:240,img:"svc-suspension.jpg",rating:4.8,jobs:3140,desc:"Shock absorbers, bushings, ball joints and link rods inspected on the lift with a pry-bar test. We replace in pairs where safety demands it and align the wheels afterwards.",inc:["Lift inspection with photos","Shocks, bushings & joints","Pair replacement advice","Wheel alignment after","6-month labour warranty"],sym:["Clunking over speed breakers","Car bounces after a bump","Uneven tyre wear on edges"]},
 {id:"engine-repair",name:"Engine Repair & Overhaul",cat:"Engine",price:25000,dur:1440,img:"svc-engine.jpg",rating:4.9,jobs:1260,desc:"From head-gasket and timing work to full overhauls with machined, measured components. Every engine job starts with compression and leak-down tests so you know exactly what you are paying for.",inc:["Compression & leak-down test","Machined, measured parts","New gaskets & seals throughout","Running-in guidance","12-month / 20,000 km warranty"],sym:["Blue or white exhaust smoke","Overheating again and again","Knocking under load","Heavy oil consumption"]},
 {id:"transmission",name:"Gearbox & CVT Service",cat:"Transmission",price:8500,dur:300,img:"svc-transmission.jpg",rating:4.8,jobs:1890,desc:"CVT and automatic fluid exchange with the correct specification fluid, filter and pan gasket, plus adaptation reset. Manual clutch and gearbox work quoted after a road test with our master technician.",inc:["Correct-spec fluid only","Filter & pan gasket","Adaptation / relearn reset","Road test before & after","Old fluid condition shown"],sym:["Jerking when shifting","Whining that rises with speed","Delayed engagement into D or R"]},
 {id:"battery",name:"Battery Test, Replacement & Charging",cat:"Electrical",price:9500,dur:45,img:"svc-battery.jpg",rating:4.8,jobs:4320,desc:"Free load test and alternator output check with every visit. Replacement batteries carry an 18-month warranty, fitted and registered to your car, with the old battery taken for recycling.",inc:["Load & alternator test","18-month warranty battery","Terminal cleaning & protection","Charging system report","Old battery recycled"],sym:["Slow cranking in the morning","Battery light flickers","Clicking instead of starting"]},
 {id:"electrical",name:"Auto Electrical & Wiring Repair",cat:"Electrical",price:2500,dur:180,img:"svc-electrical.jpg",rating:4.7,jobs:2670,desc:"Starter motors, alternators, power windows, central locking, lighting and parasitic battery drain traced with wiring diagrams — repaired properly, not bypassed with twisted wires.",inc:["Wiring-diagram tracing","Starter & alternator repair","Parasitic drain test","Soldered, sealed joints","Load test after repair"],sym:["Battery dies overnight","Windows or locks stopped working","Fuses keep blowing"]},
 {id:"cooling",name:"Radiator, Water Pump & Cooling",cat:"AC & Cooling",price:5500,dur:210,img:"svc-cooling.jpg",rating:4.8,jobs:2340,desc:"Pressure testing finds the leak, then radiator, hose, thermostat or water-pump replacement with the correct coolant mix. We never just top up and send an overheating car back into Dhaka traffic.",inc:["Cooling pressure test","Correct coolant specification","Thermostat & cap tested","Fan operation verified","Temperature road test"],sym:["Temperature gauge climbing","Coolant puddle under the car","Sweet smell after driving"]},
 {id:"tire-service",name:"Tyres, Fitting & Balancing",cat:"Tyres & Alignment",price:1200,dur:60,img:"svc-tire.jpg",rating:4.8,jobs:5680,desc:"New tyres from trusted brands in common Dhaka sizes, fitted with new valves, computer balancing and correct torque — never hammered on with an impact gun alone.",inc:["Fitting + new valves","Computer balancing","Torque-wrench tightening","Old tyre disposal","Free pressure check for a year"],sym:["Tread at the wear bars","Vibration at 80 km/h","Sidewall cracks or bulges"]},
 {id:"alignment",name:"3D Wheel Alignment",cat:"Tyres & Alignment",price:1800,dur:75,img:"svc-alignment.jpg",rating:4.9,jobs:3910,desc:"Laser 3D alignment with before-and-after printout: camber, caster and toe set to factory specification for your exact model, steering wheel centred.",inc:["Before/after printout","Factory specifications","Steering centred","Suspension play check first","Free re-check in 30 days"],sym:["Steering wheel off-centre","Car drifts on a straight road","New tyres just fitted"]},
 {id:"clutch",name:"Clutch Replacement (Manual)",cat:"Transmission",price:14500,dur:480,img:"svc-clutch.jpg",rating:4.8,jobs:980,desc:"Complete clutch kit — disc, pressure plate and release bearing — with flywheel inspection and gearbox oil renewal while it is apart. Pedal feel adjusted and road-tested with you.",inc:["Full 3-piece clutch kit","Flywheel inspected","Gearbox oil renewed","Pedal adjustment","12-month warranty"],sym:["Engine revs rise but speed does not","Clutch pedal very high or heavy","Juddering when pulling away"]},
 {id:"steering",name:"Power Steering & Rack Repair",cat:"Suspension",price:7800,dur:300,img:"svc-steering.jpg",rating:4.7,jobs:1120,desc:"Hydraulic and electric steering faults diagnosed properly: rack seals, pump, hoses and EPS motors. Heavy steering is a safety issue — we treat it that way.",inc:["Rack & pump testing","Seal kits or replacement","Correct steering fluid","Alignment after fitting","Road test with you"],sym:["Steering heavy at parking speed","Groaning when turning","Steering fluid leaking"]},
 {id:"inspection",name:"Pre-Purchase Inspection (120-Point)",cat:"Diagnostics",price:3000,dur:120,img:"svc-inspection.jpg",rating:5.0,jobs:2140,desc:"Buying a reconditioned or used car? We put it on the lift, scan every module, measure paint thickness panel by panel and give you a written report with photos before you pay the seller.",inc:["120-point written report","Paint thickness readings","Full computer scan","Accident & flood checks","Honest buy / walk-away advice"],sym:["Buying a used or reconditioned car","Seller will not share service history","Price seems too good to be true"]},
 {id:"hybrid",name:"Hybrid Battery Health Check",cat:"Diagnostics",price:2500,dur:90,img:"svc-diagnostics.jpg",rating:4.9,jobs:1670,desc:"Block-by-block hybrid battery voltage and internal-resistance readings for Prius, Aqua, Axio Hybrid and Vezel, with cooling-fan cleaning — the job that prevents most hybrid battery failures.",inc:["Block voltage report","Cooling fan cleaned","Inverter coolant checked","12V battery tested","Battery life estimate"],sym:["Fuel economy getting worse","Hybrid warning triangle","Battery fan running loudly"]},
 {id:"denting",name:"Denting, Painting & Body Repair",cat:"Body & Paint",price:6000,dur:720,img:"gal-2.jpg",rating:4.7,jobs:1430,desc:"Panel beating, filler-free metal finishing where possible, computer colour matching and a dust-controlled paint booth. Per-panel pricing agreed in writing before work starts.",inc:["Computer colour match","Per-panel written price","Rust cut out, not covered","Polishing after paint","2-year paint warranty"],sym:["Dents from rickshaw or parking knocks","Paint peeling or fading","Rust bubbles on arches"]},
 {id:"exhaust",name:"Exhaust & Silencer Repair",cat:"Engine",price:4200,dur:180,img:"svc-exhaust.jpg",rating:4.7,jobs:860,desc:"Leak tracing, silencer and pipe replacement, catalytic-converter health check and proper hangers and gaskets — so the repair lasts longer than the next monsoon.",inc:["Leak & hanger inspection","Catalytic converter check","New gaskets & hangers","Welded, sealed joints","Emission smell check"],sym:["Loud exhaust note","Rattling under the car","Exhaust smell in the cabin"]},
 {id:"cng-lpg",name:"CNG / LPG System Service & Tuning",cat:"Engine",price:2200,dur:120,img:"svc-maintenance.jpg",rating:4.7,jobs:1980,desc:"Reducer service, injector cleaning, leak testing with an electronic sniffer and road tuning for converted cars — done by technicians who work on gas systems every day.",inc:["Electronic leak test","Reducer & filter service","Injector cleaning","Road tuning","Safety certificate guidance"],sym:["Jerking on gas, fine on petrol","Gas smell near the bonnet","Mileage dropped on CNG"]}];
const PACKAGES=[
 {id:"essential",name:"Essential Care",tag:"Every 5,000 km",price:4500,dur:180,feats:["Full-synthetic oil + filter","40-point inspection","Brake & suspension check","Battery & charging test","Fluids topped up","Wash & vacuum"]},
 {id:"complete",name:"Complete Care",tag:"Most booked",price:8900,dur:300,feats:["Everything in Essential Care","Air + cabin filters replaced","Brake fluid moisture test & top-up","AC vent temperature check","Wheel alignment check","Throttle body cleaning"]},
 {id:"monsoon",name:"Monsoon Ready",tag:"Seasonal",price:6800,dur:240,feats:["Wiper blades replaced","Underbody rust inspection","Cooling system pressure test","Battery load test","Tyre tread & pressure report","Headlight aim & bulbs checked"]},
 {id:"highway",name:"Highway Trip Prep",tag:"Before long drives",price:5900,dur:210,feats:["Full inspection + road test","Spare tyre inflated & checked","All fluids & belts verified","Brake measurement report","Emergency kit check","24h roadside helpline for trip"]}];
const MEMBERSHIP=[
 {id:"gear-club",name:"Gear Club",price:12000,per:"/year",feats:["2 full services included","Free diagnostics all year","10% off parts & labour","Free pickup within 5 km","Priority same-day slots"]},
 {id:"gear-pro",name:"Gear Pro",price:24000,per:"/year",feats:["4 full services included","Free diagnostics + alignment","15% off parts & labour","Free pickup within 10 km","Dedicated service advisor","Free pre-purchase inspection yearly"]},
 {id:"fleet",name:"Fleet Partner",price:60000,per:"/year · up to 5 cars",feats:["Scheduled fleet maintenance","Monthly health reports","20% off parts & labour","On-site inspection visits","One invoice, full history"]}];
const PRODUCTS=[
 {id:"p1",name:"Full-Synthetic Engine Oil 5W-30 (4L)",cat:"Oils & Fluids",price:4200,old:4800,img:"svc-oil.jpg",rating:4.9,stock:38,desc:"The same oil we pour in the workshop. Sealed, batch-coded, genuine."},
 {id:"p2",name:"Brake Pad Set — Front (Ceramic)",cat:"Brake Parts",price:3600,old:4200,img:"svc-brake.jpg",rating:4.8,stock:24,desc:"Low-dust ceramic pads for Corolla, Premio, Allion and Axio."},
 {id:"p3",name:"12V Battery 55Ah — 18-Month Warranty",cat:"Electrical",price:9500,old:10800,img:"svc-battery.jpg",rating:4.9,stock:16,desc:"Maintenance-free, fitted free at the workshop with load test."},
 {id:"p4",name:"Socket & Spanner Tool Set (108-pc)",cat:"Tools",price:6850,old:8200,img:"prod-tools.jpg",rating:4.9,stock:11,desc:"Chrome-vanadium set in a blow-mould case — the kit our juniors start with."},
 {id:"p5",name:"Rolling Tool Cabinet — 7 Drawer",cat:"Tools",price:28500,old:34000,img:"prod-toolbox.jpg",rating:4.8,stock:4,desc:"Ball-bearing drawers, lockable, side handle. Workshop grade."},
 {id:"p6",name:"All-Season Tyre 195/65 R15",cat:"Tyres",price:8900,old:10200,img:"prod-tire.jpg",rating:4.7,stock:28,desc:"Wet-grip rated for monsoon roads. Fitting and balancing included."},
 {id:"p7",name:"Air Filter — Toyota / Honda Fitment",cat:"Filters",price:950,old:1200,img:"svc-maintenance.jpg",rating:4.8,stock:64,desc:"OEM-spec pleated filter. Tell us your model at checkout."},
 {id:"p8",name:"Cabin (AC) Filter — Activated Carbon",cat:"Filters",price:1150,old:1400,img:"svc-ac.jpg",rating:4.7,stock:47,desc:"Cuts dust and exhaust smell in Dhaka traffic."},
 {id:"p9",name:"Shock Absorber — Rear Pair",cat:"Suspension",price:11800,old:13900,img:"svc-suspension.jpg",rating:4.8,stock:9,desc:"Gas-filled, matched pair with 12-month warranty."},
 {id:"p10",name:"Coolant Concentrate 1L (Long-Life)",cat:"Oils & Fluids",price:780,old:950,img:"svc-cooling.jpg",rating:4.7,stock:52,desc:"Mix 50/50 with distilled water. Correct for aluminium engines."},
 {id:"p11",name:"Wiper Blade Pair — Aero Flat",cat:"Accessories",price:1450,old:1800,img:"svc-inspection.jpg",rating:4.6,stock:73,desc:"Streak-free aero blades, fitted free in two minutes."},
 {id:"p12",name:"OBD2 Bluetooth Scanner",cat:"Tools",price:2400,old:3100,img:"svc-diagnostics.jpg",rating:4.6,stock:31,desc:"Read and clear fault codes from your phone. We will show you how."}];
const GALLERY=[
 {id:"g1",title:"Harrier on the lift — suspension day",cat:"Workshop",img:"gal-1.jpg",car:"Toyota Harrier",area:"Gulshan",note:"Shock absorbers and link rods replaced as a set, alignment after."},
 {id:"g2",title:"Civic rear panel — paint matched",cat:"Body & Paint",img:"gal-2.jpg",car:"Honda Civic",area:"Uttara",note:"Dent pulled, panel refinished and blended into the quarter."},
 {id:"g3",title:"Classic Beetle — engine rebuild",cat:"Engine",img:"gal-3.jpg",car:"VW Beetle",area:"Dhanmondi",note:"Air-cooled flat-four rebuilt with machined, measured parts."},
 {id:"g4",title:"Premio diagnostics — hybrid check",cat:"Diagnostics",img:"gal-4.jpg",car:"Toyota Premio",area:"Mirpur",note:"Block voltages logged, cooling fan cleaned, report shared."},
 {id:"g5",title:"Hilux engine repair — roadside to workshop",cat:"Engine",img:"gal-5.jpg",car:"Toyota Hilux",area:"Gazipur",note:"Towed in overheating; water pump and thermostat replaced."},
 {id:"g6",title:"Axio full service — 40-point report",cat:"Maintenance",img:"svc-maintenance.jpg",car:"Toyota Axio",area:"Mohammadpur",note:"Oil, filters and a photo report sent before handover."},
 {id:"g7",title:"X-Trail brakes — measured, not guessed",cat:"Brakes",img:"svc-brake.jpg",car:"Nissan X-Trail",area:"Bashundhara",note:"Discs skimmed within limit, ceramic pads fitted."},
 {id:"g8",title:"Noah AC revival — leak found by dye",cat:"AC & Cooling",img:"svc-ac.jpg",car:"Toyota Noah",area:"Badda",note:"Cooling-coil leak traced, replaced and refilled by weight."},
 {id:"g9",title:"Vezel alignment — printout to prove it",cat:"Tyres & Alignment",img:"svc-alignment.jpg",car:"Honda Vezel",area:"Banani",note:"Toe corrected after new tyres; steering centred."},
 {id:"g10",title:"Workshop bay 3 — evening shift",cat:"Workshop",img:"workshop.jpg",car:"Multiple",area:"Tejgaon",note:"Six bays, two lifts and a dedicated diagnostics corner."}];
const TEAM=[
 {name:"Engr. Mahmudul Hasan",role:"Founder & Master Technician",img:"team-1.jpg",years:18,rating:5.0,spec:"Engine & hybrid systems",bio:"Trained in Japan, Mahmudul signs off every engine and hybrid job personally and still road-tests cars with owners."},
 {name:"Rasel Ahmed",role:"Senior Mechanic — Suspension & Brakes",img:"team-2.jpg",years:12,rating:4.9,spec:"Suspension, brakes, alignment",bio:"Rasel can hear a worn link rod from across the workshop. He leads our alignment and brake bench."},
 {name:"Tanvir Chowdhury",role:"Diagnostics & Auto Electrical Lead",img:"team-3.jpg",years:10,rating:4.9,spec:"Diagnostics, wiring, ECU",bio:"Dealer-level scan tools and wiring diagrams are Tanvir's language; intermittent faults are his favourite puzzle."},
 {name:"Shakil Khan",role:"AC & Cooling Specialist",img:"team-4.jpg",years:9,rating:4.8,spec:"AC, cooling, CNG/LPG",bio:"Shakil pressure-tests before he refills — which is why our AC jobs stay cold through the summer."},
 {name:"Arif Hossain",role:"Gearbox & Transmission Technician",img:"about.jpg",years:11,rating:4.9,spec:"CVT, automatic & manual gearboxes",bio:"From CVT fluid exchanges to full clutch jobs, Arif keeps Dhaka's gearboxes shifting the way they should."},
 {name:"Nusrat Jahan",role:"Service Advisor & Customer Care",img:"workshop.jpg",years:6,rating:5.0,spec:"Estimates, updates, handover",bio:"Nusrat sends your photo report, explains every line of the estimate and calls before any extra work is done."}];
const POSTS=[
 {id:"oil-interval",title:"How Often Should You Really Change Engine Oil in Dhaka?",cat:"Maintenance",img:"blog-1.jpg",mins:5,date:"2026-12-18",author:"Engr. Mahmudul Hasan",excerpt:"Traffic idling, dust and short trips age oil faster than the odometer suggests. Here is the interval we actually recommend.",body:["Dhaka driving is severe service by any manufacturer's definition: long idling in traffic, short trips where the oil never fully warms up, and dust that loads the air filter. That is why the 10,000 km interval printed for highway driving shrinks here.","With full-synthetic oil and a genuine filter, most petrol cars we maintain do well on 7,000–8,000 km or six months, whichever comes first. On mineral oil, 4,000–5,000 km is the honest limit. Hybrid cars that idle their engines less can stretch a little further, but the calendar limit still applies.","Check the dipstick monthly: oil that is black is not automatically finished, but oil that feels gritty between your fingers, smells of fuel, or sits below the low mark needs attention now — not at the next service.","When we service your car we write the next due date and kilometre reading on the windscreen sticker and in your GearHead account, so the reminder is never a guess."]},
 {id:"warning-lights",title:"Check Engine Light On? Read This Before You Panic",cat:"Diagnostics",img:"svc-diagnostics.jpg",mins:4,date:"2026-12-10",author:"Tanvir Chowdhury",excerpt:"A steady light and a flashing light mean very different things. What to do in the first ten minutes.",body:["A steady check-engine light means the car has stored a fault and wants attention soon — usually within days, not minutes. A flashing light means an active misfire that can damage the catalytic converter; slow down, reduce load and get to a workshop the same day.","Before anything else, check the simple things: fuel cap tight, oil and coolant levels normal, no new noises or smells. If the car drives normally, book a scan rather than guessing parts.","A proper scan reads every module, not just the engine, and looks at live data and freeze-frame information. That is how we separate a failing sensor from the wiring fault that makes it look guilty.","At GearHead the scan fee is waived when we carry out the repair, and you approve a written estimate before any part is ordered."]},
 {id:"brake-signs",title:"Five Brake Warning Signs You Should Never Ignore",cat:"Safety",img:"svc-brake.jpg",mins:4,date:"2026-11-28",author:"Rasel Ahmed",excerpt:"Squeals, grinding, a soft pedal — your brakes talk before they fail. Here is how to listen.",body:["A light squeal when braking gently is often the wear indicator telling you the pads are near their limit. Grinding means metal on metal: the pads are gone and the discs are being damaged with every stop.","A soft or sinking pedal points to air or moisture in the fluid, or a leak. Brake fluid absorbs water over time, which lowers its boiling point — in a long downhill or repeated hard stops, that matters.","Pulling to one side under braking usually means a sticking caliper or uneven pad wear. Vibration through the pedal suggests disc thickness variation, common after cheap disc machining.","We measure pad and disc thickness with a micrometer and show you the numbers. If there is safe life left, we will tell you to keep driving and check again at the next service."]},
 {id:"ac-not-cold",title:"Why Your Car AC Is Not Cold — And Why Just Adding Gas Fails",cat:"AC & Cooling",img:"svc-ac.jpg",mins:5,date:"2026-11-19",author:"Shakil Khan",excerpt:"Gas does not get used up. If it is low, it leaked. The honest way to fix car air conditioning.",body:["Car AC gas is not consumed like fuel. If the system is low, gas has escaped through a leak — a hose seal, the condenser, or most often the cooling coil buried in the dashboard.","Topping up without finding the leak buys a few cold weeks and then the same warm air returns, with compressor damage added if it runs low on oil.","Our service recovers the remaining gas, pulls a vacuum to test sealing, adds compressor oil, then refills by exact weight. If it fails the vacuum test, dye tracing finds the leak before you spend on gas.","A clean cabin filter matters too: a choked filter strangles airflow and makes a healthy system feel weak. It is the cheapest AC improvement there is."]},
 {id:"used-car-check",title:"Buying a Reconditioned Car? The 120-Point Check That Saves Lakhs",cat:"Buying Guide",img:"blog-2.jpg",mins:6,date:"2026-11-08",author:"Engr. Mahmudul Hasan",excerpt:"Auction grades and shiny paint hide a lot. What a lift, a scanner and a paint gauge reveal.",body:["A reconditioned car can be a smart buy in Bangladesh — or an expensive lesson. The difference is inspection. Auction sheets are a starting point, not a guarantee.","On the lift we look for accident repairs, underbody rust, flood silt in hidden seams and fresh underseal sprayed over problems. Paint-thickness readings panel by panel show where filler hides.","A full module scan reveals stored faults and whether mileage-related data agrees across systems. Hybrid battery block voltages tell us if an Aqua or Prius battery is healthy or months from a big bill.","You get a written report with photos and a straight answer: buy, negotiate, or walk away. Sellers who refuse an inspection are answering the question for you."]},
 {id:"monsoon-prep",title:"Monsoon-Ready: The Checks That Keep You Moving in July",cat:"Seasonal",img:"blog-3.jpg",mins:4,date:"2026-10-26",author:"Nusrat Jahan",excerpt:"Wipers, tyres, battery and underbody — a one-visit checklist before the rains settle in.",body:["Monsoon failures are predictable: wipers that smear instead of clear, tyres with no tread left to channel water, batteries that die on the first flooded morning, and rust starting where stone chips broke the paint.","Tread depth is safety in standing water. Below 3 mm, wet braking distances grow sharply; below the wear bars, aquaplaning arrives at city speeds.","We check wiper blades, headlight aim, battery load, cooling-system pressure and underbody condition in one visit, and treat rust spots before they spread under the coating.","If you do drive through deep water, keep revs steady, avoid stopping mid-way, and dry the brakes with gentle pedal presses afterwards. Then let us check for water in places it should never be."]}];
const AREAS=[{name:"Tejgaon (Workshop)",time:"Main workshop",note:"House 42, Tejgaon Industrial Area — six bays, customer lounge, free parking."},
 {name:"Gulshan & Banani",time:"Pickup in 35–50 min",note:"Free pickup for Gear Club members; standard pickup ৳500."},
 {name:"Dhanmondi & Mohammadpur",time:"Pickup in 40–55 min",note:"Same-day return for services booked before 11 AM."},
 {name:"Mirpur & Pallabi",time:"Pickup in 45–60 min",note:"Morning pickup route runs Saturday to Thursday."},
 {name:"Uttara & Airport",time:"Pickup in 50–70 min",note:"Evening drop available until 9 PM."},
 {name:"Badda, Rampura & Bashundhara",time:"Pickup in 40–60 min",note:"Regular route via Hatirjheel — traffic permitting."},
 {name:"Motijheel & Old Dhaka",time:"Pickup in 60–80 min",note:"Best booked a day ahead for Old Dhaka lanes."},
 {name:"Gazipur & Savar",time:"By appointment",note:"Fleet and major-repair towing arranged on request."}];
const FAQS=[
 {q:"Do I need an appointment, or can I just drive in?",a:"Drive-ins are welcome for oil changes, battery tests and inspections, but booking guarantees a bay and a technician. Booked cars are started within 15 minutes of their slot, and you get a photo report as work progresses."},
 {q:"How do estimates work? Will the bill grow after I approve?",a:"Every job starts with a written estimate separating parts and labour. If we find something extra, we call you with photos and a revised price before touching it. The final bill never exceeds the approved estimate without your clear go-ahead."},
 {q:"What warranty do I get on repairs?",a:"Labour is warranted for 6 months on general repairs and 12 months / 20,000 km on engine and clutch work. Parts carry their manufacturer warranty, which we handle for you. Keep your invoice or find it anytime in your GearHead account."},
 {q:"Do you work on hybrid and CNG/LPG cars?",a:"Yes — hybrid diagnostics and battery health checks for Prius, Aqua, Axio Hybrid and Vezel are daily work here, and our CNG/LPG technicians service and tune converted cars with electronic leak testing."},
 {q:"Can you pick up and drop my car?",a:"Yes, across Dhaka. Pickup is ৳500 within 5 km and free for Gear Club and Gear Pro members. Our drivers carry ID, photograph the car at handover, and your booking shows the driver's name."},
 {q:"Which payment methods do you accept?",a:"Cash, cards, bKash, Nagad and bank transfer. For major repairs over ৳50,000 we can split payment across the repair period — talk to your service advisor before work begins."},
 {q:"Do you use genuine parts?",a:"We fit genuine or OEM-spec parts and show you the packaging and old parts at handover. Where a quality aftermarket option saves real money without risking reliability, we quote both and let you choose."},
 {q:"How long will my car stay at the workshop?",a:"Oil changes and inspections are same-visit. Most repairs finish the same day; engine, gearbox and paint work is scheduled with a written completion date. Your advisor updates you by phone and in your account at every stage."}];
const TESTIMONIALS=[
 {name:"Farhana Rahman",car:"Toyota Axio Hybrid · Dhanmondi",stars:5,text:"Three workshops told me to replace the hybrid battery. GearHead cleaned the cooling fan, showed me the block readings and the warning never came back. That honesty earned a customer for life."},
 {name:"Imran Hossain",car:"Honda Civic · Uttara",stars:5,text:"Booked at 9, photo report by 11, car back by 4 with the old brake pads in a box and measurements on the invoice. This is how every workshop should run."},
 {name:"Shahidul Islam",car:"Toyota Noah · Mirpur",stars:5,text:"Our family Noah's AC died before a Cox's Bazar trip. They found the coil leak with dye instead of just refilling gas. Ice cold the whole highway, both ways."},
 {name:"Priya Das",car:"Nissan X-Trail · Bashundhara",stars:5,text:"As a woman driver I have been overcharged before. Here the estimate was written, explained line by line, and the final bill matched it to the taka."},
 {name:"Tanmoy Barua",car:"Mitsubishi Pajero · Chattogram (visiting)",stars:5,text:"Gearbox started jerking on the Dhaka–Chattogram highway. They road-tested with me, exchanged the fluid with the correct spec and reset the adaptation. Smooth ever since."},
 {name:"Ayesha Siddiqua",car:"Toyota Premio · Gulshan",stars:5,text:"The pre-purchase inspection saved me from a flood-damaged car with a clean-looking auction sheet. Best ৳3,000 I have spent on a car I did not buy."}];
const SLOTS=["08:30","09:30","10:30","11:30","12:30","14:00","15:00","16:00","17:00","18:00"];

/* ---------- state ---------- */
const users=()=>store.get("users",[]);
const session=()=>store.get("session",null);
const me=()=>{const s=session();return s?users().find(u=>u.email===s)||null:null};
const cart=()=>store.get("cart",[]);
const setCart=c=>{store.set("cart",c);paintCartCount()};
const cartCount=()=>cart().reduce((a,i)=>a+i.qty,0);
const cartTotal=()=>cart().reduce((a,i)=>{const p=PRODUCTS.find(x=>x.id===i.id);return a+(p?p.price*i.qty:0)},0);
const favs=()=>store.get("favs",[]);
function toggleFav(id){let f=favs();const on=f.includes(id);f=on?f.filter(x=>x!==id):[...f,id];store.set("favs",f);
 $$(`[data-fav="${id}"]`).forEach(b=>b.classList.toggle("on",!on));toast(on?"Removed from favourites":"Saved to favourites")}
function addToCart(id,qty){qty=qty||1;const c=cart();const line=c.find(i=>i.id===id);
 if(line)line.qty+=qty;else c.push({id,qty});setCart(c);
 const p=PRODUCTS.find(x=>x.id===id);toast((p?p.name:"Item")+" added to cart");openDrawer()}
function paintCartCount(){$$(".cartn").forEach(e=>{e.textContent=cartCount();e.style.display=cartCount()?"":"none"})}
function openNow(){const h=new Date().getHours()+new Date().getMinutes()/60;const d=new Date().getDay();
 if(d===5)return h>=8.5&&h<13?"Open now · closes 1:00 PM (Friday)":"Friday hours 8:30 AM – 1:00 PM";
 return h>=8.5&&h<21?"Open now · closes 9:00 PM":"Opens 8:30 AM · Sat–Thu till 9:00 PM"}

/* ---------- chrome ---------- */
const NAV=[["index.html","Home"],["services.html","Services"],["packages.html","Packages"],["estimator.html","Estimator"],["shop.html","Parts Shop"],["gallery.html","Gallery"],["mechanics.html","Mechanics"],["blog.html","Blog"],["areas.html","Areas"],["about.html","About"],["contact.html","Contact"],["faq.html","FAQ"]];
function header(page){const u=me();
 return `<div class="topbar"><div class="wrap"><span>⚙ ${openNow()} <span class="hideS">· Tejgaon Industrial Area, Dhaka</span></span>
 <span><a href="${PHONE_HREF}">☎ ${PHONE}</a> <span class="hideS">· Emergency towing 24/7</span></span></div></div>
 <header class="site"><div class="wrap nav">
 <a class="logo" href="index.html"><span class="gear">⚙</span>Gear<em>Head</em>&nbsp;Garage</a>
 <nav class="navlinks" id="navlinks">${NAV.map(n=>`<a href="${n[0]}" class="${page+".html"===n[0]?"on":""}">${n[1]}</a>`).join("")}</nav>
 <div class="navact">
  <button class="iconbtn" id="themeBtn" title="Dark / light theme" aria-label="Toggle theme">◐</button>
  <button class="iconbtn" id="cartBtn" title="Cart" aria-label="Open cart">🛒<span class="n cartn"></span></button>
  ${u?`<a class="btn sm" href="dashboard.html">My Garage</a>`:`<a class="btn sm ghost" href="login.html">Log in</a><a class="btn sm" href="booking.html">Book service</a>`}
  <button class="iconbtn burger" id="burger" aria-label="Menu">☰</button>
 </div></div></header><div class="stripes"></div>`}
function footer(){return `<footer><div class="wrap"><div class="footgrid">
 <div><a class="logo" href="index.html" style="color:#fff"><span class="gear">⚙</span>Gear<em>Head</em>&nbsp;Garage</a>
 <p>Honest auto repair in Tejgaon, Dhaka since 2009. Written estimates, photo reports, measured — never guessed — and a warranty on every job.</p>
 <p>House 42, Tejgaon Industrial Area,<br>Dhaka 1208, Bangladesh</p>
 <p><a href="${PHONE_HREF}" style="display:inline;color:var(--amber);font-weight:800">☎ ${PHONE}</a><br>
 <a href="mailto:service@gearheadgarage.com.bd" style="display:inline">service@gearheadgarage.com.bd</a></p></div>
 <div><h3 style="color:#fff">Services</h3>${SERVICES.slice(0,6).map(s=>`<a href="service.html?id=${s.id}">${s.name}</a>`).join("")}<a href="services.html">All services →</a></div>
 <div><h3 style="color:#fff">Workshop</h3><a href="about.html">About us</a><a href="mechanics.html">Our mechanics</a><a href="gallery.html">Gallery</a><a href="packages.html">Packages & membership</a><a href="areas.html">Areas we cover</a><a href="blog.html">Workshop blog</a></div>
 <div><h3 style="color:#fff">Customer care</h3><a href="booking.html">Book a service</a><a href="estimator.html">Cost estimator</a><a href="dashboard.html">My Garage account</a><a href="faq.html">FAQ</a><a href="contact.html">Contact & directions</a>
 <p class="small">Sat–Thu 8:30 AM – 9:00 PM<br>Friday 8:30 AM – 1:00 PM<br>Emergency towing: 24/7</p></div>
 </div><div class="copy"><span>© ${new Date().getFullYear()} GearHead Garage, Dhaka. All rights reserved.</span>
 <span><a href="faq.html" style="display:inline">Warranty</a> · <a href="contact.html" style="display:inline">Privacy</a> · <a href="areas.html" style="display:inline">Pickup areas</a></span></div>
 </div></footer>
 <nav class="mobbar"><a href="${PHONE_HREF}">☎ Call now</a><a class="cta" href="booking.html">Book service</a><a href="estimator.html">Estimate</a></nav>`}
function drawerHTML(){return `<div id="drawerWrap"></div>`}
function openDrawer(){const w=$("#drawerWrap");if(!w)return;const c=cart();
 w.innerHTML=`<div class="scrim" id="scrim"></div><aside class="drawer open" aria-label="Cart">
 <div class="row spread"><h3 style="margin:0">Your cart</h3><button class="iconbtn" id="closeDrawer">✕</button></div>
 ${c.length?c.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);if(!p)return"";return `<div class="row spread" style="padding:13px 0;border-bottom:1px solid var(--line)">
  <div class="grow"><b>${p.name}</b><div class="mut small">${tk(p.price)} each</div></div>
  <span class="qty"><button data-dec="${p.id}">−</button><b>${i.qty}</b><button data-inc="${p.id}">+</button></span>
  <b style="min-width:84px;text-align:right">${tk(p.price*i.qty)}</b></div>`}).join("")+
  `<div class="row spread" style="padding:16px 0"><span>Subtotal</span><b class="price">${tk(cartTotal())}</b></div>
   <p class="small mut">Delivery inside Dhaka ৳120 · free over ৳5,000 · free fitting on batteries, tyres and wipers at the workshop.</p>
   <a class="btn" href="checkout.html" style="width:100%">Checkout</a>
   <button class="btn ghost" id="keepShopping" style="width:100%;margin-top:10px">Continue shopping</button>`
 :`<div class="empty"><p style="font-size:2.4rem;margin:0">🛒</p><p>Your cart is empty.</p><a class="btn" href="shop.html">Browse parts & accessories</a></div>`}
 </aside>`;
 const close=()=>{w.innerHTML=""};
 $("#scrim").onclick=close;$("#closeDrawer").onclick=close;
 const ks=$("#keepShopping");if(ks)ks.onclick=close;
 $$("[data-inc]").forEach(b=>b.onclick=()=>{const cc=cart();cc.find(i=>i.id===b.dataset.inc).qty++;setCart(cc);openDrawer()});
 $$("[data-dec]").forEach(b=>b.onclick=()=>{let cc=cart();const l=cc.find(i=>i.id===b.dataset.dec);l.qty--;if(l.qty<1)cc=cc.filter(i=>i.id!==l.id);setCart(cc);openDrawer()})}
function bindChrome(){
 document.body.classList.toggle("light",store.get("theme","dark")==="light");
 const tb=$("#themeBtn");if(tb)tb.onclick=()=>{const l=document.body.classList.toggle("light");store.set("theme",l?"light":"dark");toast(l?"Light theme on":"Dark theme on")};
 const bg=$("#burger");if(bg)bg.onclick=()=>$("#navlinks").classList.toggle("open");
 const cb=$("#cartBtn");if(cb)cb.onclick=openDrawer;
 paintCartCount();
 document.addEventListener("click",e=>{const f=e.target.closest("[data-fav]");if(f){e.preventDefault();toggleFav(f.dataset.fav)}
  const a=e.target.closest("[data-addcart]");if(a){e.preventDefault();addToCart(a.dataset.addcart)}})}
function stars(n){return `<span class="stars">${"★".repeat(Math.round(n))}${"☆".repeat(5-Math.round(n))}</span>`}
function svcCard(s){return `<article class="card"><button class="heart ${favs().includes(s.id)?"on":""}" data-fav="${s.id}" title="Save to favourites">♥</button>
 <a href="service.html?id=${s.id}"><img class="thumb" src="images/${s.img}" alt="${esc(s.name)}"></a><div class="pad">
 <span class="chip">${s.cat}</span><h3 style="margin-top:10px"><a href="service.html?id=${s.id}">${s.name}</a></h3>
 <p class="small">${s.desc.slice(0,118)}…</p>
 <div class="row spread"><span class="price">${tk(s.price)}<span class="small mut" style="font-weight:600"> from</span></span><span class="mut small">⏱ ${durText(s.dur)}</span></div>
 <div class="row spread" style="margin-top:6px"><span class="small">${stars(s.rating)} ${s.rating} (${s.jobs.toLocaleString("en-IN")} jobs)</span></div>
 <div class="row" style="margin-top:14px"><a class="btn sm grow" href="booking.html?service=${s.id}">Book this</a><a class="btn sm ghost" href="service.html?id=${s.id}">Details</a></div>
 </div></article>`}
function prodCard(p){return `<article class="card"><button class="heart ${favs().includes(p.id)?"on":""}" data-fav="${p.id}" title="Save to favourites">♥</button>
 <img class="thumb" src="images/${p.img}" alt="${esc(p.name)}"><div class="pad"><span class="chip">${p.cat}</span>
 <h3 style="margin-top:10px">${p.name}</h3><p class="small">${p.desc}</p>
 <div class="small">${stars(p.rating)} ${p.rating} · <span class="${p.stock<10?"amber":"mut"}">${p.stock<10?"Only "+p.stock+" left":"In stock"}</span></div>
 <div class="row spread" style="margin-top:10px"><span><span class="price">${tk(p.price)}</span><span class="old">${tk(p.old)}</span></span>
 <button class="btn sm" data-addcart="${p.id}">Add to cart</button></div></div></article>`}
function durText(m){if(m<60)return m+" min";if(m<1440){const h=m/60;return (Number.isInteger(h)?h:h.toFixed(1))+" hr"}return (m/1440)+" day"+(m>1440?"s":"")}
function pageHead(eyebrow,title,sub){return `<div class="pagehead"><div class="wrap"><p class="eyebrow">${eyebrow}</p><h1 style="font-size:clamp(2rem,5vw,3.2rem)">${title}</h1>${sub?`<p style="max-width:680px">${sub}</p>`:""}</div></div>`}
function ctaBand(){return `<section style="padding:0"><div class="wrap"><div class="card" style="background:linear-gradient(120deg,#241a08,#171a20);border-color:var(--amber)">
 <div class="pad row spread" style="padding:30px"><div><h2 style="color:#fff;margin:0">Car trouble in Dhaka traffic?</h2>
 <p style="color:#ddd6c6;margin:6px 0 0">Book a bay in two minutes, or call us — towing runs 24/7 across the city.</p></div>
 <div class="row"><a class="btn" href="booking.html">Book a service</a><a class="btn ghost" href="${PHONE_HREF}" style="color:#fff">☎ ${PHONE}</a></div></div></div></div></section>`}

/* ---------- pages ---------- */
const PAGES={};
PAGES.index={render(){const top=[...SERVICES].sort((a,b)=>b.jobs-a.jobs).slice(0,6);
 return `<section class="hero" style="padding:0"><img class="bg" src="images/hero.jpg" alt="Car raised on a lift at GearHead Garage"><div class="wrap">
 <p class="eyebrow">Auto repair workshop · Tejgaon, Dhaka · Since 2009</p>
 <h1>Fixed right.<br>Priced in writing.<br><span class="amber">Back on the road.</span></h1>
 <p>Diagnostics, brakes, AC, suspension, engine and hybrid care for the cars Dhaka actually drives — with photo reports, measured parts and a warranty on every job.</p>
 <div class="row" style="margin-top:24px"><a class="btn" href="booking.html">Book a service →</a>
 <a class="btn ghost" href="estimator.html" style="color:#fff">Get a cost estimate</a>
 <a class="btn ghost" href="${PHONE_HREF}" style="color:#fff">☎ ${PHONE}</a></div>
 <div class="row" style="margin-top:18px"><span class="badge">● ${openNow()}</span><span class="badge amberb">Same-day service available</span><span class="badge amberb">6–12 month warranty</span></div>
 <div class="stats"><div><b>16+</b><span>Years in Tejgaon</span></div><div><b>48,000+</b><span>Cars serviced</span></div>
 <div><b>4.9 ★</b><span>2,340 customer reviews</span></div><div><b>6 bays</b><span>2 lifts · diagnostics corner</span></div></div>
 </div></section>
 <section><div class="wrap"><p class="eyebrow">What we fix</p><div class="row spread"><h2>Most-booked services</h2><a class="btn ghost sm" href="services.html">All 20 services →</a></div>
 <div class="grid g3" style="margin-top:24px">${top.map(svcCard).join("")}</div></div></section>
 <section class="alt"><div class="wrap grid g2" style="align-items:center">
 <div><p class="eyebrow">Why GearHead</p><h2>Measured, not guessed.<br>Quoted, not surprised.</h2>
 ${[["Written estimate first","Parts and labour separated, approved by you before a single bolt turns."],
 ["Photo report on your phone","See the worn pad, the leaking hose, the scan codes — as we find them."],
 ["Old parts returned","Every replaced part comes back to you in a box with the invoice."],
 ["Warranty in your account","6–12 months labour warranty, stored in My Garage with your full history."]]
 .map(x=>`<div class="checkline"><b>✓</b><span><strong style="color:var(--ink)">${x[0]}.</strong> ${x[1]}</span></div>`).join("")}
 <div class="row" style="margin-top:20px"><a class="btn" href="about.html">Meet the workshop</a><a class="btn ghost" href="mechanics.html">Our mechanics</a></div></div>
 <img src="images/about.jpg" alt="Mechanics at work under a car" style="border-radius:16px;height:100%;min-height:340px;object-fit:cover;width:100%">
 </div></section>
 <section><div class="wrap"><p class="eyebrow">How it works</p><h2>From booking to handover</h2>
 <div class="grid g4" style="margin-top:24px">${[["1 · Book","Pick a service, date and slot online — or call. Pickup available across Dhaka."],
 ["2 · Inspect & quote","We inspect, scan and photograph, then send a written estimate for approval."],
 ["3 · Repair","Approved work only, with updates from your service advisor as it progresses."],
 ["4 · Road test & handover","Road-tested, washed, old parts returned, warranty saved to your account."]]
 .map(x=>`<div class="card"><div class="pad"><h3 class="amber">${x[0]}</h3><p>${x[1]}</p></div></div>`).join("")}</div></div></section>
 <section class="alt"><div class="wrap"><p class="eyebrow">Packages & membership</p><div class="row spread"><h2>Care plans that pay for themselves</h2><a class="btn ghost sm" href="packages.html">Compare plans →</a></div>
 <div class="grid g3" style="margin-top:24px">${PACKAGES.slice(0,3).map(p=>`<div class="card"><div class="pad"><span class="chip">${p.tag}</span>
 <h3 style="margin-top:10px">${p.name}</h3><p><span class="price">${tk(p.price)}</span> <span class="mut small">· ${durText(p.dur)}</span></p>
 ${p.feats.slice(0,4).map(f=>`<div class="checkline"><b>✓</b><span>${f}</span></div>`).join("")}
 <a class="btn sm" href="booking.html?package=${p.id}" style="margin-top:14px">Book ${p.name}</a></div></div>`).join("")}</div></div></section>
 <section><div class="wrap"><p class="eyebrow">From the workshop floor</p><div class="row spread"><h2>Recent jobs</h2><a class="btn ghost sm" href="gallery.html">Full gallery →</a></div>
 <div class="grid g4" style="margin-top:24px">${GALLERY.slice(0,4).map(g=>`<a class="card" href="gallery.html"><img class="thumb" src="images/${g.img}" alt="${esc(g.title)}"><div class="pad"><span class="chip">${g.cat}</span><h3 style="margin-top:8px">${g.title}</h3><p class="small">${g.car} · ${g.area}</p></div></a>`).join("")}</div></div></section>
 <section class="alt"><div class="wrap"><p class="eyebrow">Customer reviews</p><h2>Dhaka drivers, in their words</h2>
 <div class="grid g3" style="margin-top:24px">${TESTIMONIALS.map(t=>`<div class="card"><div class="pad">${stars(t.stars)}
 <p style="color:var(--ink)">“${t.text}”</p><b>${t.name}</b><div class="mut small">${t.car}</div></div></div>`).join("")}</div></div></section>
 ${ctaBand()}`}};

PAGES.services={render(){const cats=["All",...new Set(SERVICES.map(s=>s.cat))];
 return pageHead("Services & pricing","Every service, priced up front","Starting prices for a standard sedan. Your written estimate — approved by you before work begins — is the price you pay.")+
 `<section style="padding-top:26px"><div class="wrap">
 <div class="toolbar"><input id="q" type="search" aria-label="Search services" style="flex:2">
 <select id="sort" aria-label="Sort services"><option value="pop">Sort: Most booked</option><option value="low">Price: Low to high</option>
 <option value="high">Price: High to low</option><option value="rate">Highest rated</option><option value="fast">Fastest first</option></select></div>
 <div class="row" id="cats">${cats.map((c,i)=>`<button class="pillbtn ${i===0?"on":""}" data-cat="${c}">${c}</button>`).join("")}</div>
 <p class="mut small" id="count" style="margin-top:16px"></p>
 <div class="grid g3" id="grid" style="margin-top:8px"></div>
 <div class="card" style="margin-top:34px"><div class="pad row spread"><div><h3 style="margin:0">Not sure what your car needs?</h3>
 <p style="margin:4px 0 0">Describe the symptom in the estimator, or book a diagnostics scan — the fee is waived if we repair it.</p></div>
 <div class="row"><a class="btn" href="estimator.html">Open estimator</a><a class="btn ghost" href="booking.html?service=diagnostics">Book a scan</a></div></div></div>
 </div></section>`},
 init(){let cat="All";
  const draw=()=>{const q=($("#q").value||"").toLowerCase();const sort=$("#sort").value;
   let list=SERVICES.filter(s=>(cat==="All"||s.cat===cat)&&(s.name+" "+s.cat+" "+s.desc).toLowerCase().includes(q));
   if(sort==="low")list.sort((a,b)=>a.price-b.price);else if(sort==="high")list.sort((a,b)=>b.price-a.price);
   else if(sort==="rate")list.sort((a,b)=>b.rating-a.rating);else if(sort==="fast")list.sort((a,b)=>a.dur-b.dur);
   else list.sort((a,b)=>b.jobs-a.jobs);
   $("#count").textContent=list.length+" service"+(list.length===1?"":"s")+(cat!=="All"?" in "+cat:"")+(q?` matching “${q}”`:"");
   $("#grid").innerHTML=list.length?list.map(svcCard).join(""):`<div class="empty" style="grid-column:1/-1"><p>No service matches that search.</p><button class="btn ghost" id="resetSearch">Show all services</button></div>`;
   const r=$("#resetSearch");if(r)r.onclick=()=>{$("#q").value="";cat="All";$$("#cats .pillbtn").forEach(b=>b.classList.toggle("on",b.dataset.cat==="All"));draw()}};
  $("#q").addEventListener("input",draw);$("#sort").addEventListener("change",draw);
  $$("#cats .pillbtn").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;$$("#cats .pillbtn").forEach(x=>x.classList.toggle("on",x===b));draw()});
  draw()}};

PAGES.service={render(){const s=SERVICES.find(x=>x.id===qs.get("id"))||SERVICES[0];
 const rel=SERVICES.filter(x=>x.cat===s.cat&&x.id!==s.id).slice(0,3);
 const others=rel.length?rel:SERVICES.filter(x=>x.id!==s.id).slice(0,3);
 return pageHead(s.cat,s.name,"")+
 `<section style="padding-top:30px"><div class="wrap grid g2" style="align-items:start">
 <div><img src="images/${s.img}" alt="${esc(s.name)}" style="border-radius:16px;width:100%;height:420px;object-fit:cover">
 <div class="grid g3" style="margin-top:16px"><div class="kpi"><b>${tk(s.price)}</b><span class="mut small">Starting price (sedan)</span></div>
 <div class="kpi"><b>${durText(s.dur)}</b><span class="mut small">Typical workshop time</span></div>
 <div class="kpi"><b>${s.rating} ★</b><span class="mut small">${s.jobs.toLocaleString("en-IN")} jobs completed</span></div></div></div>
 <div><p style="font-size:1.05rem">${s.desc}</p>
 <h3 style="margin-top:22px">What is included</h3>${s.inc.map(i=>`<div class="checkline"><b>✓</b><span>${i}</span></div>`).join("")}
 <h3 style="margin-top:22px">Book this if you notice</h3>${s.sym.map(i=>`<div class="checkline"><b>⚠</b><span>${i}</span></div>`).join("")}
 <div class="card" style="margin-top:24px"><div class="pad"><label for="vehType" style="margin-top:0">Your vehicle type</label>
 <select id="vehType">${VEHICLES.map(v=>`<option value="${v.id}">${v.name} — ${v.ex}</option>`).join("")}</select>
 <div class="row spread" style="margin-top:14px"><span class="mut">Estimated price for your vehicle</span><b class="price" id="vehPrice">${tk(s.price)}</b></div>
 <p class="small mut">Final price is confirmed in a written estimate after inspection — approved by you before work begins.</p>
 <div class="row"><a class="btn grow" id="bookBtn" href="booking.html?service=${s.id}">Book this service</a>
 <button class="btn ghost" data-fav="${s.id}">♥ Save</button></div></div></div></div></div>
 <div class="wrap" style="margin-top:56px"><h2>Related services</h2><div class="grid g3" style="margin-top:20px">${others.map(svcCard).join("")}</div></div>
 </section>`},
 init(){const s=SERVICES.find(x=>x.id===qs.get("id"))||SERVICES[0];
  $("#vehType").onchange=e=>{const v=VEHICLES.find(x=>x.id===e.target.value);
   $("#vehPrice").textContent=tk(Math.round(s.price*v.mult/50)*50);
   $("#bookBtn").href=`booking.html?service=${s.id}&vehicle=${v.id}`}}};

PAGES.booking={render(){return pageHead("Book a service","Reserve your bay","Four quick steps. No payment now — you approve the written estimate at the workshop before any work begins.")+
 `<section style="padding-top:26px"><div class="wrap" style="max-width:880px"><div id="bookApp"></div></div></section>`},
 init(){const u=me();
  const state={step:1,vehicleType:qs.get("vehicle")||"sedan",make:"",model:"",year:"",plate:"",
   serviceId:qs.get("service")||"",packageId:qs.get("package")||"",date:todayPlus(1),slot:"",
   name:u?u.name:"",phone:u?u.phone||"":"",email:u?u.email:"",pickup:false,notes:""};
  const item=()=>state.packageId?PACKAGES.find(p=>p.id===state.packageId):SERVICES.find(s=>s.id===state.serviceId);
  const price=()=>{const it=item();if(!it)return 0;const v=VEHICLES.find(x=>x.id===state.vehicleType);
   return Math.round(it.price*(v?v.mult:1)/50)*50+(state.pickup?500:0)};
  const steps=["Vehicle","Service","Date & time","Your details"];
  function draw(){const el=$("#bookApp");
   const head=`<div class="steps">${steps.map((s,i)=>`<div class="step ${state.step===i+1?"on":state.step>i+1?"done":""}">${i+1}. ${s}${state.step>i+1?" ✓":""}</div>`).join("")}</div>`;
   let body="";
   if(state.step===1){body=`<div class="card"><div class="pad"><h3>Your vehicle</h3>
    <label>Vehicle type</label><div class="grid g2">${VEHICLES.map(v=>`<button type="button" class="pillbtn ${state.vehicleType===v.id?"on":""}" data-vtype="${v.id}" style="text-align:left;border-radius:12px;padding:14px"><b>${v.name}</b><br><span class="small">${v.ex}</span></button>`).join("")}</div>
    <div class="grid g2"><div><label for="bMake">Make *</label><input id="bMake" value="${esc(state.make)}" autocomplete="off"></div>
    <div><label for="bModel">Model *</label><input id="bModel" value="${esc(state.model)}" autocomplete="off"></div></div>
    <div class="grid g2"><div><label for="bYear">Year</label><input id="bYear" type="number" min="1990" max="2027" value="${esc(state.year)}"></div>
    <div><label for="bPlate">Registration plate</label><input id="bPlate" value="${esc(state.plate)}" autocomplete="off"></div></div>
    <p class="err" id="bErr"></p><div class="row spread" style="margin-top:8px"><span class="mut small">Step 1 of 4</span><button class="btn" id="next1">Continue →</button></div></div></div>`}
   else if(state.step===2){body=`<div class="card"><div class="pad"><h3>Choose a service or package</h3>
    <label for="bService">Service</label><select id="bService"><option value="">Select a service…</option>
    ${SERVICES.map(s=>`<option value="${s.id}" ${state.serviceId===s.id?"selected":""}>${s.name} — from ${tk(s.price)} · ${durText(s.dur)}</option>`).join("")}</select>
    <label for="bPackage">Or a care package</label><select id="bPackage"><option value="">No package</option>
    ${PACKAGES.map(p=>`<option value="${p.id}" ${state.packageId===p.id?"selected":""}>${p.name} — ${tk(p.price)} · ${durText(p.dur)}</option>`).join("")}</select>
    <label for="bNotes">Anything we should know? (symptoms, noises, warning lights)</label>
    <textarea id="bNotes" rows="3">${esc(state.notes)}</textarea>
    <label class="row" style="font-weight:600"><input type="checkbox" id="bPickup" ${state.pickup?"checked":""} style="width:auto"> Pickup & drop within Dhaka (+${tk(500)}, free for members)</label>
    <p class="err" id="bErr"></p>
    <div class="row spread"><button class="btn ghost" id="back2">← Back</button>
    <span class="mut">Estimate <b class="price" id="bPrice">${item()?tk(price()):"—"}</b></span>
    <button class="btn" id="next2">Continue →</button></div></div></div>`}
   else if(state.step===3){const taken=store.get("bookings",[]).filter(b=>b.date===state.date).map(b=>b.slot);
    body=`<div class="card"><div class="pad"><h3>Date & time slot</h3>
    <label for="bDate">Preferred date</label><input id="bDate" type="date" min="${todayPlus(0)}" max="${todayPlus(30)}" value="${state.date}">
    <p class="mut small">${fmtDate(state.date)} · Sat–Thu 8:30 AM–9:00 PM, Friday till 1:00 PM. Booked slots are crossed out.</p>
    <div class="slotgrid">${SLOTS.map(s=>`<button type="button" class="slot ${state.slot===s?"on":""}" data-slot="${s}" ${taken.includes(s)?"disabled":""}>${s}</button>`).join("")}</div>
    <p class="err" id="bErr"></p>
    <div class="row spread" style="margin-top:16px"><button class="btn ghost" id="back3">← Back</button><button class="btn" id="next3">Continue →</button></div></div></div>`}
   else if(state.step===4){const it=item();
    body=`<div class="card"><div class="pad"><h3>Your details & confirmation</h3>
    <div class="grid g2"><div><label for="bName">Full name *</label><input id="bName" value="${esc(state.name)}" autocomplete="name"></div>
    <div><label for="bPhone">Mobile number *</label><input id="bPhone" value="${esc(state.phone)}" autocomplete="tel"></div></div>
    <label for="bEmail">Email (for your photo report)</label><input id="bEmail" type="email" value="${esc(state.email)}" autocomplete="email">
    <div class="card" style="margin-top:20px;background:var(--card2)"><div class="pad">
    <h3 style="margin-top:0">Booking summary</h3>
    <table><tr><td class="mut">Vehicle</td><td><b>${esc(state.make)} ${esc(state.model)} ${esc(state.year)}</b> ${state.plate?"· "+esc(state.plate):""}</td></tr>
    <tr><td class="mut">${state.packageId?"Package":"Service"}</td><td><b>${it?it.name:""}</b></td></tr>
    <tr><td class="mut">When</td><td><b>${fmtDate(state.date)} at ${state.slot}</b></td></tr>
    <tr><td class="mut">Pickup</td><td>${state.pickup?"Yes — we will call to arrange":"No — driving in"}</td></tr>
    <tr><td class="mut">Estimated total</td><td><b class="price">${tk(price())}</b> <span class="mut small">(pay at workshop after approval)</span></td></tr></table></div></div>
    <p class="err" id="bErr"></p>
    <div class="row spread" style="margin-top:14px"><button class="btn ghost" id="back4">← Back</button>
    <button class="btn" id="confirmBook">Confirm booking ✓</button></div></div></div>`}
   el.innerHTML=head+body;bind()}
  function bind(){
   $$("[data-vtype]").forEach(b=>b.onclick=()=>{state.vehicleType=b.dataset.vtype;draw()});
   const n1=$("#next1");if(n1)n1.onclick=()=>{state.make=$("#bMake").value.trim();state.model=$("#bModel").value.trim();
    state.year=$("#bYear").value.trim();state.plate=$("#bPlate").value.trim();
    if(!state.make||!state.model){$("#bErr").textContent="Please tell us the make and model of your car.";return}
    state.step=2;draw();window.scrollTo({top:0,behavior:"smooth"})};
   const svc=$("#bService"),pkg=$("#bPackage");
   if(svc){const upd=()=>{state.serviceId=svc.value;state.packageId=pkg.value;state.notes=$("#bNotes").value;state.pickup=$("#bPickup").checked;
     $("#bPrice").textContent=item()?tk(price()):"—"};
    svc.onchange=()=>{if(svc.value)pkg.value="";upd()};pkg.onchange=()=>{if(pkg.value)svc.value="";upd()};
    $("#bPickup").onchange=upd;
    $("#back2").onclick=()=>{upd();state.step=1;draw()};
    $("#next2").onclick=()=>{upd();if(!item()){$("#bErr").textContent="Please choose a service or a package.";return}
     state.step=3;draw();window.scrollTo({top:0,behavior:"smooth"})}}
   const bd=$("#bDate");
   if(bd){bd.onchange=()=>{state.date=bd.value;state.slot="";draw()};
    $$("[data-slot]").forEach(b=>b.onclick=()=>{state.slot=b.dataset.slot;draw()});
    $("#back3").onclick=()=>{state.step=2;draw()};
    $("#next3").onclick=()=>{if(!state.date||!state.slot){$("#bErr").textContent="Please pick a date and an available time slot.";return}
     state.step=4;draw();window.scrollTo({top:0,behavior:"smooth"})}}
   const cb=$("#confirmBook");
   if(cb){$("#back4").onclick=()=>{state.step=3;draw()};
    cb.onclick=()=>{state.name=$("#bName").value.trim();state.phone=$("#bPhone").value.trim();state.email=$("#bEmail").value.trim();
     if(state.name.length<3){$("#bErr").textContent="Please enter your full name.";return}
     if(!/^(\+?880|0)1[3-9]\d{8}$/.test(state.phone.replace(/[\s-]/g,""))){$("#bErr").textContent="Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).";return}
     if(state.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email)){$("#bErr").textContent="That email address does not look right.";return}
     const it=item();const booking={id:uid("GG"),kind:state.packageId?"Package":"Service",item:it.name,itemId:it.id,
      vehicle:`${state.make} ${state.model} ${state.year}`.trim(),plate:state.plate,vehicleType:state.vehicleType,
      date:state.date,slot:state.slot,name:state.name,phone:state.phone,email:state.email,
      pickup:state.pickup,notes:state.notes,estimate:price(),status:"Confirmed",created:new Date().toISOString()};
     const all=store.get("bookings",[]);all.unshift(booking);store.set("bookings",all);
     if(me()){const vs=store.get("vehicles_"+me().email,[]);
      if(!vs.some(v=>v.plate&&v.plate===state.plate&&state.plate)){vs.push({make:state.make,model:state.model,year:state.year,plate:state.plate,type:state.vehicleType});
       store.set("vehicles_"+me().email,vs)}}
     $("#bookApp").innerHTML=`<div class="okbox" style="text-align:center;padding:40px 24px">
      <p style="font-size:3rem;margin:0">✓</p><h2>Booking confirmed</h2>
      <p>Booking ID <b class="amber" style="font-size:1.2rem">${booking.id}</b></p>
      <p>${esc(booking.item)} for your ${esc(booking.vehicle)}<br><b>${fmtDate(booking.date)} at ${booking.slot}</b> · Estimate ${tk(booking.estimate)}</p>
      <p class="mut">We will call ${esc(booking.phone)} to confirm${booking.pickup?" and arrange pickup":""}. Please arrive 10 minutes early — or call <a href="${PHONE_HREF}" style="color:var(--amber);font-weight:800">${PHONE}</a> to change anything.</p>
      <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="dashboard.html">View in My Garage</a>
      <a class="btn ghost" href="services.html">Browse more services</a></div></div>`;
     toast("Booking "+booking.id+" confirmed");window.scrollTo({top:0,behavior:"smooth"})}}}
  draw()}};

PAGES.packages={render(){return pageHead("Packages & membership","Care packages and Gear Club membership","Bundled maintenance that costs less than booking each job alone — and membership that makes diagnostics free all year.")+
 `<section style="padding-top:26px"><div class="wrap"><h2>Maintenance packages</h2>
 <div class="grid g4" style="margin-top:20px">${PACKAGES.map(p=>`<div class="card"><div class="pad"><span class="chip">${p.tag}</span>
 <h3 style="margin-top:10px">${p.name}</h3><p><span class="price">${tk(p.price)}</span> <span class="mut small">· ${durText(p.dur)}</span></p>
 ${p.feats.map(f=>`<div class="checkline"><b>✓</b><span>${f}</span></div>`).join("")}
 <a class="btn sm" href="booking.html?package=${p.id}" style="margin-top:14px;width:100%">Book ${p.name}</a></div></div>`).join("")}</div>
 <h2 style="margin-top:56px">Membership plans</h2><p class="mut" style="max-width:680px">Membership is activated at the workshop or added to your account after checkout — services included in your plan are never charged twice.</p>
 <div class="grid g3" style="margin-top:20px">${MEMBERSHIP.map((m,i)=>`<div class="card" ${i===1?'style="border-color:var(--amber)"':""}><div class="pad">
 ${i===1?'<span class="chip">Best value</span>':""}<h3 style="margin-top:8px">${m.name}</h3>
 <p><span class="price">${tk(m.price)}</span> <span class="mut small">${m.per}</span></p>
 ${m.feats.map(f=>`<div class="checkline"><b>✓</b><span>${f}</span></div>`).join("")}
 <button class="btn sm" data-member="${m.id}" style="margin-top:14px;width:100%">Join ${m.name}</button></div></div>`).join("")}</div>
 <div class="card" style="margin-top:36px"><div class="pad row spread"><div><h3 style="margin:0">Running a fleet or office cars?</h3>
 <p style="margin:4px 0 0">Scheduled maintenance, monthly health reports and one invoice for up to five cars.</p></div>
 <a class="btn" href="contact.html">Talk to us about fleets</a></div></div></div></section>`},
 init(){$$("[data-member]").forEach(b=>b.onclick=()=>{const m=MEMBERSHIP.find(x=>x.id===b.dataset.member);const u=me();
  if(!u){toast("Log in or create an account to join "+m.name);setTimeout(()=>location.href="login.html?next=packages.html",700);return}
  store.set("membership_"+u.email,{plan:m.name,price:m.price,since:todayPlus(0),renews:todayPlus(365)});
  toast("Welcome to "+m.name+" — active in My Garage until "+fmtDate(todayPlus(365)))})}};

PAGES.shop={render(){const cats=["All",...new Set(PRODUCTS.map(p=>p.cat))];
 return pageHead("Parts & accessories shop","Genuine parts, workshop prices","Everything we fit in our own bays. Free fitting on batteries, tyres and wipers; delivery across Dhaka in 24–48 hours.")+
 `<section style="padding-top:26px"><div class="wrap">
 <div class="toolbar"><input id="q" type="search" aria-label="Search products" style="flex:2">
 <select id="sort" aria-label="Sort products"><option value="pop">Sort: Best rated</option><option value="low">Price: Low to high</option>
 <option value="high">Price: High to low</option></select></div>
 <div class="row" id="cats">${cats.map((c,i)=>`<button class="pillbtn ${i===0?"on":""}" data-cat="${c}">${c}</button>`).join("")}</div>
 <p class="mut small" id="count" style="margin-top:16px"></p>
 <div class="grid g4" id="grid"></div></div></section>`},
 init(){let cat="All";
  const draw=()=>{const q=($("#q").value||"").toLowerCase();let list=PRODUCTS.filter(p=>(cat==="All"||p.cat===cat)&&(p.name+" "+p.cat+" "+p.desc).toLowerCase().includes(q));
   const s=$("#sort").value;if(s==="low")list.sort((a,b)=>a.price-b.price);else if(s==="high")list.sort((a,b)=>b.price-a.price);else list.sort((a,b)=>b.rating-a.rating);
   $("#count").textContent=list.length+" product"+(list.length===1?"":"s")+(cat!=="All"?" in "+cat:"");
   $("#grid").innerHTML=list.length?list.map(prodCard).join(""):`<div class="empty" style="grid-column:1/-1"><p>No product matches that search.</p><button class="btn ghost" id="resetSearch">Show all products</button></div>`;
   const r=$("#resetSearch");if(r)r.onclick=()=>{$("#q").value="";cat="All";$$("#cats .pillbtn").forEach(b=>b.classList.toggle("on",b.dataset.cat==="All"));draw()}};
  $("#q").addEventListener("input",draw);$("#sort").addEventListener("change",draw);
  $$("#cats .pillbtn").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;$$("#cats .pillbtn").forEach(x=>x.classList.toggle("on",x===b));draw()});
  draw()}};

PAGES.checkout={render(){return pageHead("Checkout","Review and place your order","Pay by cash on delivery, bKash, Nagad or card at the workshop. Fitting is free on batteries, tyres and wipers.")+
 `<section style="padding-top:26px"><div class="wrap" id="coApp"></div></section>`},
 init(){const u=me();let method="Cash on delivery";
  function draw(){const c=cart();const el=$("#coApp");
   if(!c.length){el.innerHTML=`<div class="empty card"><p style="font-size:2.4rem;margin:0">🛒</p><h3>Your cart is empty</h3>
    <p>Add parts or accessories from the shop, then come back here to check out.</p><a class="btn" href="shop.html">Go to the shop</a></div>`;return}
   const sub=cartTotal(),del=sub>=5000?0:120;
   el.innerHTML=`<div class="grid g2" style="align-items:start"><div class="card"><div class="pad"><h3>Delivery details</h3>
    <div class="grid g2"><div><label for="cName">Full name *</label><input id="cName" value="${u?esc(u.name):""}" autocomplete="name"></div>
    <div><label for="cPhone">Mobile number *</label><input id="cPhone" value="${u?esc(u.phone||""):""}" autocomplete="tel"></div></div>
    <label for="cAddr">Delivery address in Dhaka *</label><textarea id="cAddr" rows="2"></textarea>
    <label for="cArea">Area</label><select id="cArea">${AREAS.map(a=>`<option>${a.name}</option>`).join("")}<option>Other (inside Dhaka)</option></select>
    <h3 style="margin-top:22px">Payment method</h3>
    <div class="row">${["Cash on delivery","bKash","Nagad","Card at workshop"].map(m=>`<button type="button" class="pillbtn ${method===m?"on":""}" data-method="${m}">${m}</button>`).join("")}</div>
    <p class="mut small" id="methodNote"></p><p class="err" id="cErr"></p></div></div>
    <div class="card"><div class="pad"><h3>Order summary</h3>
    ${c.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return `<div class="row spread" style="padding:10px 0;border-bottom:1px solid var(--line)">
     <div class="grow"><b>${p.name}</b><div class="mut small">${tk(p.price)} × ${i.qty}</div></div>
     <span class="qty"><button data-cdec="${p.id}">−</button><b>${i.qty}</b><button data-cinc="${p.id}">+</button></span>
     <b style="min-width:80px;text-align:right">${tk(p.price*i.qty)}</b></div>`}).join("")}
    <table style="margin-top:12px"><tr><td class="mut">Subtotal</td><td style="text-align:right">${tk(sub)}</td></tr>
    <tr><td class="mut">Delivery ${del===0?"(free over ৳5,000)":""}</td><td style="text-align:right">${del===0?"Free":tk(del)}</td></tr>
    <tr><td><b>Total</b></td><td style="text-align:right"><b class="price">${tk(sub+del)}</b></td></tr></table>
    <button class="btn" id="placeOrder" style="width:100%;margin-top:16px">Place order ✓</button>
    <a class="btn ghost" href="shop.html" style="width:100%;margin-top:10px">Continue shopping</a></div></div></div>`;
   const note=()=>{$("#methodNote").textContent=method==="Cash on delivery"?"Pay in cash when your parts arrive."
    :method==="Card at workshop"?"Collect from Tejgaon and pay by card — fitting included where applicable."
    :"We will call to confirm, then send the "+method+" payment number. Never pay a number that calls you first."};
   note();
   $$("[data-method]").forEach(b=>b.onclick=()=>{method=b.dataset.method;$$("[data-method]").forEach(x=>x.classList.toggle("on",x===b));note()});
   $$("[data-cinc]").forEach(b=>b.onclick=()=>{const cc=cart();cc.find(i=>i.id===b.dataset.cinc).qty++;setCart(cc);draw()});
   $$("[data-cdec]").forEach(b=>b.onclick=()=>{let cc=cart();const l=cc.find(i=>i.id===b.dataset.cdec);l.qty--;if(l.qty<1)cc=cc.filter(i=>i.id!==l.id);setCart(cc);draw()});
   $("#placeOrder").onclick=()=>{const name=$("#cName").value.trim(),phone=$("#cPhone").value.trim(),addr=$("#cAddr").value.trim();
    if(name.length<3){$("#cErr").textContent="Please enter your full name.";return}
    if(!/^(\+?880|0)1[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){$("#cErr").textContent="Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).";return}
    if(addr.length<10){$("#cErr").textContent="Please enter a fuller delivery address so our rider can find you.";return}
    const order={id:uid("ORD"),items:c.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return{id:i.id,name:p.name,price:p.price,qty:i.qty}}),
     subtotal:sub,delivery:del,total:sub+del,method,name,phone,address:addr,area:$("#cArea").value,
     status:"Processing",created:new Date().toISOString()};
    const all=store.get("orders",[]);all.unshift(order);store.set("orders",all);setCart([]);
    $("#coApp").innerHTML=`<div class="okbox" style="text-align:center;padding:40px 24px;max-width:720px;margin:0 auto">
     <p style="font-size:3rem;margin:0">✓</p><h2>Order placed</h2>
     <p>Order ID <b class="amber" style="font-size:1.2rem">${order.id}</b> · Total <b>${tk(order.total)}</b> · ${esc(order.method)}</p>
     <p class="mut">We will call ${esc(order.phone)} to confirm before dispatch. Delivery inside Dhaka usually takes 24–48 hours.</p>
     <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="dashboard.html">Track in My Garage</a>
     <a class="btn ghost" href="shop.html">Keep shopping</a></div></div>`;
    toast("Order "+order.id+" placed");window.scrollTo({top:0,behavior:"smooth"})}}
  draw()}};

PAGES.estimator={render(){return pageHead("Workshop tools","Cost estimator & service reminder","Two honest tools: what a job should cost for your vehicle, and when your next service is actually due.")+
 `<section style="padding-top:26px"><div class="wrap grid g2" style="align-items:start">
 <div class="card"><div class="pad"><p class="eyebrow">Tool 1</p><h3>Service cost estimator</h3>
 <label for="eVehicle">Vehicle type</label><select id="eVehicle">${VEHICLES.map(v=>`<option value="${v.id}" ${v.id==="sedan"?"selected":""}>${v.name} — ${v.ex}</option>`).join("")}</select>
 <label for="eService">Service needed</label><select id="eService">${SERVICES.map(s=>`<option value="${s.id}">${s.name}</option>`).join("")}</select>
 <label for="eParts">Parts choice</label><select id="eParts"><option value="1">Genuine / OEM-spec parts (recommended)</option>
 <option value="0.82">Quality aftermarket parts (save ~18%)</option><option value="0.55">Labour only — I supply the parts</option></select>
 <label class="row" style="font-weight:600"><input type="checkbox" id="ePickup" style="width:auto"> Add pickup & drop in Dhaka (+${tk(500)})</label>
 <div class="card" style="background:var(--card2);margin-top:16px"><div class="pad" id="eOut"></div></div>
 <p class="small mut">Estimates use our published starting prices. The binding price is always the written estimate you approve after inspection.</p>
 </div></div>
 <div class="card"><div class="pad"><p class="eyebrow">Tool 2</p><h3>Maintenance reminder calculator</h3>
 <label for="rLastKm">Odometer at last service (km)</label><input id="rLastKm" type="number" min="0" value="45000">
 <label for="rNowKm">Odometer today (km)</label><input id="rNowKm" type="number" min="0" value="51200">
 <label for="rLastDate">Date of last service</label><input id="rLastDate" type="date" value="${todayPlus(-150)}">
 <label for="rOil">Oil used last time</label><select id="rOil"><option value="7500">Full-synthetic (7,500 km / 6 months)</option>
 <option value="4500">Mineral oil (4,500 km / 4 months)</option><option value="10000">Hybrid, mostly city (10,000 km / 6 months)</option></select>
 <div class="card" style="background:var(--card2);margin-top:16px"><div class="pad" id="rOut"></div></div>
 <button class="btn" id="rSave" style="margin-top:14px">Save reminder to My Garage</button>
 <p class="small mut">Dhaka traffic counts as severe service — idling and short trips age oil faster than kilometres alone.</p>
 </div></div></div></section>`},
 init(){const est=()=>{const v=VEHICLES.find(x=>x.id===$("#eVehicle").value);
   const s=SERVICES.find(x=>x.id===$("#eService").value);const pf=Number($("#eParts").value);
   const labour=Math.round(s.price*0.42*v.mult/50)*50;
   const parts=Math.round(s.price*0.58*v.mult*pf/50)*50;
   const pickup=$("#ePickup").checked?500:0;const total=labour+parts+pickup;
   const low=Math.round(total*0.92/50)*50,high=Math.round(total*1.12/50)*50;
   $("#eOut").innerHTML=`<div class="row spread"><span class="mut">Labour</span><b>${tk(labour)}</b></div>
   <div class="row spread"><span class="mut">Parts</span><b>${tk(parts)}</b></div>
   ${pickup?`<div class="row spread"><span class="mut">Pickup & drop</span><b>${tk(pickup)}</b></div>`:""}
   <hr style="border-color:var(--line)"><div class="row spread"><span><b>Estimated total</b><br><span class="mut small">Typical range ${tk(low)} – ${tk(high)} · ${durText(s.dur)}</span></span>
   <b class="price" style="font-size:1.7rem">${tk(total)}</b></div>
   <a class="btn" href="booking.html?service=${s.id}&vehicle=${v.id}" style="width:100%;margin-top:14px">Book ${s.name}</a>`};
  ["eVehicle","eService","eParts","ePickup"].forEach(id=>$("#"+id).addEventListener("change",est));est();
  const rem=()=>{const lastKm=Number($("#rLastKm").value)||0,nowKm=Number($("#rNowKm").value)||0;
   const interval=Number($("#rOil").value);const months=interval===4500?4:6;
   const dueKm=lastKm+interval;const leftKm=dueKm-nowKm;
   const lastDate=new Date(($("#rLastDate").value||todayPlus(0))+"T00:00:00");
   const dueDate=new Date(lastDate);dueDate.setMonth(dueDate.getMonth()+months);
   const leftDays=Math.round((dueDate-new Date())/86400000);
   const overdue=leftKm<=0||leftDays<=0;const soon=!overdue&&(leftKm<=1000||leftDays<=30);
   const status=overdue?`<span class="badge" style="background:rgba(248,113,113,.16);color:var(--bad)">Service overdue</span>`
    :soon?`<span class="badge amberb">Service due soon</span>`:`<span class="badge">On schedule</span>`;
   $("#rOut").innerHTML=`<div class="row spread"><span><b>Next service due</b></span>${status}</div>
   <table style="margin-top:8px"><tr><td class="mut">By kilometres</td><td><b>${dueKm.toLocaleString("en-IN")} km</b> <span class="mut small">(${leftKm>0?leftKm.toLocaleString("en-IN")+" km left":Math.abs(leftKm).toLocaleString("en-IN")+" km over"})</span></td></tr>
   <tr><td class="mut">By date</td><td><b>${dueDate.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</b> <span class="mut small">(${leftDays>0?leftDays+" days left":Math.abs(leftDays)+" days over"})</span></td></tr></table>
   <p class="small mut" style="margin:8px 0 0">Whichever comes first. ${overdue?"Book this week — old oil is quietly wearing your engine.":soon?"Book a slot now and choose your time, instead of squeezing in later.":"You are fine for now — check the dipstick monthly."}</p>
   <a class="btn ${overdue||soon?"":"ghost"}" href="booking.html?service=full-service" style="width:100%;margin-top:12px">Book a full service</a>`;
   return{dueKm,dueDate:dueDate.toISOString().slice(0,10),overdue}};
  ["rLastKm","rNowKm","rLastDate","rOil"].forEach(id=>$("#"+id).addEventListener("input",rem));rem();
  $("#rSave").onclick=()=>{const u=me();if(!u){toast("Log in to save your reminder");setTimeout(()=>location.href="login.html?next=estimator.html",700);return}
   const r=rem();store.set("reminder_"+u.email,{dueKm:r.dueKm,dueDate:r.dueDate,saved:todayPlus(0)});
   toast("Reminder saved — due at "+r.dueKm.toLocaleString("en-IN")+" km or "+fmtDate(r.dueDate))}}};

PAGES.gallery={render(){const cats=["All",...new Set(GALLERY.map(g=>g.cat))];
 return pageHead("Gallery","Inside the workshop","Real jobs, real cars, real Dhaka owners. Tap any photo to see what was done.")+
 `<section style="padding-top:26px"><div class="wrap">
 <div class="row" id="cats">${cats.map((c,i)=>`<button class="pillbtn ${i===0?"on":""}" data-cat="${c}">${c}</button>`).join("")}</div>
 <div class="grid g3" id="grid" style="margin-top:24px"></div></div></section><div id="lightbox"></div>`},
 init(){let cat="All";
  const draw=()=>{const list=GALLERY.filter(g=>cat==="All"||g.cat===cat);
   $("#grid").innerHTML=list.map(g=>`<button class="card" data-gal="${g.id}" style="text-align:left;padding:0;cursor:pointer;color:inherit;font:inherit">
   <img class="thumb" src="images/${g.img}" alt="${esc(g.title)}" style="height:230px"><div class="pad">
   <span class="chip">${g.cat}</span><h3 style="margin-top:8px">${g.title}</h3><p class="small">${g.car} · ${g.area}</p></div></button>`).join("");
   $$("[data-gal]").forEach(b=>b.onclick=()=>{const g=GALLERY.find(x=>x.id===b.dataset.gal);
    $("#lightbox").innerHTML=`<div class="modal" id="lbModal"><div class="box">
    <img class="big" src="images/${g.img}" alt="${esc(g.title)}">
    <div class="row spread" style="margin-top:16px"><div><span class="chip">${g.cat}</span><h3 style="margin:8px 0 2px">${g.title}</h3>
    <p class="small" style="margin:0">${g.car} · Owner from ${g.area}</p></div>
    <button class="iconbtn" id="lbClose">✕</button></div>
    <p>${g.note}</p><div class="row"><a class="btn sm" href="booking.html">Book a similar job</a>
    <a class="btn sm ghost" href="services.html">See services & prices</a></div></div></div>`;
    const close=()=>{$("#lightbox").innerHTML=""};
    $("#lbClose").onclick=close;$("#lbModal").onclick=e=>{if(e.target.id==="lbModal")close()}})};
  $$("#cats .pillbtn").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;$$("#cats .pillbtn").forEach(x=>x.classList.toggle("on",x===b));draw()});
  draw()}};

PAGES.mechanics={render(){return pageHead("Our mechanics","The hands behind the warranty","Named technicians, known specialities. When you book, you can ask for your mechanic by name.")+
 `<section style="padding-top:26px"><div class="wrap"><div class="grid g3">
 ${TEAM.map(t=>`<article class="card"><img class="thumb" src="images/${t.img}" alt="${esc(t.name)}" style="height:250px"><div class="pad">
 <span class="chip">${t.spec}</span><h3 style="margin-top:10px">${t.name}</h3>
 <p class="small" style="margin:0"><b class="amber">${t.role}</b></p>
 <p class="small">${t.bio}</p>
 <div class="row spread"><span class="small">${stars(t.rating)} ${t.rating}</span><span class="mut small">${t.years} years experience</span></div>
 <a class="btn sm ghost" href="booking.html" style="margin-top:14px;width:100%">Book with ${t.name.split(" ").slice(-1)[0]}</a>
 </div></article>`).join("")}</div>
 <div class="card" style="margin-top:36px"><div class="pad row spread"><div><h3 style="margin:0">Want to join the team?</h3>
 <p style="margin:4px 0 0">We hire apprentice mechanics every January and July. Bring your tools and your honesty.</p></div>
 <a class="btn" href="contact.html">Apply via contact page</a></div></div></div></section>`}};

PAGES.blog={render(){return pageHead("Workshop blog","Straight talk from the bays","Maintenance advice we give our own families — written by the technicians who do the work.")+
 `<section style="padding-top:26px"><div class="wrap">
 <div class="toolbar"><input id="q" type="search" aria-label="Search articles" style="flex:2"></div>
 <div class="grid g3" id="grid"></div></div></section>`},
 init(){const draw=()=>{const q=($("#q").value||"").toLowerCase();
   const list=POSTS.filter(p=>(p.title+" "+p.cat+" "+p.excerpt).toLowerCase().includes(q));
   $("#grid").innerHTML=list.length?list.map(p=>`<article class="card"><a href="article.html?id=${p.id}"><img class="thumb" src="images/${p.img}" alt="${esc(p.title)}"></a>
   <div class="pad"><span class="chip">${p.cat}</span><h3 style="margin-top:10px"><a href="article.html?id=${p.id}">${p.title}</a></h3>
   <p class="small">${p.excerpt}</p><div class="mut small">${p.author} · ${fmtDate(p.date)} · ${p.mins} min read</div>
   <a class="btn sm ghost" href="article.html?id=${p.id}" style="margin-top:14px">Read article</a></div></article>`).join("")
   :`<div class="empty" style="grid-column:1/-1"><p>No article matches that search.</p><button class="btn ghost" id="resetSearch">Show all articles</button></div>`;
   const r=$("#resetSearch");if(r)r.onclick=()=>{$("#q").value="";draw()}};
  $("#q").addEventListener("input",draw);draw()}};

PAGES.article={render(){const p=POSTS.find(x=>x.id===qs.get("id"))||POSTS[0];
 const more=POSTS.filter(x=>x.id!==p.id).slice(0,3);
 return pageHead(p.cat,p.title,`${p.author} · ${fmtDate(p.date)} · ${p.mins} minute read`)+
 `<section style="padding-top:30px"><div class="wrap" style="max-width:820px">
 <img src="images/${p.img}" alt="${esc(p.title)}" style="border-radius:16px;width:100%;height:400px;object-fit:cover">
 <p style="font-size:1.12rem;color:var(--ink);margin-top:26px">${p.excerpt}</p>
 ${p.body.map(par=>`<p style="font-size:1.02rem">${par}</p>`).join("")}
 <div class="card" style="margin-top:30px"><div class="pad row spread"><div><h3 style="margin:0">Sounds like your car?</h3>
 <p style="margin:4px 0 0">Book an inspection and get a written estimate before any work begins.</p></div>
 <div class="row"><a class="btn" href="booking.html">Book a service</a><a class="btn ghost" href="estimator.html">Estimate cost</a></div></div></div>
 <h2 style="margin-top:48px">Keep reading</h2><div class="grid g3" style="margin-top:18px">
 ${more.map(m=>`<article class="card"><a href="article.html?id=${m.id}"><img class="thumb" src="images/${m.img}" alt="${esc(m.title)}"></a>
 <div class="pad"><span class="chip">${m.cat}</span><h3 style="margin-top:8px"><a href="article.html?id=${m.id}">${m.title}</a></h3>
 <div class="mut small">${m.mins} min read</div></div></article>`).join("")}</div>
 </div></section>`}};

PAGES.areas={render(){return pageHead("Areas we cover","Pickup & drop across Dhaka","Book online, we collect your car, service it in Tejgaon and return it the same day for most jobs.")+
 `<section style="padding-top:26px"><div class="wrap">
 <img src="images/workshop.jpg" alt="GearHead Garage workshop bay" style="border-radius:16px;width:100%;height:340px;object-fit:cover">
 <div class="grid g4" style="margin-top:26px">${AREAS.map(a=>`<div class="card"><div class="pad">
 <h3 style="margin-top:0">${a.name}</h3><p><span class="badge amberb">${a.time}</span></p><p class="small">${a.note}</p></div></div>`).join("")}</div>
 <div class="card" style="margin-top:30px"><div class="pad row spread"><div><h3 style="margin:0">Outside these areas?</h3>
 <p style="margin:4px 0 0">Call us — for major repairs we arrange towing from Gazipur, Savar and Narayanganj.</p></div>
 <div class="row"><a class="btn" href="booking.html">Book with pickup</a><a class="btn ghost" href="${PHONE_HREF}">☎ ${PHONE}</a></div></div></div>
 </div></section>`}};

PAGES.about={render(){return pageHead("About GearHead Garage","Sixteen years of honest repairs in Tejgaon","Started in 2009 with two bays and a promise: written estimates, measured parts, old parts returned. The bays grew; the promise did not change.")+
 `<section style="padding-top:26px"><div class="wrap">
 <div class="grid g2" style="align-items:center"><img src="images/about.jpg" alt="Mechanics working under a car" style="border-radius:16px;width:100%;height:380px;object-fit:cover">
 <div><h2>Why drivers stay with us</h2>
 <p>Most of our customers arrived after a bad experience somewhere else — a bill that doubled, a part replaced that was never faulty, gas refilled into a leaking AC. We built GearHead to be the opposite of that story.</p>
 <p>Every job is inspected, photographed and quoted in writing. You approve before we start, you see the old parts when we finish, and your warranty and service history live in your My Garage account — not on a lost paper invoice.</p>
 <div class="grid g3" style="margin-top:18px"><div class="kpi"><b>2009</b><span class="mut small">Founded in Tejgaon</span></div>
 <div class="kpi"><b>48,000+</b><span class="mut small">Cars serviced</span></div>
 <div class="kpi"><b>14</b><span class="mut small">Technicians & advisors</span></div></div></div></div>
 <div class="grid g3" style="margin-top:44px">${[["Written estimates","No work without your approval, no bill above the approved figure."],
 ["Measured, not guessed","Micrometers, pressure tests and scan data decide — not opinions."],
 ["Warranty that means something","6–12 months on labour, honoured without argument, stored in your account."]]
 .map(x=>`<div class="card"><div class="pad"><h3 class="amber">${x[0]}</h3><p>${x[1]}</p></div></div>`).join("")}</div>
 <h2 style="margin-top:52px">Meet the team</h2>
 <div class="grid g4" style="margin-top:18px">${TEAM.slice(0,4).map(t=>`<a class="card" href="mechanics.html"><img class="thumb" src="images/${t.img}" alt="${esc(t.name)}"><div class="pad"><h3 style="margin:0">${t.name}</h3><p class="small">${t.role}</p></div></a>`).join("")}</div>
 </div></section>${ctaBand()}`}};

PAGES.contact={render(){return pageHead("Contact","Talk to the workshop","Call for emergencies, message for estimates, or drop by Tejgaon — the kettle is usually on.")+
 `<section style="padding-top:26px"><div class="wrap grid g2" style="align-items:start">
 <div><div class="grid g2">
 <div class="kpi"><b style="font-size:1.15rem">☎ ${PHONE}</b><span class="mut small">Sat–Thu 8:30–21:00 · Fri till 13:00</span><br><a class="btn sm" href="${PHONE_HREF}" style="margin-top:10px">Call now</a></div>
 <div class="kpi"><b style="font-size:1.15rem">24/7 Towing</b><span class="mut small">Breakdown anywhere in Dhaka</span><br><a class="btn sm ghost" href="${PHONE_HREF}" style="margin-top:10px">Call towing</a></div>
 <div class="kpi"><b style="font-size:1.15rem">Tejgaon, Dhaka</b><span class="mut small">House 42, Tejgaon Industrial Area, Dhaka 1208</span><br>
 <a class="btn sm ghost" href="https://www.google.com/maps/search/?api=1&query=Tejgaon+Industrial+Area+Dhaka" target="_blank" rel="noopener" style="margin-top:10px">Get directions ↗</a></div>
 <div class="kpi"><b style="font-size:1.15rem">Email</b><span class="mut small">service@gearheadgarage.com.bd</span><br>
 <a class="btn sm ghost" href="mailto:service@gearheadgarage.com.bd" style="margin-top:10px">Write email</a></div></div>
 <img src="images/workshop.jpg" alt="Inside GearHead Garage" style="border-radius:16px;width:100%;height:280px;object-fit:cover;margin-top:20px"></div>
 <div class="card"><div class="pad"><h3>Send us a message</h3>
 <div class="grid g2"><div><label for="ctName">Your name *</label><input id="ctName" autocomplete="name"></div>
 <div><label for="ctPhone">Mobile number *</label><input id="ctPhone" autocomplete="tel"></div></div>
 <label for="ctTopic">Topic</label><select id="ctTopic"><option>Repair estimate</option><option>Booking change</option>
 <option>Parts enquiry</option><option>Fleet / office cars</option><option>Jobs & apprenticeships</option><option>Something else</option></select>
 <label for="ctMsg">Message *</label><textarea id="ctMsg" rows="5"></textarea>
 <p class="err" id="ctErr"></p><button class="btn" id="ctSend" style="width:100%">Send message</button>
 <p class="small mut">We reply within one working day, usually much faster. For a car that will not start, please call instead.</p>
 </div></div></div></section>`},
 init(){$("#ctSend").onclick=()=>{const name=$("#ctName").value.trim(),phone=$("#ctPhone").value.trim(),msg=$("#ctMsg").value.trim();
  if(name.length<3){$("#ctErr").textContent="Please enter your name.";return}
  if(!/^(\+?880|0)1[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){$("#ctErr").textContent="Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).";return}
  if(msg.length<10){$("#ctErr").textContent="Please write a little more so we can help properly.";return}
  const all=store.get("messages",[]);all.unshift({id:uid("MSG"),name,phone,topic:$("#ctTopic").value,msg,at:new Date().toISOString()});
  store.set("messages",all);
  $("#ctErr").innerHTML="";toast("Message sent — we will call "+phone+" back shortly");
  $("#ctMsg").value="";$("#ctSend").textContent="Message sent ✓";setTimeout(()=>$("#ctSend").textContent="Send message",2600)}}};

PAGES.faq={render(){return pageHead("FAQ","Questions, answered straight","Estimates, warranty, pickup, payment — the things Dhaka drivers ask us most.")+
 `<section style="padding-top:26px"><div class="wrap" style="max-width:840px">
 ${FAQS.map((f,i)=>`<div class="acc"><button data-acc="${i}" aria-expanded="${i===0}"><span>${f.q}</span><span>${i===0?"−":"+"}</span></button>
 <div class="body" id="acc${i}" ${i===0?"":'style="display:none"'}>${f.a}</div></div>`).join("")}
 <div class="card" style="margin-top:28px"><div class="pad row spread"><div><h3 style="margin:0">Still unsure?</h3>
 <p style="margin:4px 0 0">Call us or send a message — a service advisor, not a call centre, will answer.</p></div>
 <div class="row"><a class="btn" href="${PHONE_HREF}">☎ ${PHONE}</a><a class="btn ghost" href="contact.html">Message us</a></div></div></div>
 </div></section>`},
 init(){$$("[data-acc]").forEach(b=>b.onclick=()=>{const body=$("#acc"+b.dataset.acc);
  const open=body.style.display!=="none";body.style.display=open?"none":"";
  b.setAttribute("aria-expanded",String(!open));b.lastElementChild.textContent=open?"+":"−"})}};

/* ---------- auth ---------- */
function authShell(title,sub,inner){return pageHead("My Garage account",title,sub)+
 `<section style="padding-top:26px"><div class="wrap" style="max-width:520px"><div class="card"><div class="pad">${inner}</div></div></div></section>`}
PAGES.login={render(){if(me())return authShell("You are already logged in","",`<p>Welcome back, <b>${esc(me().name)}</b>.</p>
 <a class="btn" href="dashboard.html" style="width:100%">Open My Garage</a>
 <button class="btn ghost" id="logoutBtn" style="width:100%;margin-top:10px">Log out</button>`);
 return authShell("Log in to My Garage","Your bookings, orders, vehicles and warranty history in one place.",
 `<label for="lEmail">Email</label><input id="lEmail" type="email" autocomplete="email">
 <label for="lPw">Password</label><input id="lPw" type="password" autocomplete="current-password">
 <p class="err" id="lErr"></p><button class="btn" id="lBtn" style="width:100%">Log in</button>
 <div class="row spread" style="margin-top:16px"><a href="forgot.html" class="amber" style="font-weight:700">Forgot password?</a>
 <a href="signup.html" class="amber" style="font-weight:700">Create account →</a></div>`)},
 init(){const lo=$("#logoutBtn");if(lo)lo.onclick=()=>{store.set("session",null);toast("Logged out");setTimeout(()=>location.href="index.html",500)};
  const btn=$("#lBtn");if(!btn)return;
  const go=async()=>{const email=$("#lEmail").value.trim().toLowerCase(),pw=$("#lPw").value;
   const u=users().find(x=>x.email===email);
   if(!u){$("#lErr").textContent="No account with that email. Create one in a minute.";return}
   if(await hashPw(pw,u.salt)!==u.hash){$("#lErr").textContent="Wrong password. Try again or reset it below.";return}
   store.set("session",email);toast("Welcome back, "+u.name.split(" ")[0]);
   setTimeout(()=>location.href=qs.get("next")||"dashboard.html",500)};
  btn.onclick=go;$("#lPw").addEventListener("keydown",e=>{if(e.key==="Enter")go()})}};
PAGES.signup={render(){return authShell("Create your account","Free forever. Your password is hashed in your browser and never sent anywhere.",
 `<label for="sName">Full name *</label><input id="sName" autocomplete="name">
 <label for="sPhone">Mobile number *</label><input id="sPhone" autocomplete="tel">
 <label for="sEmail">Email *</label><input id="sEmail" type="email" autocomplete="email">
 <label for="sPw">Password (at least 8 characters) *</label><input id="sPw" type="password" autocomplete="new-password">
 <label for="sPw2">Repeat password *</label><input id="sPw2" type="password" autocomplete="new-password">
 <p class="err" id="sErr"></p><button class="btn" id="sBtn" style="width:100%">Create account</button>
 <p class="small mut" style="text-align:center;margin-top:14px">Already registered? <a href="login.html" class="amber" style="font-weight:700">Log in</a></p>`)},
 init(){$("#sBtn").onclick=async()=>{const name=$("#sName").value.trim(),phone=$("#sPhone").value.trim(),
   email=$("#sEmail").value.trim().toLowerCase(),pw=$("#sPw").value,pw2=$("#sPw2").value;
  const err=m=>{$("#sErr").textContent=m};
  if(name.length<3)return err("Please enter your full name.");
  if(!/^(\+?880|0)1[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")))return err("Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err("That email address does not look right.");
  if(pw.length<8)return err("Password must be at least 8 characters.");
  if(pw!==pw2)return err("The two passwords do not match.");
  if(users().some(u=>u.email===email))return err("An account with that email already exists — log in instead.");
  const salt=Math.random().toString(36).slice(2,12);
  const all=users();all.push({name,phone,email,salt,hash:await hashPw(pw,salt),created:todayPlus(0)});
  store.set("users",all);store.set("session",email);
  toast("Account created — welcome to GearHead, "+name.split(" ")[0]);
  setTimeout(()=>location.href="dashboard.html",600)}}};
PAGES.forgot={render(){return authShell("Reset your password","Enter your account email and mobile number, then choose a new password.",
 `<label for="fEmail">Account email</label><input id="fEmail" type="email" autocomplete="email">
 <label for="fPhone">Mobile number on the account</label><input id="fPhone" autocomplete="tel">
 <label for="fPw">New password (at least 8 characters)</label><input id="fPw" type="password" autocomplete="new-password">
 <p class="err" id="fErr"></p><button class="btn" id="fBtn" style="width:100%">Set new password</button>
 <p class="small mut" style="text-align:center;margin-top:14px">Remembered it? <a href="login.html" class="amber" style="font-weight:700">Back to log in</a></p>`)},
 init(){$("#fBtn").onclick=async()=>{const email=$("#fEmail").value.trim().toLowerCase(),
   phone=$("#fPhone").value.replace(/[\s-]/g,""),pw=$("#fPw").value;
  const all=users();const u=all.find(x=>x.email===email);
  if(!u){$("#fErr").textContent="No account with that email.";return}
  if(u.phone.replace(/[\s-]/g,"")!==phone&&phone.slice(-10)!==u.phone.replace(/[\s-]/g,"").slice(-10)){
   $("#fErr").textContent="That mobile number does not match the account.";return}
  if(pw.length<8){$("#fErr").textContent="Password must be at least 8 characters.";return}
  u.salt=Math.random().toString(36).slice(2,12);u.hash=await hashPw(pw,u.salt);
  store.set("users",all);toast("Password updated — log in with your new password");
  setTimeout(()=>location.href="login.html",700)}}};

PAGES.dashboard={render(){const u=me();
 if(!u)return authShell("Log in to My Garage","Your bookings, orders, vehicles, favourites and service reminders live here.",
  `<a class="btn" href="login.html" style="width:100%">Log in</a>
   <a class="btn ghost" href="signup.html" style="width:100%;margin-top:10px">Create a free account</a>`);
 return pageHead("My Garage","Assalamu alaikum, "+esc(u.name.split(" ")[0]),"Bookings, orders, vehicles and reminders — saved on this device.")+
 `<section style="padding-top:26px"><div class="wrap"><div id="dashApp"></div></div></section>`},
 init(){const u=me();if(!u)return;let tab="overview";
  const bookings=()=>store.get("bookings",[]).filter(b=>b.email===u.email||b.phone.replace(/[\s-]/g,"").slice(-10)===u.phone.replace(/[\s-]/g,"").slice(-10));
  const orders=()=>store.get("orders",[]).filter(o=>o.phone.replace(/[\s-]/g,"").slice(-10)===u.phone.replace(/[\s-]/g,"").slice(-10));
  const vehicles=()=>store.get("vehicles_"+u.email,[]);
  function draw(){const member=store.get("membership_"+u.email,null);
   const reminder=store.get("reminder_"+u.email,null);
   const tabs=[["overview","Overview"],["bookings","My bookings"],["orders","My orders"],["vehicles","My vehicles"],["favs","Favourites"],["profile","Profile"]];
   let body="";
   if(tab==="overview"){body=`<div class="grid g4">
    <div class="kpi"><b>${bookings().length}</b><span class="mut small">Bookings</span></div>
    <div class="kpi"><b>${orders().length}</b><span class="mut small">Orders</span></div>
    <div class="kpi"><b>${vehicles().length}</b><span class="mut small">Vehicles saved</span></div>
    <div class="kpi"><b>${member?member.plan:"—"}</b><span class="mut small">${member?"Membership till "+fmtDate(member.renews):"No membership yet"}</span></div></div>
    ${reminder?`<div class="card" style="margin-top:20px"><div class="pad row spread"><div><h3 style="margin:0">⏰ Service reminder</h3>
     <p style="margin:4px 0 0">Next service due at <b>${reminder.dueKm.toLocaleString("en-IN")} km</b> or by <b>${fmtDate(reminder.dueDate)}</b>.</p></div>
     <a class="btn" href="booking.html?service=full-service">Book service</a></div></div>`
    :`<div class="card" style="margin-top:20px"><div class="pad row spread"><div><h3 style="margin:0">No service reminder yet</h3>
     <p style="margin:4px 0 0">Calculate when your next service is due and save it here.</p></div>
     <a class="btn ghost" href="estimator.html">Open calculator</a></div></div>`}
    <div class="grid g3" style="margin-top:20px">
     <a class="card" href="booking.html"><div class="pad"><h3 class="amber">Book a service →</h3><p>Reserve a bay in two minutes.</p></div></a>
     <a class="card" href="estimator.html"><div class="pad"><h3 class="amber">Estimate a repair →</h3><p>Honest ranges before you commit.</p></div></a>
     <a class="card" href="packages.html"><div class="pad"><h3 class="amber">${member?"Membership active":"Join Gear Club →"}</h3><p>${member?"Free diagnostics and member discounts apply.":"Free diagnostics all year, 10% off parts and labour."}</p></div></a></div>`}
   else if(tab==="bookings"){const list=bookings();
    body=list.length?`<div class="card"><div class="pad" style="overflow-x:auto"><table>
     <tr><th>Booking</th><th>Service</th><th>Vehicle</th><th>When</th><th>Estimate</th><th>Status</th><th></th></tr>
     ${list.map(b=>`<tr><td><b>${b.id}</b></td><td>${esc(b.item)}</td><td>${esc(b.vehicle)}</td>
     <td>${fmtDate(b.date)}<br><span class="mut small">${b.slot}${b.pickup?" · pickup":""}</span></td>
     <td>${tk(b.estimate)}</td><td><span class="badge ${b.status==="Cancelled"?"amberb":""}">${b.status}</span></td>
     <td>${b.status!=="Cancelled"?`<button class="btn sm ghost" data-cancel="${b.id}">Cancel</button>`:""}</td></tr>`).join("")}
     </table></div></div>`
    :`<div class="empty card"><h3>No bookings yet</h3><p>Your first booking will appear here with its estimate and warranty.</p><a class="btn" href="booking.html">Book a service</a></div>`}
   else if(tab==="orders"){const list=orders();
    body=list.length?list.map(o=>`<div class="card" style="margin-bottom:16px"><div class="pad">
     <div class="row spread"><b>${o.id}</b><span class="badge">${o.status}</span></div>
     ${o.items.map(i=>`<div class="row spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${esc(i.name)} × ${i.qty}</span><b>${tk(i.price*i.qty)}</b></div>`).join("")}
     <div class="row spread" style="margin-top:10px"><span class="mut small">${esc(o.method)} · ${esc(o.area)}</span><b class="price">${tk(o.total)}</b></div></div></div>`).join("")
    :`<div class="empty card"><h3>No orders yet</h3><p>Parts and accessories you order will be tracked here.</p><a class="btn" href="shop.html">Visit the shop</a></div>`}
   else if(tab==="vehicles"){const list=vehicles();
    body=`<div class="grid g2" style="align-items:start"><div>
    ${list.length?list.map((v,i)=>`<div class="card" style="margin-bottom:14px"><div class="pad row spread">
     <div><h3 style="margin:0">${esc(v.make)} ${esc(v.model)} ${esc(v.year||"")}</h3>
     <p class="small" style="margin:2px 0 0">${v.plate?esc(v.plate)+" · ":""}${(VEHICLES.find(x=>x.id===v.type)||{}).name||""}</p></div>
     <div class="row"><a class="btn sm" href="booking.html?vehicle=${v.type||"sedan"}">Book service</a>
     <button class="btn sm ghost" data-delveh="${i}">Remove</button></div></div></div>`).join("")
    :`<div class="empty card"><h3>No vehicles saved</h3><p>Add your car once and booking takes seconds next time.</p></div>`}</div>
    <div class="card"><div class="pad"><h3>Add a vehicle</h3>
    <div class="grid g2"><div><label for="vMake">Make *</label><input id="vMake"></div>
    <div><label for="vModel">Model *</label><input id="vModel"></div></div>
    <div class="grid g2"><div><label for="vYear">Year</label><input id="vYear" type="number" min="1990" max="2027"></div>
    <div><label for="vPlate">Plate</label><input id="vPlate"></div></div>
    <label for="vType">Type</label><select id="vType">${VEHICLES.map(v=>`<option value="${v.id}">${v.name}</option>`).join("")}</select>
    <p class="err" id="vErr"></p><button class="btn" id="vAdd" style="width:100%">Save vehicle</button></div></div></div>`}
   else if(tab==="favs"){const f=favs();
    const svcs=SERVICES.filter(s=>f.includes(s.id)),prods=PRODUCTS.filter(p=>f.includes(p.id));
    body=(svcs.length||prods.length)?`${svcs.length?`<h3>Saved services</h3><div class="grid g3" style="margin:14px 0 28px">${svcs.map(svcCard).join("")}</div>`:""}
     ${prods.length?`<h3>Saved products</h3><div class="grid g4" style="margin-top:14px">${prods.map(prodCard).join("")}</div>`:""}`
    :`<div class="empty card"><h3>No favourites yet</h3><p>Tap the heart on any service or product to keep it here.</p>
     <div class="row" style="justify-content:center"><a class="btn" href="services.html">Browse services</a><a class="btn ghost" href="shop.html">Browse shop</a></div></div>`}
   else if(tab==="profile"){body=`<div class="card" style="max-width:560px"><div class="pad"><h3>Profile</h3>
    <label for="pName">Full name</label><input id="pName" value="${esc(u.name)}">
    <label for="pPhone">Mobile number</label><input id="pPhone" value="${esc(u.phone)}">
    <label>Email (cannot be changed)</label><input value="${esc(u.email)}" disabled>
    <p class="mut small">Member since ${fmtDate(u.created)}${member?" · "+member.plan+" till "+fmtDate(member.renews):""}</p>
    <p class="err" id="pErr"></p><div class="row"><button class="btn" id="pSave">Save changes</button>
    <button class="btn ghost" id="pLogout">Log out</button></div></div></div>`}
   $("#dashApp").innerHTML=`<div class="tabs">${tabs.map(t=>`<button class="pillbtn ${tab===t[0]?"on":""}" data-tab="${t[0]}">${t[1]}</button>`).join("")}</div>${body}`;
   $$("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});
   $$("[data-cancel]").forEach(b=>b.onclick=()=>{const all=store.get("bookings",[]);
    const bk=all.find(x=>x.id===b.dataset.cancel);if(bk)bk.status="Cancelled";store.set("bookings",all);
    toast("Booking "+b.dataset.cancel+" cancelled");draw()});
   $$("[data-delveh]").forEach(b=>b.onclick=()=>{const list=vehicles();list.splice(Number(b.dataset.delveh),1);
    store.set("vehicles_"+u.email,list);toast("Vehicle removed");draw()});
   const va=$("#vAdd");if(va)va.onclick=()=>{const make=$("#vMake").value.trim(),model=$("#vModel").value.trim();
    if(!make||!model){$("#vErr").textContent="Please enter make and model.";return}
    const list=vehicles();list.push({make,model,year:$("#vYear").value.trim(),plate:$("#vPlate").value.trim(),type:$("#vType").value});
    store.set("vehicles_"+u.email,list);toast(make+" "+model+" saved to My Garage");draw()};
   const ps=$("#pSave");if(ps)ps.onclick=()=>{const name=$("#pName").value.trim(),phone=$("#pPhone").value.trim();
    if(name.length<3){$("#pErr").textContent="Please enter your full name.";return}
    if(!/^(\+?880|0)1[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){$("#pErr").textContent="Please enter a valid Bangladeshi mobile number.";return}
    const all=users();const rec=all.find(x=>x.email===u.email);rec.name=name;rec.phone=phone;
    store.set("users",all);u.name=name;u.phone=phone;toast("Profile saved")};
   const pl=$("#pLogout");if(pl)pl.onclick=()=>{store.set("session",null);toast("Logged out");setTimeout(()=>location.href="index.html",500)}}
  draw()}};

PAGES["404"]={render(){return `<section style="padding:90px 0"><div class="wrap" style="text-align:center;max-width:640px">
 <p style="font-size:4.5rem;margin:0">⚙</p><h1>404 — Wrong bay</h1>
 <p>This page is not on our lift. The service you want probably is, though.</p>
 <div class="row" style="justify-content:center;margin-top:22px"><a class="btn" href="index.html">Back to home</a>
 <a class="btn ghost" href="services.html">All services</a><a class="btn ghost" href="booking.html">Book a service</a></div>
 </div></section>`}};

/* ---------- boot ---------- */
(function(){const page=document.body.dataset.page||"index";
 const def=PAGES[page]||PAGES["404"];
 document.getElementById("app").innerHTML=header(page)+"<main>"+def.render()+"</main>"+footer()+drawerHTML();
 bindChrome();if(def.init)def.init()})();
