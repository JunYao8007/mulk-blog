/* Fabric Kit Globe engine + world data (https://fabrickit.org/docs/globe), bundled for the Typecho theme. */
(function () {
'use strict';
/*
 * globe-countries.js — the world, for the Globe (globe-engine.js).
 *
 * Made from Natural Earth's 1:50m countries (public domain, naturalearthdata.com), with Crimea
 * drawn as part of Ukraine (Natural Earth's default shows it as Russia's).
 *
 *   COUNTRIES  every country, A to Z: [ISO 3166 code, name, latitude, longitude of where its label sits]
 *   WORLD      the land on a ½° grid (720 × 360, from 90°N and 180°W, row by row): each cell is 0 for sea,
 *              255 for land that isn't one of the countries (Antarctica, territories), or the country's
 *              place in COUNTRIES + 1. Run-length coded as [value, count] byte pairs, in base64.
 */
/** @type {[code: string, name: string, lat: number, lng: number][]} */
const COUNTRIES = [
  ["AF", "Afghanistan", 34.16, 66.5],
  ["AX", "Åland", 60.16, 19.87],
  ["AL", "Albania", 40.65, 20.11],
  ["DZ", "Algeria", 27.4, 2.81],
  ["AD", "Andorra", 42.55, 1.54],
  ["AO", "Angola", -12.18, 17.98],
  ["AG", "Antigua and Barbuda", 17.35, -61.79],
  ["AR", "Argentina", -33.5, -64.17],
  ["AM", "Armenia", 40.46, 44.8],
  ["AW", "Aruba", 12.52, -69.97],
  ["AU", "Australia", -24.13, 134.05],
  ["AT", "Austria", 47.52, 14.13],
  ["AZ", "Azerbaijan", 40.4, 47.21],
  ["BS", "Bahamas", 26.4, -77.15],
  ["BH", "Bahrain", 26.06, 50.55],
  ["BD", "Bangladesh", 24.21, 89.68],
  ["BB", "Barbados", 13.16, -59.57],
  ["BY", "Belarus", 53.82, 28.42],
  ["BE", "Belgium", 50.79, 4.8],
  ["BZ", "Belize", 17.2, -88.71],
  ["BJ", "Benin", 10.32, 2.35],
  ["BT", "Bhutan", 27.54, 90.04],
  ["BO", "Bolivia", -16.67, -64.59],
  ["BA", "Bosnia and Herzegovina", 44.09, 18.07],
  ["BW", "Botswana", -22.1, 24.18],
  ["BR", "Brazil", -12.1, -49.56],
  ["BN", "Brunei", 4.45, 114.55],
  ["BG", "Bulgaria", 42.51, 25.16],
  ["BF", "Burkina Faso", 12.67, -1.36],
  ["BI", "Burundi", -3.33, 29.92],
  ["KH", "Cambodia", 12.65, 104.5],
  ["CM", "Cameroon", 4.59, 12.47],
  ["CA", "Canada", 60.32, -101.91],
  ["CV", "Cape Verde", 15.07, -23.64],
  ["CF", "Central African Republic", 6.99, 20.91],
  ["TD", "Chad", 15.14, 18.65],
  ["CL", "Chile", -38.15, -72.32],
  ["CN", "China", 32.5, 106.34],
  ["CO", "Colombia", 3.37, -73.17],
  ["KM", "Comoros", -11.73, 43.32],
  ["CG", "Congo", 0.14, 15.9],
  ["CR", "Costa Rica", 10.07, -84.08],
  ["CI", "Côte d’Ivoire", 7.49, -5.57],
  ["HR", "Croatia", 45.81, 16.37],
  ["CU", "Cuba", 21.33, -77.98],
  ["CW", "Curaçao", 12.15, -68.92],
  ["CY", "Cyprus", 34.91, 33.08],
  ["CZ", "Czechia", 49.88, 15.38],
  ["DK", "Denmark", 55.97, 9.02],
  ["DJ", "Djibouti", 11.98, 42.5],
  ["DM", "Dominica", 15.46, -61.34],
  ["DO", "Dominican Republic", 19.1, -70.65],
  ["CD", "DR Congo", -1.86, 23.46],
  ["EC", "Ecuador", -1.26, -78.19],
  ["EG", "Egypt", 26.19, 29.45],
  ["SV", "El Salvador", 13.69, -88.89],
  ["GQ", "Equatorial Guinea", 2.33, 8.99],
  ["ER", "Eritrea", 15.79, 38.29],
  ["EE", "Estonia", 58.72, 25.87],
  ["SZ", "Eswatini", -26.53, 31.47],
  ["ET", "Ethiopia", 8.03, 39.09],
  ["FK", "Falkland Islands", -51.61, -58.74],
  ["FJ", "Fiji", -17.83, 177.98],
  ["FI", "Finland", 63.25, 27.28],
  ["FR", "France", 46.7, 2.55],
  ["GA", "Gabon", -0.44, 11.84],
  ["GM", "Gambia", 13.64, -15],
  ["GE", "Georgia", 41.87, 43.74],
  ["DE", "Germany", 50.96, 9.68],
  ["GH", "Ghana", 7.72, -1.04],
  ["GR", "Greece", 39.49, 21.73],
  ["GL", "Greenland", 74.32, -39.34],
  ["GD", "Grenada", 12.11, -61.68],
  ["GT", "Guatemala", 14.98, -90.5],
  ["GG", "Guernsey", 49.46, -2.56],
  ["GN", "Guinea", 10.62, -10.02],
  ["GW", "Guinea-Bissau", 12.16, -14.52],
  ["GY", "Guyana", 5.12, -58.94],
  ["HT", "Haiti", 19.26, -72.22],
  ["HN", "Honduras", 14.79, -86.89],
  ["HK", "Hong Kong", 22.45, 114.1],
  ["HU", "Hungary", 47.09, 19.45],
  ["IS", "Iceland", 64.78, -18.67],
  ["IN", "India", 22.69, 79.36],
  ["ID", "Indonesia", -0.95, 101.89],
  ["IR", "Iran", 32.17, 54.93],
  ["IQ", "Iraq", 33.09, 43.26],
  ["IE", "Ireland", 53.08, -7.8],
  ["IM", "Isle of Man", 54.22, -4.53],
  ["IL", "Israel", 30.91, 34.85],
  ["IT", "Italy", 44.73, 11.08],
  ["JM", "Jamaica", 18.14, -77.32],
  ["JP", "Japan", 36.14, 138.44],
  ["JE", "Jersey", 49.22, -2.09],
  ["JO", "Jordan", 30.81, 36.38],
  ["KZ", "Kazakhstan", 49.05, 68.69],
  ["KE", "Kenya", 0.55, 37.91],
  ["KI", "Kiribati", 1.82, -157.38],
  ["XK", "Kosovo", 42.59, 20.86],
  ["KW", "Kuwait", 29.41, 47.31],
  ["KG", "Kyrgyzstan", 41.67, 74.53],
  ["LA", "Laos", 19.43, 102.53],
  ["LV", "Latvia", 57.07, 25.46],
  ["LB", "Lebanon", 34.13, 35.99],
  ["LS", "Lesotho", -29.48, 28.25],
  ["LR", "Liberia", 6.45, -9.46],
  ["LY", "Libya", 26.64, 18.01],
  ["LI", "Liechtenstein", 47.11, 9.56],
  ["LT", "Lithuania", 55.1, 24.09],
  ["LU", "Luxembourg", 49.73, 6.08],
  ["MO", "Macau", 22.13, 113.56],
  ["MG", "Madagascar", -18.63, 46.7],
  ["MW", "Malawi", -13.39, 33.61],
  ["MY", "Malaysia", 2.53, 113.84],
  ["MV", "Maldives", 4.17, 73.51],
  ["ML", "Mali", 18.69, -2.04],
  ["MT", "Malta", 35.89, 14.43],
  ["MH", "Marshall Islands", 7.08, 171.19],
  ["MR", "Mauritania", 19.59, -9.74],
  ["MU", "Mauritius", -20.3, 57.57],
  ["MX", "Mexico", 23.92, -102.29],
  ["FM", "Micronesia", 6.89, 158.23],
  ["MD", "Moldova", 47.43, 28.49],
  ["MC", "Monaco", 43.74, 7.4],
  ["MN", "Mongolia", 46, 104.15],
  ["ME", "Montenegro", 42.8, 19.14],
  ["MA", "Morocco", 31.65, -7.19],
  ["MZ", "Mozambique", -13.94, 37.84],
  ["MM", "Myanmar", 21.57, 95.8],
  ["NA", "Namibia", -20.58, 17.11],
  ["NR", "Nauru", -0.52, 166.93],
  ["NP", "Nepal", 28.3, 83.64],
  ["NL", "Netherlands", 52.42, 5.61],
  ["NZ", "New Zealand", -39.76, 172.79],
  ["NI", "Nicaragua", 12.67, -85.07],
  ["NE", "Niger", 17.45, 9.5],
  ["NG", "Nigeria", 9.44, 7.5],
  ["KP", "North Korea", 39.89, 126.44],
  ["MK", "North Macedonia", 41.56, 21.56],
  ["NO", "Norway", 61.36, 9.68],
  ["OM", "Oman", 22.12, 57.34],
  ["PK", "Pakistan", 29.33, 68.55],
  ["PW", "Palau", 7.52, 134.58],
  ["PS", "Palestine", 32.05, 35.29],
  ["PA", "Panama", 8.72, -80.35],
  ["PG", "Papua New Guinea", -5.7, 143.91],
  ["PY", "Paraguay", -21.67, -60.15],
  ["PE", "Peru", -12.98, -72.9],
  ["PH", "Philippines", 11.2, 122.47],
  ["PL", "Poland", 51.99, 19.49],
  ["PT", "Portugal", 39.61, -8.27],
  ["QA", "Qatar", 25.24, 51.14],
  ["RO", "Romania", 45.73, 24.97],
  ["RU", "Russia", 58.25, 44.69],
  ["RW", "Rwanda", -1.9, 30.1],
  ["LC", "Saint Lucia", 13.89, -60.98],
  ["WS", "Samoa", -13.64, -172.44],
  ["SM", "San Marino", 43.93, 12.44],
  ["ST", "São Tomé and Principe", 0.97, 7.02],
  ["SA", "Saudi Arabia", 23.81, 44.7],
  ["SN", "Senegal", 15.14, -14.78],
  ["RS", "Serbia", 44.19, 20.79],
  ["SC", "Seychelles", -4.68, 55.48],
  ["SL", "Sierra Leone", 8.62, -11.76],
  ["SG", "Singapore", 1.37, 103.82],
  ["SX", "Sint Maarten", 18.04, -63.07],
  ["SK", "Slovakia", 48.73, 19.05],
  ["SI", "Slovenia", 46.06, 14.92],
  ["SB", "Solomon Islands", -8.03, 159.17],
  ["SO", "Somalia", 3.57, 45.19],
  ["ZA", "South Africa", -29.71, 23.67],
  ["KR", "South Korea", 36.38, 128.13],
  ["SS", "South Sudan", 7.23, 30.39],
  ["ES", "Spain", 40.09, -3.46],
  ["LK", "Sri Lanka", 7.58, 80.7],
  ["KN", "St Kitts and Nevis", 17.34, -62.76],
  ["VC", "St Vincent and the Grenadines", 13.09, -61.34],
  ["SD", "Sudan", 16.33, 29.26],
  ["SR", "Suriname", 4.14, -55.91],
  ["SE", "Sweden", 65.86, 19.02],
  ["CH", "Switzerland", 46.72, 7.46],
  ["SY", "Syria", 35.01, 38.28],
  ["TW", "Taiwan", 23.65, 120.87],
  ["TJ", "Tajikistan", 38.2, 72.59],
  ["TZ", "Tanzania", -6.05, 34.96],
  ["TH", "Thailand", 15.46, 101.07],
  ["TL", "Timor-Leste", -8.8, 125.85],
  ["TG", "Togo", 8.81, 1.06],
  ["TO", "Tonga", -21.21, -175.16],
  ["TT", "Trinidad and Tobago", 11, -60.92],
  ["TN", "Tunisia", 33.69, 9.01],
  ["TR", "Turkey", 39.35, 34.51],
  ["TM", "Turkmenistan", 39.86, 58.68],
  ["TV", "Tuvalu", -8.51, 179.21],
  ["UG", "Uganda", 1.97, 32.95],
  ["UA", "Ukraine", 49.72, 32.14],
  ["AE", "United Arab Emirates", 23.47, 54.55],
  ["GB", "United Kingdom", 54.4, -2.12],
  ["US", "United States", 39.54, -97.48],
  ["UY", "Uruguay", -32.96, -55.97],
  ["UZ", "Uzbekistan", 41.69, 64.01],
  ["VU", "Vanuatu", -15.37, 166.91],
  ["VA", "Vatican", 41.9, 12.45],
  ["VE", "Venezuela", 7.18, -64.6],
  ["VN", "Vietnam", 21.72, 105.39],
  ["EH", "Western Sahara", 23.97, -12.63],
  ["YE", "Yemen", 15.33, 45.87],
  ["ZM", "Zambia", -14.66, 26.4],
  ["ZW", "Zimbabwe", -18.91, 29.93],
];

const WORLD = "AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8Ax0gBAANIAwACSBkA/wD/AGQhAQACIQUAAiERAAIhBgAkSAUAA0gnAP8A/wBSIQUAAyEpAAxIAwACSAEABEgFAARIAgABSCYA/wD/AE4hNgAHSAUAAUhDAAJIBQAJSAYAj5oCAP8AnyEEAAYhBgACIQ0AASEZAAlITgACSBEAiJoFAEqaAgD/AFMhCAAFIQMAASENAAMhFAAGSGYAepoCAAGaAQABmgUABpoGAASaBQACmgMAOZoKAP8ATSEOAAEhAgACIQUAAiEaAAZIXwABSAUAR4wBAAGMAgADjAEAAowDACuaBAAGmgQAApoBAAGaAgABmgIAQ5oKAP8ATyESAAIhCAACIQ8AASEDAA1IWgACSAIAOYwHAAGMAQACjAQAAowCAAKMCwCDmgIAApoMAP8ANiEFABUhDwABIRIAFEhdADyMAQABjAcAAYwGAAiMAgCNmgkABZoDAP8ANCEHAAMhAwAHIQwAASEZAAlIYgA/jAEAAowTAJ6aCQD/ADQhBAADIQUAByEDAAEhAQABIQEAAiEYAAZIZgAESAEAQIwBAASMBwAEjAMAmpoHAAaaAQD/ABchAQACIQYADyEDAAohBQALIQQAASEPAA9IZgADSAEAQ4wFAAaMBwD/ALAhCAAUIQIAHCEBAAYhCgABIQIAF0hjAAFIAQBCjAYAj5oBABiaCAD/AA0hCQADIQIACCECABchCAAFIRkAEUheAAFIAQBLjAIAYpoGAECaDABUmgEAsCEHAAYhBAABIQEABiEEAAkhAgABIQIAASEGAAkhCAAQIQIAFkgJAAFIAQACSFQAA0gBAJ+aAgACmgoAN5oDAAWaGgABmgEA/yECAAIhCwAFIQcABiEJAAwhBgAKIQYALEhPAJyaDAA4migAAZoCACuaAQADmgYAAZoHAMQhFwACIQMAByEEAAQhBQACIRoAK0hLAAFIAQABSAIAlpoIADeaMgAvmgsAAZoEAAKaBQABmgEAwSEHAB8hAwADIREAASEGAC5ISAABSAIAl5oIADSaAQABmjIANZoCAMAhCQADIQIAekhJAJaaBwA4mi8ABJoCADeaAQC+IRAAFCECAAghCAAEIQkABiEFAAghAQAxSD0AAUgJAJWaBwA2mgEAAZoDAAGaKgACmgIAAZoCAAKaAQA3mgQAuSEQAAIhAwAMIQEAASEBAAEhAwAIIQUABSEIAAUhBgACIQgAASEIACpIOgACSAQAmpoFAByaAwASmgsAAZonAASaFQAKmgoAHJoCALchDQABIQcAAiEEAAMhAgACIQUABiECAAIhBwADIQMAAiECAAUhBgACIQoAMUgCAAFIOAABSAgAlZoGABuaBwAFmgEAB5oBAAKaQQABmh8AGJoCALkhDAADIRMAASEGAAghCQADIQIACCEHAAMhCAACIQQAASEFACdIPwACSAIAlZoGABqaCAAFmgEABZoEAASaXAABmgIAE5oKAAKaCACtIQgAAyEWAAEhBgAKIQUAAyEDAAghCAABIRUAAiEBACRIBAABSD4Ak5oIABqaCAACmgQAAZoLAAKaAQABmlwABpoBAA2aCwACmgYAPpoFACnHAgBBIQMACiEZABAhBwAJIQYAAiEbACJIAQABSDcAAkgGAJSaAQABmgUAFpoLAAKaBQAEmgkAAZpdAAWaCwABmhsAN5oCACjHAQABxw0ARSEcAA8hCAAHISQAASEDAB1IAwADSC8AAUgEAANIBQBZjAEAAowCAAGMAQABjAIAAYwCADKaBgAUmgoAA5oSAAGamABOxxsAKSEBABchBQABIRYACiEKAAohDwABIRIAAiEBABtIAgABSDQAAkgDAF2MAgABjAMAAYwLADeaAgAPmgsAA5oRAAGamgBKxysAEyEDAAEhBwADIQEAAyEDAAkhHQABIQIABSECAAQhBgAOIQMAByECAAUhEgABIQEAGEgGAAFIAQABSDYAVIwCAAGMDEAFjAIAAYwCAAGaAwA1mgYACZoLAAKarQAQmgMAApoMACjHLSEFAAUhBwABIRoACiEOAAEhCQAHIQUAAyEBAAEhBQADIQEAByEIAAUhAQACIQEAAyESAB9INABUjAhAAYwJQAaMAZoKAAGaAQAamgMAFZoJAAaaCQADmr0ABZoRAAGaAgAaxzIhNQACIQkABCEDAAchAQAGIQYABCEGAAEhBAAGIQcACiEBAAMhDAAjSDIAUYwEAAKMBrQCQAKMBUAHmhIAFpoBAAiaAgAImgMAApoNAASaCAADmgUAAZqnAAGaKgAXxzIhNAANIQIAAiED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AP8AESUDCBjIChoBAI2rFACvCxMAEgskAP8AEiUDCBfIChoCAI2rEwCwCxEAFQsGAAELGwD/ABIlBAgXyAoAkKsPALILEQAXCwQAAQscAP8AEiUECBcAAcgJAJGrBgC6CwkAIAsCAAILGwD/ABMlAwgZAAPIBACUqwEAwAsFACILAQADCwEAAQsZAP8AEiUECBoA/wCJCxgALYYCAOMlBAgaAP8AhQsCAAMLFgAvhgIA4SUFCBsA/wCKCxUAMYYBAOAlBAgdAP8AigsUADGGAQABhgEA3SUFCBwA/wCLCxQAMYYDAN0lBQgbAP8AjQsSADOGAwAChgIA2CUFCBoA/wCQCwYAAQsFADaGCADYJQUIFwD/ANWGBwDaJQMIEgD/ANqGBgDbJQQIEwD/ANqGBQDbJQMIEwD/ANyGAwDbJQQIEwD/AJ8LAQA8hgMA2yUECA4A/wCkCwgAL4YCAAGGBQDdJQEAASUBCA4A/wClCwcALoYGAN8lAQABJQIIEQD/AKMLBQAvhgUA4CUBAAElAggOAAIIAQD/AKMLBQAuhgUA4CUCAAElAggOAP8ApwsCAC6GBQAWhgEAziUCCA0A/wDWhggA5CUCCA0A/wDUhgcA5CUBAAElBAgMAP8A04YHAOYlBQgJAP8A1YYIAOclAwgJAP8A1oYHAOUlAgABJQMICQD/ANeGBQDmJQYICgD/AP8AwyUFCAwA/wD/AMElAQABJQIIDQD/AP8AwCUFCAwA/wD/AMElBQgLAP8A/wDCJQQICwD/ABL/AQAB/wEA/wCtJQQICwD/AP8AwyUBAAElAggKAP8A/wDFJQUIBwD/AP8AxiUBAAElAwgHAP8A/wDIJQQIBgASPgQA/wD/ALAlAQABJQkAASUBAP8A/wDIJQEAASUDAAElBAD/AP8AySUCAAElAQABJQQA/wD/AMglAgABJQIAAiUDCAIA/wD/AMolAQADJQIIAwA8/wEA/wD/AI4lAQABJQIIBwABCAEAN/8BAP8A/wCQJQEAASUCAP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AED/AQAB/wMA/wD/AMb/AQAC/wMA/wD/AMn/AQAC/wQAAv8BAP8A/wDF/wIAAf8EAP8A/wDL/wQA/wD/AM3/BQD/AP8AyP8BAAL/BgAB/wEA4f8KAFr/CQAK/wcAIf8HAAL/AgD/ADn/AQAC/wUA4f8BAAP/DABE/yQAA/8LAA//CAAF/xcALP8BAP//AgAB/wUA5P8UADL/PAAD/wcAA/8wAP8AKv8DAN3/KgAf/30AAf8EAP8AJv8EANf/NwAS/4gA/wAl/wUAAf8BAAX/AQC7/wIADf86ABH/kgAB/wIAAv8DAP8AC/8EAAb/CAAB/wEAvf8FAAn/PAAP/6MA/P8BAAb/BQAC/wwAnf8BACH/CAAB/wEAA/87AA7/qAD/AAX/AgAC/wsAf/8BAAX/AQAJ/wEAB/8BAAX/AQAE/wEADv8CAAj/SQAK/7EA+P8DAAX/BQAC/wsAcP8BAAT/AgAO/w4AAf8OAAT/AwAC/wIAB/9SAAb/swAB/woA8f8IAAL/DQBl/wMAA/8DAA3/iAAG/8IA6P8GAAH/CAAC/wwAY/+eAAf/yACx/wcAAf8CADD/AQAB/wQAA/8NAGL/ngAC/wEAAv/IAK7/AQAW/wEABP8BACr/DgBc/wEAAv+gAAL/zACu/wwAA/8CAAH/BQAC/wYAA/8BAAr/AwAG/wMAAf8BAAf/EAAC/wIAWP+mAAH/xwCF/wEABf8FACT/BAAB/yQAAv8JAAL/HgBQ/wEACf///20Ajv8EAAz/AwAD/wIAE/9PAFL/AQAL////aQB2/wMADf8IAAX/DwAF/wIAFf9KAAH/AQBY////agAC/wEAcP8/AAX/CQAG/0UAW////2kAbP+fAFL///92AGH/BQAB/5sAUf///34AXf8CAAH/AgAG/4kACv8BAFL///+EAE7/CAAF/wEABP8CAAX/igBX////igAG/wEARf8RAAH/mQBN////jgAF/wEATf+OAAH/CQA6/wsAEP///5IAAf8BAAH/AgA7/wIADf+RAAX/BQAS/wQAIv8KABP///+MAAH/AwBA/wgAEf+NABT/BAAD/wIAIf8PAA3/BQAI////fgBM/wUAFf+RABL/AgAe/xAAFv8BAAH/AQAK////dABj/5UAE/8BAAn/BAAM/xIAHf///3sAaP+TAAf/AwAP/wYAC/8KABz///+JAFX/tAAz////lQBb/7EALv///5sAWP+vAAn/AgAN/xAABf///54AVf+4AAv////AAC3/CwAR/78ABf///8YAMf//////rQAt//////+xAAH/GAAS/////////////////////////////////////////////////////////////////////////////////+Q=";

/*
 * globe-engine.js — the Globe (components/fabricui/globe.tsx renders the
 * markup and starts it; see globe.css).
 *
 * A country switcher: a globe of 1-bit dots, and the countries on a dial
 * around it, fanned out from its centre like spokes. The one pointing straight
 * out to the right is chosen. Scroll, drag or use the keys to turn the dial,
 * and the globe turns to each country as it comes round; turn it fast and the
 * globe spins with it, then winds down onto the country exactly where you
 * stop. When it's still, a marker drops onto the country, the country's own
 * dots take the accent colour, and a ripple of light runs out across the
 * globe from it.
 *
 * Two layouts. "side": the whole globe, the dial curving down its right side,
 * the chosen country at the globe's centre. "dome": only the globe's top half
 * shows, rising from the bottom edge, and the dial curves over the top of it,
 * the words running along the curve; the chosen country is up on the dome,
 * under the middle of the dial.
 *
 * The globe is drawn like the Moon orb: an even field of dots over the sphere,
 * each on or off. Land is lit from the upper left, so the light is how many
 * dots are on, falling into a dither toward the shadow and the rim; the sea
 * is a faint stipple, just enough to show the ball. The world comes from
 * globe-countries.js (Natural Earth, on a 1° grid).
 */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

const SPAN = 1.22;        // the side dial shows this far either side of the chosen country, rad
const WAVE = 1.9;         // the landing ripple's life, s
const LIGHT = (() => { const l = [-0.42, 0.5, 0.76], m = Math.hypot(...l); return l.map(v => v / m); })();

// an 8×8 ordered-dither matrix (as the Moon's), laid over the sphere by latitude and longitude
const BAYER = (() => {
  const b = [0, 2, 3, 1], out = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let s = 1; s <= 4; s <<= 1) v = v * 4 + b[(((y / s) & 1) << 1) | ((x / s) & 1)];
    out[y * 8 + x] = (v + 0.5) / 64;
  }
  return out;
})();

