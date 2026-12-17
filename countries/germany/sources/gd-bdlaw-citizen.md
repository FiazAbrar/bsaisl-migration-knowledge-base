 
 The Bangladesh Citizenship (Temporary Provisions) Order, 1972 (President's Order) 
 .navbar-left ul 
 { 
 padding-left: 0px; 
 } 
 Toggle navigation 
 Home 
 Laws of Bangladesh 
 Chronological Index 
 Alphabetical Index 
 Law Search 
 Related Links 
 Contact Us/Feedback 
 Old Website 
 Help 
 How to Search 
 How to Print 
 Glossary 
 Roman Number 
 Contact Us/Feedback 
 বাংলা | English 
 .print-only{ 
 display: none; 
 visibility: hidden; 
 } 
 @media print { 
 .no-print { 
 display: none; 
 } 
 .print-only{ 
 display: none; 
 visibility: hidden; 
 } 
 } 
 Print View 
 The Bangladesh Citizenship (Temporary Provisions) Order, 1972 (President's Order)
 ( 
 PRESIDENT'S ORDER 
 NO. 149 OF 1972 
 ) 
 [ 15th December, 1972 ] 
 WHEREAS it is expedient to make temporary provisions regarding citizenship of Bangladesh; 
 NOW, THEREFORE, in pursuance of the Proclamation of Independence of Bangladesh, read with the Provisional Constitution of Bangladesh Order, 1972, and in exercise of all powers enabling him in that behalf, the President is pleased to make the following Order:- 
 1. (1) This Order may be called the Bangladesh Citizenship (Temporary Provisions) Order, 1972.         (2) It shall come into force at once and shall be deemed to have taken effect on the 26th day of March, 1971.
 1 [1A. In this Order, unless there is anything repugnant in the subject or context, “prescribed” means prescribed by rules made under this Order.]
 2. Notwithstanding anything contained in any other law, on the commencement of this Order, every person shall be deemed to be a citizen of Bangladesh-     (i) who or whose father or grandfather was born in the territories now comprised in Bangladesh and who was a permanent resident of such territories on the 25th day of March, 1971, and continues to be so resident; or     (ii) who was a permanent resident of the territories now comprised in Bangladesh on the 25th day of March, 1971, and continues to be so resident and is not otherwise disqualified for being a citizen by or under any law for the time being in force:     Provided that if any person is a permanent resident of the territories now comprised in Bangladesh or his dependent is, in the course of his employment or for the pursuit of his studies, residing in a country which was at war with, or engaged in military operations against Bangladesh and is being prevented from returning to Bangladesh, such person or his dependents, shall be deemed to continue to be resident in Bangladesh.
 2 [2A. A person to whom Article 2 would have ordinarily applied but for his residence in the United Kingdom shall be deemed to continue to be permanent resident in Bangladesh within the meaning of that Article:         Provided that the Government may notify, in the official Gazette, any person or categories of persons to whom this Article shall not apply.
 3 [2B. (1)Notwithstanding anything contained in Article 2 or in any other law for the time being in force, a person shall not, except as provided in clause (2), qualify himself to be a citizen of Bangladesh if he-         (i) owes, affirms or acknowledges, expressly or by conduct, allegiance to a foreign state, or         (ii) is notified under the proviso to Article 2A:         Provided that a citizen of Bangladesh shall not, merely by reason of being a citizen or acquiring citizenship of a state specified in or under clause (2), cease to be a citizen of Bangladesh.         (2) The Government may grant citizenship of Bangladesh to any person who is a citizen of any state of Europe or North America or of any other state which the Government may, by notification in the official Gazette, specify in this behalf.]]
 3. In case of doubt as to whether a person is qualified to be deemed to be a citizen of Bangladesh under Article 2 of this Order, the question shall be decided by the Government, which decision shall be final.
 4. The Government may, upon an application made to it in this behalf in the manner prescribed, grant citizenship to any person.
 4 [4A. The Government may, upon an application made to it in this behalf in the manner prescribed, grant right of permanent residence to any person on such conditions as may be prescribed.]
 5. The Government may make rules for carrying out the purposes of this Order.         
 1 Article (1A) was inserted by section 2 of The Bangladesh Citizenship (Temporary Provisions) (Amendment) Act, 1990 (Act No. LVIII of 1990) 2 Articles 2A and 2B were inserted by section 2 of The Bangladesh Citizenship (Temporary Provisions) (Amendment) Act, 1973 (Act No. V of 1973) 3 Article 2B was substituted by section 2 of The Bangladesh Citizenship (Temporary Provisions) (Amendment) Ordinance, 1978 (Ordinance No. VII of 1978) 4 Article 4A was inserted by section 3 of The Bangladesh Citizenship (Temporary Provisions) (Amendment) Act, 1990 (Act No. LVIII of 1990) 
 Copyright © 2019, Legislative and Parliamentary Affairs Division 
 Ministry of Law, Justice and Parliamentary Affairs 
 function onSubmit(token) { 
 document.getElementById("recaptchaForm").submit(); 
 } 
 $(document).ready(function() { 
 $('.test-tooltip').tooltip(); 
 // find tags and remove 
 // remove empty p tag 
 $('p').each(function () { 
 var $this = $(this); 
 if ($this.html().replace(/\s| /g, '').length == 0) 
 $this.remove(); 
 }); 
 $(document).on('click','.advancedSearch',function (event) { 
 console.log(event); 
 $('.advancedSearchForm').toggle("slow"); 
 }) 
 $('[data-toggle="tooltip"]').tooltip(); 
 String.prototype.bn_number = function(){ 
 var b = String (this); 
 var c = b.replace(/0/g,'০') 
 .replace(/1/g,'১') 
 .replace(/2/g,'২') 
 .replace(/3/g,'৩') 
 .replace(/4/g,'৪') 
 .replace(/5/g,'৫') 
 .replace(/6/g,'৬') 
 .replace(/7/g,'৭') 
 .replace(/8/g,'৮') 
 .replace(/9/g,'৯'); 
 //console.log(c); 
 return c; 
 } 
 String.prototype.en_number = function(){ 
 var b = String (this); 
 var c = b.replace(/০/g,'0') 
 .replace(/১/g,'1') 
 .replace(/২/g,'2') 
 .replace(/৩/g,'3') 
 .replace(/৪/g,'4') 
 .replace(/৫/g,'5') 
 .replace(/৬/g,'6') 
 .replace(/৭/g,'7') 
 .replace(/৮/g,'8') 
 .replace(/৯/g,'9'); 
 //console.log(c); 
 return c; 
 } 
 $(document).on("keyup","[data-td-index]",function () { 
 var table = $(".table-search"); 
 var filter = []; 
 $(this).parents("form").find("[data-td-index]").each(function (index){ 
 if ($(this).val().trim()!="" && $(this).val()!=null){ 
 filter.push( 
 { 
 "bn": $(this).val().trim().toUpperCase().bn_number(), 
 "en": $(this).val().trim().toUpperCase().en_number(), 
 "td": $(this).data("td-index") 
 } 
 ) 
 } 
 }) 
 var trs = table.find("tbody tr"); 
 $.each(trs, function (index, tr) { 
 var rowShow = true; 
 $.each(filter, function (ind, val){ 
 console.log(val); 
 var td = $(tr).find("td").get(val["td"]); 
 var text = $(td).text(); 
 if (text.toUpperCase().indexOf(val["en"]) > -1 
 || text.toUpperCase().indexOf(val["bn"]) > -1){ 
 rowShow = rowShow && true; 
 }else{ 
 rowShow = false; 
 } 
 }) 
 if (rowShow==true){ 
 $(tr).show(); 
 }else{ 
 $(tr).hide(); 
 } 
 } ) 
 }) 
 $(document).on("keyup","[data-search]",function () { 
 var searchContent = $(this).data("search"); 
 var filter1 = $(this).val().trim().toUpperCase().bn_number(); 
 var filter2 = $(this).val().trim().toUpperCase().en_number(); 
 var rows = $(document).find(searchContent); 
 // Loop through all table rows, and hide those who don't match the search query 
 for (i = 0; i -1 
 ||$(row).text().toUpperCase().indexOf(filter2) > -1 
 ) { 
 $(row).show(); 
 } else { 
 $(row).hide(); 
 } 
 } 
 } 
 }) 
 $(document).find(".removableRowTable").each(function (index) { 
 console.log($(this).find("tbody tr").length); 
 $(this).find("tbody").each(function () { 
 if ($(this).find("tr").length Top', // Text for element, can contain HTML 
 skin: null, 
 throttle: 250, 
 namespace: 'scrollToTop' 
 }); 
 }); 
 function validateForm(){ 
 var name=document.contactUsForm.name.value; 
 var message=document.contactUsForm.message.value; 
 var email=document.contactUsForm.email.value; 
 if (name==null || name==""){ 
 alert("Name can't be blank"); 
 return false; 
 }else if(email==null || email==""){ 
 alert("Email can't be blank"); 
 return false; 
 } 
 else if(message==null || message==""){ 
 alert("Message can't be blank"); 
 return false; 
 } 
 } 
 /* $(document).ready(function(){ 
 loopcounter('first-counter'); 
 loopcounter('second-counter'); 
 });*/ 
 Related Links 
 Bangladesh Government Official Web Site 
 Legislative and Parliamentary Affairs Division 
 Parliament Secretariat 
 Law Commission 
 National Human Rights Commission 
 Contact Us/Feedback 
 Legislative and Parliamentary Affairs Division 
 Ministry of Law, Justice and Parliamentary Affairs 
 Bangladesh Secretariat, Dhaka - 1000, Bangladesh. 
 Copyright © 2019, Legislative and Parliamentary Affairs Division, Ministry of Law, Justice and Parliamentary Affairs 
 Designed & Developed By 
 Base Limited 
 