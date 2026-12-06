# Employer-check automation: East and South Asia

Countries: Japan, South Korea, Taiwan, China, India, Nepal, Sri Lanka, Kyrgyzstan. All live tests were run on 4 Dec 2026 (Dhaka time) from a Bangladeshi IP address (the Taiwan API echoed it as 103.187.94.59), with a plain user-agent and a handful of requests per site. Render Singapore will have a different IP, so anything that worked or failed here because of geography has to be checked again from Render.

The "Labour list" heading in each section covers official lists of employers or agencies allowed to bring in foreign workers. "Second sources" covers GLEIF and OpenCorporates. GLEIF counts are LEI records filtered by legal-address country through api.gleif.org on 4 Dec 2026. OpenCorporates counts come from its public /registers page; the API itself now needs a token and answered 401.

Some test downloads and the two scripts I wrote are saved under `...\scratchpad\research\esa\`.

---

## Japan

**Tier: A.** The official bulk download is free with no key, and there is a free official Web-API that needs an application ID. Both labour-side lists are official Excel files.

### Best route

**1. NTA corporate-number bulk download (no key).** The National Tax Agency (NTA) site at https://www.houjin-bangou.nta.go.jp/download/zenken/ publishes the full file.
- **Versions:** "CSV・Shift-JIS", "CSV・Unicode" and "XML・Unicode", for all of Japan or for each prefecture and "国外" (foreign).
- **Size:** On the "令和8年11月30日更新" (updated 30 Nov 2026) edition, the nationwide zips are 242 MB (Shift-JIS CSV), 257 MB (Unicode CSV) and 365 MB (XML).
- **Monthly file:** the page says "毎月、月末に全件ダウンロードファイルを作成し、翌日０時までに提供します" (a full file is built at each month end and published by 00:00 the next day).
- **Daily changes:** /download/sabun/ gives the daily difference files.
- **Signature:** each file is signed with OpenPGP.
- **How the download works:** the page has a form that POSTs to `/download/zenken/index.html` with the fields `jp.go.nta.houjin_bangou.framework.web.common.CNSFWTokenProcessor.request.token=<token from page>`, `event=download` and `selDlFileNo=<id>`. There is no CAPTCHA and no login.
- **Test:** I fetched the page, took its token and asked for file 28729 (Unicode CSV, 国外). I got `99_kokugai_all_20261130.zip` (2.0 MB, 20,292 rows, 30 columns, UTF-8) plus its `.asc` signature.
- **Columns (Ver.4 resource definition):** sequenceNumber, corporateNumber, process, correct, updateDate, changeDate, name, nameImageId, kind, prefectureName, cityName, streetNumber, addressImageId, prefectureCode, cityCode, postCode, addressOutside, addressOutsideImageId, closeDate, closeCause, successorCorporateNumber, changeCause, assignmentDate, latest, enName, enPrefectureName, enCityName, enAddressOutside, furigana, hihyoji.

**2. NTA Web-API (application ID required, free).**
- **Endpoints:**
  - `https://api.houjin-bangou.nta.go.jp/4/num?id=<appId>&number=<up to 10 numbers>&type=02&history=0`
  - `.../4/name?id=&name=<UTF-8 urlencoded>&type=02&mode=1|2&target=1|2|3`
  - `.../4/diff?id=&from=&to=&type=`
- **Name-search options:**
  - `mode`: 1 = starts with, 2 = contains.
  - `target`: 1 = fuzzy match in JIS levels 1–2, 2 = exact match in JIS levels 1–4, 3 = "英語表記 (英語表記登録情報検索)", i.e. English names.
- **Response types:** 01 = CSV in Shift-JIS, 02 = CSV in Unicode, 12 = XML.
- **Diff responses:** split into parts above 2,000 records, and the period can be at most 50 days.
- **Test:** without an ID the API answered 404, so I could not test it live.
- **Who can apply:** "Web-API機能は、どなたでもご利用いただけます" (anyone may use the Web-API).
  - Fee: "アプリケーションIDの発行に費用は掛かりません" (issuing an ID is free).
  - Wait: "アプリケーションIDの発行には、２週間から１か月程度要します" (it takes about 2 weeks to 1 month).
  - Where: online only, via https://www.invoice-kohyo.nta.go.jp/web-api/pre-reg. The form starts with an email address. The terms define the application data as "法人名又は氏名、メールアドレス、電話番号等" (organisation or personal name, email, phone number and so on).
- **Can a foreign NGO apply?** Not stated. Two constraints apply:
  - Terms Art. 14: "利用上の手続及び問合せ等は、日本語で行うものとします" (all procedures and enquiries are in Japanese).
  - One email address can hold only one ID.
- **Update timing:** lookups by number and by period update twice a day (16:00 on the day of registration, or 11:00 the next working day). Name search updates once, at 00:00 the day after registration.

**3. Fallback for one-off lookups (tier B).** The public record page `https://www.houjin-bangou.nta.go.jp/henkorireki-johoto.html?selHouzinNo=<13 digits>` returned HTTP 200 HTML with no CAPTCHA. The 1 Dec sheet test on MUFG Bank (5010001008846) returned the bank with its change history.