/** The world grid: 720 × 360 cells (½° each), each 0 (sea), 255 (other land) or a country's place in COUNTRIES + 1. */
const GW = 720, GH = 360;
let world = null;
function grid() {
  if (world) return world;
  const bin = atob(WORLD), out = new Uint8Array(GW * GH);
  for (let i = 0, n = 0; i < bin.length; i += 2) { const v = bin.charCodeAt(i), len = bin.charCodeAt(i + 1); out.fill(v, n, n + len); n += len; }
  return (world = out);
}

/** n dots spread evenly over the sphere (a golden-angle spiral), each with what's under it and a dither threshold. */
function sphere(n) {
  const w = grid(), cols = Math.round(Math.sqrt(n) * 2), rows = Math.round(Math.sqrt(n));
  const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), T = new Float32Array(n), L = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    const lat = Math.asin(y), lng = Math.atan2(Math.sin(a), Math.cos(a));
    // Earth frame: x east at 0°, y north, z out of the map at 0°, 0°
    X[i] = r * Math.sin(lng); Y[i] = y; Z[i] = r * Math.cos(lng);
    const row = clamp(Math.floor((90 - lat / RAD) * 2), 0, GH - 1), col = clamp(Math.floor((lng / RAD + 180) * 2), 0, GW - 1);
    L[i] = w[row * GW + col];
    const u = Math.floor((lng / TAU + 0.5) * cols), v = Math.floor((lat / Math.PI + 0.5) * rows);
    T[i] = 0.03 + 0.94 * BAYER[(v & 7) * 8 + (u & 7)];
  }
  return { n, X, Y, Z, T, L };
}

