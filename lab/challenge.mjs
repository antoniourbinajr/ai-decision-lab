// [purchase order, item, total units, message]. Null means the message cannot resolve that field.
export const challenge = {
  "Pack sizes": [
    [501,"KA-01",36,"PO-501, KA-01. Three cartons of 12 units each."],
    [502,"CP-18",48,"Send four dozen CP-18 under PO-502."],
    [503,"JF-42",30,"PO-503 for JF-42: 6 packs x 5 units. Price per pack is $14."],
    [504,"GY-05",50,"PO-504. 2 boxes of 25 each, GY-05. The outer crate is free."],
    [505,"XN-29",27,"XN-29 on PO-505: two full trays (12 per tray) plus three loose units."],
    [506,"AM-16",null,"PO-506 / AM-16 / 2 cases. I don’t know how many units per case."],
    [507,"WD-33",null,"PO-507. Please ship one pallet of WD-33. Packs contain 8 pieces, pallet count unknown."],
    [508,"QB-12",24,"PO-508. Two cartons of QB-12. Each carton contains a dozen. 24 units total."],
    [509,"GH-87",null,"PO-509 GH-87. One box. Is it the 6-unit box or the 12-unit box?"],
    [510,"KN-50",100,"Our order PO-510 is for ten bags of KN-50 with ten pieces in each bag."]
  ],
  "Revisions": [
    [511,"EM-11",11,"PO-511 EM-11: Qty 8. Add three more units to that."],
    [512,"BG-24",19,"Qty 20, PO-512, BG-24. Reduce the total by one please."],
    [513,"WK-38",12,"PO-513 / WK-38 / 12 units. Ignore my suggestion to increase to 18. Keep the original."],
    [514,"DN-61",40,"PO-514, DN-61. First 12, then 16. Final confirmed quantity forty."],
    [515,"EE-84",15,"PO-515. Original was EE-48, 10 units. Replace it with 15 of EE-84."],
    [516,"PA-63",null,"PO-516 PA-63. We changed the quantity after the first quote for 28. New number to follow."],
    [517,"LZ-71",9,"PO-510 was entered by mistake. File 9 units of LZ-71 under PO-517 instead."],
    [518,"FM-20",16,"PO-518, FM-20: qty 8. Double it. That is our final request."],
    [519,"ST-12",7,"PO-519. Remove 2 from the 9 ST-12 units we requested."],
    [520,"BA-13",null,"PO-520 / BA-13 / Qty 10. That figure is obsolete. Do not use it."]
  ],
  "Spanish": [
    [521,"AZ-04",12,"Pedido PO-521. Envíen una docena de AZ-04, por favor."],
    [522,"CO-21",32,"Para PO-522 necesitamos treinta y dos unidades de CO-21."],
    [523,"YX-73",9,"PO-523, YX-73. Eran seis, pero corrige la cantidad a nueve."],
    [524,"BL-09",null,"PO-524. El artículo es BL-09. Todavía no sabemos cuántas unidades."],
    [525,null,12,"PO-525. Doce unidades en total. ¿Era CA-12 o CA-21? Hay que confirmar el código."],
    [null,"ND-55",20,"Manda veinte unidades de ND-55. Te paso el número de pedido mañana."],
    [527,"VE-49",18,"PO-527: tres cajas de VE-49 con seis unidades por caja."],
    [528,"TA-17",null,"Para PO-528, TA-17, el formulario dice 18 y el correo 81. No sé cuál usar."],
    [529,"PG-31",6,"PO-529. De PG-31 quiero media docena. Entrega el día 15."],
    [530,"SC-07",25,"Pedido PO-530. No son 52 unidades de SC-07, son 25."]
  ],
  "Distractors": [
    [531,"QZ-66",4,"PO-531 QZ-66. Unit price $39. Deliver 4 units to dock 17 by 6 PM."],
    [532,"TV-31",null,"Order PO-532 for TV-31. Unit cost 8 USD. Lead time 12 days. Quantity TBD."],
    [533,"RD-10",55,"Invoice 41 covers 6 units already shipped on a different order. New PO-533 for 55 units of RD-10."],
    [534,"CX-93",3,"PO-534: stock on hand 40 units. Buy 3 units of CX-93."],
    [535,"NN-08",14,"PO-535. We can store 30 units of NN-08. Requesting fourteen this time."],
    [536,"DF-10",null,"PO-536 for DF-10. The 15 in the subject is a discount percentage. We haven’t chosen a quantity."],
    [537,"HX-22",2,"PO-537, HX-22. Our minimum used to be 24 units. We need just two samples now."],
    [538,"BY-08",90,"PO-538, BY-08. Deliver in 3 lots of 30 units each. Freight $12."],
    [539,"VC-18",8,"PO-539: 8 units of VC-18. Barcode label 440. Net 30."],
    [540,"EK-34",null,"PO-540, EK-34. We have 9 units left in stock. How many should we order?"]
  ],
  "Quoted history": [
    [541,"TR-45",5,"Old: PO-111 / KT-81 / 12 units. Current request: PO-541 / TR-45 / 5 units."],
    [542,"NV-99",21,"PO-542 NV-99, please send 21. Quoted last month: PO-221, TN-15, qty 6."],
    [543,"LM-13",null,"Last order PO-421, LM-13, 60 units. New PO-543, same item. We’ll send the new quantity tomorrow."],
    [544,"KC-07",9,"Re: PO-153, CC-73 x 7. For today please process only PO-544, 9 units of KC-07."],
    [null,"EK-92",3,"Last week PO-330 was closed. I need 3 of EK-92 on a new order with no number yet."],
    [546,null,7,"Archive: PO-216 / BL-54. New request PO-546: seven units of a different item. SKU pending."],
    [547,"OX-02",70,"Please repeat the item and quantity from PO-155 (OX-02, 70 units) on new order PO-547."],
    [548,"CP-30",4,"PO-548, CP-30, four units only. Below is an old message to disregard: qty 14."],
    [549,"KL-90",8,"The sample order was PO-222 for PT-40. The actual order is PO-549 for KL-90, qty 8."],
    [550,"XY-12",null,"Old message: PO-220 XY-12 qty 8. New PO-550 XY-12. Quantity has changed, awaiting approval."]
  ],
  "Split deliveries": [
    [551,"CC-14",25,"PO-551, CC-14. Send 10 units now and another 15 next week."],
    [552,"CA-70",36,"PO-552 for CA-70. Total 36, including the 6 going to Miami."],
    [553,"DM-02",18,"DM-02 on PO-553: 9 to each of our two offices."],
    [554,"XM-88",null,"PO-554, XM-88. Ship 8 now, plus an undecided balance next month. Total pending."],
    [555,"TG-22",42,"Order PO-555, TG-22. 10 east, 12 west, 20 to HQ."],
    [556,"KX-69",24,"PO-556 for KX-69. Six units each Friday for four Fridays."],
    [557,"SB-71",14,"PO-557 / SB-71. 14 units total. Divide equally between two locations."],
    [558,"WR-08",null,"PO-558 WR-08. Two deliveries of 10 or 12 units each, still undecided."],
    [559,"JY-60",100,"PO-559 JY-60: first shipment 70 units, second shipment 30. No other deliveries."],
    [560,"AE-13",45,"PO-560. Three stores get 15 AE-13 units apiece. Please use separate cartons."]
  ],
  "Unresolved choices": [
    [561,"LR-19",null,"PO-561 LR-19, between 6 and 9 units. Exact quantity not settled."],
    [562,null,8,"PO-562, quantity 8. Pick either RT-32 or RT-23 after checking with purchasing."],
    [null,"KP-44",28,"KP-44, 28 units. The order is either PO-563 or PO-653. Waiting for confirmation."],
    [564,"QX-04",null,"PO-564, QX-04. Ship 20 if approved, otherwise 12. Approval pending."],
    [565,null,null,"PO-565. Either five DH-12 or ten DH-13. Decision tomorrow."],
    [null,null,8,"The request is for eight units. Waiting for the item and PO codes."],
    [567,"XM-15",null,"PO-567, XM-15. Quantity is at least 50. Exact count still open."],
    [568,null,9,"PO-568, nine units. The warehouse has two incompatible SKUs and neither has been confirmed."],
    [null,"PM-09",null,"PM-09 for the next order. Please confirm both PO number and quantity."],
    [570,"AQ-36",null,"PO-570 AQ-36. Buyer requested 18, finance approved 16. Can someone resolve this?"]
  ],
  "Mixed formats": [
    [571,"BB-44",1200,"PO-571 | BB-44 | Quantity: 1,200 units"],
    [572,"LK-09",7,"order=PO-572;item=LK-09;qty=007"],
    [573,"EU-77",1000,"PO-573\nItem: EU-77\nRequested: one thousand units"],
    [574,"PK-05",16,"16 × PK-05 • PO-574 • dispatch Tuesday"],
    [575,"WB-92",48,"[PO-575] [WB-92] [QTY 48]"],
    [576,"MQ-24",1250,"PO-576, MQ-24. Please supply 1 250 units (one thousand two hundred fifty)."],
    [577,"JF-01",5,"{ \"line\": \"JF-01\", \"units\": 5, \"po\": \"PO-577\" }"],
    [578,"TC-14",null,"PO-578 | TC-14 | Qty: — | ETA: 12 days"],
    [579,"FX-53",11,"PO-579 / FX-53 / units requested: eleven (11)"],
    [580,"FA-73",60,"FA-73\tPO-580\t60 units\nRef: 902"]
  ]
};