### Search by
- **Number:** 13 digits, and the first digit is a check digit. Formula: 9 − (Σ of the other 12 digits, read from the right with weights 1, 2, 1, 2…, mod 9). I checked it on 5010001008846 (MUFG), 7000012050002 (NTA) and 7000012030004 (ISA), and all three pass.
- **Name:**
  - Names are in Japanese, including full-width Latin letters (for example "ＩＣＰ Ｃａｐｉｔａｌ Ｌｉｍｉｔｅｄ"). The bot must convert half-width input to full-width before matching.
  - There is a furigana (katakana reading) column.
  - English names (enName) are voluntary and sparse: only 46 of the 20,291 records in the 国外 file have one. I did not measure the nationwide rate.

### Status values
- **No active/dissolved field.** The data shows only closure:
  - closeCause: `01` 清算の結了等 (liquidation completed), `11` 合併による解散等 (dissolved by merger), `21` 登記官による閉鎖 (closed by the registrar under Commercial Registration Rules art. 81), `31` その他の清算の結了等 (other completion of liquidation).
  - closeDate gives the date.
  - successorCorporateNumber gives the surviving company after a merger.
- **Process codes:** `21` 登記記録の閉鎖等 (record closed), `22` 登記記録の復活等 (record revived), plus change codes 01, 11, 12, 13, 71, 72, 81 and others.
- **Treat as closed:** any closeCause or closeDate present.
- **Gap:** a company that has been dissolved but is still being liquidated is not distinguishable in this data. It looks active until the record is closed.
- **kind codes:** 101 national body, 201 local government, 301 株式会社 (joint-stock company), 302 有限会社, 303 合名, 304 合資, 305 合同会社 (LLC), 399 other registered corporations, 401 外国会社等 (foreign companies), 499 other.

### Key, cost, limits, size
- **Bulk:** no key, free; about 257 MB zipped each month, plus small daily diffs.
- **Web-API:** free ID. No numeric rate limit is published, but terms Art. 9(3) forbid "短時間における大量アクセスその他本機能の運用に支障を与えること" (heavy access in a short time or anything else that disrupts the service).
- **Recommendation:** load the bulk file into Postgres, as planned for the UK sponsor CSV. The Unicode CSV unzips to roughly 9 MB per 20,000 rows; the nationwide uncompressed size was not measured.

### Terms
- **Site and data:** https://www.houjin-bangou.nta.go.jp/riyokiyaku/ says content may be used "「公共データ利用規約（第1.0版）」に準拠した利用条件の下で" (under the Public Data License 1.0, which is compatible with CC BY).
  - Credit the source, for example "出典：国税庁法人番号公表サイト（国税庁）".
  - Say that the data was edited.
  - Do not present it as if the government made it.