const rgbOf = s => {
  s = (s || "").trim();
  if (s.startsWith("#")) {
    const h = s.length === 4 ? s.slice(1).split("").map(c => c + c).join("") : s.slice(1, 7);
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  }
  const m = s.match(/[\d.]+/g);
  return m ? m.slice(0, 3).map(Number) : [224, 224, 224];
};

/**
 * The dial's sound, synthesized: a tiny tick as each country passes, a soft knock when it settles.
 * Browsers only let sound start after the visitor clicks, taps or types somewhere on the page (scrolling
 * doesn't count), so it listens for the first of those anywhere, not just on the globe: a visitor who
 * only ever scrolls the dial still hears it once they've clicked anything at all.
 */
class DialSound {
  constructor() {
    this.ctx = null; this.lastTick = 0;
    this.unlock = () => this.wake();
    for (const t of ["pointerdown", "keydown", "touchend"]) document.addEventListener(t, this.unlock, { capture: true, passive: true });
  }
  #ready() {
    if (this.ctx) return this.ctx.state !== "closed";
    const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
    if (!AC) return false;
    // no click or key on the page yet: a context made now would only start muted (and the browser warns)
    if (/** @type {any} */ (navigator).userActivation?.hasBeenActive === false) return false;
    const ctx = (this.ctx = new AC());
    this.out = ctx.createGain();
    this.out.gain.value = 0.6;
    this.out.connect(ctx.destination);
    const n = Math.round(ctx.sampleRate * 0.03);
    this.noise = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  /** Called on any gesture (and as the dial turns): starts the sound, or starts it again (Safari pauses it, "interrupted"). */
  wake() { if (this.#ready() && this.ctx.state !== "running") this.ctx.resume().catch(() => {}); }
  get #live() {
    if (this.ctx?.state === "running") return true;
    this.wake();
    return false;
  }
  tick() {
    if (!this.#live) return;
    const now = performance.now();
    if (now - this.lastTick < 30) return;   // a fast spin is a purr, not a buzz
    this.lastTick = now;
    const { ctx } = this, t = ctx.currentTime + 0.002, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise;
    f.type = "bandpass"; f.frequency.value = 4200; f.Q.value = 3;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.012);
    src.connect(f).connect(g).connect(this.out);
    src.start(t); src.stop(t + 0.02);
  }
  settle() {
    if (!this.#live) return;
    const { ctx } = this, t = ctx.currentTime + 0.002, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(620, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.08);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.16);
    o.connect(g).connect(this.out);
    o.start(t); o.stop(t + 0.17);
  }
  close() {
    for (const t of ["pointerdown", "keydown", "touchend"]) document.removeEventListener(t, this.unlock, { capture: true });
    this.ctx?.close?.(); this.ctx = null;
  }
}

/** @typedef {{ code: string, name: string, lat: number, lng: number }} Country */

class GlobeDial {
  /** Every country, A to Z. */
  static COUNTRIES = /** @type {Country[]} */ (COUNTRIES.map(([code, name, lat, lng]) => ({ code, name, lat, lng })));

