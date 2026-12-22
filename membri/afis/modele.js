/* Modelele de afiș. Un model nou înseamnă doar un rând în POZE și două imagini în acest dosar, fără altă schimbare în aplicație:
   <id>.webp (fundal transparent, tăiat la animale, cel mult 540 înălțime la 1080 lățime) și <id>-mic.webp (240 lățime).
   dreapta: „Câini și pisici, cu sau fără stăpân” stă la dreapta, iar pata albă urcă puțin sub el;
   veche: nu se mai alege, dar rămâne aici, ca afișele salvate cu ea să se deseneze la fel;
   culoare: ce culoare se alege singură odată cu poza; o culoare nouă e un rând în CULORI. */
/* contur: de unde încep animalele, din 20 în 20 de puncte (făcut de contur.py); pata albă le ocolește capetele */
export const POZE = [
  { id:'catei-pisoi', nume:'Doi căței și un pisoi', culoare:'turcoaz', contur:[1498,1167,1141,1122,1101,1069,1051,1044,1043,1037,1031,1027,1021,1019,1008,1004,1002,1007,1020,1042,1051,1065,1102,1113,1128,1138,1129,1124,1119,1117,1088,1053,1047,1054,1103,1082,1073,1066,1058,1040,1028,1028,1028,1034,1036,1044,1049,1055,1062,1069,1083,1096,1134,1158,1188] },
  { id:'caine-batran-pisica-neagra', nume:'Un câine bătrân și o pisică neagră', culoare:'galben', dreapta:true, contur:[1528,1509,1492,1239,1207,1173,1151,1130,1099,1073,1059,1052,1043,1040,1032,1026,1023,1016,1012,1006,997,992,988,989,996,1006,1013,1021,1026,1031,1039,1057,1114,1129,1150,1171,1172,1169,1166,1160,1154,1120,1087,1066,1059,1061,1094,1219,1242,1276,1450,1488,1526,1528,1528] },
  { id:'caini-pisica-tigrata', nume:'Doi câini și o pisică tigrată', culoare:'cer', contur:[1164,1139,1115,1103,1090,1070,1060,1058,1052,1044,1039,1031,1025,1014,1008,1007,1011,1022,1028,1028,1031,1052,1104,1107,1119,1136,1145,1140,1135,1129,1089,1069,1069,1095,1169,1106,1093,1082,1075,1064,1049,1042,1040,1042,1043,1046,1054,1057,1065,1072,1085,1112,1138,1159,1190] },
  { id:'caine-doua-pisici', nume:'Un câine și două pisici', culoare:'zmeura', dreapta:true, contur:[1528,1193,1193,1197,1210,1227,1241,1236,1228,1222,1194,1136,1122,1123,1107,1092,1087,1058,1040,1032,1030,1031,1044,1041,1038,1032,1026,1012,996,993,991,993,998,1009,1017,1014,1019,1025,1043,1107,1106,1115,1145,1192,1208,1217,1218,1219,1201,1182,1164,1154,1152,1155,1528] },
  { id:'caine-pisica-tricolora', nume:'Un câine, o pisică tricoloră și una alb cu negru', culoare:'mov', contur:[1528,1178,1168,1169,1176,1189,1204,1216,1208,1199,1191,1154,1109,1090,1090,1113,1092,1084,1066,1047,1042,1034,1032,1025,1019,1013,1008,1005,1003,998,993,992,1000,1021,1026,1030,1038,1048,1064,1109,1108,1116,1145,1188,1207,1209,1210,1213,1192,1173,1156,1147,1146,1153,1528] },
  { id:'trei-pisici-aproape', veche:true, nume:'Trei pisici, de aproape', culoare:'zmeura', dreapta:true, contur:[1473,1064,1062,1064,1073,1087,1101,1111,1106,1101,1094,1086,1066,1024,997,991,994,1051,1043,1042,1046,1058,1076,1092,1095,1089,1083,1080,1066,1023,995,989,991,1030,1116,1152,1050,1011,1010,1014,1035,1069,1097,1102,1104,1109,1112,1114,1102,1085,1068,1056,1053,1054,1080] },
  { id:'trei-pisici', veche:true, nume:'Trei pisici', culoare:'mov', contur:[1504,1456,1421,1399,1073,1068,1070,1079,1094,1109,1107,1107,1101,1090,1059,1015,1009,1011,1040,1109,1053,1043,1044,1055,1073,1092,1098,1097,1093,1088,1079,1039,1010,1008,1014,1064,1147,1148,1121,1034,991,988,994,1026,1065,1078,1085,1091,1091,1078,1065,1056,1054,1057,1504] }
];
/* sus, jos: capetele degradeului (două nuanțe sau două culori diferite). Culoarea textului și cea a datei se aleg singure în afis.js, ca să se citească;
   accent și text se scriu aici doar unde au fost alese de mână. */
export const CULORI = [
  { id:'turcoaz', nume:'Turcoaz', sus:'#1fa196', jos:'#0a5d68', accent:'#0c6b72', text:'#ffffff' },
  { id:'galben', nume:'Galben', sus:'#ffd467', jos:'#f7a32b', accent:'#b45a00', text:'#1a1a1a' },
  { id:'cer', nume:'Albastru deschis', sus:'#bfe5f7', jos:'#72bde6', accent:'#17638f', text:'#1a1a1a' },
  { id:'zmeura', nume:'Zmeură', sus:'#c4436a', jos:'#741843', accent:'#8e2350', text:'#ffffff' },
  { id:'mov', nume:'Mov', sus:'#8a62c6', jos:'#482a7c', accent:'#5b3795', text:'#ffffff' },
  { id:'rosu', nume:'Roșu', sus:'#d5303d', jos:'#8d0f1b' },
  { id:'verde', nume:'Verde', sus:'#2f8248', jos:'#124a2a' },
  { id:'albastru', nume:'Albastru', sus:'#3b74d6', jos:'#17378a' },
  { id:'portocaliu', nume:'Portocaliu', sus:'#ffb45c', jos:'#f0803a', accent:'#a8470a' },
  { id:'roz', nume:'Roz', sus:'#fbc9d8', jos:'#ee8fb0', accent:'#a8325f' },
  { id:'gri', nume:'Gri închis', sus:'#5a6068', jos:'#1f2327' },
  { id:'apus', nume:'Galben spre roz', sus:'#ffcf6b', jos:'#f58aa6', accent:'#b0355f' },
  { id:'mare', nume:'Turcoaz spre albastru', sus:'#14807a', jos:'#2b3f9e' },
  { id:'fructe', nume:'Zmeură spre mov', sus:'#c2355f', jos:'#4a2a86' },
  { id:'piersica', nume:'Piersică spre turcoaz', sus:'#ffc995', jos:'#74cfc5', accent:'#1d6f67' },
  { id:'lavanda', nume:'Mov deschis spre albastru', sus:'#dcc4f7', jos:'#86ccee', accent:'#5a3f96' },
  { id:'lamaie', nume:'Galben spre verde', sus:'#ffe066', jos:'#86cc72', accent:'#3d7a2c' },
  { id:'foc', nume:'Portocaliu spre roșu', sus:'#c2541a', jos:'#a01530' },
  { id:'padure', nume:'Verde spre albastru închis', sus:'#2e7d4f', jos:'#173a63' }
];
