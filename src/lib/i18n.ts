import type { Localized } from "./sitapur";
import type { Lang } from "./taxonomy";

export type { Lang };

/** Bilingual UI strings: [English, हिन्दी] */
const DICT = {
  "brand.name": ["Sitapur Samadhan", "सीतापुर समाधान"],
  "brand.tagline": ["Citizen grievance desk for Sitapur district", "सीतापुर ज़िले का नागरिक शिकायत मंच"],
  "nav.home": ["Home", "होम"],
  "nav.issues": ["Issues", "शिकायतें"],
  "nav.track": ["Track", "ट्रैक करें"],
  "nav.dashboard": ["Dashboard", "डैशबोर्ड"],
  "nav.officials": ["Officials' desk", "अधिकारी डेस्क"],
  "nav.about": ["How it works", "यह कैसे काम करता है"],
  "nav.report": ["Report an issue", "समस्या दर्ज करें"],
  "nav.menu": ["Menu", "मेन्यू"],
  "lang.toggle": ["हिन्दी", "English"],
  "lang.to": ["Switch to Hindi", "अंग्रेज़ी में देखें"],

  "strip.emergency": ["Emergency", "आपातकाल"],
  "strip.cm": ["CM Helpline", "मुख्यमंत्री हेल्पलाइन"],
  "strip.nagar": ["e-NagarSewa", "ई-नगरसेवा"],
  "strip.power": ["Electricity", "बिजली"],
  "strip.district": ["Sitapur, Uttar Pradesh", "सीतापुर, उत्तर प्रदेश"],

  "hero.kicker": ["Sitapur district · Uttar Pradesh", "सीतापुर ज़िला · उत्तर प्रदेश"],
  "hero.title": [
    "Broken road? Garbage? Leaking pipeline? Report it in a minute.",
    "टूटी सड़क? कचरा? पाइपलाइन लीक? एक मिनट में दर्ज करें।",
  ],
  "hero.sub": [
    "Your photo is sent straight to the government office responsible — Nagar Palika, Jal Nigam, PWD, Panchayat, MVVNL — with a fixed deadline and automatic escalation to the SDM and District Magistrate if nobody acts.",
    "आपकी फ़ोटो सीधे ज़िम्मेदार सरकारी दफ़्तर — नगर पालिका, जल निगम, पी.डब्ल्यू.डी., पंचायत, MVVNL — को जाती है, एक निश्चित समय-सीमा के साथ। समय पर काम न होने पर अपने-आप एसडीएम और जिलाधिकारी तक पहुँचती है।",
  ],
  "hero.cta": ["Report an issue", "समस्या दर्ज करें"],
  "hero.track": ["Track a complaint", "शिकायत ट्रैक करें"],
  "hero.chip1": ["12 departments auto-routed", "12 विभागों में स्वतः भेजाव"],
  "hero.chip2": ["Fixed deadline for every complaint", "हर शिकायत की तय समय-सीमा"],
  "hero.chip3": ["Escalation: SDM → District Magistrate", "एस्केलेशन: एसडीएम → जिलाधिकारी"],
  "hero.latest": ["Latest on the desk", "डेस्क पर ताज़ा शिकायतें"],
  "hero.viewAll": ["View all issues", "सभी शिकायतें देखें"],
  "hero.photo": ["Photo", "फ़ोटो"],

  "stats.total": ["Complaints filed", "कुल शिकायतें"],
  "stats.open": ["Open", "खुली"],
  "stats.resolved": ["Resolved", "निस्तारित"],
  "stats.overdue": ["Past deadline", "समय-सीमा पार"],
  "stats.avg": ["Avg. resolution time", "औसत निस्तारण समय"],
  "stats.departments": ["Departments alerted", "सूचित विभाग"],
  "stats.withinSla": ["fixed within deadline", "समय पर निस्तारित"],

  "home.categories.title": ["What is wrong?", "क्या समस्या है?"],
  "home.categories.sub": [
    "Pick a category — the app decides which office is responsible.",
    "श्रेणी चुनें — ऐप तय करेगा कि ज़िम्मेदार दफ़्तर कौन-सा है।",
  ],
  "home.recent.title": ["Recent complaints across the district", "ज़िले भर की ताज़ा शिकायतें"],
  "home.recent.sub": [
    "Every report is public, with its photo, deadline and current status.",
    "हर शिकायत फ़ोटो, समय-सीमा और वर्तमान स्थिति के साथ सार्वजनिक है।",
  ],
  "home.how.title": ["How your photo reaches the government", "आपकी फ़ोटो सरकार तक कैसे पहुँचती है"],
  "home.how.1.t": ["Click a photo, mark the spot", "फ़ोटो खींचें, जगह चिह्नित करें"],
  "home.how.1.d": [
    "Choose the problem, the tehsil and the town or block. The map pin gives the exact location.",
    "समस्या, तहसील और शहर या ब्लॉक चुनें। मैप पर पिन से सटीक जगह दर्ज होती है।",
  ],
  "home.how.2.t": ["The app finds the right office", "ऐप सही दफ़्तर ढूँढता है"],
  "home.how.2.d": [
    "A town road goes to the Nagar Palika, a village road to the Gram Panchayat, a pipeline to Jal Nigam — with a copy to other offices so it is not bounced around.",
    "शहर की सड़क नगर पालिका को, गाँव की सड़क ग्राम पंचायत को, पाइपलाइन जल निगम को — और दूसरे दफ़्तरों को प्रतिलिपि, ताकि शिकायत इधर-उधर न भटके।",
  ],
  "home.how.3.t": ["Officials see it with a deadline", "अधिकारी समय-सीमा के साथ देखते हैं"],
  "home.how.3.d": [
    "The complaint lands on the department's desk, sorted by urgency, with the hours left to act.",
    "शिकायत विभाग के डेस्क पर प्राथमिकता के क्रम में पहुँचती है, और काम के लिए बचे घंटे दिखते हैं।",
  ],
  "home.how.4.t": ["No action? It escalates", "काम न हो तो ऊपर जाती है"],
  "home.how.4.d": [
    "When the deadline passes, the report moves up to the SDM and then the District Magistrate. You can also escalate it yourself.",
    "समय-सीमा निकलने पर शिकायत एसडीएम और फिर जिलाधिकारी के पास जाती है। आप ख़ुद भी एस्केलेट कर सकते हैं।",
  ],
  "home.channels.title": ["Official government channels", "सरकारी आधिकारिक माध्यम"],
  "home.channels.sub": [
    "This app prepares and tracks your complaint. For an official record, also file it on these government channels with the reference number shown on your report.",
    "यह ऐप आपकी शिकायत तैयार करता और ट्रैक करता है। आधिकारिक रिकॉर्ड के लिए अपनी शिकायत के रेफ़रेंस नंबर के साथ इन सरकारी माध्यमों पर भी दर्ज करें।",
  ],

  "common.loading": ["Loading…", "लोड हो रहा है…"],
  "common.error": ["Something went wrong. Please try again.", "कुछ गड़बड़ हुई। कृपया फिर से कोशिश करें।"],
  "common.retry": ["Try again", "फिर से कोशिश करें"],
  "common.back": ["Back", "वापस"],
  "common.copy": ["Copy", "कॉपी करें"],
  "common.copied": ["Copied", "कॉपी हो गया"],
  "common.share": ["Share", "शेयर करें"],
  "common.print": ["Print letter", "पत्र प्रिंट करें"],
  "common.anonymous": ["Anonymous citizen", "गुमनाम नागरिक"],
  "common.urban": ["Town", "शहर"],
  "common.rural": ["Village", "गाँव"],
  "common.tehsil": ["Tehsil", "तहसील"],
  "common.block": ["Block", "ब्लॉक"],
  "common.town": ["Town", "शहर"],
  "common.severity": ["Severity", "गंभीरता"],
  "common.status": ["Status", "स्थिति"],
  "common.department": ["Department", "विभाग"],
  "common.deadline": ["Deadline", "समय-सीमा"],
  "common.dueIn": ["Due in", "बाक़ी समय"],
  "common.overdueBy": ["Overdue by", "विलंब"],
  "common.reportedBy": ["Reported by", "दर्ज करने वाले"],
  "common.support": ["I face this too", "मुझे भी यह समस्या है"],
  "common.supported": ["Supported", "समर्थन दिया"],
  "common.supporters": ["citizens affected", "नागरिक प्रभावित"],
  "common.escalate": ["Escalate to senior officer", "वरिष्ठ अधिकारी को भेजें"],
  "common.escalated": ["Escalated", "एस्केलेट की गई"],
  "common.resolved": ["Resolved", "निस्तारित"],
  "common.open": ["Open", "खुली"],
  "common.all": ["All", "सभी"],
  "common.select": ["Select", "चुनें"],
  "common.optional": ["optional", "वैकल्पिक"],
  "common.required": ["required", "आवश्यक"],
  "common.hours": ["hours", "घंटे"],
  "common.days": ["days", "दिन"],
  "common.at": ["at", "पर"],
  "common.close": ["Close", "बंद करें"],
  "common.viewDetails": ["View details", "पूरा विवरण"],
  "common.noResults": ["No complaints match these filters.", "इन फ़िल्टर से कोई शिकायत मेल नहीं खाती।"],
  "common.copiedTo": ["Also marked to", "साथ में सूचित"],
  "common.since": ["since", "से"],

  "form.title": ["Report a civic problem", "नागरिक समस्या दर्ज करें"],
  "form.sub": [
    "One photo and the location are enough. The app fills in the rest.",
    "एक फ़ोटो और जगह काफ़ी है। बाक़ी ऐप भर देगा।",
  ],
  "form.step1": ["1. Photo of the problem", "1. समस्या की फ़ोटो"],
  "form.photo.hint": [
    "Tap to take a photo or choose from the gallery. It is compressed automatically.",
    "फ़ोटो खींचने या गैलरी से चुनने के लिए टैप करें। यह अपने-आप छोटी हो जाएगी।",
  ],
  "form.photo.label": ["Take a photo or choose from the gallery", "फ़ोटो खींचें या गैलरी से चुनें"],
  "form.photo.change": ["Change photo", "फ़ोटो बदलें"],
  "form.photo.uploading": ["Uploading photo…", "फ़ोटो अपलोड हो रही है…"],
  "form.photo.uploaded": ["Photo uploaded", "फ़ोटो अपलोड हो गई"],
  "form.photo.error": [
    "Please upload a JPG, PNG or WebP photo under 8 MB.",
    "कृपया 8 MB से छोटी JPG, PNG या WebP फ़ोटो चुनें।",
  ],
  "form.step2": ["2. What is wrong?", "2. क्या समस्या है?"],
  "form.category": ["Category", "श्रेणी"],
  "form.roadKind": ["Which road is it?", "यह कौन-सी सड़क है?"],
  "form.road.local": ["Street / ward road (local body)", "गली / वार्ड की सड़क (स्थानीय निकाय)"],
  "form.road.district": ["District or State road (PWD)", "ज़िला या राज्य मार्ग (पी.डब्ल्यू.डी.)"],
  "form.road.national": ["National Highway (NHAI)", "राष्ट्रीय राजमार्ग (NHAI)"],
  "form.title.label": ["Short title", "छोटा शीर्षक"],
  "form.title.ph": ["e.g. Potholes near the bus stand", "जैसे: बस स्टैंड के पास बड़े गड्ढे"],
  "form.desc.label": ["Details", "विवरण"],
  "form.desc.ph": [
    "Since when, how bad is it, who is affected. You can write in Hindi or English.",
    "कब से है, कितनी गंभीर है, कौन प्रभावित है। हिन्दी या अंग्रेज़ी में लिख सकते हैं।",
  ],
  "form.severity": ["How serious is it?", "यह कितनी गंभीर है?"],
  "form.step3": ["3. Where is it?", "3. कहाँ है?"],
  "form.areaType": ["Area", "क्षेत्र"],
  "form.areaType.urban": ["In a town", "शहर में"],
  "form.areaType.rural": ["In a village", "गाँव में"],
  "form.town": ["Town", "शहर"],
  "form.block": ["Block", "ब्लॉक"],
  "form.locality": ["Locality / landmark", "मोहल्ला / पहचान चिह्न"],
  "form.locality.ph": ["e.g. Near Ilasiya Park, Lalbagh Road", "जैसे: इलसिया पार्क के पास, लालबाग रोड"],
  "form.map.hint": [
    "Tap the map to drop a pin at the exact spot (optional).",
    "सटीक जगह पर पिन लगाने के लिए मैप पर टैप करें (वैकल्पिक)।",
  ],
  "form.locate": ["Use my location", "मेरी जगह इस्तेमाल करें"],
  "form.locating": ["Finding your location…", "आपकी जगह खोजी जा रही है…"],
  "form.locate.error": [
    "Could not get your location. Please drop a pin on the map instead.",
    "आपकी जगह नहीं मिल पाई। कृपया मैप पर पिन लगाएँ।",
  ],
  "form.locate.outside": [
    "You seem to be outside Sitapur district. Drop a pin on the map instead.",
    "आप सीतापुर ज़िले से बाहर लगते हैं। कृपया मैप पर पिन लगाएँ।",
  ],
  "form.pin.set": ["Pin placed", "पिन लगाया गया"],
  "form.pin.clear": ["Remove pin", "पिन हटाएँ"],
  "form.step4": ["4. Your name (optional)", "4. आपका नाम (वैकल्पिक)"],
  "form.name": ["Name", "नाम"],
  "form.phone": ["Mobile number", "मोबाइल नंबर"],
  "form.phone.hint": [
    "Used only if the department needs to reach you. Never shown publicly.",
    "केवल तभी इस्तेमाल होगा जब विभाग आपसे संपर्क करना चाहे। सार्वजनिक नहीं किया जाएगा।",
  ],
  "form.anonymous": ["Post without my name", "बिना नाम के दर्ज करें"],
  "form.routing.title": ["Where this complaint will go", "यह शिकायत कहाँ जाएगी"],
  "form.routing.office": ["Office", "कार्यालय"],
  "form.routing.officer": ["First officer", "पहले अधिकारी"],
  "form.routing.deadline": ["Must be fixed within", "इतने समय में समाधान होना चाहिए"],
  "form.routing.ladder": ["If no action is taken", "काम न होने पर"],
  "form.routing.level": ["Level", "स्तर"],
  "form.submit": ["Submit complaint", "शिकायत दर्ज करें"],
  "form.submitting": ["Submitting…", "दर्ज हो रही है…"],
  "form.required": ["Please fill the highlighted fields.", "कृपया चिह्नित फ़ील्ड भरें।"],
  "form.error.title": ["Please add a photo of the problem.", "कृपया समस्या की फ़ोटो जोड़ें।"],
  "form.error.category": ["Please choose a category.", "कृपया श्रेणी चुनें।"],
  "form.error.titleText": ["Please write a short title (at least 5 characters).", "कृपया छोटा शीर्षक लिखें (कम से कम 5 अक्षर)।"],
  "form.error.desc": ["Please add a few details (at least 10 characters).", "कृपया कुछ विवरण लिखें (कम से कम 10 अक्षर)।"],
  "form.error.tehsil": ["Please choose a tehsil.", "कृपया तहसील चुनें।"],
  "form.error.place": ["Please choose a town or block.", "कृपया शहर या ब्लॉक चुनें।"],
  "form.error.locality": ["Please write the locality or a landmark.", "कृपया मोहल्ला या पहचान चिह्न लिखें।"],
  "form.error.phone": ["Please enter a valid 10-digit mobile number.", "कृपया सही 10 अंकों का मोबाइल नंबर लिखें।"],
  "form.error.submit": ["Could not submit the complaint.", "शिकायत दर्ज नहीं हो सकी।"],
  "form.error.rate": [
    "Too many complaints from this device. Please wait an hour and try again.",
    "इस डिवाइस से बहुत सारी शिकायतें दर्ज हुईं। कृपया एक घंटे बाद कोशिश करें।",
  ],
  "form.success.title": ["Complaint registered", "शिकायत दर्ज हो गई"],
  "form.success.sub": [
    "It is now on the desk of the office below. Save the reference number to track it.",
    "यह नीचे दिए कार्यालय के डेस्क पर पहुँच गई है। ट्रैक करने के लिए रेफ़रेंस नंबर सँभाल कर रखें।",
  ],
  "form.success.ref": ["Reference number", "रेफ़रेंस नंबर"],
  "form.success.open": ["Open complaint page", "शिकायत पृष्ठ खोलें"],
  "form.success.new": ["Report another issue", "दूसरी समस्या दर्ज करें"],
  "form.saved": ["Saved on this device", "इस डिवाइस पर सहेजा गया"],

  "feed.title": ["Complaints in Sitapur district", "सीतापुर ज़िले की शिकायतें"],
  "feed.sub": [
    "Public register of every complaint, its deadline and what the department has done.",
    "हर शिकायत, उसकी समय-सीमा और विभाग की कार्यवाही का सार्वजनिक रजिस्टर।",
  ],
  "feed.search": ["Search title, locality or reference no.", "शीर्षक, जगह या रेफ़रेंस नंबर खोजें"],
  "feed.category": ["Category", "श्रेणी"],
  "feed.tehsil": ["Tehsil", "तहसील"],
  "feed.status": ["Status", "स्थिति"],
  "feed.area": ["Area", "क्षेत्र"],
  "feed.department": ["Department", "विभाग"],
  "feed.sort": ["Sort", "क्रम"],
  "feed.sort.newest": ["Newest first", "नवीनतम पहले"],
  "feed.sort.urgent": ["Most urgent", "सबसे ज़रूरी"],
  "feed.sort.supported": ["Most supported", "सबसे अधिक समर्थित"],
  "feed.sort.overdue": ["Deadline nearest", "समय-सीमा नज़दीक"],
  "feed.view.list": ["List", "सूची"],
  "feed.view.map": ["Map", "मैप"],
  "feed.results": ["complaints", "शिकायतें"],
  "feed.reset": ["Reset filters", "फ़िल्टर हटाएँ"],
  "feed.status.open": ["Open", "खुली"],
  "feed.map.hint": ["Tap a pin to open the complaint.", "शिकायत खोलने के लिए पिन पर टैप करें।"],
  "feed.my": ["My complaints", "मेरी शिकायतें"],

  "detail.back": ["All complaints", "सभी शिकायतें"],
  "detail.ref": ["Reference", "रेफ़रेंस"],
  "detail.reported": ["Reported", "दर्ज"],
  "detail.deadline": ["Deadline", "समय-सीमा"],
  "detail.assignedTo": ["Assigned to", "सौंपा गया"],
  "detail.routing": ["Who is responsible", "ज़िम्मेदार कौन है"],
  "detail.office": ["Office", "कार्यालय"],
  "detail.officer": ["First officer", "पहले अधिकारी"],
  "detail.ladder": ["Escalation ladder", "एस्केलेशन क्रम"],
  "detail.ladder.now": ["Current level", "वर्तमान स्तर"],
  "detail.ladder.after": ["takes over after", "के बाद ज़िम्मेदारी"],
  "detail.timeline": ["Action taken", "की गई कार्यवाही"],
  "detail.timeline.empty": ["No action recorded yet.", "अभी कोई कार्यवाही दर्ज नहीं है।"],
  "detail.resolution": ["Resolution reported by the department", "विभाग द्वारा बताया गया समाधान"],
  "detail.before": ["Reported", "दर्ज"],
  "detail.after": ["After", "बाद में"],
  "detail.forward": ["Take it to the government", "सरकार के पास ले जाएँ"],
  "detail.forward.sub": [
    "Use this ready complaint letter on official channels. Quote the reference number so both records can be matched.",
    "इस तैयार शिकायत-पत्र को आधिकारिक माध्यमों पर इस्तेमाल करें। दोनों रिकॉर्ड मिल सकें, इसके लिए रेफ़रेंस नंबर ज़रूर लिखें।",
  ],
  "detail.letter": ["Complaint letter", "शिकायत-पत्र"],
  "detail.helplines": ["Helplines", "हेल्पलाइन"],
  "detail.portals": ["Online portals", "ऑनलाइन पोर्टल"],
  "detail.escalate.hint": [
    "Not fixed yet? Send it to the next senior officer with one tap.",
    "अभी ठीक नहीं हुआ? एक टैप में अगले वरिष्ठ अधिकारी को भेजें।",
  ],
  "detail.escalate.done": [
    "Escalated. The senior officer's level is now highlighted in the ladder.",
    "एस्केलेट हो गई। वरिष्ठ अधिकारी का स्तर अब क्रम में चिह्नित है।",
  ],
  "detail.escalate.early": [
    "You can escalate once the deadline has passed or 24 hours have gone by.",
    "समय-सीमा बीतने या 24 घंटे होने के बाद एस्केलेट कर सकते हैं।",
  ],
  "detail.escalate.closed": ["This complaint is closed.", "यह शिकायत बंद हो चुकी है।"],
  "detail.notFound": ["No complaint found with this reference number.", "इस रेफ़रेंस नंबर की कोई शिकायत नहीं मिली।"],
  "detail.location": ["Location", "स्थान"],
  "detail.photo": ["Photo evidence", "फ़ोटो साक्ष्य"],
  "detail.shareText": ["See this complaint on Sitapur Samadhan", "सीतापुर समाधान पर यह शिकायत देखें"],
  "detail.reopen": ["Not satisfied? Call 1076 with the reference number.", "संतुष्ट नहीं? रेफ़रेंस नंबर के साथ 1076 पर कॉल करें।"],
  "detail.priority": ["Urgency score", "प्राथमिकता अंक"],
  "detail.allowed": ["Time allowed", "दिया गया समय"],

  "track.title": ["Track your complaint", "अपनी शिकायत ट्रैक करें"],
  "track.sub": [
    "Enter the reference number (for example STP-2026-00012).",
    "रेफ़रेंस नंबर लिखें (जैसे STP-2026-00012)।",
  ],
  "track.ph": ["STP-2026-00012", "STP-2026-00012"],
  "track.button": ["Track", "ट्रैक करें"],
  "track.mine.title": ["Complaints filed from this device", "इस डिवाइस से दर्ज शिकायतें"],
  "track.mine.empty": [
    "Nothing here yet. Complaints you file from this browser will appear here.",
    "अभी कुछ नहीं है। इस ब्राउज़र से दर्ज की गई शिकायतें यहाँ दिखेंगी।",
  ],
  "track.mine.clear": ["Clear list", "सूची साफ़ करें"],
  "track.example": ["Try a sample:", "उदाहरण देखें:"],

  "dash.title": ["District dashboard", "ज़िला डैशबोर्ड"],
  "dash.sub": [
    "How the district's offices are doing on citizen complaints — live from the register.",
    "ज़िले के दफ़्तर नागरिक शिकायतों पर कैसा काम कर रहे हैं — रजिस्टर से सीधा।",
  ],
  "dash.byStatus": ["Complaints by status", "स्थिति के अनुसार शिकायतें"],
  "dash.byCategory": ["Complaints by category", "श्रेणी के अनुसार शिकायतें"],
  "dash.byTehsil": ["Complaints by tehsil", "तहसील के अनुसार शिकायतें"],
  "dash.dept.title": ["Department performance", "विभाग का प्रदर्शन"],
  "dash.dept.sub": [
    "Sorted by the number of complaints that have crossed their deadline.",
    "समय-सीमा पार कर चुकी शिकायतों की संख्या के अनुसार क्रमबद्ध।",
  ],
  "dash.col.dept": ["Department", "विभाग"],
  "dash.col.total": ["Total", "कुल"],
  "dash.col.open": ["Open", "खुली"],
  "dash.col.resolved": ["Resolved", "निस्तारित"],
  "dash.col.overdue": ["Overdue", "विलंबित"],
  "dash.col.avg": ["Avg. hours", "औसत घंटे"],
  "dash.col.ontime": ["On time", "समय पर"],
  "dash.ontime": ["fixed within deadline", "समय-सीमा के भीतर"],
  "dash.legend": ["Legend", "संकेत"],
  "dash.noData": ["No data yet.", "अभी कोई डेटा नहीं।"],

  "off.login.title": ["Officials' desk", "अधिकारी डेस्क"],
  "off.login.sub": [
    "For officers of the Nagar Palika, Jal Nigam, PWD, Panchayat, MVVNL and other district offices.",
    "नगर पालिका, जल निगम, पी.डब्ल्यू.डी., पंचायत, MVVNL और अन्य ज़िला कार्यालयों के अधिकारियों के लिए।",
  ],
  "off.login.dept": ["Your office", "आपका कार्यालय"],
  "off.login.code": ["Access code", "एक्सेस कोड"],
  "off.login.button": ["Open desk", "डेस्क खोलें"],
  "off.login.error": ["Wrong access code.", "गलत एक्सेस कोड।"],
  "off.login.demo": [
    "Demo mode: use access code 1076. In a real deployment each office gets its own code.",
    "डेमो मोड: एक्सेस कोड 1076 इस्तेमाल करें। वास्तविक प्रयोग में हर कार्यालय का अपना कोड होगा।",
  ],
  "off.logout": ["Sign out", "साइन आउट"],
  "off.desk": ["Complaint desk", "शिकायत डेस्क"],
  "off.tab.new": ["New", "नई"],
  "off.tab.progress": ["In progress", "प्रगति पर"],
  "off.tab.overdue": ["Overdue", "विलंबित"],
  "off.tab.resolved": ["Resolved", "निस्तारित"],
  "off.tab.all": ["All", "सभी"],
  "off.ack": ["Acknowledge", "स्वीकार करें"],
  "off.start": ["Start work", "काम शुरू करें"],
  "off.resolve": ["Mark resolved", "निस्तारित करें"],
  "off.reject": ["Close", "बंद करें"],
  "off.reassign": ["Send to another department", "दूसरे विभाग को भेजें"],
  "off.assign": ["Assign engineer", "अभियंता सौंपें"],
  "off.note": ["Note for the citizen", "नागरिक के लिए नोट"],
  "off.note.ph": ["What was done, by whom, when", "क्या काम हुआ, किसने किया, कब"],
  "off.assignedTo": ["Engineer / staff name", "अभियंता / कर्मचारी का नाम"],
  "off.photo": ["Photo after the work", "काम के बाद की फ़ोटो"],
  "off.photo.optional": ["optional but recommended", "वैकल्पिक पर उपयोगी"],
  "off.save": ["Save update", "अपडेट सहेजें"],
  "off.cancel": ["Cancel", "रद्द करें"],
  "off.reject.reason": ["Why is it being closed?", "बंद करने का कारण?"],
  "off.reassign.to": ["Send to", "किसे भेजें"],
  "off.reassign.reason": ["Reason", "कारण"],
  "off.open": ["Open complaint", "शिकायत खोलें"],
  "off.none": ["Nothing in this queue.", "इस कतार में कुछ नहीं है।"],
  "off.actingAs": ["Signed in as", "लॉगिन:"],
  "off.allDepts": ["All departments (district control room)", "सभी विभाग (ज़िला नियंत्रण कक्ष)"],
  "off.summary.new": ["Waiting for acknowledgement", "स्वीकार होने की प्रतीक्षा"],
  "off.summary.overdue": ["Past deadline", "समय-सीमा पार"],
  "off.summary.critical": ["Critical open", "अति-गंभीर खुली"],
  "off.summary.resolved": ["Resolved", "निस्तारित"],
  "off.done": ["Updated.", "अपडेट हो गया।"],
  "off.viewAs": ["Viewing", "देख रहे हैं"],

  "about.title": ["How Sitapur Samadhan works", "सीतापुर समाधान कैसे काम करता है"],
  "about.sub": [
    "A citizen-run complaint register for Sitapur district. It does not replace government portals — it makes sure the right office gets the right information quickly, and that the clock is visible to everyone.",
    "सीतापुर ज़िले का नागरिकों द्वारा चलाया जाने वाला शिकायत रजिस्टर। यह सरकारी पोर्टलों की जगह नहीं लेता — बस यह सुनिश्चित करता है कि सही दफ़्तर को सही जानकारी जल्दी मिले और घड़ी सबको दिखे।",
  ],
  "about.depts.title": ["Who handles what in Sitapur", "सीतापुर में कौन-सा दफ़्तर क्या देखता है"],
  "about.depts.sub": [
    "These are the offices the app routes complaints to, based on the district's administrative structure.",
    "ज़िले के प्रशासनिक ढाँचे के अनुसार ऐप इन्हीं दफ़्तरों को शिकायत भेजता है।",
  ],
  "about.geo.title": ["The district at a glance", "एक नज़र में ज़िला"],
  "about.geo.sub": [
    "7 tehsils, 19 blocks and 11 town bodies. Choose the tehsil first, then the town or the block.",
    "7 तहसील, 19 ब्लॉक और 11 नगर निकाय। पहले तहसील चुनें, फिर शहर या ब्लॉक।",
  ],
  "about.sla.title": ["Deadlines by category", "श्रेणी के अनुसार समय-सीमा"],
  "about.sla.sub": [
    "Standard time allowed for a complaint of medium severity. High and critical complaints get shorter deadlines.",
    "मध्यम गंभीरता की शिकायत के लिए मानक समय। गंभीर और अति-गंभीर शिकायतों की समय-सीमा कम होती है।",
  ],
  "about.sla.town": ["Town", "शहर"],
  "about.sla.village": ["Village", "गाँव"],
  "about.faq.title": ["Common questions", "आम सवाल"],
  "about.faq1.q": ["Is this an official government app?", "क्या यह सरकारी ऐप है?"],
  "about.faq1.a": [
    "No. It is a citizen initiative. It routes and tracks complaints and gives you a ready letter for official channels such as Jansunwai (1076) and e-NagarSewa (1533).",
    "नहीं। यह नागरिकों की पहल है। यह शिकायत सही दफ़्तर तक पहुँचाता है, ट्रैक करता है और जनसुनवाई (1076) व ई-नगरसेवा (1533) जैसे आधिकारिक माध्यमों के लिए तैयार पत्र देता है।",
  ],
  "about.faq2.q": ["What happens after I report?", "शिकायत दर्ज करने के बाद क्या होता है?"],
  "about.faq2.a": [
    "The complaint appears on the department's desk with a deadline. The department acknowledges it, starts work and finally uploads what was done. If the deadline passes, the complaint is flagged and escalates to the SDM and then the District Magistrate.",
    "शिकायत विभाग के डेस्क पर समय-सीमा के साथ दिखती है। विभाग उसे स्वीकार करता है, काम शुरू करता है और अंत में की गई कार्यवाही दर्ज करता है। समय-सीमा बीतने पर शिकायत चिह्नित होकर एसडीएम और फिर जिलाधिकारी तक जाती है।",
  ],
  "about.faq3.q": ["Will my phone number be shown?", "क्या मेरा मोबाइल नंबर दिखेगा?"],
  "about.faq3.a": [
    "Never. Only your name (or 'Anonymous citizen' if you choose) is shown on the complaint page.",
    "कभी नहीं। शिकायत पृष्ठ पर केवल आपका नाम (या 'गुमनाम नागरिक') दिखता है।",
  ],
  "about.faq4.q": ["What if the wrong department gets it?", "गलत विभाग के पास चली गई तो?"],
  "about.faq4.a": [
    "The app copies other likely offices on the complaint, and the official desk can re-route it with a note. The deadline does not reset.",
    "ऐप संभावित दूसरे दफ़्तरों को भी प्रतिलिपि भेजता है, और अधिकारी डेस्क उसे नोट के साथ दूसरे विभाग को भेज सकता है। समय-सीमा रीसेट नहीं होती।",
  ],
  "about.faq5.q": ["What should I do in an emergency?", "आपात स्थिति में क्या करें?"],
  "about.faq5.a": [
    "Call 112 for police or fire, 1912 for a live wire, or 1076 for the CM Helpline. Do not wait for the app.",
    "पुलिस या आग के लिए 112, खुले तार के लिए 1912, या मुख्यमंत्री हेल्पलाइन 1076 पर कॉल करें। ऐप का इंतज़ार न करें।",
  ],
  "about.disclaimer.title": ["Important", "महत्वपूर्ण"],
  "about.disclaimer": [
    "This is not an official government website. It is not affiliated with the District Administration, Sitapur or the Government of Uttar Pradesh. Helpline numbers and portals are listed for convenience; offices and jurisdictions can change.",
    "यह कोई आधिकारिक सरकारी वेबसाइट नहीं है। इसका ज़िला प्रशासन सीतापुर या उत्तर प्रदेश सरकार से कोई संबंध नहीं है। हेल्पलाइन नंबर और पोर्टल केवल सुविधा के लिए दिए गए हैं; कार्यालय और अधिकार-क्षेत्र बदल सकते हैं।",
  ],
  "about.helpline": ["Helpline", "हेल्पलाइन"],
  "about.portal": ["Portal", "पोर्टल"],
  "about.handles": ["Handles", "देखता है"],
  "about.blocks": ["Blocks", "ब्लॉक"],
  "about.towns": ["Town bodies", "नगर निकाय"],
  "about.constituency": ["Assembly constituency", "विधानसभा क्षेत्र"],
  "about.openMap": ["View on map", "मैप पर देखें"],

  "footer.about": [
    "Citizen complaint & monitoring platform for Sitapur district, Uttar Pradesh.",
    "सीतापुर ज़िले, उत्तर प्रदेश का नागरिक शिकायत एवं निगरानी मंच।",
  ],
  "footer.disclaimer": [
    "Not an official government website. Built for citizens of Sitapur.",
    "यह आधिकारिक सरकारी वेबसाइट नहीं है। सीतापुर के नागरिकों के लिए बनाया गया।",
  ],
  "footer.emergency": ["In an emergency call 112", "आपात स्थिति में 112 पर कॉल करें"],
  "footer.links": ["Quick links", "त्वरित लिंक"],
  "footer.official": ["Official portals", "आधिकारिक पोर्टल"],
} as const;