  /**
   * @param {HTMLElement} root  the globe's root, holding `canvas.glb-canvas`, `.glb-dial` (role="listbox", with `.glb-opt` spans) and `.glb-bracket`s
   * @param {{ countries?: Country[], value?: string, sound?: boolean, layout?: "side" | "dome", onChange?: (code: string) => void }} [options]
   *   countries: what's on the dial, in order (all of them by default) · value: the ISO code it starts on ·
   *   sound: a tick per country and a knock as it settles · layout: the dial down the globe's side, or over
   *   the top of a half globe · onChange: it came to rest on a different country
   */
  constructor(root, { countries = GlobeDial.COUNTRIES, value, sound = true, layout = "side", onChange } = {}) {
    this.root = root;
    this.dome = layout === "dome";
    this.tip = 0;                        // how far above the globe's centre the chosen country sits (rad; the dome's)
    this.cv = /** @type {HTMLCanvasElement} */ (root.querySelector(".glb-canvas"));
    this.g = /** @type {CanvasRenderingContext2D} */ (this.cv.getContext("2d"));
    this.dial = /** @type {HTMLElement} */ (root.querySelector(".glb-dial"));
    this.opts = /** @type {HTMLElement[]} */ ([...root.querySelectorAll(".glb-opt")]);
    this.open = /** @type {HTMLElement} */ (root.querySelector(".glb-bracket--open"));
    this.close = /** @type {HTMLElement} */ (root.querySelector(".glb-bracket--close"));
    this.reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.sound = sound ? new DialSound() : null;
    this.onChange = onChange;

    // each country's place in the world grid, so its dots can light up
    const at = new Map(COUNTRIES.map((c, i) => [c[0], i + 1]));
    this.list = countries.map(c => ({ ...c, cell: at.get(c.code) ?? -1 }));
    const start = Math.max(0, this.list.findIndex(c => c.code === value));
    const c0 = this.list[start];

    this.p = start; this.v = 0;          // the dial: where it is (in countries, fractional) and how fast it's turning
    this.target = start;                 // where it's snapping to (null while it coasts)
    this.speed = 0;                      // how fast it's turning, smoothed (countries/s)
    this.yaw = -c0.lng * RAD; this.yv = 0;
    this.pitch = clamp(c0.lat * RAD, -1.2, 1.2); this.pv = 0;   // (less the dome's tip, once it's laid out)
    this.spin = 0; this.sv = 0;          // extra turns from turning the dial fast; wound back to whole turns
    this.hl = 1;                         // how lit the chosen country is (0–1)
    this.wave = -1;                      // the ripple's age, s (−1: none)
    this.settled = true;
    this.chosen = c0.code;
    this.cur = start;
    this.drag = null;
    this.lastWheel = 0;
    this.typed = ""; this.typedAt = 0;
    this.raf = 0; this.last = 0;
    this.frame = this.frame.bind(this);

    this.#layout();
    this.#wire();
    this.#settle(false);
    this.#render();

    this.ro = new ResizeObserver(() => { this.#layout(); this.#render(); });
    this.ro.observe(root);
    // the theme switched (on the page, or a wrapper above this): its colours come from the CSS, so redraw
    this.themes = new MutationObserver(recs => { if (recs.some(r => r.target.contains(root))) { this.colours = null; this.#render(); } });
    this.themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"], subtree: true });
    document.fonts?.ready.then(() => { if (!this.dead) { this.widths = null; this.#render(); } });
  }

  /** The ISO code it's resting on. */
  get value() { return this.chosen; }

  /** @param {{ sound?: boolean }} o */
  set({ sound }) {
    if (sound !== undefined && !!sound !== !!this.sound) {
      if (sound) this.sound = new DialSound();
      else { this.sound?.close(); this.sound = null; }
    }
  }

  /** Turn to the country with this ISO code (the short way round the dial). */
  select(code) {
    const i = this.list.findIndex(c => c.code === code);
    if (i < 0 || code === this.chosen && this.settled) return;
    const n = this.list.length, here = Math.round(this.p);
    let d = (((i - here) % n) + n) % n;
    if (d > n / 2) d -= n;
    this.#go(here + d, true);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.themes.disconnect();
    this.sound?.close();
  }

  // ---------------------------------------------------------------- input

  #wire() {
    const r = this.root, d = this.dial;
    r.addEventListener("wheel", e => {
      // the wheel turns the dial, not the page (nor a smooth-scroll library listening further up)
      e.preventDefault();
      e.stopPropagation();
      this.sound?.wake();
      const notch = e.deltaMode === 1 || (Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY) && !e.deltaX);
      if (notch) { this.#go((this.target ?? Math.round(this.p)) + Math.sign(e.deltaY), false); return; }
      // a trackpad: the dial follows the fingers, and coasts on its own momentum after (the dome's, sideways too)
      const delta = this.dome && Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const dp = (delta * (e.deltaMode === 2 ? 400 : 1)) / this.#unit();
      this.p += dp;
      const now = performance.now(), dt = Math.max(8, now - this.lastWheel) / 1000;
      this.v = this.v * 0.6 + (dp / dt) * 0.4;
      this.lastWheel = now;
      this.target = null;
      this.jump = false;
      if (this.reduce.matches) this.target = Math.round(this.p);
      this.#kick();
    }, { passive: false });

    r.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      this.sound?.wake();
      const opt = /** @type {HTMLElement} */ (e.target).closest?.(".glb-opt");
      const at = this.dome ? e.clientX : e.clientY;   // the dome's dial is dragged sideways, the side's up and down
      this.drag = { y: at, p: this.p, t: performance.now(), last: at, moved: false, opt, id: e.pointerId };
      this.v = 0;
    });
    r.addEventListener("pointermove", e => {
      const g = this.drag;
      if (!g || g.id !== e.pointerId) return;
      const at = this.dome ? e.clientX : e.clientY;
      if (!g.moved && Math.abs(at - g.y) > 4) {
        g.moved = true;
        try { r.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
        r.toggleAttribute("data-dragging", true);
      }
      if (!g.moved) return;
      const now = performance.now(), dt = Math.max(8, now - g.t) / 1000;
      const dp = -(at - g.last) / this.#unit();
      this.p += dp;
      this.v = this.v * 0.5 + (dp / dt) * 0.5;
      g.t = now; g.last = at;
      this.target = null;
      this.jump = false;
      this.#kick();
    });
    const up = e => {
      const g = this.drag;
      if (!g || g.id !== e.pointerId) return;
      this.drag = null;
      r.toggleAttribute("data-dragging", false);
      if (!g.moved) {
        // a click on a country: turn to it
        if (g.opt && g.opt.dataset.i) this.#go(+g.opt.dataset.i, true);
        return;
      }
      if (performance.now() - g.t > 80) this.v = 0;   // held still before letting go: no fling
      if (this.reduce.matches) { this.v = 0; this.target = Math.round(this.p); }
      this.#kick();
    };
    r.addEventListener("pointerup", up);
    r.addEventListener("pointercancel", up);

    d.addEventListener("keydown", e => {
      const n = this.list.length;
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: 10, PageUp: -10 }[e.key];
      const here = this.target ?? Math.round(this.p);
      if (step) { e.preventDefault(); this.sound?.wake(); this.#go(here + step, false); return; }
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        const i = (((here % n) + n) % n), to = e.key === "Home" ? 0 : n - 1;
        this.#go(here + (to - i), true);
        return;
      }
      // type to jump: "ind" → India
      if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        const now = performance.now();
        this.typed = (now - this.typedAt > 700 ? "" : this.typed) + e.key.toLowerCase();
        this.typedAt = now;
        const i0 = (((here % n) + n) % n), same = this.typed.length > 1 && [...this.typed].every(c => c === this.typed[0]);
        const q = same ? this.typed[0] : this.typed;
        for (let k = (q.length === 1 ? 1 : 0); k < n + 1; k++) {
          const i = (i0 + k) % n;
          if (this.list[i].name.toLowerCase().startsWith(q)) { this.sound?.wake(); this.select(this.list[i].code); break; }
        }
      }
    });
  }

  /** Snap the dial to country `i` (unwrapped: past the end goes round). */
  #go(i, far) {
    this.target = i;
    // a jump (a click, a typed name, a new value) goes straight there: no spin from the dial racing past
    this.jump = far;
    if (this.reduce.matches) { this.p = i; this.v = 0; }
    else if (far) this.v = 0;
    this.#kick();
  }

  // ---------------------------------------------------------------- layout

  #layout() {
    const w = this.root.clientWidth, h = this.root.clientHeight;
    if (!w || !h) return;
    const d = Math.max(1, Math.min(3, devicePixelRatio || 1));
    const tip = this.tip;
    if (this.dome) this.#layoutDome(w, h);
    else this.#layoutSide(w, h);
    this.pitch += tip - this.tip;              // the chosen country stays under the marker as the dome's size changes
    this.w = w; this.h = h; this.d = d;
    this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d);
    const css = { "--glb-fs": this.fs, "--glb-x": this.gx, "--glb-y": this.gy, "--glb-r": this.R, "--glb-px": this.gx, "--glb-py": this.py };
    for (const k in css) this.root.style.setProperty(k, `${css[k].toFixed(2)}px`);
    // dots about 3.3 px apart on the globe's face, each a bit over a quarter of that across (as the Ripple's)
    const G = this.G, n = Math.round(clamp((4 * Math.PI * G * G) / 11, 3000, 200000));
    if (!this.dots || this.dots.n !== n) {
      this.dots = sphere(n);
      // how many dots each country gets: a small one's are drawn bigger, and one too small for any gets a dot of its own
      this.sizes = new Uint16Array(256);
      for (const c of this.dots.L) this.sizes[c]++;
    }
    this.dot = Math.max(0.45, G * Math.sqrt((4 * Math.PI) / n) * 0.26);
    this.widths = this.spots = null;
  }

  /** The whole globe, the dial's words fanned down its right side. */
  #layoutSide(w, h) {
    // the globe as large as fits, with the dial's words still in: the room they need grows with the type
    let fs = 15, G = 150;
    for (let k = 0; k < 2; k++) {
      const gap = fs * 2.1, words = fs * 10.5;
      G = Math.max(40, Math.min(170, (w - words - gap - 16) / 2, (h - fs * 2) / 2 / Math.sin(SPAN) - gap, h / 2 - 6));
      fs = clamp(G / 10.5, 12, 15);
    }
    const gap = fs * 2.1, words = fs * 10.5, total = 2 * G + gap + words;
    this.G = G; this.fs = fs;
    this.gx = Math.max(G + 4, (w - total) / 2 + G); this.gy = h / 2;
    this.py = this.gy;                         // the chosen country: at the globe's centre
    this.tip = 0;
    this.R = G + gap;                          // the dial's radius: where the words start
    this.item = fs * 1.72;                     // one country along the dial, px of arc
    this.dth = this.item / this.R;             // … and in angle
  }

