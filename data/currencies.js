/* Quirky dataset — ISO currency codes + names, and a locale-region → currency
   map for auto-detection. Formatting is done by Intl.NumberFormat, so no
   symbols or FX rates are needed here. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.currencies = [
    ["USD","US Dollar"],["EUR","Euro"],["GBP","British Pound"],["JPY","Japanese Yen"],["CNY","Chinese Yuan"],
    ["CAD","Canadian Dollar"],["AUD","Australian Dollar"],["NZD","New Zealand Dollar"],["CHF","Swiss Franc"],["SEK","Swedish Krona"],
    ["NOK","Norwegian Krone"],["DKK","Danish Krone"],["ISK","Icelandic Króna"],["PLN","Polish Złoty"],["CZK","Czech Koruna"],
    ["HUF","Hungarian Forint"],["RON","Romanian Leu"],["BGN","Bulgarian Lev"],["RSD","Serbian Dinar"],["UAH","Ukrainian Hryvnia"],
    ["RUB","Russian Ruble"],["BYN","Belarusian Ruble"],["TRY","Turkish Lira"],["GEL","Georgian Lari"],["AMD","Armenian Dram"],
    ["AZN","Azerbaijani Manat"],["KZT","Kazakhstani Tenge"],["UZS","Uzbekistani Som"],["KGS","Kyrgyzstani Som"],["TJS","Tajikistani Somoni"],
    ["INR","Indian Rupee"],["PKR","Pakistani Rupee"],["BDT","Bangladeshi Taka"],["LKR","Sri Lankan Rupee"],["NPR","Nepalese Rupee"],
    ["BTN","Bhutanese Ngultrum"],["MVR","Maldivian Rufiyaa"],["AFN","Afghan Afghani"],["MMK","Myanmar Kyat"],["THB","Thai Baht"],
    ["VND","Vietnamese Dong"],["KHR","Cambodian Riel"],["LAK","Lao Kip"],["MYR","Malaysian Ringgit"],["SGD","Singapore Dollar"],
    ["IDR","Indonesian Rupiah"],["PHP","Philippine Peso"],["BND","Brunei Dollar"],["HKD","Hong Kong Dollar"],["TWD","New Taiwan Dollar"],
    ["KRW","South Korean Won"],["MNT","Mongolian Tögrög"],["MOP","Macanese Pataca"],
    ["AED","UAE Dirham"],["SAR","Saudi Riyal"],["QAR","Qatari Riyal"],["KWD","Kuwaiti Dinar"],["BHD","Bahraini Dinar"],
    ["OMR","Omani Rial"],["ILS","Israeli New Shekel"],["JOD","Jordanian Dinar"],["LBP","Lebanese Pound"],["IQD","Iraqi Dinar"],
    ["IRR","Iranian Rial"],["SYP","Syrian Pound"],["YER","Yemeni Rial"],
    ["EGP","Egyptian Pound"],["MAD","Moroccan Dirham"],["TND","Tunisian Dinar"],["DZD","Algerian Dinar"],["LYD","Libyan Dinar"],
    ["NGN","Nigerian Naira"],["GHS","Ghanaian Cedi"],["XOF","West African CFA Franc"],["XAF","Central African CFA Franc"],
    ["KES","Kenyan Shilling"],["ETB","Ethiopian Birr"],["TZS","Tanzanian Shilling"],["UGX","Ugandan Shilling"],["RWF","Rwandan Franc"],
    ["ZAR","South African Rand"],["BWP","Botswana Pula"],["NAD","Namibian Dollar"],["ZMW","Zambian Kwacha"],["MWK","Malawian Kwacha"],
    ["MZN","Mozambican Metical"],["AOA","Angolan Kwanza"],["CDF","Congolese Franc"],["MUR","Mauritian Rupee"],["SCR","Seychellois Rupee"],
    ["MGA","Malagasy Ariary"],["SDG","Sudanese Pound"],["SOS","Somali Shilling"],["GMD","Gambian Dalasi"],["SLE","Sierra Leonean Leone"],
    ["MXN","Mexican Peso"],["GTQ","Guatemalan Quetzal"],["HNL","Honduran Lempira"],["NIO","Nicaraguan Córdoba"],["CRC","Costa Rican Colón"],
    ["PAB","Panamanian Balboa"],["BZD","Belize Dollar"],["SVC","Salvadoran Colón"],
    ["CUP","Cuban Peso"],["JMD","Jamaican Dollar"],["HTG","Haitian Gourde"],["DOP","Dominican Peso"],["BSD","Bahamian Dollar"],
    ["BBD","Barbadian Dollar"],["TTD","Trinidad & Tobago Dollar"],["XCD","East Caribbean Dollar"],["AWG","Aruban Florin"],["KYD","Cayman Islands Dollar"],["BMD","Bermudian Dollar"],
    ["COP","Colombian Peso"],["VES","Venezuelan Bolívar"],["GYD","Guyanese Dollar"],["SRD","Surinamese Dollar"],["BRL","Brazilian Real"],
    ["PEN","Peruvian Sol"],["BOB","Bolivian Boliviano"],["PYG","Paraguayan Guaraní"],["UYU","Uruguayan Peso"],["ARS","Argentine Peso"],["CLP","Chilean Peso"],
    ["FJD","Fijian Dollar"],["PGK","Papua New Guinean Kina"],["SBD","Solomon Islands Dollar"],["VUV","Vanuatu Vatu"],["WST","Samoan Tālā"],
    ["TOP","Tongan Paʻanga"],["XPF","CFP Franc"]
  ];

  // navigator.language region → currency (standard/typical).
  Quirky.data.regionCurrency = {
    US:"USD",CA:"CAD",MX:"MXN",GB:"GBP",IE:"EUR",FR:"EUR",DE:"EUR",ES:"EUR",PT:"EUR",IT:"EUR",NL:"EUR",BE:"EUR",LU:"EUR",
    AT:"EUR",FI:"EUR",GR:"EUR",CY:"EUR",MT:"EUR",SK:"EUR",SI:"EUR",EE:"EUR",LV:"EUR",LT:"EUR",HR:"EUR",
    CH:"CHF",LI:"CHF",SE:"SEK",NO:"NOK",DK:"DKK",IS:"ISK",PL:"PLN",CZ:"CZK",HU:"HUF",RO:"RON",BG:"BGN",RS:"RSD",UA:"UAH",
    RU:"RUB",BY:"BYN",TR:"TRY",GE:"GEL",AM:"AMD",AZ:"AZN",KZ:"KZT",UZ:"UZS",KG:"KGS",TJ:"TJS",
    IN:"INR",PK:"PKR",BD:"BDT",LK:"LKR",NP:"NPR",BT:"BTN",MV:"MVR",AF:"AFN",MM:"MMK",TH:"THB",VN:"VND",KH:"KHR",LA:"LAK",
    MY:"MYR",SG:"SGD",ID:"IDR",PH:"PHP",BN:"BND",HK:"HKD",TW:"TWD",KR:"KRW",JP:"JPY",CN:"CNY",MN:"MNT",MO:"MOP",
    AE:"AED",SA:"SAR",QA:"QAR",KW:"KWD",BH:"BHD",OM:"OMR",IL:"ILS",JO:"JOD",LB:"LBP",IQ:"IQD",IR:"IRR",SY:"SYP",YE:"YER",
    EG:"EGP",MA:"MAD",TN:"TND",DZ:"DZD",LY:"LYD",NG:"NGN",GH:"GHS",SN:"XOF",CI:"XOF",BF:"XOF",ML:"XOF",CM:"XAF",GA:"XAF",
    KE:"KES",ET:"ETB",TZ:"TZS",UG:"UGX",RW:"RWF",ZA:"ZAR",BW:"BWP",NA:"NAD",ZM:"ZMW",MW:"MWK",MZ:"MZN",AO:"AOA",CD:"CDF",
    MU:"MUR",SC:"SCR",MG:"MGA",SD:"SDG",SO:"SOS",GM:"GMD",SL:"SLE",
    GT:"GTQ",HN:"HNL",NI:"NIO",CR:"CRC",PA:"PAB",BZ:"BZD",SV:"USD",EC:"USD",PR:"USD",
    CU:"CUP",JM:"JMD",HT:"HTG",DO:"DOP",BS:"BSD",BB:"BBD",TT:"TTD",AG:"XCD",GD:"XCD",LC:"XCD",AW:"AWG",KY:"KYD",BM:"BMD",
    CO:"COP",VE:"VES",GY:"GYD",SR:"SRD",BR:"BRL",PE:"PEN",BO:"BOB",PY:"PYG",UY:"UYU",AR:"ARS",CL:"CLP",
    AU:"AUD",NZ:"NZD",FJ:"FJD",PG:"PGK",SB:"SBD",VU:"VUV",WS:"WST",TO:"TOP",NC:"XPF",PF:"XPF"
  };
})();