- **Web-API terms** (https://www.houjin-bangou.nta.go.jp/webapi/riyokiyaku.html, last amended "令和８年９月24日", 24 Sep 2026): Art. 6 requires this notice: "このサービスは、国税庁法人番号システムWeb-API 機能を利用して取得した情報をもとに作成しているが、サービスの内容は国税庁によって保証されたものではない" (this service uses data from the NTA corporate-number Web-API, but its content is not guaranteed by the NTA).
- **Verdict:** allowed.

### Labour list
- **Supervising organisations for technical interns:** the Organization for Technical Intern Training (OTIT) lists them at https://www.otit.go.jp/implementer/basic/search_supervisor/, dated "令和８年11月27日現在" (as of 27 Nov 2026).
  - Japanese files: `/upload/docs/261127_2.xlsx` (一般, "Excellent") and `261127_4.xlsx` (特定, "Normal"), with PDF copies.
  - English files with English names, addresses and URLs: `261127_6.xlsx` and `261127_8.xlsx`.
  - Downloaded and parsed: 2,273 "Excellent" plus 1,438 "Normal" organisations. Columns: name, address, phone, licence date, licence expiry, receiving countries as ISO codes, and job codes.
  - **Bangladesh:** 278 Excellent and 81 Normal organisations list `BGD` among their receiving countries, so we can check whether a named supervising organisation is licensed and takes Bangladeshis.
  - The English files also include a person in charge and an email address. These are personal data: drop them on import.
- **Registered support organisations for Specified Skilled Worker (SSW):** the Immigration Services Agency (ISA) publishes the register at https://www.moj.go.jp/isa/applications/ssw/nyuukokukanri07_00205.html.
  - Japanese: `/isa/content/001475273.xlsx` (3.6 MB). English: `001475274.xlsx` (1.9 MB).
  - "２０２６年１２月２日現在 １１，９０９件登録" (11,909 registered as of 2 Dec 2026), and the English file has 11,909 data rows.
  - Columns: registration number (for example `19登-000002`), date, name, address, representative, support office, languages.
  - "登録後に抹消された機関は掲載されていません" (organisations removed after registration are not listed).
- **Not covered:** individual employers. There is no public list of the employers that receive technical interns (実習実施者) or SSW workers. OTIT publishes only administrative penalties (行政処分等), which I did not test.
- **Coming change:** OTIT will be reorganised on 1 Apr 2027 for the new Employment for Skill Development system (育成就労). Its page already lists pre-applications for 監理支援機関, the new supervising bodies. The list URLs and format may change then.
- **Terms:**
  - ISA content is under the Public Data License 1.0: "権利表記の記載がない限り「公共データ利用規約（第1.0版）」（PDL1.0）が適用" (unless marked otherwise, PDL 1.0 applies). Allowed.
  - OTIT (https://www.otit.go.jp/policy/): "許諾なく複製、送信、頒布、改変等する行為は著作権法違反となります" (copying, transmitting, distributing or modifying without permission violates copyright law), and "事前に当機構にご連絡の上、許諾を得て頂く" (contact OTIT first and get permission). **Verdict: ask OTIT before loading their lists into the bot.**

### Second sources
- **gBizINFO (info.gbiz.go.jp):** official METI API that needs a token header `X-hojinInfo-api-token`. Without a token, `/hojin/v1/hojin/<no>` answered HTTP 500. Not otherwise tested; how to apply for a token was not checked.
- **GLEIF:** 19,557 LEIs.
- **OpenCorporates:** "Japan National Tax Agency", 5,599,112 companies (the NTA data).

### Risks
- The download uses a form token and a session; it is stable and has no CAPTCHA.
- Names are full-width Japanese, so a worker typing English will often miss. Ask for the 13-digit 法人番号 (corporate number); a miss by number is a strong signal.
- **Not covered:** sole proprietors (個人事業主) have no corporate number. This is general knowledge, not quoted from a page in this session. Many small farms and fisheries hiring interns are sole proprietors.

---

## South Korea

**Tier: A**, with two parts:
- **(a)** the National Pension Service (NPS) workplace file: official bulk CSV, no key, no login. It gives name search, active or withdrawn status and headcount.
- **(b)** the National Tax Service (NTS) business-status API: free and official, but the key is likely out of reach for a foreign NGO without a Korean partner.

### Best route

**1. NTS business-status API.**
- **Endpoint:** `POST https://api.odcloud.kr/api/nts-businessman/v1/status?serviceKey=<key>`, body `{"b_no":["1248100998"]}`. There is also `/validate`.
- **Spec:** the official swagger at https://infuser.odcloud.kr/api/stages/28493/api-docs says "1회 호출 시 최대 100개" (up to 100 numbers per call). The key goes in the `serviceKey` query parameter or the `Authorization` header.
- **Tests:**
  - With a fake key the API answered 401 `{"code":-4,"msg":"등록되지 않은 인증키 입니다."}` (unregistered key).
  - A made-up path answered 404 `등록되지 않은 서비스` (unregistered service). So the endpoint is real.
  - I could not run a test with a valid key.
- **Catalogue page** (https://www.data.go.kr/data/15081808/openapi.do): free, "이용허락범위 제한 없음" (no restriction on use), "1회 100건, 1일 100만건 제한" (100 records per call, 1,000,000 per day). It also says data is updated every 30 minutes and new businesses can take 1–2 days to appear.
- **Response fields (swagger):**
  - `b_stt` / `b_stt_cd`: `01` 계속사업자 (active), `02` 휴업자 (suspended), `03` 폐업자 (closed).
  - `tax_type`, which says "국세청에 등록되지 않은 사업자등록번호입니다" (number not registered with the NTS) if the number is unknown or deleted.
  - `end_dt`, the closure date in YYYYMMDD.
- **Key access:** keys come from a data.go.kr account. The signup page (https://www.data.go.kr/uim/login/signupView.do, fetched through Firecrawl) offers only:
  - "일반회원 만 14세 이상 내국인" (individual members: Korean nationals aged 14 or over);
  - "어린이 회원 만 14세 미만 내국인" (child members: Korean nationals under 14);
  - "기업회원 국세청에 등록된 사업자" (business members: businesses registered with the NTS).

  Signup also includes a 본인인증 (identity verification) step. **A foreign NGO therefore cannot get a key directly. It needs a Korean partner (an individual or a registered business) to hold the key.** Whether a key may be used for a third party's service is not stated (not found).

**2. NPS workplace file (no key).**
- **Dataset:** 국민연금공단_국민연금 가입 사업장 내역 (National Pension Service: workplaces enrolled in the national pension), https://www.data.go.kr/data/15083277/fileData.do.
  - Monthly CSV, edition `_20261123`, 114,885,359 bytes.
  - "이용허락범위 제한 없음" (no restriction on use).
- **How the page downloads it:**
  1. `POST https://www.data.go.kr/tcs/dss/selectFileDataDownload.do` with `publicDataDetailPk=uddi:95cfb15f-c82b-43ad-acb2-93379d9ba82a&publicDataPk=15083277&fileDetailSn=1&publicDataTyCode=PR0051`. This returns `atchFileId` (FILE_000000007773090 this month).
  2. `POST /cmm/cmm/check-limit.json`. This returned `{"needCaptcha":false}`; a CAPTCHA appears only if you download too often.
  3. `GET /cmm/cmm/fileDownload.do?atchFileId=…&fileDetailSn=1`.
- **Test:** I fetched the first 3 KB. The file is UTF-8 with 22 columns:
  - 자료생성년월 (data month), 사업장명 (workplace name), 사업자등록번호 (business registration number), 사업장가입상태코드 1 등록 2 탈퇴 (status: 1 enrolled, 2 withdrawn), 우편번호 (postcode), 사업장지번상세주소 (lot-number address), 사업장도로명상세주소 (street address);
  - 고객법정동주소코드, 고객행정동주소코드, 법정동주소광역시도코드, 법정동주소광역시시군구코드, 법정동주소광역시시군구읍면동코드 (area codes);
  - 사업장형태구분코드 1 법인 2 개인 (1 company, 2 sole trader), 사업장업종코드 (industry code), 사업장업종코드명 (industry name);
  - 적용일자 (enrolment date), 재등록일자 (re-enrolment date), 탈퇴일자 (withdrawal date);
  - 가입자수 (insured members), 당월고지금액 (amount billed this month), 신규취득자수 (new members), 상실가입자수 (members lost).
- **Sample row:** `2026-10,대신정보통신(주),133850,1,…,응용 소프트웨어 개발 및 공급업,1988-01-01,,,652,…`.
- **Limitations:**
  - The 사업자등록번호 column holds only the **first 6 of the 10 digits** (`133850`). It is a partial match only.
  - Coverage (from the catalogue page): companies with 3 or more insured members, and sole-trader workplaces with 10 or more insured members since July 2025.
  - Some rows say "BIZ_NO미존재사업장" (workplace with no business number).
- **What it is good for:** a name search in Korean (with "(주)" and similar legal-form marks), the enrolled or withdrawn flag, headcount, industry and town. This fits EPS employers, which are mostly manufacturing small and medium firms.

**3. Hometax web check.** The sheet tested it by hand on 1 Dec (Samsung 124-81-00998 came back as an active general VAT taxpayer, no CAPTCHA or login). I did not test an automated call this session.

### Search by
- **NTS:** number only. The business registration number has 10 digits, written as 3-2-5 (`124-81-00998`).
  - Check digit: weights 1,3,7,1,3,7,1,3,5 on the first 9 digits, plus ⌊(9th digit × 5)/10⌋, then (10 − sum mod 10) mod 10. I checked it on 1248100998 and it passes.
- **NPS:** name in Korean only; the number is partial.

### Status values
- **NTS:** 01 active, 02 suspended (counts as distressed), 03 closed, and "not registered".
- **NPS:** 1 등록 (enrolled), 2 탈퇴 (withdrawn, which counts as closed or no longer an employer).

### Terms
- data.go.kr entries say "이용허락범위 제한 없음" (no restriction on use) for both datasets.
- **Verdict:** allowed. The only blocker for the NTS API is getting the key.

### Labour list
- **EPS (Employment Permit System):** there is no public list of employers holding an employment permit (eps.go.kr matches workers through the government).
- **What the worker holds:** the EPS standard labour contract (시행규칙 별지 제6호서식, form 6 of the Enforcement Rules) has an employer box with "업체명 Name of the enterprise … 사업자등록번호(주민등록번호) Identification number". This comes from a search excerpt of a chosun.ac.kr copy of the October 2020 version; I did not open the form itself.
- **So:** a Bangladeshi EPS worker's contract should carry the 10-digit number, which makes a number-first check realistic.

### Second sources
- **GLEIF:** 2,832.
- **OpenCorporates:** lists only "Korea, Republic of – Land and building registry" with no company count, so it is useless here.
- **Other official sources:**
  - DART (dart.fss.or.kr): only companies that file disclosures.
  - IROS corporate register: paid per view, with login.
  - FSC "기업기본정보" (company basic information) API on data.go.kr: needs the same key; not tested.

### Risks
- NTS needs a Korean partner for the key.
- The NPS file is 115 MB a month and only Korean; load it into Postgres.
- data.go.kr has a download-frequency CAPTCHA (`showLimitCaptcha`). Download once a month only.

---

## Taiwan

**Tier: A.** It is an official, free JSON API that works from abroad. Formally, API users must file a notification form and register their IP, and some APIs already refuse unregistered IPs.

### Best route
- **Rules page:** the MOEA commercial open-data platform (Ministry of Economic Affairs) documents its APIs at https://data.gcis.nat.gov.tw/od/rule. That page loaded with curl; `/main/index` and `/main/terms` return a Cloudflare 403 to curl and also failed through Firecrawl.
- **Company by number:**
  - `GET https://data.gcis.nat.gov.tw/od/data/api/5F64D864-61CB-4D0D-8AD9-492047CC1EA6?$format=json&$filter=Business_Accounting_NO eq 22099131&$skip=0&$top=50`
  - Test: returned TSMC: `"Company_Status_Desc":"核准設立"` (approved and established), name, capital, address, `Company_Setup_Date":"0760221"` (ROC calendar year 76 = 1987), `Change_Of_Approval_Data":"1151126"`, and empty `Revoke_App_Date`, `Sus_App_Date`, `Sus_Beg_Date` and `Sus_End_Date`.
- **Company by name (keyword):**
  - `.../6BBA2268-1367-4B42-9CCA-BC17499EBE8C?$format=json&$filter=Company_Name like <name> and Company_Status eq 01&$skip=0&$top=…`
  - Test: "台灣積體電路" with status 01 returned TSMC.
  - The **status filter is required**, so search 01 first and then the closed codes if needed.
- **Which register a number is in:** `.../673F0FC0-B3A7-429F-9041-E9866836B66D?$format=json&$filter=No eq 22099131` returned `[{"exist":"Y","TYPE":"公司"},{"exist":"N","TYPE":"分公司"},{"exist":"N","TYPE":"商業"}]` (company yes, branch no, sole proprietorship or partnership no).
- **Sole proprietorships and partnerships (商業):**
  - `.../7E6AFA72-AD6A-46D3-8681-ED77951D912D?$filter=President_No eq 15725713 and Agency eq 376610000A`. This needs the registering-authority code as well.
  - Test on the sample: returned 鴻燿商品行, status 01 核准設立, 獨資 (sole proprietorship), Tainan.
- **Refused:** APIs marked (測試) (test), such as the business-name keyword API A1B4CBFF…, answered "非授權介接之IP(103.187.94.59)，請查明後繼續。" (unauthorised IP). The rules page lists about 60 APIs, including daily dissolution feeds (561D23B6…) and branch lookups.
- **Limits:** `$top` up to 1,000 per call and `$skip` up to 500,000. Daily and concurrent call limits exist ("介接使用者每日最大介接次數", the maximum calls per user per day), but the figures are not published.
- **Registration:** "使用系統介接API之單位或個人請填寫使用告知書" (organisations or people using the API must file a notification form). The form is `/resources/doc/apply.odt`, sent to the operations team by email. Also: "本平臺系統介接API係透過來源IP進行白名單管控，請告知者務必於告知書內填寫外部IP" (API access is controlled by an IP allow-list, so give your external IP in the form).
  - Render's outbound IPs would have to be registered.
  - The non-test APIs worked without registering; whether that will continue is unknown.
- **Bulk:** the rules page says raw CSV files are available under 資料目錄 → 公司登記資料 / 商業登記資料 (catalogue → company / business registration data). Not tested (behind Cloudflare).

### Search by
- **Number:** 8-digit unified business number (統一編號).
  - Check: weights 1,2,1,2,1,2,4,1. Add the digits of each product; the total must be divisible by 5, or total + 1 must be when the 7th digit is 7.
  - I checked it on 22099131 and 15725713, and both pass.
- **Name:** Chinese (Traditional) only, except registered foreign companies.

### Status values
From the official code table `/od/cmpStatusCodeData?type=ods`, dated 2026/12/05:
- **Active:** 01 核准設立 (approved and established).
- **Distressed:** 02 核准設立，但已命令解散 (established but ordered to dissolve), 03 重整 (reorganisation), 23 破產程序終結(終止)清算中 (bankruptcy ended, in liquidation), 25 接管 (taken over by administrator), 31 清理 (winding up).
- **Closed:** 04 解散 (dissolved), 05 撤銷 (revoked), 06 破產 (bankrupt), 07 合併解散 (dissolved by merger), 08 撤回認許 (recognition withdrawn), 09 廢止 (abolished), 10 廢止認許, 11–16 "…已清算完結" (… liquidation completed), 17 撤銷認許, 18 分割解散 (dissolved by division), 19 終止破產, 20 中止破產, 21 塗銷破產, 22 破產程序終結(終止), 24 破產已清算完結, 26 撤銷無需清算, 27 撤銷許可, 28 廢止許可, 29 and 30 許可已清算完結, 32 撤銷公司設立, 33 清理完結.
- Codes 19–21 are bankruptcy-procedure events; they need review rather than a fixed mapping.
- 商業 (sole proprietorship and partnership) status codes come from a separate table that I did not fetch.

### Terms
- The usage page (`/main/terms`) is behind Cloudflare and was not read.
- MOEA open data is generally under the Open Government Data License v1.0, but I did not confirm that for this platform.
- **Verdict:** unclear until the terms page is read. The notification form is a stated requirement for API use.

### Labour list
- **Brokers:** the Workforce Development Agency's (WDA) broker search at https://agent.wda.gov.tw/agentext/agent/QryAgent.jsp ("國內仲介查詢", domestic brokers; also foreign brokers and illegal operators) loads over plain HTTP. It has a token and a **認證碼 (verification-code CAPTCHA)** on every search, so it is tier D.
- **Employers:** there is no public list of employers permitted to hire.
- **Open data:** data.gov.tw has broker lists from some counties (for example Yilan, dataset 42319, and Chiayi City, 52356, per search results; not tested). A national WDA broker list in open data was not found.

### Second sources
- **GLEIF:** 1,799.
- **OpenCorporates:** "Ministry of Economic Affairs, R.O.C – Commerce Industrial Services Portal" listed, with no count shown.

### Risks
- IP allow-list.
- Cloudflare on the human-facing pages (findbiz and the open-data site's homepage).
- Chinese-only names.
- Household employers (caregivers) are private people and cannot be checked.

---

## China

**Tier: D.** In a browser there is a JS challenge followed by a CAPTCHA on every search. From our server it is effectively E.

### Findings
- **SAMR enterprise register:** the National Enterprise Credit Information Publicity System (国家企业信用信息公示系统, run by the State Administration for Market Regulation, SAMR) at https://www.gsxt.gov.cn/ gave a curl connection failure (code 000) from our network. The sheet's 1 Dec browser test reached only an "Environment Checking" JS challenge (HTTP 521/412) followed by a slide or click CAPTCHA.
- **Credit China:** www.creditchina.gov.cn answered **HTTP 412** with an obfuscated JS-challenge page (a meta token plus script). Its known JSON path `public.creditchina.gov.cn/private-api/catalogSearchHome` returned the same challenge page. That puts it at tier C at best; whether a CAPTCHA follows was not tested.
- **No free official API or bulk file found.** SAMR shares data only with government bodies; this was not verified in an official document this session.

### Search by
- **Number:** 18-character unified social credit code (USCC, 统一社会信用代码, standard GB 32100-2015).
  - The check character can be **validated offline**: character set `0123456789ABCDEFGHJKLMNPQRTUWXY`, weights 1,3,9,27,19,26,16,17,20,29,25,13,8,24,10,30,28, mod 31.
  - The formula passed on 914403001922038216, which I believe is Huawei Technologies' code. That code was not confirmed against the register.
- **Name:** Chinese only.

### Status values
Not seen live. GSXT wording usually includes 存续 / 在业 (existing / operating), 吊销 (licence revoked), 注销 (deregistered) and 迁出 (moved out). This is unverified this session.

### Lawful routes for tier D/E
1. **Guided self-check:** the person searches GSXT on a phone in a real browser and sends a screenshot showing name, USCC and 登记状态 (registration status).
2. **Offline check:** validate the USCC check character before anything else, which catches made-up numbers.
3. **Bangladesh embassy labour wing:** for demand-letter attestation (sheet tab 4).
4. **Commercial aggregators** (Qichacha 企查查, Tianyancha 天眼查): paid APIs, not official. Pricing and whether a foreign client can sign up were not found.
5. **GLEIF:** 107,309 Chinese LEIs, so it covers only larger firms.
6. **OpenCorporates:** lists provincial AIC registries, with no counts shown.

### Labour list
None found. Work permits for foreigners are issued to employers through the 外国人来华工作管理服务系统 (the system for foreigners working in China), with no public employer list. Not searched deeply.

### Terms
Not read. Automated access to GSXT is blocked by design, so the verdict is **forbidden in practice**.

---

## India

**Tier: E in practice today.** On paper it would be A (official open data API with a free key), but the API host was unreachable from our network and from Firecrawl, and the key needs a government login.

### Findings
- **MCA Master Data search:** the Ministry of Corporate Affairs' page `https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html` redirects to the "FO Login" page (Firecrawl showed "MCA User Login / Registration", an OTP panel and a captchaPopup). curl got 403. **Login required.**
- **data.gov.in company master** ("Registrars of Companies (RoC)-wise Company Master Data"):
  - `www.data.gov.in` answered 503 (Akamai) to both curl and Firecrawl.
  - `api.data.gov.in` (164.100.61.198:443) **timed out** from our network, and Firecrawl got `ERR_TUNNEL_CONNECTION_FAILED` twice, once with an Indian proxy.
  - Not tested live.
  - **Third-party information (OpenCheck, GitHub StephenAbbott/opencheck, not verified):**
    - Resource UUID `4dbe5667-7b6b-41d7-82af-211562424d9a`.
    - About 3.67 million companies; live-verified 8 Aug 2026 with resource updated_date 22 Jul 2026.
    - Fields: CIN, CompanyName, CompanyStatus, CompanyClass, capital, registration date, RoC, address, NIC code.
    - "All fields are Elasticsearch keyword type — exact match only, with names stored UPPERCASE".
    - "registration currently requires a JanParichay/MeriPehchaan login" (Indian government single sign-on).
    - The shared sample key is "heavily rate-limited (HTTP 429)".
  - A search snippet of the data.gov.in page showed "last updated 14/11/2025" and monthly granularity, which conflicts with OpenCheck. **Staleness: unknown, likely 1–12 months.**
  - Licence per OpenCheck: Government Open Data License – India (GODL); not read by me.
- **GST public search:** https://services.gst.gov.in/services/searchtp loaded through Firecrawl (cached copy of 3 Dec). It searches **by GSTIN only**, the 15-character GST number, and returns legal name, registration date, constitution, "GSTIN / UIN Status", taxpayer type and principal place of business.
  - curl from our network failed (000).
  - The CAPTCHA could not be confirmed: no CAPTCHA field appeared in the scraped text, but it was not tested live.
  - Paid GST Suvidha Provider (GSP) APIs exist for taxpayer search; not researched.

### Search by
- **CIN:** 21 characters, for example `L/U + 5-digit NIC + 2-letter state + 4-digit year + 3-letter type + 6 digits`. It has no check digit; this is format knowledge, not verified on a page.
- **GSTIN:** 15 characters, ending in a check character. Not verified this session.

### Status values
Not seen. The MCA field is `CompanyStatus`, per OpenCheck.

### Lawful routes
1. **Get a data.gov.in key** through the Indian government login, with an Indian partner if needed, and retry from Render Singapore. If it answers, India becomes tier A by exact CIN and exact uppercase name.
2. **Use GLEIF as a bridge** (416,364 Indian LEIs, the largest number of any country tested): an LEI record gives the CIN (registration authority RA000394).
3. **OpenCorporates:** "India Ministry of Corporate Affairs – Company/LLP Master Data", 2,715,214 companies.
4. **Guided self-check** on the MCA site, which needs a free MCA login, or on the GST search.

### Labour list
None found. eMigrate lists foreign employers that hire Indians abroad, which is not relevant.

### Risks
- Every official host failed from our network: geo-filtering or outage, cause unclear.
- Retest from Render Singapore before deciding.

---

## Nepal

**Tier: B.** Plain JSON POST, no key, no CAPTCHA, no login. Contrary to the sheet, English names work.

### Endpoint
- `POST https://camis.ocr.gov.np/gateway/external/api/company-registration/search-company-details`, `Content-Type: application/json`, body `{"companyNameEnglish":"…","companyNameNepali":"…","companyRegistrationNumber":"…"}`.
  - Found in the Office of Company Registrar's (OCR) CAMIS bundle `assets/SearchCompany-d2e6f4d9.js`, which builds exactly this body.
  - The sheet's English queries probably failed because the UI puts typed text into the Nepali field when the interface is not set to English.
- **Tests:**
  - `companyNameEnglish:"Nabil Bank"` → 1 hit: Nabil Bank / नबिल बैंक, reg. no. 1, 2041-01-29 (Bikram Sambat calendar), Kathmandu Metropolitan City-1, `PUBLIC_NONGOVERNMENT_JOINTVENTURE_NEPALI_FOREIGN`, isRokka false.
  - `"Ncell"` → 3 hits, including Ncell Axiata, reg. 239567, 2058-03-07, **isRokka true**.
  - `companyRegistrationNumber:"239567"` → exactly Ncell Axiata.
  - `"Nabil"` → 25 loosely related hits (fuzzy matching, apparently capped at 25).
  - Nepali "नबिल बैंक" → 0 hits this time; Nepali matching was not explored further.
  - Number "1" → an unrelated company (Loko Enterprises 351465), so number search on very short numbers is unreliable.
- **Response:** JSON `{"status":true,"message":"Basic Information list fetched successfully !!","data":[…]}`. Each record has 12 fields: names in English and Nepali, registration number in English and Nepali digits, registration date in Bikram Sambat (English and Nepali digits), company type, type description in English and Nepali, address, isRokka.

### Status values
- **No status field.** The only flag is `isRokka`; the UI shows a red "Rokka / रोक्का" badge, meaning a hold or freeze on the company. Treat it as distressed or needing review; I did not confirm what it means legally.
- Deregistered or struck-off companies are not distinguishable in this response.

### Key, limits, terms
- No key. No rate limit or terms found.
- **Verdict: unclear.** Email OCR before going live, as with Brunei.
- The legacy site `application.ocr.gov.np` would not connect (TLS error).

### Labour list
None found.

### Second sources
- **GLEIF:** 45.
- **OpenCorporates:** "Nepal Ministry of Industry – Office of the Company Registrar" listed, no count.

---

## Sri Lanka

**Tier: C.** It works in a real browser with no CAPTCHA. A JSON endpoint exists, but it carries a static token embedded in the public JavaScript bundle; I did not replay it. Once the Department of the Registrar of Companies (DRC) agrees to automated use, it becomes tier B.

### Findings
- **eROC:** https://eroc.drc.gov.lk/ is an Angular app. Its `main.3df60399873a45ecd918.js` (31 MB) sets `apiUrl:"https://erocapiV2.drc.gov.lk"`.
- **Name search request:** the page calls `POST https://erocapiV2.drc.gov.lk/api/v1/eroc/name/search[?page=n]` with body `{criteria:"1"|"2" ("Contains"/"Begins with"), searchtext, companyType, token:"<155-char static JWT from the bundle>"}`.
  - The response has `availableData` (with `meta.total` and `last_page`) and `notHasData`.
- **Why not tested:** I did not call it, because it relies on that embedded token. Whether DRC treats this as public use is unknown, so **ask DRC first**.
- **What the free search shows:** company name and registration number only, for example DIALOG AXIATA (PQ38) and DIALOG AXIATA DIGITAL INNOVATION FUND (PV126311) in the sheet's test. It is a name-availability tool. Company details and extracts need a login and a fee.
- **Other DRC endpoints seen in the bundle** (not tested): `/api/v1/eroc/name/search/society`, `/api/v1/get-companies-file-search`, `/api/v1/amalgamation-search-companies`.
- **Unreachable:** www.drc.gov.lk would not connect (000), and `docverify.drc.gov.lk` (document verification) was not tested.

### Search by
- **Name:** English, "Contains" or "Begins with".
- **Number:** formats like `PQ38` and `PV126311`, with letter prefixes by company type. I did not check the registration-number format further.

### Status values
None in the free search. It confirms existence only.

### Terms
Not found. **Unclear.**

### Lawful route
1. Ask DRC for permission or an API.
2. Until then, use a browser worker (tier C) or a guided self-check.

### Labour list
None found. The Sri Lanka Bureau of Foreign Employment (SLBFE) covers Sri Lankans going abroad.

### Second sources
- **GLEIF:** 205.
- **OpenCorporates:** "Sri Lanka Department of Registrar of Companies" listed, no count.

---

## Kyrgyzstan

**Tier: B.** Plain JSON GET, no key, no CAPTCHA. Contrary to the sheet, single-word name search works.

### Endpoint
- **Search:**
  - `GET https://record.minjust.gov.kg/register/api/v1/record?fullNameRu=<text>&operator=OR&page=0&size=50`. The base `REACT_APP_API_URL:"https://record.minjust.gov.kg/register"` comes from the bundle `static/js/main.6d6644c9.js`.
  - `size` is capped: a larger value returned `[{"field":"Optional[size]","error":"must be less than or equal to 50"}]`.
  - Other parameters seen working: `tin=<14 digits>` and `shortNameRu=`.
- **Single exact record:** `GET …/register/api/v1/register?query=<TIN>` (works by TIN; the name and registration code returned 404 "Record not found.").
- **PDF extract:** `GET …/register/api/v1/register/<TIN>/record`, which returned a 145 KB `application/pdf`.

### Tests (scripts `esa\kgq.py`, `kgq2.py`)
- `tin=02102199410075` → 1 record: `fullName.ru` "Открытое акционерное общество \"Кыргызтелеком\"", `number` "1292-3300-ОАО", `statNo` (OKPO code) "01211803", `orderDate` "2025-08-26", `state` "REREGISTERED".
- `fullNameRu=Кыргызтелеком&operator=OR` → **71 hits**, with Kyrgyztelecom first, and its branches and related firms after it.
- The full name with `operator=AND` → 5 hits.
- `Банк` → 723 hits. `Строй` → 5,405. `Мегаком` → 4, including "ОсОО "MegaCom" "МегаКом"". The two-word phrase "Айыл Банк" → 0, so search on one distinctive word.
- **The sheet's "bare word returned 0" was almost certainly a client encoding problem.** I reproduced exactly that 0 with curl under Git Bash, where Cyrillic is mangled; the same query sent as proper UTF-8 from Python returned 71.
- **Connectivity:** `register.minjust.gov.kg` (the older host) timed out on port 443. `record.minjust.gov.kg` worked over HTTPS and HTTP, although its first attempt also failed, so expect flakiness.

### Records
- **Fields:** `id`, `fullName` {ky, ru, en (null)}, `number`, `tin`, `statNo`, `orderDate`, `executive`, `state`, `status`, `observation`, `storage`, `volume`, `migrationId`, `model`.
- **Personal data:** `executive` is the director's name. Drop it.
- **Pagination:** Spring style (`totalElements`, `totalPages`, `content`).

### Status values seen
- `REGISTERED` and `REREGISTERED`: active.
- `LIQUIDATED`: closed.
- `UNKNOWN`: map to unknown.
- `status` was null in every record seen.
- The full enumeration was not found; other values (for example a liquidation-in-progress state) may exist. Keep the raw-value alert from build-plan section 1.4.

### Search by
- **TIN:** 14 digits, exact.
- **Name:** Russian, contains-style, on single words. Kyrgyz names also come back in the results. Latin brand names inside the name sometimes match ("MegaCom").
- **Registration number:** formats like "1292-3300-ОАО" did not work in `/register?query=`; untested on `/record`.

### Terms and open data
- No terms found on record.minjust.gov.kg. **Unclear**; write to the Ministry of Justice.
- **Open data:** a search of the data.gov.kg CKAN API (CKAN is the portal software) for "юридических" (legal entities) found only the Ministry of Justice's "Объявление о реорганизации, лик. юр. лиц…" (notices of reorganisation and liquidation of legal entities, updated 19 Jun 2026). There is no full-register dataset.
- **Tunduk (the state data-exchange system):** for government bodies and registered participants; not usable by a foreign NGO. Not verified in a document.

### Labour list
- **None found.** Per 24.kg news (not official), work permits and the foreign-labour quota passed from the Ministry of Labour (МТСОМ) to the Ministry of Foreign Affairs in 2025, and the 2027 quota was raised to 120,000. No public employer list exists.
- **Coverage gap:** individual entrepreneurs are registered with the tax service, not in this register (per a third-party guide; not verified).

### Second sources
- **GLEIF:** 91.
- **OpenCorporates:** "Kyrgyzstan Ministry of Justice – Register of Legal Entities" listed, no count.

---

## Summary

- **Japan: A.** Free monthly NTA bulk CSV (257 MB, Unicode, no key) plus daily diffs, loaded into Postgres. Search by the 13-digit corporate number with its check digit, or by Japanese name; a free Web-API ID takes 2–4 weeks. Labour side: OTIT supervising-organisation Excel files (shows which take BGD workers; ask OTIT's permission) and the ISA SSW support-organisation Excel (PDL 1.0).
- **South Korea: A, partly.** The NPS workplace CSV (no key, monthly, 115 MB) gives Korean name, enrolled or withdrawn status and a 6-digit number prefix. The NTS status API (number only, 100 per call) needs a data.go.kr key that only Korean nationals or Korean-registered businesses can get, so it needs a Korean partner. There is no EPS employer list, but the EPS contract carries the 10-digit number.
- **Taiwan: A.** The GCIS JSON API works from abroad with no key, by 8-digit number or Chinese name (status filter required), and has 33 official status codes. File the IP-registration notification before going live; the test APIs already refuse unregistered IPs. The broker search has a CAPTCHA.
- **China: D.** GSXT and Credit China block with JS challenges and CAPTCHA, and GSXT would not even connect. Use a guided screenshot check plus offline validation of the USCC check character; paid aggregators are unofficial.
- **India: E today (A on paper).** MCA search needs a login. The data.gov.in company-master API (keyed, exact match, unknown staleness) timed out from our network and from Firecrawl, and the key needs an Indian government login. Retry from Render; GLEIF to CIN is the best bridge.
- **Nepal: B.** OCR CAMIS JSON POST (no key) by English name, Nepali name or registration number. The only status signal is the isRokka flag; terms are unknown, so email OCR.
- **Sri Lanka: C.** eROC is an Angular app. Its JSON name search uses a static token embedded in the bundle, which I did not replay, so ask DRC. It shows name and number only, with no status.
- **Kyrgyzstan: B.** Ministry of Justice JSON GET by TIN or by a single Russian name word (contains, operator=OR, size up to 50). States seen: REGISTERED, REREGISTERED, LIQUIDATED, UNKNOWN. The sheet's "needs the full name" was a client encoding problem. Terms unknown.