  /** The globe's top half rising from the bottom edge, the dial's words running along a curve over it. */
  #layoutDome(w, h) {
    const fs = clamp(w / 45, 12, 15), top = fs * 3.3;
    // as wide as the box, all of it in, with its centre just under the bottom edge
    const G = Math.max(40, Math.min(w / 2 - 2, (h - top) / 0.94));
    this.G = G; this.fs = fs;
    this.gx = w / 2; this.gy = top + G;
    this.R = G + fs * 1.9;                     // the words' middle line
    // the chosen country sits up on the dome, about two fifths of the way down it
    this.py = top + (h - top) * 0.4;
    this.tip = Math.asin(clamp((this.gy - this.py) / G, 0, 0.95));
    // the dial reaches the sides of the box this far round from the top
    this.reach = Math.asin(Math.min(1, (w / 2) / this.R)) + 0.04;
  }

  /** px along the dial for one country, here: the dome's are as wide as their names. */
  #unit() {
    if (!this.dome) return this.item;
    const a = Math.floor(this.p);
    return Math.max(1, this.#along(a + 1) - this.#along(a));
  }

  /** Where country i's name is centred along the dome's dial, px (unwrapped: past the end goes round again). */
  #along(i) {
    if (!this.spots) {
      const gap = this.fs * 2.4;
      let x = 0;
      this.spots = this.list.map((_, k) => { const wd = this.#width(k), c = x + wd / 2; x += wd + gap; return c; });
      this.loop = x;
    }
    const n = this.list.length, k = ((i % n) + n) % n;
    return this.spots[k] + Math.floor(i / n) * this.loop;
  }

  /** How wide each name is set in the dial, for the closing bracket. */
  #width(i) {
    if (!this.widths) {
      const c = document.createElement("canvas").getContext("2d"), cs = getComputedStyle(this.opts[0] || this.root);
      c.font = `${cs.fontWeight} ${this.fs}px ${cs.fontFamily}`;
      if ("letterSpacing" in c) /** @type {any} */ (c).letterSpacing = cs.letterSpacing;
      this.widths = this.list.map(x => c.measureText(x.name).width);
      this.spots = null;
    }
    return this.widths[i];
  }

