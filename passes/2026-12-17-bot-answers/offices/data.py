# Read by eye from BMET's two PDFs (Bangla text layer is garbled); phones are checked against the text layer in build.py.
# district | division | address | phones to print
DEMO = """
1|Dhaka|Dhaka|Probashi Kallyan Bhaban, 71-72 Eskaton Garden, Ramna|02-55138684, 01817-675801
2|Faridpur|Dhaka|23/23 Rathkhola (beside the old bus stand)|0631-62620, 01748-949529
3|Gopalganj|Dhaka|Combined Government Office Building, level 8|02-479961638, 01748-949529
4|Kishoreganj|Dhaka|Gaital (beside the Circuit House)|02-997761712, 01715-412465
5|Manikganj|Dhaka|49 Beutha Main Road|02-7710230, 01678-024180
6|Munshiganj|Dhaka|Bogdadia Plaza, holding 681 (old 345), Bagmamudali Para, Sadar Road|02-7620185, 01727-331874
7|Narsingdi|Dhaka|Collectorate Karmachari Kallyan Samity Bhaban|02-224452362, 01912-676727
8|Tangail|Dhaka|Ashekpur, Dhaka Road|0921-63395, 01716-160580
9|Gazipur|Dhaka|Mohsin Mina Bhaban, D-174/2, Jor Pukur Road, Maddhyapara, Joydebpur|0751-64015, 01914-818180
10|Narayanganj|Dhaka|on the TTC campus, Narayanganj Sadar|01727-331874
11|Rajbari|Dhaka|at the TTC, Rajbari|01715-867938
12|Madaripur|Dhaka|at the TTC, Madaripur|01718-737111
13|Shariatpur|Dhaka|at the TTC, Shariatpur|01716-522911, 01616-522911
14|Mymensingh|Mymensingh|Maitri Tower (2nd storey), 28 Madan Babu Road, Golpukur Par|02-996662996, 01938-988097
15|Jamalpur|Mymensingh|Vocational Mor, Bajrapur|01788-686631
16|Netrokona|Mymensingh|Bhai Bhai Mansion, Hosenpur, Dhaka bus stand|01715-412465
17|Sherpur|Mymensingh|on the Sherpur Sadar TTC campus, Kanashakhola|01938-988097, 01746-763582
18|Chattogram|Chattogram|CGO Building no. 2, Agrabad|031-720881, 01913-631797
19|Khagrachhari|Chattogram|Halima Manzil, Shantinagar Road, Khagrachhari municipality|0371-61959, 01936-993651
20|Rangamati|Chattogram|Bijoy Sarani, Kalindipur|02-333304583, 01822-069402
21|Bandarban|Chattogram|Timber Trade Bhaban, Gorosthan Masjid Road|0361-62387, 01822-069402
22|Cox's Bazar|Chattogram|in front of the Deputy Commissioner's office|0341-52208, 01936-993651
23|Cumilla|Chattogram|Chandla House, 25 Bagichagaon|081-65487, 01404-413111
24|Brahmanbaria|Chattogram|at the TTC, Brahmanbaria|01619-324262
25|Chandpur|Chattogram|Sadar Upazila Muktijoddha Complex Bhaban, Baburhat|02-337742888, 01716-372417
26|Noakhali|Chattogram|Saleha Tower (Agrani Bank building, 3rd and 4th storeys), holding 306, Datter Hat Road, Noakhali Sadar|0321-61312, 01742-820988
27|Lakshmipur|Chattogram|at the TTC, Lakshmipur|01742-820988
28|Feni|Chattogram|House 377 (ground floor), Shaheed Sangbadik Selina Parvin Road|02-334474146, 01867-631048
29|Rajshahi|Rajshahi|RD Bhaban (2nd storey), TTC campus, Sapura|02-588801495, 01404-413120
30|Bogura|Rajshahi|beside the Convention Centre, Malatinagar|02-589904650, 01745-851542
31|Pabna|Rajshahi|Kafil Uddin Para, Chartala Mor|02-588805131, 01716-186362
32|Sirajganj|Rajshahi|holding 90/1, Kazipur road crossing, Sayadhangara|02-588830287, 01749-229076
33|Chapainawabganj|Rajshahi|249 Shahibag (Circuit House Mor)|0781-53091, 01727-318353
34|Joypurhat|Rajshahi|Saudagar House, Jamalganj Road|0571-62131, 01718-995510
35|Naogaon|Rajshahi|at the TTC, Naogaon|01731-331136
36|Natore|Rajshahi|at the TTC, Natore|01710-866489
37|Khulna|Khulna|Fatema Villa, 105/19Ka Majid Sarani, Thana Road, Sonadanga|02-477726594, 01782-173902
38|Jashore|Khulna|Plot 64, Sector 2, holding 5, New Market, Dhaka Road|0421-66916, 01911-931431
39|Jhenaidah|Khulna|982 Circuit House Road, Chaklapara|02-477747152, 01740-849525
40|Chuadanga|Khulna|House 5, Road 5, Sadar Hospital Road|02-477788215, 01688-752228
41|Kushtia|Khulna|Matrichhaya, 7/9 PTI Road|071-73386, 01740-849525
42|Satkhira|Khulna|Shaheed Nazmul Sarani, Master Para Mor, Katia|02479-950182, 01782-173902
43|Bagerhat|Khulna|at the Institute of Marine Technology, Bagerhat|01672-704533
44|Meherpur|Khulna|at the TTC, Meherpur|01737-513425
45|Narail|Khulna|SA Bhaban (3rd storey), Rupganj Bazar, Jashore Road|01716-379817
46|Magura|Khulna|at the TTC, Magura|01924-659342
47|Barishal|Barishal|Muslim Para, Choumatha, opposite Government Syed Hatem Ali College|0431-63643, 01715-851533
48|Barguna|Barishal|Rashid Bhaban, College Branch Road|0448-62256, 01939-658808
49|Bhola|Barishal|Talukdar Sarak, Kalinath Bazar, 4th storey|01715-851533
50|Patuakhali|Barishal|19/1 Kalikapur, Chhoto Chourasta, above Khandakar Motors (2nd storey)|01939-658808
51|Jhalokathi|Barishal|at the TTC, Jhalokathi|01972-223364
52|Pirojpur|Barishal|at the TTC, Pirojpur|01672-704533
53|Rangpur|Rangpur|House 16, Road 1, Madrasa Road, Kotwali|02-589962452, 01712-298389
54|Gaibandha|Rangpur|DB Road, Sadullapur road crossing|0541-51842, 01712-298389
55|Panchagarh|Rangpur|Collector Road, Panchagarh Sadar|02-589942077, 01755-429814
56|Dinajpur|Rangpur|holding 122 (2nd storey), Mission Road, beside the Shishu Academy and public library|0531-65059, 01755-429814
57|Nilphamari|Rangpur|at the TTC, Nilphamari|01713-711084
58|Lalmonirhat|Rangpur|at the TTC, Lalmonirhat|01724-672117
59|Thakurgaon|Rangpur|at the TTC, Thakurgaon|01713-711084
60|Kurigram|Rangpur|at the TTC, Kurigram|01724-672117
61|Sylhet|Sylhet|House 1, Road 41, Block C, Uposhohor|0821-717534, 01677-555393
62|Moulvibazar|Sylhet|968 Shamshernagar Road, Saiyarpur|02-41110306, 01915-080936
63|Habiganj|Sylhet|on the TTC campus, Habiganj|01714-875658, 01915-080936
64|Sunamganj|Sylhet|at the TTC, Sunamganj|01677-555393
"""
# no | name | district | address | phones | name(s) in the trades table
TTC = """
1|BIMT (Bangladesh Institute of Marine Technology)|Narayanganj|Bandar|01404-413144, 01892-555266|BIMT, NARAYANGANJ
2|IMT Faridpur|Faridpur|Beribadh, Chunaghata, Faridpur Sadar|01781-173431|IMT Faridpur
3|IMT Bagerhat|Bagerhat|Chitali, Baitpur, Bagerhat Sadar|01717-745702|IMT, Bagerhat
4|IMT Sirajganj|Sirajganj|Mulibari, Saydabad|01716-038018|IMTS / IMT, Sirajganj
5|IMT Munshiganj|Munshiganj|Borlia, Tongibari|01816-342594|IMT, Munshiganj
6|IMT Chandpur|Chandpur|Gachhtala, beside the Dakatia river bridge|01775-948662|IMT, Chandpur
7|Bangladesh-German TTC|Dhaka|Mirpur-2|01404-413148, 01715-029096|BGTTC
8|Bangladesh-Korea TTC|Dhaka|Darus Salam, Mirpur|02-48031107, 01711-731248|BKTTC, DHAKA
9|Bangladesh-Korea TTC|Chattogram|Nasirabad|01814-102512|BKTTC Ctg
10|TTC Rajshahi|Rajshahi|Sapura|01715-150336|TTC Rajshahi
11|TTC Faridpur|Faridpur|Sree Angan|01716-280022, 01733-527941|TTC Faridpur
12|TTC Cumilla|Cumilla|Kotbari|02-334436718, 01711-947860|TTC CUMILLA
13|TTC Rangamati|Rangamati|College Gate|01711-780114|TTC Rangamati
14|TTC Khulna|Khulna|Teligati|041-2870047, 01716-966627|TTC, Khulna
15|TTC Mymensingh|Mymensingh|Maskanda|01710-834885, 01689-016992|TTC Mymensignh
16|TTC Bogura|Bogura|Nishindara, Santahar Road|02-588813391|TTC Bogura
17|TTC Barishal|Barishal|C&B Road|0431-65072, 01712-754483|TTC Barishal
18|Mohila (women's) TTC|Dhaka|Darus Salam, Mirpur|01710-490997|Mohila TTC Dhaka
19|TTC Jashore|Jashore|beside the Khulna bus stand|01404-708998|JashoreTTC
20|TTC Patuakhali|Patuakhali|Patuakhali Sadar|02-478835676|TTC, Patuakhali
21|TTC Kushtia|Kushtia|Chourhas, BSCIC Road|071-62512, 01404-413179, 01712-052139|TTC, Kushtia
22|TTC Pabna|Pabna|Lakshminathpur, Rajapur|01721-801903|Pabna TTC
23|TTC Tangail|Tangail|Nagar Jalphai|02-997753240, 01712-284092|Tangail ttc
24|TTC Rangpur|Rangpur|Taluk Dharmadas|0521-57070|TTC, Rangpur
25|TTC Jamalpur|Jamalpur|Beltia|01818-959342, 01760-355592|TTC JAMALPUR
26|TTC Dinajpur|Dinajpur|Mata Sagar, Sheikhpura|02-588817678, 01750-746706|TTC Dinajpur
27|TTC Sylhet|Sylhet|Alampur|02-996643456, 01930-842074|Sylhet TTC
28|TTC Noakhali|Noakhali|Gabua|0321-62863, 01843-673245|TTC Noakhali
29|TTC Bandarban|Bandarban|Meghla|01711-971858|
30|TTC Lalmonirhat|Lalmonirhat|Lalmonirhat Sadar|01752-544431|Lalmonihat ttc
31|TTC Thakurgaon|Thakurgaon|Thakurgaon Sadar|0561-53599, 01712-800449|Thakurgaon TTC
32|TTC Chapainawabganj|Chapainawabganj|Chapainawabganj Sadar|01715-294771|Chapainawabganj TTC
33|TTC Khagrachhari|Khagrachhari|Golabari|0371-61899, 01732-676089|Khagrachari TTC
34|TTC Lakshmipur|Lakshmipur|Masim Nagar|0381-61958, 01816-920434|TTC Lakshmipur
35|TTC Narsingdi|Narsingdi|Shibpur|01818-481126|Narsingdi TTC
36|TTC Natore|Natore|Naldanga|01928-717828, 01717-138455|Natore TTC
37|Mohila (women's) TTC|Khulna|Teligati|02-477733139, 01712-806707|Mohila TTC Khulna
38|Mohila (women's) TTC|Barishal|C&B Road|02-478861476, 01819-911361|Barishal Mohila TTC
39|Mohila (women's) TTC|Rajshahi|Sapura|02-47860880, 01712-313424|MTTC Rajshahi
40|Mohila (women's) TTC|Chattogram|Nasirabad|02-41380186, 01990-198268|CMTTC, CTG
41|Mohila (women's) TTC|Sylhet|Alampur|02-997700266, 01915-770757|Mohila TTC, Sylhet
42|TTC Keraniganj|Dhaka|Hazratpur, Keraniganj|02-7760037, 01711-986019|TTC KERANIGANJ
43|TTC Jhenaidah|Jhenaidah|Arappur (beside the Cadet College)|02-477746534, 01716-599162|TTC Jhenaidah
44|TTC Brahmanbaria|Brahmanbaria|Chinair, Brahmanbaria Sadar|01938-369327|TTC ,Brahmanbaria
45|TTC Sherpur|Sherpur|Ganapaddi, Nakla|01914-040453|
46|TTC Chuadanga|Chuadanga|Darshana Road, Bhimrulla|02-477787056, 01711-712029|TTC Chuadanga;Chuadanga TTC
47|TTC Gopalganj|Gopalganj|Dhaka-Khulna highway, Ghonapara|01724-524267|Gopalganj TTC
48|TTC Narail|Narail|Dumurtala|email prin.ttc.narail@bmet.gov.bd|TTC Narail
49|TTC Jhalokathi|Jhalokathi|Bikna|01818-426124|Jhalokathi TTC
50|TTC Kurigram|Kurigram|Technical Mor|0581-62537|TTC Kurigram
51|TTC Nilphamari|Nilphamari|Kukhapara|01712-070563|TTC Nilphamari
52|TTC Rajbari|Rajbari|Aladipur|email rajbarittc@gmail.com|TTC Rajbari
53|TTC Bhola|Bhola|Joynagar, Banglabazar|01711-198979|TTC, Bhola
54|TTC Panchagarh|Panchagarh|Baganbari, Mirgarh|02-589941439, 01727-499178|Panchagarh TTC
55|TTC Joypurhat|Joypurhat|Hanail|01726-826318|Joypurhat TTC
56|TTC Pirojpur|Pirojpur|Bypass, Muktarkathi|01718-438863|TTC Pirojpur
57|TTC Kishoreganj|Kishoreganj|Katabaria|01712-769871|Kishoreganj ttc
58|TTC Manikganj|Manikganj|Beula, Manikganj Sadar|02-996612025, 01726-020454|TTC Manikganj
59|TTC Barguna|Barguna|Police Line Road|0448-51355, 01716-445746|TTC Barguna
60|TTC Magura|Magura|Magura|01624-713133, 01818-057752|TTC Magura
61|TTC Gaibandha|Gaibandha|Kholahati, Gaibandha Sadar|01845-771293|TTC, Gaibandha
62|TTC Satkhira|Satkhira|Binerpota|01404-413204|TTC Satkhira
63|TTC Moulvibazar|Moulvibazar|Moulvibazar|01715-211672|TTC Moulvibazar
64|TTC Shariatpur|Shariatpur|Shariatpur|01712-088229, 01404-413206|Shariatpur TTC;SHARIATPUR TTC
65|TTC Naogaon|Naogaon|Naogaon|02-587747316, 01407-021220|NAOGAON TTC
66|TTC Netrokona|Netrokona|Netrokona|01711-979417|TTC, Netrakona
67|TTC Meherpur|Meherpur|Meherpur|02-479918045|TTC, Meherpur
68|TTC Madaripur|Madaripur|Madaripur|01720-609580|Madaripur TTC
69|TTC Sunamganj|Sunamganj|Haluargaon|01772-003545|TTC, Sunamganj
70|TTC Feni|Feni|Kashimpur, Feni Sadar|01538-140073|TTC, Feni
71|TTC Gournadi|Barishal|Gournadi|none|Gournadi TTC
72|TTC Dashmina|Patuakhali|Dashmina|01715-743075|Dashmina TTC
73|TTC Chandpur Sadar|Chandpur|Chandpur Sadar|01920-814916, 01724-251030|TTC Chandpur Sadar
74|TTC Raozan|Chattogram|Chikdair, Raozan|01739-350092|TTC Raozan
75|TTC Sandwip|Chattogram|ward 8, Sandwip municipality|01918-635049|TTC Sandwip
76|TTC Chauddagram|Cumilla|Chauddagram|01819-893254|TTC Chauddagram
77|TTC Nangalkot|Cumilla|Nangalkot|01718-409112|TTC Nangalkot
78|TTC Daudkandi|Cumilla|Daudkandi|01752-617938|TTC, Daudkandi
79|TTC Ramu|Cox's Bazar|Ramu|01817-714880|TTC Ramu
80|TTC Alfadanga|Faridpur|Kamargram, Alfadanga|01964-087993|TTC, Alafadanga
81|TTC Nagarkanda|Faridpur|Nagarkanda|01712-585555|Nagarkanda Faridpur TTC
82|TTC Kapasia|Gazipur|Kapasia|01739-994524|Kapasiya TTC
83|TTC Tungipara|Gopalganj|Gimadanga, Tungipara|01714-773428|Tungipara TTC
84|TTC Melandaha|Jamalpur|Fulchhinna, Melandaha|01846-780000|TTC, Melandha
85|TTC Mithamain|Kishoreganj|Mithamain|01731-925605|Mithamain TTC
86|TTC Singair|Manikganj|Singair|01911-410959|TTC SINGAIR MANIKGANJ
87|TTC Munshiganj Sadar|Munshiganj|Bara Keowar, Munshiganj Sadar|01768-295957|Munshiganj TTC
88|TTC Haluaghat|Mymensingh|Darshapar, Haluaghat|01717-255570|Haluaghat TTC
89|TTC Narayanganj Sadar|Narayanganj|Narayanganj Sadar|01715-552310|Narayanganj TTC
90|TTC Sherpur Sadar|Sherpur|Maddhyabayra, Sherpur Sadar|01712-488039|Sherpur Sadar TTC
91|TTC Kalihati|Tangail|Kalihati|01714-313623|TTC Kalihati
92|TTC Nagarpur|Tangail|Nagarpur|01714-202338|Nagarpur TTC
93|TTC Monohardi|Narsingdi|Gotashia Union, Monohardi|01712-460321|Monohardi TTC
94|TTC Chitalmari|Bagerhat|Chitalmari|01730-264266|Chitalmari TTC Bagerhat
95|TTC Keshabpur|Jashore|Keshabpur|01685-454774|TTC Keshabpur
96|TTC Dighalia|Khulna|Senhati, Dighalia|01715-107077|TTC Dighalia
97|TTC Paikgachha|Khulna|Paikgachha|01711-751474|Paikgacha TTC
98|TTC Raninagar|Naogaon|Raninagar|01715-545930|TTC Raninagar Naogaon
99|TTC Singra|Natore|Singra|01712-990937|TTC Singra, Natore
100|TTC Sujanagar|Pabna|Bhabanipur, Sujanagar|01718-910275|Sujanagar TTC
101|TTC Mohanpur|Rajshahi|Mohanpur|01711-902064|Mohanpur TTC Rajshahi
102|TTC Sirajganj Sadar|Sirajganj|Sirajganj Sadar|01712-126755|Sirajganj Sadar TTC
103|TTC Kamarkhanda|Sirajganj|Dhopakandi, Kamarkhanda|01714-717012|TTC Kamarkhand
104|TTC Hatibandha|Lalmonirhat|Hatibandha|01712-991138|Hatibandha TTC
105|TTC Gangachara|Rangpur|Gangachara|01715-468855|TTC, Gangachara
106|TTC Pirganj|Rangpur|Mokimpur, Pirganj|01713-412599|TTC Pirganj
107|TTC Khansama|Dinajpur|Khansama|01718-677399|Khansama TTC, Dinajpur
108|TTC Habiganj Sadar|Habiganj|Habiganj Sadar|01550-002687|TTC Habiganj Sadar
109|TTC Barlekha|Moulvibazar|Barlekha|01712-137283|TTC Barlekha
110|TTC Fenchuganj|Sylhet|Fenchuganj|01714-882739|TTC FENCHUGANJ
"""