export type DictKey = keyof typeof DICT;

/** Translate a dictionary key. */
export function t(key: DictKey, lang: Lang): string {
  return DICT[key][lang === "hi" ? 1 : 0];
}

/** Pick the right language from a {en, hi} pair. */
export function tr(s: Localized, lang: Lang): string {
  return s[lang];
}

/** "2 h ago" / "2 घं पहले" */
export function timeAgo(iso: string | Date, lang: Lang, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (lang === "hi") {
    if (mins < 2) return "अभी";
    if (mins < 60) return `${mins} मिनट पहले`;
    const h = Math.round(mins / 60);
    if (h < 24) return `${h} घंटे पहले`;
    const d = Math.round(h / 24);
    return d === 1 ? "कल" : `${d} दिन पहले`;
  }
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

/** "3 d 4 h" / "3 दिन 4 घं" — duration in hours (absolute value). */
export function formatDuration(hours: number, lang: Lang): string {
  const abs = Math.abs(hours);
  const d = Math.floor(abs / 24);
  const h = Math.floor(abs % 24);
  const m = Math.floor((abs - Math.floor(abs)) * 60);
  const parts: string[] = [];
  if (lang === "hi") {
    if (d > 0) parts.push(`${d} दिन`);
    if (h > 0 || d === 0) parts.push(`${h} घं`);
    if (d === 0 && h < 6 && m > 0) parts.push(`${m} मि`);
  } else {
    if (d > 0) parts.push(`${d}d`);
    if (h > 0 || d === 0) parts.push(`${h}h`);
    if (d === 0 && h < 6 && m > 0) parts.push(`${m}m`);
  }
  return parts.join(" ");
}

/** "12 Apr 2026, 4:30 pm" */
export function formatDateTime(iso: string | Date, lang: Lang): string {
  const d = new Date(iso);
  return d.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** "24 hours" / "7 days" for an SLA value */
export function formatSla(hours: number, lang: Lang): string {
  if (hours < 24) return lang === "hi" ? `${hours} घंटे` : `${hours} hours`;
  const d = Math.round(hours / 24);
  if (d === 1) return lang === "hi" ? "1 दिन" : "1 day";
  return lang === "hi" ? `${d} दिन` : `${d} days`;
}