  // ---------------------------------------------------------------- motion

  #kick() {
    if (this.raf || this.dead) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  frame(now) {
    this.raf = 0;
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    const busy = this.#step(dt, now);
    this.#render();
    if (busy) this.raf = requestAnimationFrame(this.frame);
  }

  #step(dt, now) {
    const n = this.list.length, p0 = this.p, reduce = this.reduce.matches;
    const wheeling = now - this.lastWheel < 140;
    // the dial: dragged, coasting, or snapping onto a country
    if (!this.drag && !wheeling) {
      if (this.target === null && Math.abs(this.v) > 1.5 && !reduce) {
        this.p += this.v * dt;
        this.v *= Math.exp(-dt * 2.4);
      } else {
        if (this.target === null) this.target = Math.round(this.p + this.v * 0.08);
        const w = 15, z = 1;
        this.v += (-w * w * (this.p - this.target) - 2 * z * w * this.v) * dt;
        this.p += this.v * dt;
        if (Math.abs(this.p - this.target) < 0.002 && Math.abs(this.v) < 0.02) { this.p = this.target; this.v = 0; }
      }
    }
    const moved = (this.p - p0) / Math.max(dt, 1e-3);
    this.speed += (Math.abs(moved) - this.speed) * Math.min(1, dt * 10);
    const dir = Math.sign(moved) || Math.sign(this.sv) || 1;

    // each country it passes ticks
    const ci = Math.round(this.p);
    if (ci !== this.cur) { this.cur = ci; this.sound?.tick(); }
    const c = this.list[((ci % n) + n) % n];

