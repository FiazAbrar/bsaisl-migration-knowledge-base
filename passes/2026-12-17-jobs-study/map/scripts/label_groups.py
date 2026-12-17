"""Sort job labels into plain groups. Rules written by hand after reading all labels.
First match wins. 'n' = not sure. Exact overrides come first."""
import re
W="what the work is isn't stated"
def ex(g,sure,why,names): return {n.lower():(g,sure,why) for n in names.split('|')}
X={}
X.update(ex('Label does not say the work','yes',W,"Worker|Labour|General Labour|A Casual Worker|GENERAL WORKER|ANY JOB|General/SemiSkill|General/Unskilled Workers|Common Labour|Labour (Junior)|General Labour (Junior)|Female Labour|Labor Services|Unique occupation worker|Skilled Labour|Semi Skilled Worker|Physical Worker|Auxiliary Worker|Skilled Worker|Helper|Helper assistant|Buruh Kasar|Support Woker|General Assistant|General Attendant|Staff|Personal Worker|ASSISTANT|SEASONAL WORKER|Specialy & Scope Of Worker|HIGHLY SKILLED PROFESSIONAL|Young Professional|Expert|Unskilled Worker|Technical Intern"))
X.update(ex('Label does not say the work','no',"one word that could be several jobs","Private Service|Crew|Maker|Service Assistant|Operator|Auto Labour|Asst. Auto Labour|Waters|Washers|Handyperson|Fixer|Finisher|Checker|Markers|Preparer|Installer|Assembler|Erector|Cutter|Grinder|Carrier|Business|Partner|Sponsor|Investor|Swear|Stuart|D/T|Core Worker|Wheel Checker|Siler Assistant|Cut Lister|Floor Man|Layer Man|Chamber Man|Sample Man|Block Man|Hospitality|Industrial|Finishing Man|Cutting Man|Swash Chef|Caster|Fixing Labour|Tester|H/EU/Chassis|G.R.C.|G.R.P.|TTE F/M|Stagers|Schedular|Jumping work|Technician to his despair|Student|Less Skilled Technician|Army|TT Sorter|Welfare|Ledger|Seat Maker|Equipment Operator|Contract Assistant|Comet Keeper|Screen Maker|Placer(Plasator)|Professional Body Governing|General Details Visitor|NEO Specialist|TRAINEE-INDIRECT RELATIONSHIP BETWEEN LOCAL AND OVERSEAS COMPANY|Playing Technician|Tamer|Lead Hand|Gang Leader|Work Team Leader|Team Leader|Technician|Technician(female)|Technician Helper|Asst. Technician|Technical Assistant|Semi Skilled Technician"))
X.update(ex('Loading and unloading','yes','label says it',"Handler Cargo|Cargo Handler|Porter|Poter|Porter(Female)|Stevedore|Dock worker|Wheelbarrow worker|Ship unloading and rigging worker|Aircraft Loader|Shipping Labour"))
X.update(ex('Loading and unloading','no','port work of an unstated kind',"Port Worker|coastal worker|Coastal worker foreman|AIRPORT GROUND HANDLING|Transport Car Worker"))
X.update(ex('House work (cleaning, cooking, children)','yes','label says it',"House Worker|House Keeper Female|Domestic Worker|Servant|Housemaid|House Boy|Domestic Helper|House Cook|Amah|House waiter|House Manager"))
X.update(ex('House work (cleaning, cooking, children)','no','could be a home, a hotel or an office',"House Keeper|Butler|Butler/Host|Care Taker"))
X.update(ex('Driving','no','could be a driver or a car attendant',"Rider|Driver/Helper"))
X.update(ex('Waiter, coffee and hotel work','yes','label says it',"Housekeeping Attendant|House Keeping Attendent|Hotel Housekeeper|Hotel boy|Room Boy|Room Attendant|Bell Boy|Bellboys|Bellman|Doorman|Barista|Coffee Maker|Coffee or Tea Maker|Juice Maker|Juice Server|Juice Labour|Tea Boy|Bar Man|Bar Tender|BARTENDER|Food Server|Food & Beverage Counter Server|Steward|Guest Relation Officer|Guest Services Agent|ATTENDANT COUNTER CAFETERIA|Counterhand Asistant|Air Host|Air Hostess/Stewards|Flight Attendant|F&b Runner|RESTAURANT HOSTESS|Steward Captain|Camp Bars|NIGHT STEWARD|Lunch Delivery Staff"))
X.update(ex('Waiter, coffee and hotel work','no','restaurant work of an unstated kind',"Resturant Crew|Restaurant Labour|Catering Handler|Catering Hand|Catering / Supplier|Catering Supplier|Mess Attendent|Camp Boss"))
X.update(ex('Kitchen help (not cook)','yes','label says it',"Kitchen Worker|Kitchen Tools Cleaner|Kitchen Steward|Kitchen Assistant|Dish Cleaner|Cook Helper"))
X.update(ex('Cooking and baking','yes','label says it',"Fast Food Prepared|FOOD PREPARE|Sandwich Maker|Sweet Maker|Chapati Maker|Bean Maker|Syrup Maker|Roast Maker|Swarma Maker|Swarma Frier|Frier|Meat Frier|Chicken Fryer|Boulanger|Confectioner|Backer|Baker|Chief the Party|Cooker|Commis I|Pastry Maker|Pastry Chief|Asst. Head Chief|Readymade Meal Processing|Bread Maker|Bakery Operator|Senior Kitchen Technician|1st Commis(Kitchen)|1st Commis(Pastry)"))
X.update(ex('Waiter, coffee and hotel work','yes','label says it',"Commis Waiter/Waitress|Recreation Attendant"))
X.update(ex('Meat, fish and food processing','yes','label says it',"Butcher|Asst. Butcher|Fish Cutter|Chicken cutting|Meat Boning|Meat Processing|Meat and Offal tenant|Poultry Processor|BEEF AND PORK PROCESSOR|SLAUGHTER|Food Processing And Preservation|Fishery Processing|Tofu Making|Processing of Cashew Nuts|PRODUCTION AND PROCESSING OF DAIRY PRODUCTS|Grain Processing Operator|Dairy Operation|Chemical Food Maker|Chemical Food|Confectionary Development Personnel"))
X.update(ex('Car wash and fuel pump','yes','label says it',"Vehicle Clearer|Vehicle Cleaner|Car Cleaner|Vehicle Polishing Worker|Car Washing and Painting|Gas Pump Attendant|Petrol Filling Labor|Fuel Attendant|Fuel Man|Fuel Operator|Auto Lubricator And Washing Labour|Remove oil spots"))
X.update(ex('Car wash and fuel pump','no','could be fuel or piped gas',"Gas Worker"))
X.update(ex('Farming and gardening','yes','label says it',"Planter|Plantation Workder|House Farmer|Production Harvesting and Post Harvesting|Green space worker|Graves Worker|Cemetery Worker|Field Cropping Vegetable Work|Field Crop Workers|Nursery Labour|Nursery Worker|Buruh Pertanian|Vegetoanimal Production Farmer|Seasonal Land Worker|Harvester|FRUITS PLUCKER|Tree Trimmer|Tree Climber|Palm Cutter|Data Palm cleaner|Orchard Solding|Weeding Technician|Pesticide Spray Technician|Pesticide Technician|Planters Technician|Agritechnology Worker|GRAFTING TECHNICIAN|Lotus root cultivation|Bushcutter|Chainsaw Operator|OPERATOR OF FORESTRY|Vineyard Worker|NQV IN AGRICULTURE|Machine Operator-Landscape|Irrigation Technician|Unskilled Worker In Grain Production|Unskilled Worker In Sugas Production|Garden Clean Worker|Muncitor necalificat in silvicultura(unskilled forestry worker)|Seasonal Worker For Picking And Packing Fruit|Soyal Leveling"))
X.update(ex('Animals and poultry','yes','label says it',"Cattle Herder|Shepherd|Cow Boy|Camel men|Horse Stable Man|Horse Rider|Herdsman|Milker|Dairy Farm|Bee Collector|Bee Care Taker|Egg Collector|LIVESTOCK BREEDER|Pig Farm Operator|Agriculture & Livestock Raising|Animal Farm Worker|Hunter"))
X.update(ex('Fishing and ships\' crew','yes','label says it',"Fisherman|Seaman|Sailor|Senior Seaman|Boatman|Crewman|Deckhand|Captain|Tug Master|Assist. Tug Master|DIVER|AQUARIUM FISH FARM WORKER|Marine Engineer"))
X.update(ex('Metal and shipyard work (not welding)','yes','label says it',"Marine Fitter|MARINE TRADES WORKER|MARINE ENGINE FITTER|Hull Fitter|METAL SHIPWRIGHT|Naval Architect"))
X.update(ex('Barber and beauty','yes','label says it',"Barbar|Beautician|Manicurist|Massagist|Spa Employee"))
X.update(ex('Caring for old, sick or young people','yes','label says it',"Caregiver|CARER|Nursing Care|ATTENDANT,NURSING HOME|Baby Sitter|Healthcare Assistant|Childrens Hostess|Baby Tutor Employee"))
X.update(ex('Caring for old, sick or young people','no','could be hospital portering',"Hospital Attendant|Ward Boy|Orderly(Med)|Orderly(CSU)"))
X.update(ex('Phone, electronics and telecom repair','yes','label says it',"Mobile Tech|Mobils Software|Electronic Mechanic|Electronic Technician|Electronics Supervisor|Telephone Mechanic|Electronic Telephone Maintenance|CCTV Technician|Xerox Machine Technician|Telephone Line Man|Interphase|Audio Technician|Office Automation Technicians"))
X.update(ex('Phone, electronics and telecom repair','no','could be repairing anything',"Repairer"))
X.update(ex('AC and refrigeration','yes','label says it',"AC Technicain|A/C and Refrigerator Electrician|FRIGO BOYS|Duct Man|Assistant Ductman"))
X.update(ex('Accounts, office and clerk work','yes','label says it',"Messenger|Office Boy|Office Boy/Girl|Translator|Interpreter|Typist|Secretary|Receptionist|RECEPTIONIST ( F )|Data Entry Operator|Computer Operator|Archives Clerk|Officer|KLERK|Telephone Operator|Personal Assistant|BOOK KEEPER|Document Controller|Librarian|Documentation Assistant|Time Keeper|Hr Assistant|Asst. Human Resource|Reservation Agent"))
X.update(ex('Managers, directors and owners','no','a title; says nothing about the work',"Manager|Director|CEO|Executive|Administrator|Coordinator|Business Executive|Chief Editor|Superintendent|MANAGER VARIETY|Administrative Officer|Administrative Supervisor"))
X.update(ex('Shop and sales work','yes','label says it',"Cashier|Vendor|Grocer|Shopkeeper|Behind Cashier|Seller of food products|Merchandiser|Distributer|Supplier(Building Material)|Transportation Tickets Seller|Wholesaler|Customer Service|MARKETING|Market Metal|TRANSACTIONS BROKER"))
X.update(ex('Shop and sales work','no','a broad word; could be almost any trade role',"Representitive|Representative|Agent|Purchaser|Purchage Assistant|Service Agent|Service Agent/ General|Import Agent"))
X.update(ex('Barber and beauty','yes','label says it',"Pedicurist (Hairdressing and other beauty treatment)"))
X.update(ex('Painting','no','spraying could be paint or blasting',"Blaster Painter|Sandblaster"))
X.update(ex('Building labour','yes','building site, no trade named',"Construction Worker|A Builder|Construction Labour|Building / Construction Helper|Building Labour|Buruh binaan|Pekerja Binaan|General Builder|BUILDING WORKER|HOUSE BUILDER|Building Trades Worker|Civil Helpers/Labors|Construction Assistant|CONSTRUCTION ASSISTAN WORKER|AUXILIARY COINSTRUCTION WORkER|Unqualified Construction Worker / Muncitor necalificat în construcții|Process maintenance & Construction Worker|Construction Technician|Construction Installer|Architect Labour|Architectural Labour|Architecture Labour|DEMOLITION WORKER"))
X.update(ex('Concrete, road, digging and drilling work','yes','label says it',"Concrete Worker|Concreter|Reclamation Worker|Digger|Paviour|Drilling Worker|Mining and Quarrying|Piling Hand|Tukang Piling|Oil and Gas Well Linking Worker|Core Technician|SHEET PILE TECHNICIAN"))
X.update(ex('Masonry, tiling and plastering','yes','label says it',"Block Layer|BRICKLAYER|Brick Worker|Construction Bricklayer|CEMENTER|Stone cutter|Stone Man|Art Tile|Chiseler|Gypsum Board Worker|Gymsum Carving|Tukang Simen|Swing operator"))
del X['swing operator']
X.update(ex('Steel fixing and scaffolding','yes','label says it',"Reinforcing|BARBENDER|BAR BENDERS|Rebar|ReBar Worker|Rod Binder|Reinforce Fitter|Rigger|Banks Man Rigger|Rigger Team Leader|Rigger Grade-A|Steeple Jack|Scassolder|REINFORCING IRON WORKER|Steel Bender"))
X.update(ex('Carpentry and furniture','yes','label says it',"Joiner|Sofa Maker|Door Maker|Door Fixer|Upholsterer|Furniture Upholsterer|Frameworker|Formwork|Shutterer|Formworks installer(Skilled)|Formworks installer(unskilled)|Wood Designer|Decoration Furniture|CABINET MAKER,INSTALLER|Carpet Fitter|Vaneer Stiching Cutting Machine Operator|Veneer Wood|Sawmill|SAWMILL OPERATOR|SAWMILL LOADER OPERATOR|Beam Panel Saw Operator|PARQUETRY WORKER|Wood Painter"))
X.update(ex('Other building finishing (roofs, glass, insulation, decoration)','yes','label says it',"Insulator|Glass Labour|Decoration Labor|Decoration Labour|Tile Roofing|ROOFER|Tukang Ceiling|DECORATION TECH|Lift & Escalator Installer"))
X.update(ex('Metal and shipyard work (not welding)','yes','label says it',"Black Smith|Smith / Black Smith|Iron man|Tinsmith|Tinker|Locksmith|Gold Smith|Goldsmith|Jewlery Maker|Fabricator|Galvanizer|Plater|Riveter|Turner|Lathe|Moulder|Machinist|Metal Melters Reheater|Panel Beater"))
X.update(ex('Vehicle repair','yes','label says it',"Panel Beater|Tyre Man|Tire|TIRE TECHNICIAN|Vulcanizer|Denter|Denting Technician|Auto Denter|Oil Changer|Auto Painter|Car Painter|Vehicle Spray Painter|Car Maintenance|Car Wheel Repair|Car Up Holesterer|Car Decoration Labor|Engine Mechanics|Diesel Mechanic|Petrol Engine Mechanic"))
X.update(ex('Vehicle repair','no','label may mean machines, not vehicles',"Mechanics|Mechanic Assistant|Heavy Eqiupment Mechanic|Workshop Worker|Workshop Labour|Workshop Labor|Oiler and Greaser"))
X.update(ex('Machine upkeep and technical work','no','technical, trade not clear',"Fitter|Fitter Grade-A|Fitter Grade-B|Generator Labour|Handyperson"))
X.update(ex('Guarding','yes','label says it',"Guard|Security|Watchman|Life Guard|Female Lifegaurd|Sea Guard|Shooter"))
X.update(ex('Laundry and ironing','yes','label says it',"Laundry Man|Washer|Washing Worker|Dry Cleaner|Dry Clean Worker|Laundress/Washing|Presser General|Steam Presser|Hand Pressers|Linen Supply|Rinen Supply Finishing|Laundry Attendant|Press Labour|Pressing"))
X.update(ex('Cleaning','yes','label says it',"Cleaner|Janitor|Janitress|CONSERVANCY WORKER|Garbage Collector|Sanitation Worker|Khadem/Cleaner|Pest Control|Insect Specialist|Swimming"))
X.update(ex('Sewing and garment factories','yes','label says it',"Sewer|Scarf Folder|Seamstress|Cutting Master|Closing pockest|Buttonhole Maker|sewing|FABRIC CUTTER|Sample Maker Polyvalent|Trimming and mending|Pattern Maker"))
X.update(ex('Sewing and garment factories','no','mostly Jordan garment factories, but the label says only "machine"',"Machine Operator(Female)"))
X.update(ex('Factory work','yes','label says it',"Manufacturing|Laminator|Printer|Bookbinding|Offset Printing|Shoe Maker|Presser|Labeling Worker|Glass & aluminium specialist|Pressing zone chef in charge|Plastic Molding|Winders Operator (Male)|Spinning,Dyeing"))
X.update(ex('Factory work','no','a machine, kind not stated',"Machine Operator|Coiling machine operator|Process Operator(Amonia)|Machine Labour|Operation Technician|Process Technician"))
X.update(ex('Other','yes','label says it',"Trainer|Instructor|Journalist|Reporter|Actor|Artist|Photographer|Television Photographer|Imam|Imam/Muazzem|Islamic Preacher|CHOREOGRAPHER|Recretion Tutor|Sports Organizer|TENNIS COASH & TENNIS INSTRUCTOR|Guide|Tourist Guide"))
X.update(ex('Doctors, nurses and health staff','yes','label says it',"Physician|Pharmacist|Internist|Dentist|Surgeon|Mid Wife|Psychologist|Dispensers|Orthopedics|Physiologist|Biologist|Psychiartrist|Radiologist|Pediatrician|Cardiologist|Ophthalmologist|Microbiologist|Gynecologist|ENDOCRINOLOGIST|Anesthesiologist|Practitioners F|Practitioners M|Ultrasound(male)|CLINICAL ASSISTANT|Physiotherapist|Massage/Beauty Therapist"))
X.update(ex('Cleaning','yes','label says it',"Collector Scrap|Scrap Metal Handler|SORTER OF RECYLED RAW MATERIALS"))
X.update(ex('Warehouse, packing and shelves','yes','label says it',"Warehouse Worker|Packer|Product sorter|Product Sorting Worker|Bakery product stacker|Store Keeper|Assistant Store Keeper|Stone Keeper|Stocklist|Storekeeper Sorter|MANUAL PACKER|STACKER PACKER|Yarn Distributor|Material Sorter|Sorter Operator|Store and yarn manager"))
X.update(ex('Warehouse, packing and shelves','no','product line work, stacking or making unclear',"Fiber Assembling and Bundling Worker|Collector|Flexible Package Scaleman|Material Assistant|Material Controller"))
X.update(ex('Delivery by motorbike or on foot','yes','label says it',"COURIER|CURIER|COURIR SERVICES|Distributor"))
X.update(ex('Engineers, designers and computer professionals','yes','label says it',"Drafts Man|Draughtman|Surveyor|Quantity Surveyor|Architect|Estimator|Planner|Analyst|Researcher|Scientist|Chemist|Lead Chemist|Statistics Specialist|Autocat|Graphics|Graphics And Animation|3D MODELLER|Lawyer|LEGAL COUNSEL|Banker|Accountant|Auditor|Pilot|Management Information System|Agronomist"))
X.update(ex('Accounts, office and clerk work','yes','label says it',"Accountant|Auditor|Lawyer|LEGAL COUNSEL|Banker|Financial Analyzer|Financial Controller|Chartered Accountant|Chartered Accountants|Account Manager|Billing and Credit Control|Ledger"))
X.update(ex('Engineers, designers and computer professionals','no','a title; says little about the work',"Consultant"))
X.update(ex('Electrical work','yes','label says it',"Lineman|T/T Lineman|T/T Erector|RIGGER/ CABLE SPLICER|Electracal Power Labor|BMS Technician|BMS Operator|Transmission Specialist|Gen. Transf. Supervisor"))
X.update(ex('Electrical work','no','power station or overhead lines, not house wiring',"Power Station Technician|Power Lines Operator|POWER PLANT OPERATION"))
X.update(ex('Welding','yes','label says it',"6G SMAW|3G/4G SMAW|Tukang Kimpal"))
X.update(ex('Plumbing and pipes','yes','label says it',"Gas Pipeline Erection Labour|Water tank cleaning worker"))
X.update(ex('Cleaning','yes','label says it',"Water tank cleaning worker|Tile Cleaning worker"))
X.update(ex('Supervisors and foremen','yes','label says it',"Labour Controller|Charge Hand Civil|Charge Hand Mechanical|Form Charge Hand|Pengawas|Civil F/M|Finising Forman|Forman(Civil)|Sewing line chef in charge|Production in charge|Floor In Charge"))
M='Metal and shipyard work (not welding)'; U='Machine upkeep and technical work'; H='Crane, digger and forklift operating'
X.update(ex(H,'yes','label says it',"Fork Lift Driver|Wheel Loader Driver|PILE DRIVER OPERATOR|Road Eqipment Driver|Road Equipment Driver|Loader Driver|Electric Stacker operator"))
X.update(ex(H,'no','roller, or a rubbish truck that presses waste',"Compactor/Roller Driver"))
X.update(ex('Driving','no','building work and driving together',"Construction Worker- Cum-Driver"))
X.update(ex('Supervisors and foremen','no','checking work; trade not stated',"Quality Controller|Quality Checker|Safety Controller|Safety Assistant|Vehicle Traffic Controller|RESIDENT TECHNICAL OFFICER|WORKPLACE SAFETY HEALTH OFFICER|Environmental Health And Safety officer|Occupational Safety Technician|Quality Control Technician"))
X.update(ex('Sewing and garment factories','yes','label says it',"Garments Packer (Male)|Garments Packer (Female)|Yarn Controller"))
X.update(ex('Sewing and garment factories','no','household tailor, or a sewing job in a shop',"House Tailor"))
X.update(ex(M,'yes','label says it',"Metal Polishing & Equipment Operator|Electroplating Labour|Technical Haddad doors and windows|Technical Haddad Armed"))
X.update(ex(M,'no','could mean metal or ironing clothes',"Iron man"))
X.update(ex(U,'no','technical, trade not clear',"Equipment Technician|Industry Equipment Technician|Process equipment adjuster|Commissioning Personnel|Diesel Engine Operator|Eqiupment Mechanic Grade-A|Eqiupment Mechanic Grade-B|Instrument Fitter|Water Treatment Operator|H/E Engine|Senior I and C Tech|Senior Tech. Protection|RO Plant Technician"))
X.update(ex('Factory work','yes','label says it',"MANUFACTURING INDUSTRY (ELECTRONIC ASSEMBLY WORK)|Seeds Grinding Man"))
X.update(ex('Electrical work','no','electrical mixed with other work',"M E Worker(Skilled)|M E Worker (Unskilled)|Boiler and elctrician|Electro Mechanical Technician|Skilled Mechanical/Electrical Workers|Semi Skilled Mechanical/Electrical Workers|Highly skilled MEchanical/Electrical Workers"))
X.update(ex('Shop and sales work','no','a broad title',"Marketing Executive"))
X.update(ex('Guarding','no','could be a guard or a hunter',"Shooter"))
X.update(ex('Waiter, coffee and hotel work','no','could be cabin crew or a steward',"Air Host|Air Hostess/Stewards|Flight Attendant"))
X.update(ex('Warehouse, packing and shelves','yes','label says it',"LOGISTIC CONTROLLER"))
X.update(ex('Other building finishing (roofs, glass, insulation, decoration)','no','laying or making carpet',"Carpet Labour"))
X.update(ex(M,'yes','Malay for iron worker',"Tukang Besi"))
X.update(ex('Factory work','no','soldering circuits, in a factory or a repair shop',"Industrial Electric Circuit Diagram Soldering"))
X.update(ex('Cleaning','yes','Saudi test list puts garden cleaners with cleaners',"Garden Clean Worker"))
X.update(ex('Cleaning','no','grave digging or cemetery upkeep',"Graves Worker|Cemetery Worker"))
X.update(ex(U,'no','workshop could be for cars, metal or machines',"Workshop Worker|Workshop Labour|Workshop Labor"))
R=[ # (regex, group, sure, why)
(r'weld|smaw','Welding','yes','label says it'),
(r'driver|chauffeur|pemandu|truck transport','Driving','yes','label says it'),
(r'delivery|motorcycle|ryder','Delivery by motorbike or on foot','yes','label says it'),
(r'crane|excavat|bul+dozer|forklift|fork lift|grader|shovel|bobcat|jcb|\broller|heavy (machinery|vehicle op|operation)|earth moving|dump operator|batch plant|construction machinery|gantry|digging operator|deep-boring|asfalt|asphalt|road|drill|concret|conc worker|pil(e|ing)|paving|stacker operator','','yes',''),
(r'electric(al)? and electronic|engineer|enginner|architect|programmer|software|computer|web |system|database|network adm|it prof|it cons|information tech|cyber|ict bus|designer|consult|chemist\b|drafts|analy[sz]t|surveyor|\bqa\b|quality cont.*eng|technision|auto cad|\bdcs\b|planning|atomic|reverse|design of|control specialist|\bcpe\b|\bccr\b','Engineers, designers and computer professionals','yes','label says it'),
(r'supervisor|foreman|foremen|charge ?hand|incharge|in charge|leader|inspector|superint','Supervisors and foremen','yes','label says it'),
(r'financ|account','Accounts, office and clerk work','yes','label says it'),
(r'manager|director|executive(?! (pastry )?chef)|administrat|coordinator|ceo\b|manger','Managers, directors and owners','no','a title; says nothing about the work'),
(r'\bnurses?\b|doctor|physio|specialist.*(medic|health)|(surgery|medicine|health|internal|neonatal|dental|\bent\b|orthop|obstet|blood|infect|tumors|kidney|glands|biochem|nutrition|dialysis|anesth|respirat|medical|rehab|speech).*|practitioner|operation theatre|lab\.|laborator|x-ray|\bot\b','Doctors, nurses and health staff','yes','label says it'),
(r'care ?assistant|caregiv|nursing|care assist','Caring for old, sick or young people','yes','label says it'),
(r'teacher','Other','yes','label says it'),
(r'barber|hair|beauty|massage','Barber and beauty','yes','label says it'),
(r'loader|loading','Loading and unloading','yes','label says it'),
(r'auto electric|automotive|auto mech|automobile|trunk mech|oiler|lubric|diesel','Vehicle repair','yes','label says it'),
(r'ship|hull|marine','Metal and shipyard work (not welding)','yes','label says it'),
(r'\bduct|a/?c tech|air.?cond|refrig|hvac|thermal|chiller','AC and refrigeration','yes','label says it'),
(r'elect|wiring|substation|cable','Electrical work','yes','label says it'),
(r'pipe|plumb|pluming|piping|drainage','Plumbing and pipes','yes','label says it'),
(r'telecom|telephone|mobile|communicat|network|viber','Phone, electronics and telecom repair','no','telecom lines or equipment, not shop repair'),
(r'sew|tailor|garment|germent|embroid|textile|swing|linking|needle|niddle|nidle|stitch|knit|weav|loom|spinning|dyeing|overlock|flatlock|kansai|jacquard|button|huttonhole|pockets|collar|shoulder|feed of the arm|simple linear|interlock|yarn|iron pressing|final pressing|fashion|interphase|texturising|thread','Sewing and garment factories','yes','label says it'),
(r'mason|tile|plaster|brick|ceramic|marb|marable|murbel|stone|block','Masonry, tiling and plastering','yes','label says it'),
(r'scaffold|steel|rebar|reinforc|bar ?bend|rigger','Steel fixing and scaffolding','yes','label says it'),
(r'carpent|wood|furniture|joinery|cabinet|formwork|shutter|veneer','Carpentry and furniture','yes','label says it'),
(r'paint|varnish|coating','Painting','yes','label says it'),
(r'insulat|waterproof|glass|window|facade|cladding|ceiling|gypsum|interior|decor|door|floor|aluminium ft','Other building finishing (roofs, glass, insulation, decoration)','yes','label says it'),
(r'metal|alumin|blacksmith|iron|lathe|cnc|foundry|cast|copper|sheet|fabricat|structur|stractural|grind|mould|mold|polish|fiberglass|smith','Metal and shipyard work (not welding)','yes','label says it'),
(r'cook|chef|commis|pastry','Cooking and baking','yes','label says it'),
(r'waiter|waitress','Waiter, coffee and hotel work','yes','label says it'),
(r'laundry|dry clean|wash','Laundry and ironing','yes','label says it'),
(r'cleaner|clean|janitor|garbage','Cleaning','yes','label says it'),
(r'poultry|cattle|livestock|animal|dairy','Animals and poultry','yes','label says it'),
(r'farm|agricul|garden|landsc|landc|plantation|crop|green ?space|horticult|mushroom|tree|grass|orchard|vegetable|picking','Farming and gardening','yes','label says it'),
(r'guard|security|secuirty','Guarding','yes','label says it'),
(r'pack|shelf|shelv|warehouse|stock|store|logistic','Warehouse, packing and shelves','yes','label says it'),
(r'sales|seller|\bshop|merchandis|marketing|marketing repres|business|supply','Shop and sales work','yes','label says it'),
(r'clerk|office|admin|receptionist|assistant executive|dispatcher|freight|public relation|program','Accounts, office and clerk work','yes','label says it'),
(r'factory|production|manufactur|plastic|paper|print|process|assembl|industr|oven|boiler|machine|operator|rubber|leather|shoe|cutter|petro|mixing|mixer|injection|water treat|mill','Factory work','yes','label says it'),
(r'technic|mechan|maintenance|fitter|lift|elevator|repair|generator|pump|instrument|equipment|commission|staging','Machine upkeep and technical work','no','technical, trade not clear'),
(r'construct|building|civil|architec','Building labour','yes','building site, no trade named'),
]
def heavy(l):
  if re.search(r'crane|excavat(or|ing machine)|bul+dozer|fork ?lift|grader|shovel|bobcat|jcb|\broller|heavy (machinery|vehicle op|operation)|earth moving|dump operator|batch plant|construction machinery|gantry|digging operator|stacker operator|pile driver|deep-boring|wheel loader',l): return 'Crane, digger and forklift operating'
  return 'Concrete, road, digging and drilling work'
def group(label):
  l=re.sub(r'\s+',' ',label.strip().lower())
  if l in X: return X[l]
  for rx,g,s,w in R:
    if re.search(rx,l):
      if not g: 
        g=heavy(l); s,w='yes','label says it'
        if re.search('supervisor|foreman|engineer|technician split',l): continue
      return g,s,w
  return 'Other','no','did not fit a group'