    // the globe follows the country at the pointer, the short way round
    let ty = -c.lng * RAD;
    ty += TAU * Math.round((this.yaw - ty) / TAU);
    const tp = clamp(c.lat * RAD, -1.2, 1.2) - this.tip;
    if (reduce) { this.yaw = ty; this.pitch = tp; this.yv = this.pv = 0; this.spin = 0; this.sv = 0; }
    else {
      const w = 8.5, z = 0.92;
      this.yv += (-w * w * (this.yaw - ty) - 2 * z * w * this.yv) * dt; this.yaw += this.yv * dt;
      this.pv += (-w * w * (this.pitch - tp) - 2 * z * w * this.pv) * dt; this.pitch += this.pv * dt;
      // turning the dial fast spins the globe, faster the faster it goes; slow, the spin winds back to whole turns
      const fast = this.jump ? 0 : Math.max(0, this.speed - 5);
      if (fast > 0) { this.sv += (dir * fast * 0.22 - this.sv) * Math.min(1, dt * 6); }
      else { const to = TAU * Math.round(this.spin / TAU), sw = 6; this.sv += (-sw * sw * (this.spin - to) - 2 * sw * this.sv) * dt; }
      this.spin += this.sv * dt;
    }

    // resting? (on a country, and the globe there)
    const spinTo = TAU * Math.round(this.spin / TAU);
    const still = !this.drag && !wheeling && this.target !== null && this.p === this.target &&
      Math.abs(this.yaw - ty) < 0.003 && Math.abs(this.yv) < 0.02 && Math.abs(this.pitch - tp) < 0.003 && Math.abs(this.pv) < 0.02 &&
      Math.abs(this.spin - spinTo) < 0.003 && Math.abs(this.sv) < 0.02;
    if (still && !this.settled) {
      this.yaw = ty; this.pitch = tp; this.spin = spinTo; this.yv = this.pv = this.sv = 0;
      this.#settle(true);
    } else if (!still && this.settled && (this.p !== this.target || this.drag || wheeling)) {
      this.settled = false;
      this.root.toggleAttribute("data-settled", false);
    }
    // the chosen country lights up once it's resting, and goes out quickly when it moves on
    this.hl += ((this.settled ? 1 : 0) - this.hl) * Math.min(1, dt * (this.settled ? 5 : 14));
    if (this.wave >= 0) { this.wave += dt; if (this.wave > WAVE) this.wave = -1; }
    return !this.settled || this.wave >= 0 || Math.abs(this.hl - 1) > 0.004;
  }

  /** Came to rest: the marker, the ripple, and the news. */
  #settle(fresh) {
    const n = this.list.length;
    this.p = this.target = ((Math.round(this.p) % n) + n) % n;
    this.cur = this.p;
    this.settled = true;
    this.jump = false;
    this.root.toggleAttribute("data-settled", true);
    const c = this.list[this.p];
    if (!fresh) return;
    this.wave = this.reduce.matches ? -1 : 0;
    this.sound?.settle();
    if (c.code !== this.chosen) { this.chosen = c.code; this.onChange?.(c.code); }
  }

  // ---------------------------------------------------------------- drawing

  #render() {
    if (!this.w) return;
    this.#dial();
    this.#globe();
  }

  /** The words, round the dial; the bracket closing round the chosen one. */
  #dial() {
    if (this.dome) { this.#arc(); return; }
    const n = this.list.length, half = Math.floor(this.opts.length / 2), base = Math.round(this.p);
    let active = "";
    for (let k = 0; k < this.opts.length; k++) {
      const el = this.opts[k], i = base + k - half, o = i - this.p, th = o * this.dth;
      const idx = ((i % n) + n) % n;
      if (Math.abs(th) > SPAN + this.dth) { el.style.visibility = "hidden"; continue; }
      if (el.dataset.i !== String(i)) { el.dataset.i = String(i); el.textContent = this.list[idx].name; }
      const fade = 1 - Math.pow(Math.abs(th) / (SPAN + this.dth), 2.2);
      const near = Math.max(0, 1 - Math.abs(o));
      el.style.visibility = "";
      el.style.opacity = (fade * (0.36 + 0.64 * near)).toFixed(3);
      el.style.transform = `rotate(${th.toFixed(4)}rad) translate3d(var(--glb-r), -50%, 0)`;
      const on = i === base;
      el.setAttribute("aria-selected", String(on));
      if (on) active = el.id;
    }
    if (active) this.dial.setAttribute("aria-activedescendant", active);
    // the closing bracket follows the width of the name passing through
    const f = this.p - Math.floor(this.p), a = ((Math.floor(this.p) % n) + n) % n, b = (a + 1) % n;
    const wd = this.#width(a) * (1 - f) + this.#width(b) * f;
    this.close.style.transform = `translate3d(calc(var(--glb-r) + ${(wd + this.fs * 0.45).toFixed(1)}px), -50%, 0)`;
  }

  /** The dome's dial: the words along a curve over the globe, each turned to follow it, the chosen one at the top in brackets. */
  #arc() {
    const n = this.list.length, half = Math.floor(this.opts.length / 2), base = Math.round(this.p);
    const f = this.p - Math.floor(this.p), a = Math.floor(this.p);
    const here = this.#along(a) * (1 - f) + this.#along(a + 1) * f, R = this.R, reach = this.reach;
    let active = "";
    for (let k = 0; k < this.opts.length; k++) {
      const el = this.opts[k], i = base + k - half, th = (this.#along(i) - here) / R;
      const idx = ((i % n) + n) % n;
      if (Math.abs(th) > reach) { el.style.visibility = "hidden"; continue; }
      if (el.dataset.i !== String(i)) { el.dataset.i = String(i); el.textContent = this.list[idx].name; }
      const fade = 1 - Math.pow(Math.abs(th) / reach, 2.4);
      const near = Math.max(0, 1 - Math.abs(i - this.p));
      el.style.visibility = "";
      el.style.opacity = (fade * (0.36 + 0.64 * near)).toFixed(3);
      el.style.transform = `rotate(${th.toFixed(4)}rad) translate3d(-50%, calc(-50% - var(--glb-r)), 0)`;
      const on = i === base;
      el.setAttribute("aria-selected", String(on));
      if (on) active = el.id;
    }
    if (active) this.dial.setAttribute("aria-activedescendant", active);
    // the brackets hold the name in the middle: sized to the nearest one, and faded out while the names slide
    // through them, back as the next one lands
    const off = Math.abs(this.p - base), wd = this.#width(((base % n) + n) % n);
    const out = (wd / 2 + this.fs * 0.75) / R, shown = clamp(1 - off * 3.2, 0, 1).toFixed(3);
    this.open.style.opacity = this.close.style.opacity = shown;
    this.open.style.transform = `rotate(${(-out).toFixed(4)}rad) translate3d(-50%, calc(-50% - var(--glb-r)), 0)`;
    this.close.style.transform = `rotate(${out.toFixed(4)}rad) translate3d(-50%, calc(-50% - var(--glb-r)), 0)`;
  }

  /**
   * The landing ripple this frame: [how far out (rad, from the country), depth, width]. A drop's rings: the
   * first runs out fast and slows, a fainter one follows it, and both flatten out as they spread.
   */
  #creases() {
    const t = this.wave;
    if (t < 0) return [];
    const ring = (t0, depth) => {
      const u = clamp((t - t0) / (WAVE - t0), 0, 1);
      if (u <= 0 || u >= 1) return null;
      return [1.9 * (1 - Math.pow(1 - u, 1.7)), depth * Math.pow(1 - u, 1.4) * Math.min(1, u * 8), 0.09 + 0.12 * u];
    };
    return [ring(0, 1), ring(0.28, 0.55)].filter(Boolean);
  }

  #globe() {
    const { g, d, G, gx, gy, dots, w, h } = this;
    // the chosen country, once it's resting: straight in front, tipped up by the dome's tip
    const cy = Math.sin(this.tip), cz = Math.cos(this.tip), py0 = this.py;
    if (!this.colours) {
      const cs = getComputedStyle(this.root);
      this.colours = { ink: rgbOf(cs.color), accent: rgbOf(cs.getPropertyValue("--glb-accent") || "#ff6b2c"), light: !!this.root.closest('[data-theme="light"]') };
    }
    const { ink, accent, light } = this.colours;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, this.w, this.h);

    const yaw = this.yaw + this.spin, cY = Math.cos(yaw), sY = Math.sin(yaw), cP = Math.cos(this.pitch), sP = Math.sin(this.pitch);
    const n = this.list.length, sel = this.list[((Math.round(this.p) % n) + n) % n].cell, hl = this.hl;
    const few = sel > 0 ? this.sizes[sel] : 0, grow = 1 + hl * (few < 60 ? 0.85 : few < 400 ? 0.55 : 0.4);
    const creases = this.#creases();
    const land = new Path2D(), landOff = new Path2D(), sea = new Path2D(), crest = new Path2D(), mine = new Path2D(), mineOff = new Path2D(), r = this.dot;
    const { X, Y, Z, T, L } = dots, [lx, ly, lz] = LIGHT;
    for (let i = 0; i < dots.n; i++) {
      const x1 = X[i] * cY + Z[i] * sY, z1 = Z[i] * cY - X[i] * sY;   // turned about the poles…
      let y2 = Y[i] * cP - z1 * sP, x2 = x1;
      const z2 = Y[i] * sP + z1 * cP;                                   // …then tipped, so the country faces you
      if (z2 < 0.03) continue;                                          // the far side is hidden: a solid ball
      if (y2 * G < gy - h - 4 || x2 * G < -gx - 4 || x2 * G > w - gx + 4) continue;   // outside the box (the dome's)
      // lit from the upper left, thinning toward the rim
      const rim = 0.5 + 0.5 * Math.pow(z2, 0.7);
      let v = (0.16 + 0.95 * Math.max(0, x2 * lx + y2 * ly + z2 * lz)) * rim, crestLit = 0, k = 1;
      if (creases.length) {
        // ---- the landing ripple, as the Ripple orb's cloth: each ring a crease running out from the country (at
        // the centre), lifting a ridge, drawing the dots near it in (bunching) and tilting the surface either side
        const a = Math.acos(Math.min(1, y2 * cy + z2 * cz)), ox = x2, oy = y2 - cy, rl = Math.hypot(ox, oy) || 1, rx = ox / rl, ry = oy / rl;
        const around = Math.atan2(oy, ox);
        let lift = 0, slope = 0, pull = 0;
        for (const [c0, depth, width] of creases) {
          const dd = (a - c0 - 0.03 * Math.sin(around * 5 + c0 * 4)) / width;   // a little uneven, like cloth
          if (dd > 3 || dd < -3) continue;
          const bump = Math.exp(-dd * dd);
          lift += depth * 0.05 * bump;
          slope += depth * -2 * dd * bump * 0.9;
          pull += depth * -dd * bump * width * 0.35;
        }
        if (lift > 1e-4 || Math.abs(slope) > 1e-3) {
          x2 += rx * pull; y2 += ry * pull;
          k = 1 + lift;
          let nx = x2 - rx * slope * 1.3, ny = y2 - ry * slope * 1.3, nz = z2;
          const nl = Math.hypot(nx, ny, nz) || 1;
          const tilted = (0.16 + 0.95 * Math.max(0, (nx * lx + ny * ly + nz * lz) / nl)) * rim + lift * 1.2;
          crestLit = Math.max(0, tilted - v);   // how much brighter the ridge makes it
          v = tilted;
        }
      }
      const px = gx + x2 * G * k, py = gy - y2 * G * k;
      const th = T[i], c = L[i];
      if (!c) {
        // the sea: a faint stipple, just enough to show the ball; where a ridge catches the light, it shines
        if (crestLit * 2.2 > th) { crest.moveTo(px + r, py); crest.arc(px, py, r, 0, TAU); }
        else if (v * 0.5 > th) { sea.moveTo(px + r, py); sea.arc(px, py, r, 0, TAU); }
        continue;
      }
      if (c === sel && hl > 0.01) {
        // the chosen country: nearly every dot on, and a size up, so even a small one shows
        const to = v * 1.2 + (light ? 0.55 : 0.3) > th ? mine : mineOff, rm = r * grow;
        to.moveTo(px + rm, py); to.arc(px, py, rm, 0, TAU);
        continue;
      }
      const to = v > th ? land : landOff;
      to.moveTo(px + r, py); to.arc(px, py, r, 0, TAU);
    }
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
    const mix = ink.map((v, i) => Math.round(v + (accent[i] - v) * hl));
    g.fillStyle = rgba(ink, light ? 0.16 : 0.12); g.fill(sea);
    g.fillStyle = rgba(ink, light ? 0.55 : 0.6); g.fill(crest);
    g.fillStyle = rgba(ink, light ? 0.2 : 0.16); g.fill(landOff);
    g.fillStyle = rgba(ink, 0.9); g.fill(land);
    g.fillStyle = rgba(mix, (light ? 0.3 : 0.28) + (light ? 0.25 : 0.1) * hl); g.fill(mineOff);
    g.fillStyle = rgba(mix, 1); g.fill(mine);
    // a country too small for even a few dots of its own: one dot, where it is (under the marker, once it's resting)
    if (few < 4 && hl > 0.01) {
      g.fillStyle = rgba(accent, hl);
      g.beginPath(); g.arc(gx, py0, 2.6 * hl, 0, TAU); g.fill();
    }
  }
}

window.FabricGlobeDial = GlobeDial;
})();
/* 足迹页面初始化：读取模板输出的 JSON，挂载点阵地球并同步选中信息。 */
(function () {
  'use strict';

  var dataNode = document.getElementById('fp-data');
  var root = document.querySelector('.fp-globe');
  if (!dataNode || !root || !window.FabricGlobeDial) return;

  var visits;
  try { visits = JSON.parse(dataNode.textContent || '[]'); } catch (error) { visits = []; }
  if (!visits.length) return;

  var GlobeDial = window.FabricGlobeDial;
  var dialList = visits.map(function (visit) {
    return { code: visit.code, name: visit.name, lat: visit.lat, lng: visit.lng };
  });
  var byCode = {};
  visits.forEach(function (visit, index) {
    byCode[visit.code] = { visit: visit, index: index + 1 };
  });

  var dateEl = document.querySelector('.fp-selected-date');
  var nameEl = document.querySelector('.fp-selected-name');
  var metaEl = document.querySelector('.fp-selected-meta');

  function pad(value) { return (value < 10 ? '0' : '') + value; }

  function show(code) {
    var hit = byCode[code];
    if (!hit) return;
    var visit = hit.visit;
    if (dateEl) dateEl.textContent = visit.year + '.' + pad(visit.month);
    if (nameEl) nameEl.textContent = visit.name;
    if (metaEl) metaEl.textContent = visit.region + ' · 第 ' + hit.index + ' 站';
  }

  var latest = visits[visits.length - 1];
  var dial = new GlobeDial(root, {
    countries: dialList,
    value: latest.code,
    sound: true,
    layout: 'side',
    onChange: show
  });

  show(latest.code);
  window.addEventListener('pagehide', function () { dial.destroy(); });
})();
